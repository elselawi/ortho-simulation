#!/usr/bin/env node
/**
 * Deterministic CLI Validator for OrthoSim 3D Scenarios (`npm run validate:scenarios`).
 *
 * Scans every `.ts` / `.js` module in `src/scenarios/`, verifies schema structure, tooth IDs
 * (FDI / Clinical / #Universal), wire definitions, auxiliary types, named TAD/hook/button
 * anchor dependencies, and biomechanical plausibility.
 */

import { readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { resolveToothId } from '../src/ortho/core/toothIds.ts';
import { AUXILIARY_TYPE_SET } from '../src/ortho/auxiliaries/index.ts';
import { UPPER_BRACKETED_ORDER, LOWER_BRACKETED_ORDER } from '../src/ortho/constants/dentalData.ts';

const SCENARIOS_DIR = resolve(process.cwd(), 'src/scenarios');

const VALID_CAMERAS = new Set([
  'frontal',
  'threeQuarterRight',
  'threeQuarterLeft',
  'rightBuccal',
  'leftBuccal',
  'upperOcclusal',
  'lowerOcclusal',
  'overjet'
]);

const VALID_SLOT_SIZES = new Set(['0.018', '0.022']);
const VALID_PLACEMENTS = new Set(['apical', 'gingival', 'mid', 'center', 'fa', 'coronal', 'incisal', 'occlusal']);

const VALID_ALLOYS = new Set(['ss', 'niti', 'cu-niti', 'tma', 'beta-ti']);
const VALID_EASINGS = new Set(['linear', 'easeInOutCubic', 'easeOutCubic', 'easeInOutSine', 'easeOutQuint']);

function validateAnchorRef(ref, ctxLabel, definedNamedIds, errors) {
  if (!ref) return;
  if (typeof ref === 'string') {
    if (!definedNamedIds.has(ref) && !resolveToothId(ref)) {
      errors.push(`${ctxLabel}: anchor string "${ref}" is neither a valid tooth ID nor a defined auxiliary/TAD id.`);
    }
    return;
  }
  if (typeof ref !== 'object') {
    errors.push(`${ctxLabel}: anchor must be a string or object.`);
    return;
  }
  if (ref.tooth && !resolveToothId(ref.tooth)) {
    errors.push(`${ctxLabel}: invalid tooth ID "${ref.tooth}".`);
  }
  if (['mesialWing', 'distalWing', 'bothWings'].includes(ref.site)) {
    const fdi = resolveToothId(ref.tooth);
    if (!fdi || Number(fdi[1]) > 5 || ref.offset) {
      errors.push(`${ctxLabel}: wing sites require a twin-bracket tooth (positions 1–5) and no offset.`);
    }
  }
  if (ref.tad && !definedNamedIds.has(ref.tad)) {
    errors.push(`${ctxLabel}: references undefined TAD id "${ref.tad}" (declare the TAD in the same stage).`);
  }
  if (ref.aux && !definedNamedIds.has(ref.aux)) {
    errors.push(`${ctxLabel}: references undefined auxiliary id "${ref.aux}" (declare the hook/button in the same stage).`);
  }
  if (Array.isArray(ref.wireBetween)) {
    if (ref.wireBetween.length !== 2) {
      errors.push(`${ctxLabel}: wireBetween must contain exactly 2 tooth IDs.`);
    } else {
      for (const t of ref.wireBetween) {
        if (!resolveToothId(t)) errors.push(`${ctxLabel}: invalid tooth ID "${t}" in wireBetween.`);
      }
    }
  }
  if (Array.isArray(ref.between)) {
    if (ref.between.length !== 2) {
      errors.push(`${ctxLabel}: span between must contain exactly 2 anchors.`);
    } else {
      ref.between.forEach((child, i) => validateAnchorRef(child, `${ctxLabel}.between[${i}]`, definedNamedIds, errors));
    }
    if (ref.t !== undefined && (typeof ref.t !== 'number' || !Number.isFinite(ref.t) || ref.t < 0 || ref.t > 1)) {
      errors.push(`${ctxLabel}: span t must be a finite number in [0, 1].`);
    }
    for (const key of ['buccalOffset', 'occlusalOffset']) {
      if (ref[key] !== undefined && (typeof ref[key] !== 'number' || !Number.isFinite(ref[key]))) {
        errors.push(`${ctxLabel}: span ${key} must be a finite number.`);
      }
    }
  }
  if (Array.isArray(ref.betweenTeeth)) {
    if (ref.betweenTeeth.length !== 2) {
      errors.push(`${ctxLabel}: betweenTeeth must contain exactly 2 tooth IDs.`);
    } else {
      for (const t of ref.betweenTeeth) {
        if (!resolveToothId(t)) errors.push(`${ctxLabel}: invalid tooth ID "${t}" in betweenTeeth.`);
      }
    }
  }
}

export function validateWires(wires, ctxLabel, errors) {
  if (!wires || typeof wires !== 'object') return;
  const entries = [
    ['upper', wires.upper], ['lower', wires.lower],
    ...(Array.isArray(wires.extra) ? wires.extra.map((w, i) => [`extra[${i}]`, w]) : []),
  ];
  for (const [key, w] of entries) {
    if (!w || w === false) continue;
    if (w.alloy && !VALID_ALLOYS.has(String(w.alloy).toLowerCase())) {
      errors.push(`${ctxLabel}.wires.${key}: unknown alloy "${w.alloy}" (use ss, niti, or tma).`);
    }
    if (Array.isArray(w.teeth)) {
      for (const t of w.teeth) {
        if (!resolveToothId(t)) errors.push(`${ctxLabel}.wires.${key}.teeth: invalid tooth ID "${t}".`);
      }
    }
    if (w.clearanceBends !== undefined) {
      const label = `${ctxLabel}.wires.${key}.clearanceBends`;
      if (!Array.isArray(w.clearanceBends)) {
        errors.push(`${label}: must be an array.`);
      } else {
        const arch = key === 'upper' || key === 'lower' ? key : (w.arch || 'upper');
        const order = (Array.isArray(w.teeth) ? w.teeth : arch === 'upper' ? UPPER_BRACKETED_ORDER : LOWER_BRACKETED_ORDER).map(resolveToothId);
        const seen = new Set();
        for (const bend of w.clearanceBends) {
          if (!bend || !Array.isArray(bend.between) || bend.between.length !== 2) {
            errors.push(`${label}: each bend requires between: [toothA, toothB].`);
            continue;
          }
          const pair = bend.between.map(resolveToothId);
          if (pair.some((t) => !t)) errors.push(`${label}: invalid tooth ID in between.`);
          else if (pair[0] === pair[1] || pair.some((t) => (Number(t[0]) <= 2 ? 'upper' : 'lower') !== arch)) {
            errors.push(`${label}: endpoints must be distinct teeth in the wire's ${arch} arch.`);
          } else if (!pair.every((t) => order.includes(t)) || Math.abs(order.indexOf(pair[0]) - order.indexOf(pair[1])) !== 1) {
            errors.push(`${label}: endpoints must be consecutive in this wire's teeth list (omit the bypassed tooth).`);
          }
          const spanKey = [...pair].sort().join('-');
          if (seen.has(spanKey)) errors.push(`${label}: duplicate clearance span.`);
          seen.add(spanKey);
          if (Array.isArray(w.loops) && w.loops.some((lp) => Array.isArray(lp?.between) && lp.between.map(resolveToothId).sort().join('-') === spanKey)) {
            errors.push(`${label}: cannot combine a clearance bend and closing loop on the same span.`);
          }
          if (typeof bend.depth !== 'number' || !Number.isFinite(bend.depth) || bend.depth <= 0) errors.push(`${label}: depth must be finite and positive.`);
          if (bend.buccalClearance !== undefined && (typeof bend.buccalClearance !== 'number' || !Number.isFinite(bend.buccalClearance) || bend.buccalClearance < 0)) errors.push(`${label}: buccalClearance must be finite and nonnegative.`);
          if (bend.transitionFraction !== undefined && (typeof bend.transitionFraction !== 'number' || !Number.isFinite(bend.transitionFraction) || bend.transitionFraction < 0.05 || bend.transitionFraction > 0.4)) errors.push(`${label}: transitionFraction must be in [0.05, 0.4].`);
        }
      }
    }
    if (w.engagement !== undefined) {
      const label = `${ctxLabel}.wires.${key}.engagement`;
      if (!Array.isArray(w.engagement)) {
        errors.push(`${label}: must be an array.`);
      } else {
        const arch = key === 'upper' || key === 'lower' ? key : (w.arch || 'upper');
        const order = (Array.isArray(w.teeth) ? w.teeth : arch === 'upper' ? UPPER_BRACKETED_ORDER : LOWER_BRACKETED_ORDER).map(resolveToothId);
        const resolved = new Map();
        for (const [index, entry] of w.engagement.entries()) {
          const at = `${label}[${index}]`;
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
            errors.push(`${at}: must be an object with tooth, optional seat, between and buccalOffset.`);
            continue;
          }
          const fdi = resolveToothId(entry.tooth);
          if (!fdi) {
            errors.push(`${at}.tooth: invalid tooth ID "${entry.tooth}".`);
            continue;
          }
          if (resolved.has(fdi)) errors.push(`${at}.tooth: duplicate engagement for ${fdi}.`);
          const toothIndex = order.indexOf(fdi);
          if (toothIndex < 0) errors.push(`${at}.tooth: ${fdi} is not in this wire's teeth list.`);
          if (toothIndex === 0 || toothIndex === order.length - 1) {
            errors.push(`${at}.tooth: engagement requires an interior tooth with seated neighbours on both sides.`);
          }
          const seat = entry.seat ?? 1;
          if (typeof seat !== 'number' || !Number.isFinite(seat) || seat < 0 || seat > 1) {
            errors.push(`${at}.seat: must be a finite number in [0, 1].`);
          }
          if (entry.buccalOffset !== undefined && (typeof entry.buccalOffset !== 'number' || !Number.isFinite(entry.buccalOffset) || entry.buccalOffset < 0)) {
            errors.push(`${at}.buccalOffset: must be finite and nonnegative.`);
          }
          resolved.set(fdi, { seat, entry, toothIndex, at });
          if (entry.between !== undefined) {
            if (!Array.isArray(entry.between) || entry.between.length !== 2) {
              errors.push(`${at}.between: must contain exactly two tooth IDs.`);
            } else {
              const pair = entry.between.map(resolveToothId);
              if (pair.some((tooth) => !tooth)) errors.push(`${at}.between: invalid tooth ID.`);
              else if (pair[0] === pair[1]) errors.push(`${at}.between: anchors must be distinct.`);
              else if (!pair.every((tooth) => order.includes(tooth))) errors.push(`${at}.between: anchors must be in this wire's teeth list.`);
              else if (toothIndex >= 0 && !(Math.min(order.indexOf(pair[0]), order.indexOf(pair[1])) < toothIndex && toothIndex < Math.max(order.indexOf(pair[0]), order.indexOf(pair[1])))) {
                errors.push(`${at}.between: anchors must lie on opposite sides of ${fdi}.`);
              }
            }
          }
        }
        for (const { entry, at } of resolved.values()) {
          if (!Array.isArray(entry.between)) continue;
          for (const tooth of entry.between) {
            const fdi = resolveToothId(tooth);
            const anchor = fdi ? resolved.get(fdi) : undefined;
            if (anchor && (anchor.entry.seat ?? 1) < 1) errors.push(`${at}.between: ${fdi} must be fully seated (seat 1 or omitted).`);
          }
        }
      }
    }
    if (Array.isArray(w.loops)) {
      for (const lp of w.loops) {
        if (!Array.isArray(lp.between) || lp.between.length !== 2) {
          errors.push(`${ctxLabel}.wires.${key}.loops: each loop requires between: [toothA, toothB].`);
        } else {
          for (const t of lp.between) {
            if (!resolveToothId(t)) errors.push(`${ctxLabel}.wires.${key}.loops: invalid tooth ID "${t}".`);
          }
        }
      }
    }
  }
}

