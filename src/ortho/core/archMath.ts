/**
 * Parametric Dental Arch Mathematics & Clinical Coordinate Frames.
 *
 * Computes smooth anatomical ovoid/catenary arch curves in XZ, cumulative arc-length
 * placement of all 32 teeth so Angle Class I molar & canine intercuspation emerges naturally,
 * and orthonormal right-handed tooth frames aligned with clinical anatomical axes:
 *   - local +Y = eOcclusal (toward biting plane)
 *   - local +Z = eBuccal   (outward toward lips/cheeks)
 *   - local +X = eOcclusal × eBuccal (right-handed; mesialSign = dot(eMesial, +X))
 */

import * as THREE from 'three';
import {
  ALL_TEETH,
  ARCH_PARAMS,
  UPPER_TOOTH_TEMPLATES,
  LOWER_TOOTH_TEMPLATES,
  type ToothSpec
} from '../constants/dentalData.ts';
import type { ArchName, ToothPosePatch } from './scenarioTypes.ts';

const DEG2RAD = Math.PI / 180;

/** Idealised anatomical frame of one tooth in the untreated Angle Class I baseline. */
export interface BaselineFrame {
  /** Cementoenamel junction position in world space. */
  cejPos: THREE.Vector3;
  baseQuat: THREE.Quaternion;
  /** Local basis: +X = right-handed lateral, +Y = occlusal, +Z = buccal. */
  eX: THREE.Vector3;
  eOcclusal: THREE.Vector3;
  eBuccal: THREE.Vector3;
  eMesial: THREE.Vector3;
  mesialSign: number;
  /** Signed arch parameter, negative on the patient's right. */
  archParamU: number;
  /** Cumulative arc distance from the midline (mm). */
  idealArc: number;
}

/**
 * Evaluate the dental arch curve at normalized signed parameter u in [-1, 1],
 * where u = 0 is the anterior midline, u > 0 is patient's LEFT (+X), u < 0 is patient's RIGHT (-X).
 * Uses a smooth super-parabolic / catenary-inspired ovoid dental arch equation.
 */
export function evaluateArchCurve(arch: ArchName, u: number, archExpansion = 0): THREE.Vector3 {
  const p = ARCH_PARAMS[arch];
  const s = Math.abs(u); // 0 at midline, ~1 at distal of 8
  const sign = u >= 0 ? 1 : -1;

  // Smooth ovoid-parabolic dental arch:
  // Broad rounded anterior curve (central yaw ~8.5 deg, lateral ~27 deg, canine ~45 deg)
  // transitioning cleanly into smooth buccal corridors posteriorly.
  const halfW = p.halfWidthPosterior + archExpansion * 0.5;
  const sClamped = Math.min(s, 1.15);
  const xMag = halfW * Math.sin(sClamped * Math.PI * 0.452);
  const z = p.zApex - p.archLength * (0.58 * s * s + 0.42 * s * s * s);

  return new THREE.Vector3(sign * xMag, 0, z);
}

/**
 * Build a high-resolution arc-length lookup table for one half-arch (s >= 0),
 * enabling exact placement of teeth by cumulative mesiodistal width in mm!
 */
function buildHalfArchArcTable(arch: ArchName, samples = 400) {
  const table = [{ s: 0, arc: 0, pt: evaluateArchCurve(arch, 0) }];
  let total = 0;
  let prev = table[0].pt;
  for (let i = 1; i <= samples; i++) {
    const s = (i / samples) * 1.12;
    const pt = evaluateArchCurve(arch, s);
    total += pt.distanceTo(prev);
    table.push({ s, arc: total, pt });
    prev = pt;
  }
  return table;
}

const ARCH_TABLES = {
  upper: buildHalfArchArcTable('upper'),
  lower: buildHalfArchArcTable('lower')
};

/**
 * Map a target arc length (in mm from midline) to parameter s along the half-arch.
 */
export function arcLengthToS(arch: ArchName, targetArc: number): number {
  const table = ARCH_TABLES[arch];
  if (targetArc <= 0) return 0;
  if (targetArc >= table[table.length - 1].arc) {
    return table[table.length - 1].s;
  }
  let lo = 0;
  let hi = table.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (table[mid].arc < targetArc) lo = mid;
    else hi = mid;
  }
  const a = table[lo];
  const b = table[hi];
  const t = (targetArc - a.arc) / Math.max(1e-6, b.arc - a.arc);
  return a.s + t * (b.s - a.s);
}

/**
 * Compute ideal Angle Class I arc-length center (in mm from midline) for each tooth position (1..8).
 * Includes tiny realistic tight contact spacing (0.12 mm) so enamel contacts kiss without z-fighting.
 */
