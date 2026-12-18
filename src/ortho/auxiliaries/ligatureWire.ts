/**
 * Reusable Stainless Steel Ligature Wire Module (Short Single-Tooth & Long Multi-Tooth Figure-8).
 *
 * Clinically authentic `.010"` dead-soft stainless steel ligation:
 *  - 'short'        : Single-tooth steel ligature wrapping all 4 tie-wing undercuts + twisted tucked pigtail
 *  - 'shortFigure8' : Single-tooth diagonal X-cross steel ligature over slot + twisted tucked pigtail
 *  - 'figure8'      : Continuous multi-tooth Figure-8 steel ligature with crisp 3D X-crossovers in every
 *                     interbracket embrasure + terminal twisted tucked pigtail (arch consolidation / space hold)
 *  - 'laceback'     : Passive double-helical steel laceback tie (e.g. molar hook -> canine bracket in MBT)
 *  - 'kobayashi'    : Single-tooth steel ligature terminating in a formed gingival elastic hook
 *                     (registers `spec.id` as a live named anchor for elastics/coils!)
 *
 * Automatically hides the default elastomeric O-ring on directly ligated teeth when `replaceElastomeric`
 * is active, and cleanly restores visibility on `dispose()`.
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorFrame } from '../core/anchorResolver.ts';
import type { AnchorRef, LigatureWireSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';

interface BracketFrame {
  origin: THREE.Vector3;
  xMesial: THREE.Vector3;
  yOcclusal: THREE.Vector3;
  zBuccal: THREE.Vector3;
  rx: number;
  ry: number;
  isMolarTube: boolean;
}

/**
 * Append a parallel-transport swept circular tube along `pts` into merged `(positions, indices)`.
 * Zero Frenet flips even through tight helical pigtails and sharp embrasure crossovers!
 */