function validateAuxiliaries(auxList, ctxLabel, errors) {
  if (!Array.isArray(auxList)) return;

  // First pass: collect named IDs created by TADs, hooks, buttons
  const definedNamedIds = new Set();
  for (const aux of auxList) {
    if (aux && aux.id) definedNamedIds.add(aux.id);
  }

  for (let i = 0; i < auxList.length; i++) {
    const aux = auxList[i];
    const label = `${ctxLabel}.auxiliaries[${i}]`;
    if (!aux || typeof aux !== 'object') {
      errors.push(`${label}: must be an object.`);
      continue;
    }
    if (!AUXILIARY_TYPE_SET.has(aux.type)) {
      errors.push(`${label}: unknown type "${aux.type}". Allowed: ${[...AUXILIARY_TYPE_SET].join(', ')}`);
      continue;
    }

    if (aux.tooth && !resolveToothId(aux.tooth)) {
      errors.push(`${label}: invalid tooth ID "${aux.tooth}".`);
    }
    if (Array.isArray(aux.teeth)) {
      for (const t of aux.teeth) {
        if (!resolveToothId(t)) errors.push(`${label}.teeth: invalid tooth ID "${t}".`);
      }
    }
    if (Array.isArray(aux.wireBetween)) {
      validateAnchorRef({ wireBetween: aux.wireBetween }, label, definedNamedIds, errors);
    }
    if (Array.isArray(aux.betweenTeeth)) {
      validateAnchorRef({ betweenTeeth: aux.betweenTeeth }, label, definedNamedIds, errors);
    }
    if (Array.isArray(aux.between)) {
      for (const b of aux.between) {
        validateAnchorRef(b, `${label}.between`, definedNamedIds, errors);
      }
    }
    if (aux.anchor) validateAnchorRef(aux.anchor, `${label}.anchor`, definedNamedIds, errors);
    if (aux.from) validateAnchorRef(aux.from, `${label}.from`, definedNamedIds, errors);
    if (Array.isArray(aux.through)) {
      for (let j = 0; j < aux.through.length; j++) {
        validateAnchorRef(aux.through[j], `${label}.through[${j}]`, definedNamedIds, errors);
      }
    }
    if (aux.to) validateAnchorRef(aux.to, `${label}.to`, definedNamedIds, errors);
    if (aux.origin) validateAnchorRef(aux.origin, `${label}.origin`, definedNamedIds, errors);
    if (aux.target) validateAnchorRef(aux.target, `${label}.target`, definedNamedIds, errors);
    if (Array.isArray(aux.anchors)) {
      for (let j = 0; j < aux.anchors.length; j++) {
        validateAnchorRef(aux.anchors[j], `${label}.anchors[${j}]`, definedNamedIds, errors);
      }
    }
  }
}

