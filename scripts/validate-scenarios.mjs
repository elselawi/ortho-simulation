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

const SCENARIOS_DIR = resolve(process.cwd(), 'src/scenarios');

const VALID_CAMERAS = new Set([
  'frontal',
  'fullFace',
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

function validateWires(wires, ctxLabel, errors) {
  if (!wires || typeof wires !== 'object') return;
  for (const key of ['upper', 'lower']) {
    const w = wires[key];
    if (!w || w === false) continue;
    if (w.alloy && !VALID_ALLOYS.has(String(w.alloy).toLowerCase())) {
      errors.push(`${ctxLabel}.wires.${key}: unknown alloy "${w.alloy}" (use ss, niti, or tma).`);
    }
    if (Array.isArray(w.teeth)) {
      for (const t of w.teeth) {
        if (!resolveToothId(t)) errors.push(`${ctxLabel}.wires.${key}.teeth: invalid tooth ID "${t}".`);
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
  if (bSpec.slotSize !== undefined) {
    const clean = String(bSpec.slotSize).replace(/["'\s]/g, '');
    if (!VALID_SLOT_SIZES.has(clean)) {
      errors.push(`${ctxLabel}: invalid slotSize "${bSpec.slotSize}" (use "0.018" or "0.022").`);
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

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