function appendSweptTube(
  positions: number[],
  indices: number[],
  pts: THREE.Vector3[],
  radius: number,
  radialSegs = 7,
  closed = false,
  capEnds = true
): void {
  if (pts.length < 2) return;

  const count = pts.length;
  const baseIdx = positions.length / 3;

  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const t = new THREE.Vector3();
    if (closed) {
      t.subVectors(pts[(i + 1) % count], pts[(i - 1 + count) % count]);
    } else if (i === 0) {
      t.subVectors(pts[1], pts[0]);
    } else if (i === count - 1) {
      t.subVectors(pts[i], pts[i - 1]);
    } else {
      t.subVectors(pts[i + 1], pts[i - 1]);
    }
    if (t.lengthSq() < 1e-10) t.set(1, 0, 0);
    else t.normalize();
    tangents.push(t);
  }

  // Initial parallel-transport normal
  const normal = new THREE.Vector3();
  const ref = Math.abs(tangents[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  normal.crossVectors(tangents[0], ref).normalize();
  const binormal = new THREE.Vector3();
  const rotAxis = new THREE.Vector3();
  const q = new THREE.Quaternion();

  const ringCount = closed ? count + 1 : count;
  const stride = radialSegs + 1;

  for (let i = 0; i < ringCount; i++) {
    const idx = i % count;
    const tCurr = tangents[idx];

    if (i > 0) {
      const tPrev = tangents[(i - 1) % count];
      rotAxis.crossVectors(tPrev, tCurr);
      const sinA = rotAxis.length();
      if (sinA > 1e-5) {
        rotAxis.divideScalar(sinA);
        const angle = Math.acos(Math.max(-1, Math.min(1, tPrev.dot(tCurr))));
        q.setFromAxisAngle(rotAxis, angle);
        normal.applyQuaternion(q);
      }
      // Re-orthogonalize
      normal.addScaledVector(tCurr, -normal.dot(tCurr));
      if (normal.lengthSq() < 1e-8) normal.set(0, 0, 1);
      else normal.normalize();
    }

    binormal.crossVectors(tCurr, normal).normalize();
    const p = pts[idx];

    for (let j = 0; j <= radialSegs; j++) {
      const phi = (j / radialSegs) * Math.PI * 2;
      const cp = Math.cos(phi) * radius;
      const sp = Math.sin(phi) * radius;
      positions.push(
        p.x + normal.x * cp + binormal.x * sp,
        p.y + normal.y * cp + binormal.y * sp,
        p.z + normal.z * cp + binormal.z * sp
      );
    }
  }

  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = baseIdx + i * stride + j;
      const b = a + 1;
      const c = baseIdx + (i + 1) * stride + j;
      const d = c + 1;
      // (tangent, normal, binormal) here is left-handed, so wind the tube outward explicitly
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  if (!closed && capEnds) {
    const startCenter = positions.length / 3;
    positions.push(pts[0].x, pts[0].y, pts[0].z);
    for (let j = 0; j < radialSegs; j++) {
      indices.push(startCenter, baseIdx + j + 1, baseIdx + j);
    }
    const endCenter = positions.length / 3;
    const lastRing = baseIdx + (ringCount - 1) * stride;
    const pEnd = pts[count - 1];
    positions.push(pEnd.x, pEnd.y, pEnd.z);
    for (let j = 0; j < radialSegs; j++) {
      indices.push(endCenter, lastRing + j, lastRing + j + 1);
    }
  }
}

/**
 * Compute accurate local bracket tie-wing frame and dimensions for a resolved anchor.
 */
function buildBracketFrame(r: AnchorFrame, context: AuxContext): BracketFrame {
  const zBuccal = r.normal.clone().normalize();
  const yOcclusal = r.up.clone().normalize();

  // Strictly orthogonalize mesial tangent perpendicular to buccal normal & occlusal up
  const xMesial = r.tangent.clone();
  xMesial.addScaledVector(zBuccal, -xMesial.dot(zBuccal));
  xMesial.addScaledVector(yOcclusal, -xMesial.dot(yOcclusal));
  if (xMesial.lengthSq() < 1e-6) {
    xMesial.crossVectors(yOcclusal, zBuccal);
  }
  xMesial.normalize();

  const entry = r.toothFdi ? context.dentalModel.teeth.get(r.toothFdi) : null;
  let rx = 1.38;
  let ry = 1.18;
  let isMolarTube = false;

  if (entry) {
    const tType = entry.spec.type;
    isMolarTube = entry.spec.bracketType === 'molar_tube';
    if (isMolarTube) {
      rx = entry.spec.position === 6 ? 1.85 : 1.65;
      ry = 0.92;
    } else if (tType === 'incisor_lower') {
      rx = 1.10;
      ry = 1.08;
    } else if (tType === 'incisor_lateral') {
      rx = 1.24;
      ry = 1.16;
    } else {
      rx = 1.40;
      ry = 1.18;
    }
  } else {
    rx = 0.72;
    ry = 0.72;
  }

  return {
    origin: r.position.clone(),
    xMesial,
    yOcclusal,
    zBuccal,
    rx,
    ry,
    isMolarTube
  };
}

function localPt(f: BracketFrame, x: number, y: number, z: number): THREE.Vector3 {
  return f.origin
    .clone()
    .addScaledVector(f.xMesial, x)
    .addScaledVector(f.yOcclusal, y)
    .addScaledVector(f.zBuccal, z);
}

/**
 * Append a realistic double-strand helically twisted & gingivally tucked stainless steel pigtail!
 */
function appendTwistedPigtail(
  positions: number[],
  indices: number[],
  centerline: THREE.Vector3[],
  wireRadius: number,
  twists = 4
): void {
  const curve = new THREE.CatmullRomCurve3(centerline, false, 'centripetal', 0.5);
  const steps = Math.max(24, twists * 10);
  const strandA: THREE.Vector3[] = [];
  const strandB: THREE.Vector3[] = [];

  const n = new THREE.Vector3();
  const b = new THREE.Vector3();
  const prevT = curve.getTangent(0).normalize();
  const ref = Math.abs(prevT.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  n.crossVectors(prevT, ref).normalize();
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3();

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = curve.getPoint(t);
    const tang = curve.getTangent(t).normalize();

    if (i > 0) {
      axis.crossVectors(prevT, tang);
      const s = axis.length();
      if (s > 1e-5) {
        axis.divideScalar(s);
        const ang = Math.acos(Math.max(-1, Math.min(1, prevT.dot(tang))));
        q.setFromAxisAngle(axis, ang);
        n.applyQuaternion(q);
      }
      n.addScaledVector(tang, -n.dot(tang)).normalize();
      prevT.copy(tang);
    }

    b.crossVectors(tang, n).normalize();

    // Gently tighten twist radius at base & cut tip
    const taper = 0.88 - 0.25 * Math.pow(t, 3);
    const rHelix = wireRadius * taper;
    const theta = t * twists * Math.PI * 2;
    const ct = Math.cos(theta) * rHelix;
    const st = Math.sin(theta) * rHelix;

    strandA.push(p.clone().addScaledVector(n, ct).addScaledVector(b, st));
    strandB.push(p.clone().addScaledVector(n, -ct).addScaledVector(b, -st));
  }

  appendSweptTube(positions, indices, strandA, wireRadius * 0.88, 6, false, true);
  appendSweptTube(positions, indices, strandB, wireRadius * 0.88, 6, false, true);
}

/**
 * Append a continuous double-helix twisted span between two anchor points (for MBT canine lacebacks).
 */
function appendTwistedSpan(
  positions: number[],
  indices: number[],
  spanPts: THREE.Vector3[],
  wireRadius: number,
  twistsPerMm = 0.42
): void {
  const curve = new THREE.CatmullRomCurve3(spanPts, false, 'centripetal', 0.5);
  const len = curve.getLength();
  const twists = Math.max(3, Math.round(len * twistsPerMm));
  const steps = Math.max(32, twists * 8);

  const strandA: THREE.Vector3[] = [];
  const strandB: THREE.Vector3[] = [];

  const prevT = curve.getTangent(0).normalize();
  const ref = Math.abs(prevT.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const n = new THREE.Vector3().crossVectors(prevT, ref).normalize();
  const b = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3();

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = curve.getPoint(t);
    const tang = curve.getTangent(t).normalize();

    if (i > 0) {
      axis.crossVectors(prevT, tang);
      const s = axis.length();
      if (s > 1e-5) {
        axis.divideScalar(s);
        const ang = Math.acos(Math.max(-1, Math.min(1, prevT.dot(tang))));
        q.setFromAxisAngle(axis, ang);
        n.applyQuaternion(q);
      }
      n.addScaledVector(tang, -n.dot(tang)).normalize();
      prevT.copy(tang);
    }

    b.crossVectors(tang, n).normalize();

    // Open slightly at ends where strands split to wrap the anchor hooks/brackets
    const envelope = Math.sin(Math.min(1, t * 5) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - t) * 5) * Math.PI * 0.5);
    const rHelix = wireRadius * (0.92 + 0.25 * (1 - envelope));
    const theta = t * twists * Math.PI * 2;
    const ct = Math.cos(theta) * rHelix;
    const st = Math.sin(theta) * rHelix;

    strandA.push(p.clone().addScaledVector(n, ct).addScaledVector(b, st));
    strandB.push(p.clone().addScaledVector(n, -ct).addScaledVector(b, -st));
  }

  appendSweptTube(positions, indices, strandA, wireRadius * 0.92, 6, false, true);
  appendSweptTube(positions, indices, strandB, wireRadius * 0.92, 6, false, true);
}