function validateBracketSpec(bSpec, ctxLabel, errors) {
  if (!bSpec || typeof bSpec !== 'object') return;
  if (bSpec.resinPad !== undefined && bSpec.resinPad !== false) {
    const resin = bSpec.resinPad;
    if (!resin || typeof resin !== 'object' || Array.isArray(resin)) {
      errors.push(`${ctxLabel}.resinPad: use false or { raisedHalf, thicknessMm, color? }.`);
    } else {
      if (!['apical', 'coronal'].includes(resin.raisedHalf)) errors.push(`${ctxLabel}.resinPad: raisedHalf must be apical or coronal.`);
      if (typeof resin.thicknessMm !== 'number' || !Number.isFinite(resin.thicknessMm) || resin.thicknessMm < 0 || resin.thicknessMm > 1.5) errors.push(`${ctxLabel}.resinPad: thicknessMm must be finite and in [0, 1.5].`);
      if (resin.color !== undefined && (typeof resin.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(resin.color))) errors.push(`${ctxLabel}.resinPad: color must be a six-digit hex color.`);
    }
  }
  if (bSpec.slotSize !== undefined) {
    const clean = String(bSpec.slotSize).replace(/["'\s]/g, '');
    if (!VALID_SLOT_SIZES.has(clean)) {
      errors.push(`${ctxLabel}: invalid slotSize "${bSpec.slotSize}" (use "0.018" or "0.022").`);
    }
  }
  if (bSpec.placementError !== undefined) {
    const err = bSpec.placementError;
    if (!err || typeof err !== 'object' || Array.isArray(err)) {
      errors.push(`${ctxLabel}.placementError: use an object with optional mesialOffset, buccalOffset, angulation, rotation.`);
    } else {
      const limits = {
        mesialOffset: [-3, 3, 'mm'],
        buccalOffset: [-1.5, 3, 'mm'],
        angulation: [-25, 25, 'degrees'],
        rotation: [-25, 25, 'degrees'],
      };
      for (const [field, [min, max, unit]] of Object.entries(limits)) {
        const value = err[field];
        if (value === undefined) continue;
        if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
          errors.push(`${ctxLabel}.placementError.${field}: must be a finite number in [${min}, ${max}] ${unit}.`);
        }
      }
    }
  }
  for (const field of ['placement', 'upperPlacement', 'lowerPlacement']) {
    const p = bSpec[field];
    if (p === undefined) continue;
    if (typeof p === 'number') {
      if (p < 0.2 || p > 0.8) {
        errors.push(`${ctxLabel}.${field}: numeric vRatio ${p} out of safe crown range [0.20, 0.80].`);
      }
    } else if (!VALID_PLACEMENTS.has(String(p).toLowerCase())) {
      errors.push(`${ctxLabel}.${field}: invalid bracket placement "${p}" (use "apical", "mid", "coronal", or 0.24..0.76).`);
    }
  }
}

function validateToothMap(toothMap, ctxLabel, errors, warnings) {
  if (!toothMap || typeof toothMap !== 'object') return;
  for (const [key, val] of Object.entries(toothMap)) {
    const fdi = resolveToothId(key);
    if (!fdi) {
      errors.push(`${ctxLabel}.teeth["${key}"]: invalid tooth identifier.`);
      continue;
    }
    if (!val || typeof val !== 'object') continue;
    if (val.bracket && typeof val.bracket === 'object') {
      validateBracketSpec(val.bracket, `${ctxLabel}.teeth["${key}"].bracket`, errors);
    }
    const vert = Math.abs((val.occlusal || 0) + (val.extrusion || 0) - (val.intrusion || 0));
    if (vert > 8) {
      warnings.push(`${ctxLabel}.teeth["${key}"]: large vertical displacement (${vert.toFixed(1)} mm) — verify clinical intent.`);
    }
    const sag = Math.abs((val.mesial || 0) - (val.distal || 0));
    if (sag > 12) {
      warnings.push(`${ctxLabel}.teeth["${key}"]: large mesiodistal displacement (${sag.toFixed(1)} mm) — verify clinical intent.`);
    }
  }
}

async function main() {
  const files = (await readdir(SCENARIOS_DIR))
    .filter((f) => f.endsWith('.ts') || f.endsWith('.js'))
    .sort();
  if (files.length === 0) {
    console.error('No scenario files found in src/scenarios/');
    process.exit(1);
  }

  const seenIds = new Set();
  let totalErrors = 0;
  let totalWarnings = 0;

  for (const file of files) {
    const fullPath = join(SCENARIOS_DIR, file);
    const mod = await import(pathToFileURL(fullPath).href);
    const sc = mod.default || mod.scenario;
    const errors = [];
    const warnings = [];

    if (!sc || typeof sc !== 'object') {
      errors.push('Scenario must default-export an object.');
    } else {
      if (!sc.meta || !sc.meta.id || !sc.meta.title) {
        errors.push('meta.id and meta.title are required.');
      } else {
        if (seenIds.has(sc.meta.id)) {
          errors.push(`Duplicate meta.id "${sc.meta.id}".`);
        }
        seenIds.add(sc.meta.id);
        if (sc.meta.defaultCamera && !VALID_CAMERAS.has(sc.meta.defaultCamera)) {
          errors.push(`Invalid meta.defaultCamera "${sc.meta.defaultCamera}".`);
        }
      }

      if (sc.setup) {
        if (sc.setup.brackets) validateBracketSpec(sc.setup.brackets, 'setup.brackets', errors);
        validateToothMap(sc.setup.teeth, 'setup', errors, warnings);
        validateWires(sc.setup.wires, 'setup', errors);
        validateAuxiliaries(sc.setup.auxiliaries, 'setup', errors);
      }

      if (Array.isArray(sc.stages)) {
        for (let i = 0; i < sc.stages.length; i++) {
          const st = sc.stages[i];
          const label = `stages[${i}]`;
          if (!st.name) warnings.push(`${label}: missing human-readable stage name.`);
          if (st.easing && !VALID_EASINGS.has(st.easing)) {
            errors.push(`${label}: unknown easing "${st.easing}".`);
          }
          if (st.cameraHint && !VALID_CAMERAS.has(st.cameraHint)) {
            errors.push(`${label}: invalid cameraHint "${st.cameraHint}".`);
          }
          validateToothMap(st.teeth, label, errors, warnings);
          validateWires(st.wires, label, errors);
          const stageAux = [
            ...(Array.isArray(st.auxiliaries) ? st.auxiliaries : []),
            ...(Array.isArray(st.forceVectors) ? st.forceVectors.map((fv) => ({ ...fv, type: 'forceVector' })) : [])
          ];
          validateAuxiliaries(stageAux, label, errors);
        }
      }
    }

    totalErrors += errors.length;
    totalWarnings += warnings.length;

    if (errors.length === 0) {
      const stageInfo = Array.isArray(sc?.stages) && sc.stages.length > 0 ? `${sc.stages.length} stages` : 'baseline';
      console.log(`✓ ${file} (${sc.meta.id} · ${stageInfo})${warnings.length ? ` [${warnings.length} warning(s)]` : ''}`);
    } else {
      console.error(`✗ ${file} — ${errors.length} error(s):`);
      for (const err of errors) console.error(`    - ${err}`);
    }
    for (const w of warnings) {
      console.warn(`    ! ${w}`);
    }
  }

  console.log(`\nValidated ${files.length} scenario(s): ${totalErrors} error(s), ${totalWarnings} warning(s).`);
  if (totalErrors > 0) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