export function computeIdealArcDistances(arch: ArchName): Record<number, number> {
  const templates = arch === 'upper' ? UPPER_TOOTH_TEMPLATES : LOWER_TOOTH_TEMPLATES;
  // Tight physiological interproximal contacts: slight contact overlap keeps enamel touching
  // cleanly across convex proximal walls without gaps or heavy clipping.
  const contactGap = arch === 'upper' ? -0.10 : -0.08;
  const distances: Record<number, number> = {};
  let cursor = arch === 'upper' ? -0.10 : -0.06; // tight midline contact between 11/21 & 41/31
  for (let pos = 1; pos <= 8; pos++) {
    const w = templates[pos].mesiodistal;
    const center = cursor + w * 0.5;
    distances[pos] = center;
    cursor += w + contactGap;
  }
  return distances;
}

const IDEAL_ARC_DISTANCES = {
  upper: computeIdealArcDistances('upper'),
  lower: computeIdealArcDistances('lower')
};

/**
 * Compute the ideal baseline anatomical pose (CEJ position + orthonormal frame + metadata)
 * for every one of the 32 permanent teeth in Angle Class I relationship.
 */
export function computeBaselineToothFrame(toothSpec: ToothSpec, archExpansion = 0): BaselineFrame {
  const { arch, side, position, crownHeight, verticalOffset, inOutOffset } = toothSpec;
  const sideSign = side === 'left' ? 1 : -1; // +1 for Q2/Q3 (+X), -1 for Q1/Q4 (-X)
  const ySign = ARCH_PARAMS[arch].ySign; // +1 upper (roots +Y), -1 lower (roots -Y)

  const idealArc = IDEAL_ARC_DISTANCES[arch][position];
  const s = arcLengthToS(arch, idealArc);
  const u = sideSign * s;

  // Curve position and tangent (increasing u goes from right -> midline -> left)
  const eps = 0.002;
  const pCenter = evaluateArchCurve(arch, u, archExpansion);
  const pPlus = evaluateArchCurve(arch, u + eps, archExpansion);
  const pMinus = evaluateArchCurve(arch, u - eps, archExpansion);

  // Tangent pointing from Patient Right -> Patient Left
  const tangentRL = pPlus.clone().sub(pMinus).normalize();

  // Outward buccal/labial normal in XZ plane:
  const eBuccal = new THREE.Vector3(-tangentRL.z, 0, tangentRL.x).normalize();

  // Mesial tangent points TOWARD the midline:
  const eMesial = tangentRL.clone().multiplyScalar(-sideSign).normalize();

  // Occlusal direction: downward (-Y) for upper, upward (+Y) for lower
  const eOcclusal = new THREE.Vector3(0, -ySign, 0);

  // Right-handed local basis: X = eOcclusal × eBuccal, Y = eOcclusal, Z = eBuccal
  const eX = new THREE.Vector3().crossVectors(eOcclusal, eBuccal).normalize();
  const mesialSign = Math.sign(eMesial.dot(eX)) || 1;

  // Apply subtle Curve of Spee along sagittal axis
  const speeT = Math.min(1, s / 0.85);
  const speeWave = Math.sin(speeT * Math.PI) * ARCH_PARAMS[arch].speeDepth;
  const speeY = -speeWave * 0.40;

  // Base orientation matrix (columns: eX, eOcclusal, eBuccal)
  const baseMatrix = new THREE.Matrix4().makeBasis(eX, eOcclusal, eBuccal);
  const baseQuat = new THREE.Quaternion().setFromRotationMatrix(baseMatrix);

  // Pivot baseline Andrews Keys (defaultTip, defaultTorque, defaultRotation) around the
  // crown's FA/contact midpoint (y = crownHeight * 0.56) so the crown & interproximal contacts
  // sit directly on the ideal arch curve while roots naturally incline palatally & distally!
  const qBaseLocal = new THREE.Quaternion()
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), toothSpec.defaultTorque * DEG2RAD))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -mesialSign * toothSpec.defaultTip * DEG2RAD))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -mesialSign * toothSpec.defaultRotation * DEG2RAD));

  const crownAnchorLocal = new THREE.Vector3(0, crownHeight * 0.56, 0);
  const anchorDispLocal = crownAnchorLocal.clone().applyQuaternion(qBaseLocal).sub(crownAnchorLocal);
  const anchorDispWorld = anchorDispLocal.applyQuaternion(baseQuat);

  // Position of CEJ so crown tip reaches target verticalOffset relative to occlusal plane Y=0
  // (compensating for vertical foreshortening from torque/tip)
  const incisalTipLocal = new THREE.Vector3(0, crownHeight, 0).applyQuaternion(qBaseLocal);
  const effectiveCrownY = incisalTipLocal.y;
  const cejY = ySign * (effectiveCrownY - verticalOffset) + speeY;

  // Apply subtle buccal in-out offset (Andrews Key / canine prominence / lateral inset)
  // and subtract anchorDispWorld in XZ so crowns sit cleanly on the arch with tight contacts.
  const cejPos = pCenter.clone().addScaledVector(eBuccal, inOutOffset);
  cejPos.x -= anchorDispWorld.x;
  cejPos.z -= anchorDispWorld.z;
  cejPos.y = cejY;

  return {
    cejPos,
    baseQuat,
    eX,
    eOcclusal,
    eBuccal,
    eMesial,
    mesialSign,
    archParamU: u,
    idealArc
  };
}