/**
 * Push a world-space point buccal of intervening bracket faces so long lacebacks clear premolars.
 */
function clearInterveningBrackets(
  pt: THREE.Vector3,
  skipFdis: Set<string>,
  context: AuxContext,
  minClearance = 0.95
): THREE.Vector3 {
  const out = pt.clone();
  for (const entry of context.dentalModel.teeth.values()) {
    if (skipFdis.has(entry.fdi) || !entry.group.visible || entry.missing) continue;
    const anchor = context.anchorResolver.resolveToothSite(entry.fdi, 'slot');
    if (!anchor) continue;
    const toPt = out.clone().sub(anchor.position);
    const buccalDist = toPt.dot(anchor.normal);
    const perp = toPt.clone().addScaledVector(anchor.normal, -buccalDist).length();
    const radius = entry.spec.mesiodistal * 0.55;
    if (perp < radius && buccalDist > -4.0 && buccalDist < minClearance) {
      const w = Math.cos((perp / radius) * Math.PI * 0.5);
      out.addScaledVector(anchor.normal, (minClearance - buccalDist) * Math.pow(w, 0.55));
    }
  }
  return out;
}

export function createLigatureWireAuxiliary(spec: LigatureWireSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_ligatureWire_${spec.id || 'anon'}`;

  const mat = spec.color
    ? context.materials.getElastomericMaterial(spec.color, spec.opacity ?? 0.96)
    : context.materials.getWireMaterial(spec.alloy || 'ss');

  // Collect ordered anchor list from `anchors`, `teeth`, or single `tooth`
  const anchorRefs: AnchorRef[] = Array.isArray(spec.anchors) && spec.anchors.length > 0
    ? spec.anchors
    : Array.isArray(spec.teeth) && spec.teeth.length > 0
      ? spec.teeth
      : spec.tooth
        ? [spec.tooth]
        : [];

  const inferredStyle = anchorRefs.length > 1 ? 'figure8' : 'short';
  const style = spec.style || inferredStyle;
  const placement = spec.placement || 'over';
  const wireRadius = spec.wireRadius ?? 0.138;
  const twists = spec.twists ?? 4;
  const corner = spec.pigtailCorner || 'distogingival';

  // Default: replace rubber O-rings when steel tie is directly over the bracket wings
  const shouldHideElastomeric =
    spec.replaceElastomeric !== undefined
      ? Boolean(spec.replaceElastomeric)
      : placement === 'over' && style !== 'laceback';

  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.castShadow = true;
  group.add(mesh);

  // Track Kobayashi hook anchor tip in world space
  let kobayashiTipWorld: THREE.Vector3 | null = null;
  let kobayashiAnchorFrame: AnchorFrame | null = null;

  // Track hidden elastomeric O-ring meshes so dispose() restores them cleanly
  const hiddenLigatures = new Set<THREE.Mesh>();

  function syncElastomericVisibility(fdis: string[]) {
    if (!shouldHideElastomeric) return;
    for (const fdi of fdis) {
      const entry = context.dentalModel.teeth.get(fdi);
      if (entry?.ligatureMesh && entry.ligatureMesh.visible) {
        entry.ligatureMesh.visible = false;
        hiddenLigatures.add(entry.ligatureMesh);
      }
    }
  }

  function buildSingleToothTie(
    positions: number[],
    indices: number[],
    r: AnchorFrame,
    mode: 'short' | 'shortFigure8' | 'kobayashi'
  ) {
    const f = buildBracketFrame(r, context);
    const dzWire = placement === 'under' ? -0.34 : 0.42;
    const dzUndercut = -0.22;

    // An explicit single-wing anchor restricts a short tie to that wing pair. This is how a
    // rotation-wedge bracket is tied on the wings OPPOSITE the cushion: the steel ligature pulls
    // the lingually displaced wing labially, while the wedge sits on the other pair.
    const wing = r.wingAttachment && r.wingAttachment.selection !== 'bothWings' ? r.wingAttachment : null;
    const isWingPair = mode === 'short' && Boolean(wing);
    const tieCorner = spec.pigtailCorner
      ? spec.pigtailCorner
      : wing
        ? wing.selection === 'mesialWing'
          ? 'mesiogingival'
          : 'distogingival'
        : corner;
    const sxCorner = tieCorner.startsWith('mesio') ? 1 : -1;
    const syCorner = tieCorner.endsWith('occlusal') ? 1 : -1;

    if (mode === 'shortFigure8') {
      // Single-tooth figure-8: wraps occlusal wings, crosses diagonally in a tight X over the slot, wraps gingival wings!
      const loopA = [
        localPt(f, sxCorner * f.rx * 0.98, syCorner * f.ry * 0.85, dzWire * 0.7),
        localPt(f, sxCorner * f.rx * 0.98, f.ry * 0.96, dzUndercut),
        localPt(f, 0, f.ry * 1.06, dzUndercut - 0.04),
        localPt(f, -sxCorner * f.rx * 0.98, f.ry * 0.96, dzUndercut),
        localPt(f, -sxCorner * f.rx * 0.86, f.ry * 0.42, dzWire + 0.08),
        localPt(f, 0, 0, dzWire + 0.14), // diagonal labial crossover
        localPt(f, sxCorner * f.rx * 0.86, -f.ry * 0.42, dzWire + 0.06),
        localPt(f, sxCorner * f.rx * 0.98, -f.ry * 0.96, dzUndercut),
        localPt(f, 0, -f.ry * 1.06, dzUndercut - 0.04),
        localPt(f, -sxCorner * f.rx * 0.98, -f.ry * 0.96, dzUndercut),
        localPt(f, -sxCorner * f.rx * 0.86, -f.ry * 0.42, dzWire - 0.06),
        localPt(f, 0, 0, dzWire - 0.08), // counter-diagonal under-crossover
        localPt(f, sxCorner * f.rx * 0.95, syCorner * f.ry * 0.75, dzWire * 0.7)
      ];
      const curve = new THREE.CatmullRomCurve3(loopA, false, 'centripetal', 0.45);
      appendSweptTube(positions, indices, curve.getPoints(64), wireRadius, 7, false, true);
    } else if (isWingPair && wing) {
      // Half-bracket steel tie around the two tie-wings on the side named by the wing anchor.
      // The loop is centred on that wing pair (r.position already carries the wing offset), so
      // the cushion side of the bracket stays free for the rotation wedge.
      const segs = 32;
      const ringPts: THREE.Vector3[] = [];
      const ringRx = wing.halfW * 0.96;
      const ringRy = wing.halfH * 0.96;
      // The labial arc must cinch down over the archwire, which the wedge has lifted only on the
      // opposite wing pair. Keeping it at the normal over-wire height makes the tie read as
      // holding the wire tight inside the bracket.
      const ringLabialZ = dzWire;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const lx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.52) * ringRx;
        const ly = Math.sign(sa) * Math.pow(Math.abs(sa), 0.52) * ringRy;
        const lz = dzUndercut + (ringLabialZ - dzUndercut) * Math.pow(Math.abs(ca), 2.1);
        ringPts.push(localPt(f, lx, ly, lz));
      }
      appendSweptTube(positions, indices, ringPts, wireRadius, 7, true, false);
    } else {
      // Standard single-tooth steel ligature (or Kobayashi base loop) seated snugly in tie-wing undercuts
      const segs = 32;
      const ringPts: THREE.Vector3[] = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const lx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.52) * (f.rx * 1.02);
        const ly = Math.sign(sa) * Math.pow(Math.abs(sa), 0.52) * (f.ry * 1.02);
        const lz = dzUndercut + (dzWire - dzUndercut) * Math.pow(Math.abs(ca), 2.1);
        ringPts.push(localPt(f, lx, ly, lz));
      }
      appendSweptTube(positions, indices, ringPts, wireRadius, 7, true, false);
    }

    // Twisted pigtail or Kobayashi elastic hook exiting at the selected bracket corner
    const knotRx = isWingPair && wing ? wing.halfW * 0.96 : f.rx;
    const knotRy = isWingPair && wing ? wing.halfH * 0.96 : f.ry;
    const exitBase = localPt(f, sxCorner * knotRx * 0.92, syCorner * knotRy * 0.76, dzWire * 0.68);

    if (mode === 'kobayashi') {
      // Short twisted base neck + formed gingival/distal elastic hook loop flaring buccally away from gingiva!
      const neckEnd = localPt(f, sxCorner * (f.rx + 0.52), -f.ry - 0.58, dzWire + 0.32);
      appendTwistedPigtail(
        positions,
        indices,
        [
          exitBase,
          localPt(f, sxCorner * (f.rx + 0.25), -f.ry - 0.18, dzWire + 0.18),
          neckEnd
        ],
        wireRadius,
        2
      );

      // Formed stainless steel J-hook curving distally & buccally
      const hookPts = [
        neckEnd,
        localPt(f, sxCorner * (f.rx + 0.72), -f.ry - 1.18, dzWire + 0.56),
        localPt(f, sxCorner * (f.rx + 0.42), -f.ry - 1.72, dzWire + 0.68),
        localPt(f, sxCorner * (f.rx - 0.18), -f.ry - 1.66, dzWire + 0.62),
        localPt(f, sxCorner * (f.rx - 0.36), -f.ry - 1.24, dzWire + 0.54)
      ];
      const hookCurve = new THREE.CatmullRomCurve3(hookPts, false, 'centripetal', 0.5);
      appendSweptTube(positions, indices, hookCurve.getPoints(24), wireRadius * 1.28, 7, false, true);

      kobayashiTipWorld = hookCurve.getPoint(0.62);
      kobayashiAnchorFrame = r;
    } else {
      // Authentic tucked stainless-steel pigtail: twists outward briefly then tucks neatly gingivally & lingually behind wire!
      const tuckDirY = syCorner < 0 ? -1 : -1; // Always tuck slightly toward gingival embrasure for lip comfort
      const pigtailPath = [
        exitBase,
        localPt(f, sxCorner * (knotRx + 0.32), syCorner * (knotRy + 0.08), dzWire + 0.16),
        localPt(f, sxCorner * (knotRx + 0.66), syCorner * (knotRy * 0.55) + tuckDirY * 0.38, dzWire - 0.18),
        localPt(f, sxCorner * (knotRx + 0.74), tuckDirY * (knotRy * 0.92), dzUndercut - 0.18)
      ];
      appendTwistedPigtail(positions, indices, pigtailPath, wireRadius, twists);
    }
  }

  function buildMultiToothFigure8(
    positions: number[],
    indices: number[],
    resolved: AnchorFrame[]
  ) {
    const n = resolved.length;
    const frames = resolved.map((r) => buildBracketFrame(r, context));
    const dzWire = placement === 'under' ? -0.34 : 0.44;
    const dzUndercut = -0.22;

    // Compute per-tooth local travel direction (+xTravel points from anchor i-1 toward anchor i+1)
    const xTravels: THREE.Vector3[] = [];
    for (let i = 0; i < n; i++) {
      const f = frames[i];
      const dir = new THREE.Vector3();
      if (i === 0) {
        dir.subVectors(frames[1].origin, frames[0].origin);
      } else if (i === n - 1) {
        dir.subVectors(frames[n - 1].origin, frames[n - 2].origin);
      } else {
        dir.subVectors(frames[i + 1].origin, frames[i - 1].origin);
      }
      // Project perpendicular to buccal normal & occlusal up
      dir.addScaledVector(f.zBuccal, -dir.dot(f.zBuccal));
      dir.addScaledVector(f.yOcclusal, -dir.dot(f.yOcclusal));
      if (dir.lengthSq() < 1e-6) dir.copy(f.xMesial);
      else dir.normalize();
      xTravels.push(dir);
    }

    const ptOn = (i: number, tx: number, ty: number, tz: number) => {
      const f = frames[i];
      return f.origin
        .clone()
        .addScaledVector(xTravels[i], tx)
        .addScaledVector(f.yOcclusal, ty)
        .addScaledVector(f.zBuccal, tz);
    };

    const strandA: THREE.Vector3[] = [];
    const strandB: THREE.Vector3[] = [];

    // Closure loop around the entry vertical face of the first bracket (connects strandA & strandB seamlessly!)
    const f0 = frames[0];
    const startClosure = ptOn(0, -f0.rx * 1.06, 0, dzWire);
    strandA.push(startClosure);
    strandB.push(startClosure.clone());

    // Track which vertical side (+1 occlusal, -1 gingival) each strand occupies at tooth i
    let sideA = 1;
    let sideB = -1;

    for (let i = 0; i < n; i++) {
      const f = frames[i];

      // Wrap strandA around its assigned tie-wings (entry -> behind wing tips -> exit)
      strandA.push(
        ptOn(i, -f.rx * 1.02, sideA * f.ry * 0.48, dzWire),
        ptOn(i, -f.rx * 0.94, sideA * f.ry * 0.98, dzUndercut),
        ptOn(i, 0, sideA * f.ry * 1.06, dzUndercut - 0.04),
        ptOn(i, f.rx * 0.94, sideA * f.ry * 0.98, dzUndercut),
        ptOn(i, f.rx * 1.02, sideA * f.ry * 0.48, dzWire)
      );

      // Wrap strandB around the opposite tie-wings
      strandB.push(
        ptOn(i, -f.rx * 1.02, sideB * f.ry * 0.48, dzWire),
        ptOn(i, -f.rx * 0.94, sideB * f.ry * 0.98, dzUndercut),
        ptOn(i, 0, sideB * f.ry * 1.06, dzUndercut - 0.04),
        ptOn(i, f.rx * 0.94, sideB * f.ry * 0.98, dzUndercut),
        ptOn(i, f.rx * 1.02, sideB * f.ry * 0.48, dzWire)
      );

      // Interbracket Figure-8 X-crossover between tooth i and tooth i+1!
      if (i < n - 1) {
        const fNext = frames[i + 1];
        const pExitA = ptOn(i, f.rx * 1.04, sideA * f.ry * 0.44, dzWire);
        const pExitB = ptOn(i, f.rx * 1.04, sideB * f.ry * 0.44, dzWire);
        const pEntryNextA = ptOn(i + 1, -fNext.rx * 1.04, -sideA * fNext.ry * 0.44, dzWire);
        const pEntryNextB = ptOn(i + 1, -fNext.rx * 1.04, -sideB * fNext.ry * 0.44, dzWire);

        const avgNorm = f.zBuccal.clone().add(fNext.zBuccal).normalize();
        const spanLen = f.origin.distanceTo(fNext.origin);
        // Gentle labial arch lift so interbracket X follows the dental arch contour cleanly
        const archLift = Math.min(0.85, Math.max(0.08, (spanLen - 5.5) * 0.045));

        const midBase = pExitA
          .clone()
          .add(pExitB)
          .add(pEntryNextA)
          .add(pEntryNextB)
          .multiplyScalar(0.25)
          .addScaledVector(avgNorm, archLift);

        // Alternate over/under offset at each embrasure crossing for crisp 3D interlocking weave!
        const crossSep = wireRadius * 0.98;
        const overSign = i % 2 === 0 ? 1 : -1;

        strandA.push(midBase.clone().addScaledVector(avgNorm, overSign * crossSep));
        strandB.push(midBase.clone().addScaledVector(avgNorm, -overSign * crossSep));

        // Swap occlusal/gingival roles for next bracket -> true continuous figure-8!
        sideA = -sideA;
        sideB = -sideB;
      }
    }

    // Converge both strands at the terminal bracket's outer gingival corner into a twisted tucked pigtail!
    const fLast = frames[n - 1];
    const endCorner = ptOn(n - 1, fLast.rx * 1.06, -fLast.ry * 0.45, dzWire);
    strandA.push(ptOn(n - 1, fLast.rx * 1.08, 0, dzWire + 0.06), endCorner);
    strandB.push(endCorner.clone());

    const curveA = new THREE.CatmullRomCurve3(strandA, false, 'centripetal', 0.42);
    const curveB = new THREE.CatmullRomCurve3(strandB, false, 'centripetal', 0.42);
    const totalSamples = Math.max(64, n * 24);

    appendSweptTube(positions, indices, curveA.getPoints(totalSamples), wireRadius, 7, false, true);
    appendSweptTube(positions, indices, curveB.getPoints(totalSamples), wireRadius, 7, false, true);

    // Terminal twisted tucked pigtail
    const pigtailPath = [
      endCorner,
      ptOn(n - 1, fLast.rx + 0.42, -fLast.ry * 0.65, dzWire + 0.14),
      ptOn(n - 1, fLast.rx + 0.72, -fLast.ry * 0.92, dzWire - 0.18),
      ptOn(n - 1, fLast.rx + 0.76, -fLast.ry * 1.18, dzUndercut - 0.18)
    ];
    appendTwistedPigtail(positions, indices, pigtailPath, wireRadius, twists);
  }

  function buildLaceback(
    positions: number[],
    indices: number[],
    resolved: AnchorFrame[]
  ) {
    // Anchor loops around start & end anchors connected by a continuous double-helical passive steel laceback!
    const skipFdis = new Set(resolved.map((r) => r.toothFdi).filter((id): id is string => Boolean(id)));

    for (let i = 0; i < resolved.length; i++) {
      const f = buildBracketFrame(resolved[i], context);
      const isBracket = Boolean(resolved[i].toothFdi) && !f.isMolarTube;
      const loopRx = isBracket ? f.rx * 1.02 : 0.62;
      const loopRy = isBracket ? f.ry * 1.02 : 0.62;
      const loopPts: THREE.Vector3[] = [];
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const lx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.55) * loopRx;
        const ly = Math.sign(sa) * Math.pow(Math.abs(sa), 0.55) * loopRy;
        const lz = isBracket ? -0.18 + 0.56 * Math.pow(Math.abs(ca), 2.0) : 0.18;
        loopPts.push(localPt(f, lx, ly, lz));
      }
      appendSweptTube(positions, indices, loopPts, wireRadius, 6, true, false);
    }

    for (let i = 0; i < resolved.length - 1; i++) {
      const rA = resolved[i];
      const rB = resolved[i + 1];
      const pA = rA.position.clone().addScaledVector(rA.normal, 0.35);
      const pB = rB.position.clone().addScaledVector(rB.normal, 0.35);

      const spanPts: THREE.Vector3[] = [pA];
      const steps = 6;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const avgNorm = rA.normal.clone().lerp(rB.normal, t).normalize();
        let p = pA.clone().lerp(pB, t).addScaledVector(avgNorm, Math.sin(t * Math.PI) * 0.45);
        p = clearInterveningBrackets(p, skipFdis, context, 0.92);
        spanPts.push(p);
      }
      spanPts.push(pB);

      appendTwistedSpan(positions, indices, spanPts, wireRadius, 0.46);
    }

    // Small tucked pigtail at the final (anterior) anchor
    const fEnd = buildBracketFrame(resolved[resolved.length - 1], context);
    const pigtailPath = [
      localPt(fEnd, fEnd.rx * 0.92, -fEnd.ry * 0.72, 0.36),
      localPt(fEnd, fEnd.rx + 0.32, -fEnd.ry * 0.85, 0.48),
      localPt(fEnd, fEnd.rx + 0.58, -fEnd.ry * 1.06, -0.06)
    ];
    appendTwistedPigtail(positions, indices, pigtailPath, wireRadius, 3);
  }

  function update() {
    kobayashiTipWorld = null;
    kobayashiAnchorFrame = null;

    if (anchorRefs.length === 0) {
      group.visible = false;
      return;
    }

    const resolved = anchorRefs
      .map((ref) => context.anchorResolver.resolve(ref))
      .filter((r): r is AnchorFrame => Boolean(r));

    if (resolved.length === 0) {
      group.visible = false;
      return;
    }

    // Enforce visibility only when parent arch is visible
    const archVisible =
      resolved[0].arch === 'upper'
        ? context.dentalModel.state.showUpper
        : context.dentalModel.state.showLower;
    if (!archVisible || !context.dentalModel.state.showBrackets) {
      group.visible = false;
      return;
    }

    group.visible = true;

    const fdis = resolved.map((r) => r.toothFdi).filter((id): id is string => Boolean(id));
    syncElastomericVisibility(fdis);

    const positions: number[] = [];
    const indices: number[] = [];

    if (style === 'laceback' && resolved.length >= 2) {
      buildLaceback(positions, indices, resolved);
    } else if (style === 'figure8' && resolved.length >= 2) {
      buildMultiToothFigure8(positions, indices, resolved);
    } else if (style === 'kobayashi') {
      for (const r of resolved) {
        buildSingleToothTie(positions, indices, r, 'kobayashi');
      }
    } else if (style === 'shortFigure8') {
      for (const r of resolved) {
        buildSingleToothTie(positions, indices, r, 'shortFigure8');
      }
    } else {
      // 'short' (or multi-tooth array with explicit style: 'short' applies individual short ties to each tooth!)
      for (const r of resolved) {
        buildSingleToothTie(positions, indices, r, 'short');
      }
    }

    if (positions.length === 0) {
      group.visible = false;
      return;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    mesh.geometry.dispose();
    mesh.geometry = geom;
  }

  // Register Kobayashi tie-hook as a named anchor so elastics/coils can attach directly to `{ aux: id }`!
  if (spec.id && style === 'kobayashi') {
    context.anchorResolver.registerNamedAnchor(spec.id, () => {
      if (!kobayashiTipWorld) return null;
      return {
        position: kobayashiTipWorld.clone(),
        normal: kobayashiAnchorFrame ? kobayashiAnchorFrame.normal.clone() : new THREE.Vector3(0, 0, 1),
        tangent: kobayashiAnchorFrame ? kobayashiAnchorFrame.tangent.clone() : new THREE.Vector3(1, 0, 0),
        up: kobayashiAnchorFrame ? kobayashiAnchorFrame.up.clone() : new THREE.Vector3(0, 1, 0),
        arch: kobayashiAnchorFrame ? kobayashiAnchorFrame.arch : 'upper',
        toothFdi: kobayashiAnchorFrame?.toothFdi
      };
    });
  }

  // Also ensure any explicit tooth string in `spec.tooth` or `spec.teeth` resolves cleanly
  if (spec.tooth && !resolveToothId(spec.tooth)) {
    console.warn(`[OrthoSim] ligatureWire: unrecognized tooth "${spec.tooth}".`);
  }

  return {
    id: spec.id,
    type: 'ligatureWire',
    group,
    update,
    dispose() {
      if (spec.id && style === 'kobayashi') {
        context.anchorResolver.unregisterNamedAnchor(spec.id);
      }
      for (const ligMesh of hiddenLigatures) {
        ligMesh.visible = true;
      }
      hiddenLigatures.clear();
      mesh.geometry.dispose();
    }
  };
}