/**
 * Compute a tooth's final world transform given its baseline frame and clinical pose deltas
 * (both ideal Andrews angulations + any malocclusion / animation stage deltas).
 *
 * Supports authentic biomechanical Center of Rotation (`centerOfRotation`):
 *   - 'cr' (default): rotates around Center of Resistance (~38% down root from CEJ)
 *   - 'apex': controlled tipping around root apex
 *   - 'crown' / 'bracket': root torque around bracket / crown midpoint
 *   - 'cej': rotation around CEJ
 *   - number: custom local Y coordinate (mm; + = crownward, - = apical)
 */
export function computeToothWorldTransform(
  toothSpec: ToothSpec,
  baseline: BaselineFrame,
  delta: ToothPosePatch = {}
): { position: THREE.Vector3; quaternion: THREE.Quaternion } {
  const {
    mesial = 0,
    distal = 0,
    buccal = 0,
    lingual = 0,
    palatal = 0,
    occlusal = 0,
    intrusion = 0,
    extrusion = 0,
    tip = 0,
    torque = 0,
    rotation = 0,
    centerOfRotation = 'cr'
  } = delta;

  const netMesial = mesial - distal;
  const netBuccal = buccal - lingual - palatal;
  const netOcclusal = occlusal + extrusion - intrusion;

  const totalTip = (toothSpec.defaultTip + tip) * DEG2RAD;
  const totalTorque = (toothSpec.defaultTorque + torque) * DEG2RAD;
  const totalRot = (toothSpec.defaultRotation + rotation) * DEG2RAD;

  const { mesialSign } = baseline;

  // Local rotation order: Rotation around long axis (Y) -> Tip around buccal (Z) -> Torque around mesial/X (X)
  const qRot = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    -mesialSign * totalRot
  );
  const qTip = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 0, 1),
    -mesialSign * totalTip
  );
  const qTorque = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    totalTorque
  );

  // Baseline physiological tip/torque/rot rotates around CEJ slightly;
  // active treatment delta rotates around chosen centerOfRotation!
  const qTotalLocal = new THREE.Quaternion()
    .multiply(qTorque)
    .multiply(qTip)
    .multiply(qRot);

  // Determine pivot point in local tooth coordinates (where y=0 is CEJ, +y is crown, -y is root)
  let pivotY = -toothSpec.rootLength * 0.36; // Center of Resistance (CR)
  if (typeof centerOfRotation === 'number') {
    pivotY = centerOfRotation;
  } else if (centerOfRotation === 'apex') {
    pivotY = -toothSpec.rootLength * 0.92;
  } else if (centerOfRotation === 'crown' || centerOfRotation === 'bracket') {
    pivotY = toothSpec.crownHeight * toothSpec.faRatio;
  } else if (centerOfRotation === 'cej') {
    pivotY = 0;
  }

  // Only apply pivot offset compensation for the *delta* angular rotation (not baseline Andrews keys)
  const qBaseLocal = new THREE.Quaternion()
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), toothSpec.defaultTorque * DEG2RAD))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -mesialSign * toothSpec.defaultTip * DEG2RAD))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -mesialSign * toothSpec.defaultRotation * DEG2RAD));

  const pivotLocal = new THREE.Vector3(0, pivotY, 0);
  const pivotShiftLocal = pivotLocal.clone().applyQuaternion(qBaseLocal)
    .sub(pivotLocal.clone().applyQuaternion(qTotalLocal));

  // World orientation
  const worldQuat = baseline.baseQuat.clone().multiply(qTotalLocal);

  // World CEJ position = baseline CEJ + clinical translations + pivot shift
  const worldPos = baseline.cejPos.clone()
    .addScaledVector(baseline.eMesial, netMesial)
    .addScaledVector(baseline.eBuccal, netBuccal)
    .addScaledVector(baseline.eOcclusal, netOcclusal)
    .add(pivotShiftLocal.applyQuaternion(baseline.baseQuat));

  return {
    position: worldPos,
    quaternion: worldQuat
  };
}

/**
 * Precompute baseline frames for all 32 teeth.
 */
export function buildBaselineFrames(): Record<string, BaselineFrame> {
  const frames: Record<string, BaselineFrame> = {};
  for (const spec of ALL_TEETH) {
    frames[spec.fdi] = computeBaselineToothFrame(spec);
  }
  return frames;
}
