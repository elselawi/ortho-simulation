/**
 * Procedural Parametric 3D Dental Anatomy Generator.
 *
 * Generates ultra-high-resolution, UV-mapped, anatomically distinct crowns and
 * unified multi-root furcation structures for all 32 permanent human teeth
 * in strict right-handed tooth-local space:
 *   +Y = occlusal/incisal (crown: 0 -> crownHeight)
 *   -Y = apical           (roots: 0 -> -rootLength)
 *   +Z = buccal/labial
 *   -Z = lingual/palatal
 *   +X = right-handed horizontal axis (mesial direction = mesialSign * +X)
 *
 * Custom vertex attributes:
 *   - `aEnamel` (vec4) on crowns:
 *       x = incisal translucency mask
 *       y = occlusal fissure/groove roughness mask
 *       z = labial/buccal perikymata normal mask
 *       w = cervical warm dentin undertone mask
 */

import * as THREE from 'three';
import type { ToothSpec } from '../constants/dentalData.ts';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Smooth 2D Gaussian helper for cusps, fossae, and ridges. */
function gauss2(x: number, z: number, cx: number, cz: number, sx: number, sz: number): number {
  const dx = x - cx;
  const dz = z - cz;
  return Math.exp(-(dx * dx * sx + dz * dz * sz));
}

/** Distance from point (px, pz) to line segment (ax, az)-(bx, bz). */
function distToSegment2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-8) return Math.hypot(px - ax, pz - az);
  const t = clamp(((px - ax) * vx + (pz - az) * vz) / lenSq, 0, 1);
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

/**
 * Shared anatomical CEJ cervical scallop curve used identically by crown base (v=0)
 * and root trunk collar (t=0) for a seamless, step-free cementoenamel transition.
 */
function evaluateCejScallopY(spec: ToothSpec, theta: number): number {
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const isAnterior =
    spec.type === 'incisor_central' ||
    spec.type === 'incisor_lateral' ||
    spec.type === 'incisor_lower' ||
    spec.type === 'canine';

  // Proximal CEJ curves coronally (stronger mesially than distally on anteriors);
  // labial/lingual CEJ dips apically.
  const amp = isAnterior ? 0.105 : spec.type.startsWith('premolar') ? 0.055 : 0.04;
  const labialDip = st > 0 ? 0.012 * st * st : 0.008 * st * st;
  return (amp * ct * ct - labialDip) * spec.crownHeight;
}

/**
 * Compute occlusal/incisal relief height modulation & enamel developmental groove depth
 * for a given normalized crown coordinate (nx, nz in [-1, 1], with mesialSign).
 */
function sampleOcclusalSurface(
  spec: ToothSpec,
  nx: number,
  nz: number,
  mesialSign: number
): { height: number; groove: number } {
  const { type, defaultTip, mesiodistal, crownHeight, position } = spec;
  // mx > 0 means mesial side, mx < 0 means distal side
  const mx = nx * mesialSign;

  // Compensate incisal plane for mesial crown tip so central incisal edges stay level across midline
  const tipSlope = (Math.tan((defaultTip * Math.PI) / 180) * (mesiodistal * 0.5)) / crownHeight;

  if (type === 'incisor_central') {
    // Crisp, tip-compensated horizontal incisal plane:
    // minimal V-notch mesioincisal embrasure (50% connector), softly rounded distoincisal corner (40% connector)
    const tipComp = mx * tipSlope * 0.96;
    const mesialEmbrasure = mx > 0.78 ? 0.022 * Math.pow((mx - 0.78) / 0.22, 1.9) : 0;
    const distalEmbrasure = mx < -0.54 ? 0.064 * Math.pow((-mx - 0.54) / 0.46, 1.85) : 0;
    // Softly beveled labio-incisal & linguo-incisal transitions (never razor-thin or blocky)
    const edgeCurve = -0.024 * (nz - 0.16) * (nz - 0.16);
    // Delicate natural 3-mamelon incisal contour
    const mamelon = 0.0055 * Math.cos(nx * Math.PI * 3.0) * (1 - Math.abs(nz) * 0.55);
    const height = 1.0 + tipComp - mesialEmbrasure - distalEmbrasure + edgeCurve + mamelon;
    return { height, groove: 0 };
  }

  if (type === 'incisor_lateral') {
    // Upper lateral incisor: softly rounded distoincisal corner opening the 12-13 embrasure gracefully
    const tipComp = mx * tipSlope * 0.92;
    const mesialEmbrasure = mx > 0.65 ? 0.042 * Math.pow((mx - 0.65) / 0.35, 1.85) : 0;
    const distalEmbrasure = mx < -0.30 ? 0.118 * Math.pow((-mx - 0.30) / 0.70, 1.72) : 0;
    const edgeCurve = -0.028 * (nz - 0.16) * (nz - 0.16);
    const mamelon = 0.003 * Math.cos(nx * Math.PI * 2.8) * (1 - Math.abs(nz) * 0.5);
    const height = 1.0 + tipComp - mesialEmbrasure - distalEmbrasure + edgeCurve + mamelon;
    return { height, groove: 0 };
  }

  if (type === 'incisor_lower') {
    // Lower incisor: crisp symmetrical chisel edge with gentle mesial/distal embrasures
    const tipComp = mx * tipSlope * 0.92;
    const mesialEmbrasure = mx > 0.72 ? 0.022 * Math.pow((mx - 0.72) / 0.28, 1.9) : 0;
    const distalEmbrasure = mx < -0.66 ? 0.028 * Math.pow((-mx - 0.66) / 0.34, 1.9) : 0;
    // Slight linguo-incisal functional bevel
    const edgeCurve = -0.026 * (nz - 0.12) * (nz - 0.12) - 0.012 * Math.max(0, -nz);
    const height = 1.0 + tipComp - mesialEmbrasure - distalEmbrasure + edgeCurve;
    return { height, groove: 0 };
  }

  if (type === 'canine') {
    // Pentagonal spade-shaped canine cusp ridge:
    // Cusp tip slightly mesial of midline (mx ~ +0.09); shorter mesial slope, longer steeper distal slope
    const isLower = spec.arch === 'lower';
    const tipComp = mx * tipSlope * 0.68;
    const tipMx = isLower ? 0.07 : 0.09;
    const dMesial = Math.max(0, mx - tipMx);
    const dDistal = Math.max(0, tipMx - mx);
    const slopeDrop =
      dMesial > 0
        ? (isLower ? 0.155 : 0.185) * Math.pow(dMesial / (1.0 - tipMx), 1.38)
        : (isLower ? 0.225 : 0.265) * Math.pow(dDistal / (1.0 + tipMx), 1.32);
    const bladeBevel = -0.042 * (nz - 0.15) * (nz - 0.15);
    const height = 1.032 + tipComp - slopeDrop + bladeBevel;
    return { height, groove: 0 };
  }

  if (type === 'premolar_first' || type === 'premolar_second' || type === 'premolar_lower') {
    const isLowerFirst = type === 'premolar_lower' && position === 4;
    const isLowerSecond = type === 'premolar_lower' && position === 5;

    // Sculpted buccal (+Z) and palatal/lingual (-Z) cusps
    const buccalPeak = gauss2(mx, nz, 0.04, 0.56, 3.0, 5.8);
    const lingualPeak = gauss2(mx, nz, -0.04, -0.54, 3.2, 6.0);

    // Buccal & lingual triangular ridges sloping cleanly toward central developmental groove
    const dBuccRidge = distToSegment2D(mx, nz, 0.04, 0.56, 0.02, 0.06);
    const dLingRidge = distToSegment2D(mx, nz, -0.04, -0.54, -0.02, -0.06);
    const triRidges =
      0.085 * Math.exp(-dBuccRidge * dBuccRidge * 18.0) +
      (isLowerFirst ? 0.045 : 0.068) * Math.exp(-dLingRidge * dLingRidge * 18.0);

    // Raised mesial & distal marginal ridges framing the occlusal table
    const marginalRidge =
      0.115 * Math.pow(smoothstep(0.42, 0.88, Math.abs(mx)), 1.6) * Math.exp(-nz * nz * 2.4);

    // Crisp central developmental groove + mesial & distal triangular fossae & pits
    const dCentral = distToSegment2D(mx, nz, -0.62, -0.02, 0.62, -0.02);
    const centralGroove = Math.exp(-dCentral * dCentral * 78.0);

    // Supplemental mesiobuccal/distobuccal triangular fossa grooves
    const mesialFossa = gauss2(mx, nz, 0.54, -0.02, 20.0, 14.0);
    const distalFossa = gauss2(mx, nz, -0.54, -0.02, 20.0, 14.0);
    // Lower 2nd premolar subtle lingual Y-groove
    const lingGroove = isLowerSecond
      ? Math.exp(-Math.pow(distToSegment2D(mx, nz, 0.0, -0.02, -0.06, -0.62), 2) * 85.0) * 0.72
      : 0;

    const groove = clamp(
      Math.max(centralGroove, lingGroove, (mesialFossa + distalFossa) * 0.88),
      0,
      1
    );

    const bHeight = 0.24 * buccalPeak;
    const lHeight = (isLowerFirst ? 0.13 : isLowerSecond ? 0.19 : 0.195) * lingualPeak;
    const height = 0.84 + bHeight + lHeight + triRidges + marginalRidge - 0.155 * groove;
    return { height, groove };
  }

  // Molars: sculpted anatomical cusps, triangular ridges, oblique ridge / Y-5 pattern, fossae & pits
  const isLowerFirst = type === 'molar_lower_first';
  const isUpper = type === 'molar_first' || type === 'molar_second' || type === 'molar_third';

  if (isUpper) {
    const isFirst = type === 'molar_first';
    // 4 anatomical cusps: MP (largest), MB, DB, DP (smallest on 2nd/3rd)
    const cusps = [
      { x: 0.48, z: 0.54, h: 0.22, sx: 4.4, sz: 5.2, tx: 0.12, tz: 0.08 }, // MB
      { x: -0.44, z: 0.50, h: 0.19, sx: 4.8, sz: 5.2, tx: -0.10, tz: 0.04 }, // DB
      { x: 0.34, z: -0.50, h: 0.24, sx: 3.6, sz: 4.5, tx: 0.04, tz: -0.04 }, // MP
      { x: -0.48, z: -0.46, h: isFirst ? 0.165 : 0.125, sx: 5.4, sz: 5.4, tx: -0.32, tz: -0.16 } // DP
    ];

    let cuspSum = 0;
    let ridgeSum = 0;
    for (const c of cusps) {
      cuspSum += c.h * gauss2(mx, nz, c.x, c.z, c.sx, c.sz);
      const dR = distToSegment2D(mx, nz, c.x, c.z, c.tx, c.tz);
      ridgeSum += 0.055 * Math.exp(-dR * dR * 24.0);
    }

    // Unmistakable anatomical oblique ridge connecting MP (0.34, -0.50) to DB (-0.44, 0.50)
    const dOblique = distToSegment2D(mx, nz, 0.34, -0.50, -0.44, 0.50);
    const obliqueRidge = (isFirst ? 0.095 : 0.068) * Math.exp(-dOblique * dOblique * 22.0);

    // Raised mesial & distal marginal ridges
    const marginalRidge =
      0.105 * Math.pow(smoothstep(0.56, 0.90, Math.abs(mx)), 1.5) * Math.exp(-nz * nz * 2.2);

    // Crisp developmental grooves: central, buccal, distal-oblique, plus central pit & triangular fossae
    const dCentral = distToSegment2D(mx, nz, 0.64, 0.04, -0.12, 0.02);
    const dBuccal = distToSegment2D(mx, nz, 0.05, 0.04, 0.02, 0.78);
    const dDistOblique = distToSegment2D(mx, nz, -0.62, -0.04, -0.14, -0.72);
    const centralPit = gauss2(mx, nz, 0.08, 0.04, 24.0, 24.0);
    const mesialFossa = gauss2(mx, nz, 0.58, 0.05, 22.0, 16.0);
    const distalFossa = gauss2(mx, nz, -0.54, -0.08, 22.0, 16.0);

    const rawGroove = Math.max(
      Math.exp(-dCentral * dCentral * 82.0),
      Math.exp(-dBuccal * dBuccal * 85.0) * 0.95,
      Math.exp(-dDistOblique * dDistOblique * 78.0) * 0.9,
      centralPit * 0.95,
      mesialFossa * 0.8,
      distalFossa * 0.8
    );
    // Oblique ridge bridges cleanly across the groove without being cut flat
    const groove = clamp(rawGroove - obliqueRidge * 4.5, 0, 1);

    const height = 0.81 + cuspSum + ridgeSum + obliqueRidge + marginalRidge - 0.165 * groove;
    return { height, groove };
  }

  if (isLowerFirst) {
    // 5-cusp mandibular 1st molar with authentic Y-5 groove pattern
    const cusps = [
      { x: 0.52, z: 0.52, h: 0.21, sx: 4.5, sz: 5.4, tx: 0.26, tz: 0.08 }, // MB
      { x: -0.04, z: 0.55, h: 0.20, sx: 5.0, sz: 5.4, tx: -0.02, tz: 0.04 }, // DB
      { x: -0.60, z: 0.34, h: 0.155, sx: 6.2, sz: 6.2, tx: -0.34, tz: 0.04 }, // Distal
      { x: 0.46, z: -0.52, h: 0.225, sx: 4.4, sz: 5.2, tx: 0.22, tz: -0.08 }, // ML (taller, sharper)
      { x: -0.44, z: -0.52, h: 0.205, sx: 4.4, sz: 5.2, tx: -0.22, tz: -0.08 } // DL
    ];

    let cuspSum = 0;
    let ridgeSum = 0;
    for (const c of cusps) {
      cuspSum += c.h * gauss2(mx, nz, c.x, c.z, c.sx, c.sz);
      const dR = distToSegment2D(mx, nz, c.x, c.z, c.tx, c.tz);
      ridgeSum += 0.052 * Math.exp(-dR * dR * 25.0);
    }

    const marginalRidge =
      0.105 * Math.pow(smoothstep(0.60, 0.92, Math.abs(mx)), 1.5) * Math.exp(-nz * nz * 2.2);

    // Authentic Y-5 developmental grooves:
    // Zigzag central groove + mesiobuccal groove (receives U6 MB cusp!) + distobuccal groove + lingual groove
    const dCentral1 = distToSegment2D(mx, nz, 0.66, 0.0, 0.16, 0.03);
    const dCentral2 = distToSegment2D(mx, nz, 0.16, 0.03, -0.28, -0.04);
    const dCentral3 = distToSegment2D(mx, nz, -0.28, -0.04, -0.66, 0.02);
    const dMBGroove = distToSegment2D(mx, nz, 0.22, 0.02, 0.24, 0.80); // mesiobuccal groove
    const dDBGroove = distToSegment2D(mx, nz, -0.30, -0.02, -0.38, 0.76); // distobuccal groove
    const dLingGroove = distToSegment2D(mx, nz, 0.0, 0.0, 0.0, -0.78); // lingual groove

    const centralFossa = gauss2(mx, nz, 0.0, 0.0, 20.0, 20.0);
    const mesialFossa = gauss2(mx, nz, 0.60, 0.0, 24.0, 18.0);
    const distalFossa = gauss2(mx, nz, -0.60, 0.0, 24.0, 18.0);

    const groove = clamp(
      Math.max(
        Math.exp(-dCentral1 * dCentral1 * 88.0),
        Math.exp(-dCentral2 * dCentral2 * 88.0),
        Math.exp(-dCentral3 * dCentral3 * 88.0),
        Math.exp(-dMBGroove * dMBGroove * 85.0),
        Math.exp(-dDBGroove * dDBGroove * 82.0) * 0.9,
        Math.exp(-dLingGroove * dLingGroove * 85.0) * 0.95,
        centralFossa * 0.95,
        mesialFossa * 0.82,
        distalFossa * 0.82
      ),
      0,
      1
    );

    const height = 0.81 + cuspSum + ridgeSum + marginalRidge - 0.168 * groove;
    return { height, groove };
  }

  // Lower 2nd & 3rd molars: 4-cusp cruciate (+) pattern
  const cusps = [
    { x: 0.46, z: 0.52, h: 0.205, sx: 4.5, sz: 5.0, tx: 0.18, tz: 0.10 },
    { x: -0.46, z: 0.52, h: 0.195, sx: 4.5, sz: 5.0, tx: -0.18, tz: 0.10 },
    { x: 0.46, z: -0.52, h: 0.215, sx: 4.5, sz: 5.0, tx: 0.18, tz: -0.10 },
    { x: -0.46, z: -0.52, h: 0.20, sx: 4.5, sz: 5.0, tx: -0.18, tz: -0.10 }
  ];

  let cuspSum = 0;
  let ridgeSum = 0;
  for (const c of cusps) {
    cuspSum += c.h * gauss2(mx, nz, c.x, c.z, c.sx, c.sz);
    const dR = distToSegment2D(mx, nz, c.x, c.z, c.tx, c.tz);
    ridgeSum += 0.052 * Math.exp(-dR * dR * 24.0);
  }
  const marginalRidge =
    0.10 * Math.pow(smoothstep(0.58, 0.90, Math.abs(mx)), 1.5) * Math.exp(-nz * nz * 2.2);

  const dMD = distToSegment2D(mx, nz, -0.66, 0.0, 0.66, 0.0);
  const dBL = distToSegment2D(mx, nz, 0.0, -0.76, 0.0, 0.76);
  const centralPit = gauss2(mx, nz, 0.0, 0.0, 22.0, 22.0);
  const groove = clamp(
    Math.max(Math.exp(-dMD * dMD * 85.0), Math.exp(-dBL * dBL * 85.0), centralPit * 0.95),
    0,
    1
  );

  const height = 0.815 + cuspSum + ridgeSum + marginalRidge - 0.16 * groove;
  return { height, groove };
}

/**
 * Evaluate the cross-sectional profile of a tooth crown at height fraction v in [0, 1]
 * and circumference angle theta in [0, 2*PI], where:
 *   cos(theta) -> X axis (mesial/distal)
 *   sin(theta) -> Z axis (+sin = buccal/labial, -sin = lingual/palatal)
 */
export function evaluateCrownPoint(
  spec: ToothSpec,
  theta: number,
  v: number,
  mesialSign: number
): THREE.Vector3 {
  const { type, mesiodistal, labiolingual, crownHeight, arch } = spec;
  const halfW = mesiodistal * 0.5;
  const halfD = labiolingual * 0.5;

  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const mx = ct * mesialSign; // > 0 mesial, < 0 distal

  const isMolar = type.startsWith('molar');
  const isPremolar = type.startsWith('premolar');

  // Defined mesiofacial & distofacial transitional line angles (controls specular highlight width!)
  // Slightly crisper on labial face of incisors, rounder on palatal/lingual and premolars
  let superExp: number;
  if (isMolar) {
    superExp = 0.66;
  } else if (type === 'incisor_central') {
    superExp = st >= 0 ? 0.67 : 0.84;
  } else if (type === 'incisor_lateral') {
    superExp = st >= 0 ? 0.78 : 0.88;
  } else if (type === 'incisor_lower') {
    superExp = st >= 0 ? 0.72 : 0.84;
  } else if (type === 'canine') {
    superExp = st >= 0 ? 0.77 : 0.88;
  } else {
    superExp = 0.80;
  }

  const sx = Math.sign(ct) * Math.pow(Math.abs(ct), superExp);
  const sz = Math.sign(st) * Math.pow(Math.abs(st), superExp);

  let widthScale = 1.0;
  let depthScale = 1.0;
  let labialShift = 0.0;
  let rhomboidSkewX = 0.0;

  if (type === 'incisor_central' || type === 'incisor_lateral' || type === 'incisor_lower') {
    const isLateral = type === 'incisor_lateral';
    const isLower = type === 'incisor_lower';

    // Aesthetic 50-40-30 connectors & incisal/gingival embrasures:
    // - Central mesial (11-21): 50% connector spanning v ~ 0.43 -> 0.93, crisp minimal V-notch above 0.93
    // - Central distal / Lateral mesial (11-12): 40% connector spanning v ~ 0.48 -> 0.87
    // - Lateral distal (12-13): 30% connector spanning v ~ 0.50 -> 0.79, graceful rounded corner
    const neckW = isLateral ? 0.70 : isLower ? 0.72 : 0.75;
    if (mx >= 0) {
      const mPeak = isLateral ? 0.49 : isLower ? 0.47 : 0.43;
      const mesialWiden = neckW + (1.012 - neckW) * Math.sin(Math.min(1, v / mPeak) * Math.PI * 0.5);
      const mesialCorner = smoothstep(isLateral ? 0.88 : 0.93, 1.0, v) * (isLateral ? 0.055 : 0.022) * mx;
      widthScale = mesialWiden - mesialCorner;
    } else {
      const distPeak = isLateral ? 0.53 : isLower ? 0.49 : 0.50;
      const distWiden = neckW + (1.012 - neckW) * Math.sin(Math.min(1, v / distPeak) * Math.PI * 0.5);
      const distRoundStart = isLateral ? 0.76 : isLower ? 0.88 : 0.86;
      const distRound =
        smoothstep(distRoundStart, 1.0, v) * (isLateral ? 0.138 : isLower ? 0.036 : 0.068) * -mx;
      widthScale = distWiden - distRound;
    }

    // Lingual convergence: opens palatal/lingual embrasures wider than labial embrasures
    // and positions proximal contacts slightly labial of center!
    if (st < 0) {
      const convAmt = isLateral ? 0.12 : isLower ? 0.10 : 0.095;
      widthScale *= 1.0 - convAmt * Math.pow(-st, 1.2) * (0.55 + 0.45 * v);
    }

    // Plump cervical height of contour (v ~ 0.22-0.26) + lingual cingulum -> realistic ~1.12-1.26 mm incisal edge
    const cingulum = 0.95 + 0.12 * Math.exp(-((v - 0.23) ** 2) * 19.0);
    const incisalThin = 1.0 - 0.835 * Math.pow(v, 1.38);
    const minEdgeRatio = isLower ? 0.182 : isLateral ? 0.182 : 0.172; // ~1.10-1.24 mm incisal edge
    depthScale = Math.max(minEdgeRatio, cingulum * incisalThin);

    // Incisal edge sits slightly labial of root axis
    labialShift = halfD * 0.22 * Math.pow(v, 1.22);

    // Sculpted lingual anatomy:
    // Prominent smooth cingulum (slightly distal on upper central) + concave lingual fossa
    // framed by crisp mesial & distal marginal ridges!
    if (st < 0) {
      const cingBias = type === 'incisor_central' ? -0.10 : 0.0;
      const cingBump =
        (isLower ? 0.045 : 0.11) *
        Math.exp(-((v - 0.22) ** 2) * 26.0) *
        Math.exp(-((mx - cingBias) ** 2) * 3.0);
      depthScale += cingBump * -st;

      // Concave lingual fossa between marginal ridges (|ct| < 0.68)
      const fossaDepth = isLower ? 0.18 : isLateral ? 0.30 : 0.31;
      const fossaHoriz = Math.max(0, 1.0 - Math.pow(Math.abs(ct) / 0.72, 2.2));
      const fossaVert = smoothstep(0.28, 0.52, v) * smoothstep(0.98, 0.76, v);
      labialShift += halfD * fossaDepth * fossaHoriz * fossaVert * -st;

      // Crisp raised mesial & distal marginal ridges along lingual borders (|ct| ~ 0.72..0.94)
      if (!isLower) {
        const ridgeMask =
          Math.exp(-((Math.abs(ct) - 0.80) ** 2) * 34.0) *
          smoothstep(0.26, 0.45, v) *
          smoothstep(0.98, 0.84, v);
        depthScale += 0.055 * ridgeMask * -st;
      }
    }

    // Labial 3-plane contour + delicate 3-lobe developmental depressions + transitional line angle framing
    if (st > 0) {
      // Cervical height of contour & gentle convex middle third
      const cervicalContour = 0.048 * Math.exp(-((v - 0.25) ** 2) * 16.0) * (1 - 0.28 * ct * ct);
      const midBelly = 0.028 * Math.sin(v * Math.PI * 0.86) * (1 - 0.32 * ct * ct);
      // Two delicate vertical developmental depressions separating mesial/middle/distal lobes
      const grooveStrength = isLower ? 0.012 : isLateral ? 0.018 : 0.024;
      const devGroove =
        -grooveStrength *
        (Math.exp(-((ct - 0.34) ** 2) * 36.0) + Math.exp(-((ct + 0.34) ** 2) * 36.0)) *
        smoothstep(0.22, 0.56, v) *
        smoothstep(0.98, 0.78, v);
      // Crisp transitional line angle slight highlight catch at |ct| ~ 0.66
      const lineAngle =
        (isLower ? 0.008 : 0.014) *
        Math.exp(-((Math.abs(ct) - 0.68) ** 2) * 28.0) *
        smoothstep(0.18, 0.50, v) *
        smoothstep(0.98, 0.82, v);
      depthScale += (cervicalContour + midBelly + devGroove + lineAngle) * st;
    }
  } else if (type === 'canine') {
    const isLower = arch === 'lower';
    // Pentagonal labial silhouette:
    // Mesial contact high (v ~ 0.68), distal contact lower (v ~ 0.54)
    const contactPeakV = mx >= 0 ? 0.68 : 0.54;
    const widen = 0.72 + 0.295 * Math.sin(Math.min(1, v / contactPeakV) * Math.PI * 0.5);
    const cuspSlopeT = smoothstep(contactPeakV, 1.0, v);
    widthScale = widen * (1.0 - (mx >= 0 ? 0.22 : 0.27) * Math.pow(cuspSlopeT, 1.28));

    // Natural lingual convergence
    if (st < 0) {
      widthScale *= 1.0 - 0.13 * Math.pow(-st, 1.2) * (0.5 + 0.5 * v);
    }

    // Anterior wedge profile: plump cervical cingulum -> sculpted labial cusp ridge
    const cingulum = 0.96 + 0.13 * Math.exp(-((v - 0.23) ** 2) * 19.0);
    const bladeThin = 1.0 - 0.75 * Math.pow(v, 1.44);
    depthScale = Math.max(0.185, cingulum * bladeThin);

    // Distinct vertical labial ridge (middle developmental lobe) dividing mesial & distal planes!
    if (st > 0) {
      const ridgePos = isLower ? 0.05 : 0.07;
      const midLobe =
        (isLower ? 0.095 : 0.135) *
        Math.exp(-((mx - ridgePos) ** 2) * 4.4) *
        Math.sin(v * Math.PI * 0.92);
      // Flanking subtle mesial/distal labial depressions accentuate the canine prominence
      const flankDep =
        -0.024 *
        (Math.exp(-((mx - 0.45) ** 2) * 26.0) + Math.exp(-((mx + 0.36) ** 2) * 24.0)) *
        smoothstep(0.24, 0.75, v);
      depthScale += (midLobe + flankDep) * st;
    }

    // Lingual ridge separating shallow mesial & distal lingual fossae + marginal ridges
    labialShift = halfD * 0.20 * Math.pow(v, 1.2);
    if (st < 0) {
      const fossa = smoothstep(0.28, 0.56, v) * smoothstep(0.98, 0.76, v) * (1 - 0.55 * ct * ct);
      const lingRidge = 0.56 * Math.exp(-((mx - 0.04) ** 2) * 11.0);
      labialShift += halfD * (isLower ? 0.16 : 0.25) * fossa * (1 - lingRidge) * -st;

      const cingBump = (isLower ? 0.05 : 0.10) * Math.exp(-((v - 0.22) ** 2) * 24.0);
      const margRidge =
        0.045 *
        Math.exp(-((Math.abs(ct) - 0.78) ** 2) * 30.0) *
        smoothstep(0.28, 0.50, v) *
        smoothstep(0.96, 0.80, v);
      depthScale += (cingBump + margRidge) * -st;
    }
  } else if (isPremolar) {
    // Cervical constriction -> broad height of contour (v ~ 0.35-0.45) -> occlusal table taper
    widthScale = 0.76 + 0.255 * Math.sin(Math.pow(v, 0.74) * Math.PI * 0.74);
    depthScale = 0.78 + 0.235 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.74);

    // Natural lingual convergence (narrower palatally/lingually for open lingual embrasures)
    if (st < 0) {
      widthScale *= 1.0 - 0.13 * Math.pow(-st, 1.25);
    }

    // Prominent buccal developmental ridge + subtle mesial cervical depression on upper 1st premolar
    if (st > 0) {
      depthScale += 0.065 * Math.exp(-ct * ct * 4.5) * Math.sin(v * Math.PI * 0.90) * st;
    }
    if (type === 'premolar_first' && mx > 0.55) {
      // Classic canine fossa mesial cervical depression on upper 1st premolar
      widthScale -= 0.045 * smoothstep(0.55, 0.98, mx) * smoothstep(0.45, 0.05, v) * (1 - Math.abs(st) * 0.6);
    }
  } else {
    // Molars: stout cervical neck -> prominent buccal/lingual height of contour -> sculpted occlusal perimeter
    const isUpperMolar = type === 'molar_first' || type === 'molar_second' || type === 'molar_third';
    const isLowerFirst = type === 'molar_lower_first';

    widthScale = 0.81 + 0.205 * Math.sin(Math.pow(v, 0.74) * Math.PI * 0.72);
    depthScale = 0.83 + 0.185 * Math.sin(Math.pow(v, 0.74) * Math.PI * 0.72);

    if (isUpperMolar) {
      // Rhomboidal occlusal outline: acute MB & DL angles, obtuse DB & ML angles
      rhomboidSkewX = mesialSign * 0.075 * halfW * sz * smoothstep(0.18, 0.85, v);
      // Upper 2nd & 3rd molars taper distally (heart-rhomboid contour)
      if (type !== 'molar_first' && mx < 0) {
        depthScale *= 1.0 - 0.08 * -mx * smoothstep(0.25, 0.9, v);
      }
      // Subtle Cusp of Carabelli eminence on mesiopalatal flank of upper 1st molar
      if (type === 'molar_first' && mx > 0.1 && st < -0.2) {
        const carabelli =
          0.055 *
          Math.exp(-((mx - 0.42) ** 2) * 14.0) *
          Math.exp(-((st + 0.78) ** 2) * 10.0) *
          smoothstep(0.28, 0.62, v) *
          smoothstep(0.95, 0.76, v);
        depthScale += carabelli;
      }
      // Buccal developmental groove notch between MB & DB cusps
      if (st > 0.35) {
        depthScale -= 0.055 * Math.exp(-((mx - 0.04) ** 2) * 26.0) * smoothstep(0.28, 0.92, v) * st;
      }
      // Palatal groove notch between MP & DP cusps
      if (st < -0.35) {
        depthScale -= 0.04 * Math.exp(-((mx + 0.14) ** 2) * 28.0) * smoothstep(0.32, 0.92, v) * -st;
      }
    } else if (isLowerFirst) {
      // Lower 1st molar: slight lingual convergence + TWO buccal developmental wall grooves (MB & DB)
      if (st < 0) {
        widthScale *= 1.0 - 0.065 * Math.pow(-st, 1.3);
      }
      if (st > 0.35) {
        const mbGrooveWall = Math.exp(-((mx - 0.22) ** 2) * 32.0);
        const dbGrooveWall = Math.exp(-((mx + 0.32) ** 2) * 36.0) * 0.78;
        depthScale -= 0.052 * (mbGrooveWall + dbGrooveWall) * smoothstep(0.28, 0.92, v) * st;
      }
      if (st < -0.35) {
        depthScale -= 0.042 * Math.exp(-(mx * mx) * 28.0) * smoothstep(0.34, 0.92, v) * -st;
      }
    } else {
      // Lower 2nd/3rd molars: cruciate buccal & lingual wall grooves
      if (st < 0) {
        widthScale *= 1.0 - 0.055 * Math.pow(-st, 1.3);
      }
      if (st > 0.35) {
        depthScale -= 0.048 * Math.exp(-(mx * mx) * 26.0) * smoothstep(0.28, 0.92, v) * st;
      }
      if (st < -0.35) {
        depthScale -= 0.04 * Math.exp(-(mx * mx) * 26.0) * smoothstep(0.32, 0.92, v) * -st;
      }
    }
  }

  // Smooth cervical enamel bevel at the very CEJ collar (v = 0..0.05) so enamel flows onto root cementum
  const cejTaper = 0.965 + 0.035 * smoothstep(0.0, 0.055, v);
  const x = sx * halfW * widthScale * cejTaper + rhomboidSkewX;
  const z = sz * halfD * depthScale * cejTaper + labialShift;

  // Height y with seamless anatomical CEJ cervical line scallop
  const cejScallop = evaluateCejScallopY(spec, theta) * (1 - v);
  let y = v * crownHeight + cejScallop;

  // Modulate upper rim near v=1 to match sculpted occlusal/incisal silhouette smoothly
  const rimStart = type === 'canine' ? 0.50 : 0.68;
  if (v > rimStart) {
    const rimBlend = smoothstep(rimStart, 1.0, v);
    const { height } = sampleOcclusalSurface(spec, ct * 0.92, st * 0.92, mesialSign);
    y = y * (1 - rimBlend) + height * crownHeight * rimBlend;
  }

  return new THREE.Vector3(x, y, z);
}

/**
 * Query exact labial/buccal surface position & outward normal for placing brackets,
 * molar tubes, buccal buttons, or lingual buttons flush against the crown enamel.
 */
export function getToothSurfacePoint(
  spec: ToothSpec,
  side: 'buccal' | 'lingual' | 'palatal' = 'buccal',
  vRatio: number | null = null,
  mesialSign = 1
) {
  const v = vRatio !== null ? vRatio : spec.faRatio;
  const theta = side === 'lingual' || side === 'palatal' ? -Math.PI / 2 : Math.PI / 2;

  const p = evaluateCrownPoint(spec, theta, v, mesialSign);
  const pV = evaluateCrownPoint(spec, theta, clamp(v + 0.03, 0, 0.98), mesialSign);
  const pT = evaluateCrownPoint(spec, theta + 0.04, v, mesialSign);

  const dV = pV.clone().sub(p);
  const dT = pT.clone().sub(p);
  const expectedDir = new THREE.Vector3(0, 0, side === 'lingual' || side === 'palatal' ? -1 : 1);
  const normal = new THREE.Vector3().crossVectors(dV, dT).normalize();
  if (normal.dot(expectedDir) < 0) normal.negate();

  return { position: p, normal };
}

/**
 * Build a complete watertight, UV-mapped, vertex-colored crown BufferGeometry for a given tooth spec.
 */
export function createCrownGeometry(spec: ToothSpec, mesialSign = 1): THREE.BufferGeometry {
  const radialSegs = 72;
  const heightSegs = 28;
  const capRings = 14;

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const enamelMasks: number[] = [];
  const indices: number[] = [];

  // Natural Vita A1/A2 clinical enamel vertex palette (rich sculptural tonal range, never flat white!):
  // Warm cervical dentin-ivory -> creamy pearl body -> subtle opalescent blue-pearl incisal band -> delicate warm halo
  const colCervical = new THREE.Color(0xdcc7a1);
  const colBody = new THREE.Color(0xf1eadc);
  const colIncisal = new THREE.Color(0xf5f2ea);
  const colOpalescent = new THREE.Color(0xdbe3ee);
  const colHalo = new THREE.Color(0xf6f1e4);
  const colGroove = new THREE.Color(0xb8a686);
  const colInterprox = new THREE.Color(0xd9ceb8);
  const colLingFossa = new THREE.Color(0xe6dece);
  const tmpColor = new THREE.Color();

  const isAnterior =
    spec.type === 'incisor_central' ||
    spec.type === 'incisor_lateral' ||
    spec.type === 'incisor_lower' ||
    spec.type === 'canine';

  // Approximate circumference in mm for physically uniform UV scaling across all tooth sizes
  const approxCirc = Math.PI * (spec.mesiodistal + spec.labiolingual) * 0.5;
  const uvScale = 0.12; // ~8.3 mm per UV tile

  const rowStride = radialSegs + 1;

  // 1) Lateral crown wall rings (v = 0 .. 1)
  for (let iv = 0; iv <= heightSegs; iv++) {
    const v = iv / heightSegs;
    for (let iu = 0; iu <= radialSegs; iu++) {
      const uFrac = iu / radialSegs;
      const theta = uFrac * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const pt = evaluateCrownPoint(spec, theta, v, mesialSign);
      positions.push(pt.x, pt.y, pt.z);

      // Uniform physical-scale UV so horizontal perikymata wrap seamlessly with accurate spacing
      uvs.push(uFrac * approxCirc * uvScale, pt.y * uvScale);

      // Natural cervical-to-incisal enamel color gradient
      if (v < 0.36) {
        tmpColor.lerpColors(colCervical, colBody, smoothstep(0.0, 0.36, v));
      } else {
        tmpColor.lerpColors(colBody, colIncisal, smoothstep(0.36, 0.85, v));
      }

      // Opalescent incisal translucency band right below the incisal edge + subtle warm halo at very tip
      let incisalTransMask = 0;
      if (isAnterior && v > 0.72) {
        const opalBand = smoothstep(0.72, 0.90, v) * (1.0 - 0.45 * smoothstep(0.95, 1.0, v));
        tmpColor.lerp(colOpalescent, opalBand * 0.34);
        const haloBand = smoothstep(0.94, 1.0, v);
        tmpColor.lerp(colHalo, haloBand * 0.28);
        incisalTransMask = smoothstep(0.70, 0.96, v);
      }

      // Subtle interproximal ambient occlusion & cervical sulcus darkening for crisp tooth separation
      const interproxMask = Math.pow(Math.abs(ct), 2.8) * smoothstep(0.90, 0.12, v);
      if (interproxMask > 0.01) {
        tmpColor.lerp(colInterprox, interproxMask * 0.40);
      }
      // Subtle darkening inside lingual fossa of anteriors for sculptural palatal depth
      if (isAnterior && st < -0.25 && v > 0.30 && v < 0.86) {
        const fMask = (-st - 0.25) * (1 - ct * ct) * smoothstep(0.30, 0.55, v) * smoothstep(0.88, 0.72, v);
        tmpColor.lerp(colLingFossa, clamp(fMask * 0.45, 0, 0.35));
      }

      // Very subtle labial 3-lobe shading highlight/depth on incisors
      if (isAnterior && st > 0.35 && v > 0.25 && v < 0.88) {
        const grooveShade =
          (Math.exp(-((ct - 0.34) ** 2) * 32.0) + Math.exp(-((ct + 0.34) ** 2) * 32.0)) *
          st *
          smoothstep(0.25, 0.55, v) *
          smoothstep(0.92, 0.75, v);
        tmpColor.offsetHSL(0, 0, -grooveShade * 0.018);
      }

      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);

      // Enamel material masks:
      // x = incisal translucency, y = groove roughness, z = perikymata labial strength, w = cervical dentin warmth
      const perikymataMask =
        smoothstep(0.05, 0.22, v) *
        smoothstep(0.94, 0.65, v) *
        (0.35 + 0.65 * clamp(st, 0, 1));
      const cervicalMask = smoothstep(0.42, 0.0, v);
      enamelMasks.push(incisalTransMask, 0.0, perikymataMask, cervicalMask);
    }
  }

  for (let iv = 0; iv < heightSegs; iv++) {
    for (let iu = 0; iu < radialSegs; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = (iv + 1) * rowStride + iu;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // 2) Sculpted Occlusal / Incisal Cap (concentric rings shrinking from perimeter r=1 to center r=0)
  const rimStartRow = heightSegs;
  const capBaseIndex = positions.length / 3;

  for (let ir = 1; ir <= capRings; ir++) {
    const r = 1.0 - ir / capRings;
    for (let iu = 0; iu <= radialSegs; iu++) {
      const theta = (iu / radialSegs) * Math.PI * 2;
      const rimPt = evaluateCrownPoint(spec, theta, 1.0, mesialSign);
      const rimOp = evaluateCrownPoint(spec, theta + Math.PI, 1.0, mesialSign);
      const cx = (rimPt.x + rimOp.x) * 0.5;
      const cz = (rimPt.z + rimOp.z) * 0.5;

      const x = cx + (rimPt.x - cx) * r;
      const z = cz + (rimPt.z - cz) * r;

      const nx = Math.cos(theta) * r;
      const nz = Math.sin(theta) * r;
      const { height, groove } = sampleOcclusalSurface(spec, nx, nz, mesialSign);

      const y = rimPt.y * Math.pow(r, 2.2) + height * spec.crownHeight * (1 - Math.pow(r, 2.2));
      positions.push(x, y, z);

      // Planar occlusal UVs
      uvs.push(0.5 + x * uvScale, 0.5 + z * uvScale);

      tmpColor.copy(colIncisal);
      if (isAnterior) {
        // Subtle warm halo at incisal crest fading into opalescent edge
        tmpColor.lerp(colHalo, 0.35 * (1 - r * 0.5));
        tmpColor.lerp(colOpalescent, 0.16 * r);
      } else {
        // Crisp warm anatomical pit/fissure shading so posterior occlusal anatomy reads clearly!
        tmpColor.lerp(colGroove, groove * 0.88);
        // Subtle warm ivory brightening on cusp tips & marginal ridges
        if (groove < 0.15) {
          tmpColor.lerp(colHalo, (0.15 - groove) * 1.4);
        }
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);

      const incTrans = isAnterior ? 0.65 * (0.4 + 0.6 * r) : 0.12 * (1 - groove);
      enamelMasks.push(incTrans, groove, 0.08 * r, 0.0);
    }
  }

  for (let ir = 0; ir < capRings; ir++) {
    const rowA = ir === 0 ? rimStartRow * rowStride : capBaseIndex + (ir - 1) * rowStride;
    const rowB = capBaseIndex + ir * rowStride;
    for (let iu = 0; iu < radialSegs; iu++) {
      const a = rowA + iu;
      const b = a + 1;
      const c = rowB + iu;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // 3) Close cervical bottom cleanly so crown is watertight
  const bottomCenterIdx = positions.length / 3;
  positions.push(0, 0.15, 0);
  colors.push(colCervical.r, colCervical.g, colCervical.b);
  uvs.push(0.5, 0.0);
  enamelMasks.push(0.0, 0.0, 0.0, 1.0);
  for (let iu = 0; iu < radialSegs; iu++) {
    indices.push(iu, iu + 1, bottomCenterIdx);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('aEnamel', new THREE.Float32BufferAttribute(enamelMasks, 4));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

// ---------------------------------------------------------------------------
// Unified Anatomical Root & Multi-Root Furcation Mesh Generator
// ---------------------------------------------------------------------------

interface RootMeshBuffers {
  positions: number[];
  colors: number[];
  uvs: number[];
  indices: number[];
}

const COL_ROOT_CEJ = new THREE.Color(0xdec89c);
const COL_ROOT_MID = new THREE.Color(0xd2b583);
const COL_ROOT_APEX = new THREE.Color(0xbf9b63);
const COL_ROOT_FURC = new THREE.Color(0xb48f5c);

function sampleRootColor(t: number, furcAO = 0): THREE.Color {
  const col = new THREE.Color();
  if (t < 0.5) {
    col.lerpColors(COL_ROOT_CEJ, COL_ROOT_MID, t * 2.0);
  } else {
    col.lerpColors(COL_ROOT_MID, COL_ROOT_APEX, (t - 0.5) * 2.0);
  }
  if (furcAO > 0.001) {
    col.lerp(COL_ROOT_FURC, clamp(furcAO, 0, 0.65));
  }
  return col;
}

/**
 * Evaluate exact CEJ collar ring point matching the crown base (shrunk 1.2% radially + tiny 0.12 mm
 * upward tuck inside crown base so there is zero visible gap, overhang, or z-fighting).
 */
function evaluateRootCejRingPoint(
  spec: ToothSpec,
  theta: number,
  mesialSign: number
): THREE.Vector3 {
  const p = evaluateCrownPoint(spec, theta, 0.0, mesialSign);
  return new THREE.Vector3(p.x * 0.988, p.y + 0.12, p.z * 0.988);
}

/**
 * Helper: append a smooth, tapered, fluted, distally-curving root branch continuing seamlessly
 * from an existing closed boundary ring of vertex indices (`startRing`, length = M, closed).
 */
function appendUnifiedRootBranch(
  buf: RootMeshBuffers,
  startRingIndices: number[],
  {
    endCenterX,
    endCenterZ,
    startY,
    endY,
    targetRx,
    targetRz,
    distalCurveX,
    fluteAxis, // 'x' = proximal mesial/distal flutes, 'z' = buccal/lingual flutes
    fluteDepth = 0.07,
    branchSegs = 16,
    apexDomeSegs = 4,
    tStart = 0.25
  }: {
    endCenterX: number;
    endCenterZ: number;
    startY: number;
    endY: number;
    targetRx: number;
    targetRz: number;
    distalCurveX: number;
    fluteAxis: 'x' | 'z';
    fluteDepth?: number;
    branchSegs?: number;
    apexDomeSegs?: number;
    tStart?: number;
  }
) {
  const M = startRingIndices.length;
  const startPts: THREE.Vector3[] = [];
  let sxSum = 0;
  let szSum = 0;
  for (let i = 0; i < M; i++) {
    const idx = startRingIndices[i] * 3;
    const v = new THREE.Vector3(buf.positions[idx], buf.positions[idx + 1], buf.positions[idx + 2]);
    startPts.push(v);
    sxSum += v.x;
    szSum += v.z;
  }
  const startCx = sxSum / M;
  const startCz = szSum / M;

  // Measure each boundary vertex's angle around branch centroid so morph into smooth ovoid cross-section has zero twist!
  const startAngles: number[] = [];
  for (let i = 0; i < M; i++) {
    startAngles.push(Math.atan2(startPts[i].z - startCz, startPts[i].x - startCx));
  }

  let prevRing = startRingIndices;
  const totalRings = branchSegs + apexDomeSegs;
  const branchLen = startY - endY;

  for (let ir = 1; ir <= totalRings; ir++) {
    const isApexDome = ir > branchSegs;
    const f = ir / branchSegs; // 0 -> 1 along main body, >1 inside rounded apex dome
    const fClamped = Math.min(1.0, f);
    const domeT = isApexDome ? (ir - branchSegs) / apexDomeSegs : 0; // 0 -> 1 across apex dome

    // Smooth vertical coordinate + gentle hemispherical dome at apex
    const apexDomeH = Math.min(0.65, Math.min(targetRx, targetRz) * 0.55);
    const y = isApexDome
      ? endY - Math.sin(domeT * Math.PI * 0.5) * apexDomeH
      : THREE.MathUtils.lerp(startY, endY, fClamped);

    // Smooth centerline divergence + natural distal curvature in the apical third!
    const divT = smoothstep(0.0, 0.85, fClamped);
    const cx =
      startCx +
      (endCenterX - startCx) * divT +
      distalCurveX * Math.pow(fClamped, 2.35);
    const cz = startCz + (endCenterZ - startCz) * divT;

    // Anatomical root taper (fuller cervical half, smooth organic taper into rounded apex dome)
    const bodyTaper = Math.pow(Math.max(0.14, 1.0 - 0.78 * Math.pow(fClamped, 1.38)), 0.76);
    const domeRadiusScale = isApexDome ? Math.cos(domeT * Math.PI * 0.48) : 1.0;
    const morphToOvoid = smoothstep(0.0, 0.38, fClamped);

    const curRing: number[] = [];
    const globalT = clamp(tStart + (1 - tStart) * (ir / totalRings), 0, 1);

    for (let i = 0; i < M; i++) {
      const a = startAngles[i];
      const ca = Math.cos(a);
      const sa = Math.sin(a);

      // Developmental longitudinal root depression (fluting) strongest in mid-root
      const fluteEnv = Math.sin(fClamped * Math.PI) * (isApexDome ? 1 - domeT : 1);
      const fluteVal =
        fluteAxis === 'x'
          ? -fluteDepth * Math.exp(-sa * sa * 14.0) * fluteEnv
          : -fluteDepth * Math.exp(-ca * ca * 14.0) * fluteEnv;

      // Target smooth ovoid-fluted point
      const ovoidX = cx + ca * targetRx * bodyTaper * (1 + fluteVal) * domeRadiusScale;
      const ovoidZ = cz + sa * targetRz * bodyTaper * (1 + fluteVal) * domeRadiusScale;

      // Interpolate smoothly from start saddle-loop shape into clean anatomical ovoid root
      const rawX = cx + (startPts[i].x - startCx) * bodyTaper * domeRadiusScale;
      const rawZ = cz + (startPts[i].z - startCz) * bodyTaper * domeRadiusScale;
      const vx = THREE.MathUtils.lerp(rawX, ovoidX, morphToOvoid);
      const vz = THREE.MathUtils.lerp(rawZ, ovoidZ, morphToOvoid);

      // Blend start ring Y differences smoothly out over the first 25% of the branch
      const vy = THREE.MathUtils.lerp(startPts[i].y - fClamped * branchLen, y, smoothstep(0.0, 0.25, fClamped));

      const vIdx = buf.positions.length / 3;
      buf.positions.push(vx, isApexDome ? y : vy, vz);
      const col = sampleRootColor(globalT, (1 - morphToOvoid) * 0.35);
      buf.colors.push(col.r, col.g, col.b);
      buf.uvs.push((i / M) * 1.5, -y * 0.14);
      curRing.push(vIdx);
    }

    // Stitch prevRing -> curRing with strictly outward winding (a, b, c), (b, d, c)
    for (let i = 0; i < M; i++) {
      const iNext = (i + 1) % M;
      const a = prevRing[i];
      const b = prevRing[iNext];
      const c = curRing[i];
      const d = curRing[iNext];
      buf.indices.push(a, b, c);
      buf.indices.push(b, d, c);
    }
    prevRing = curRing;
  }

  // Close apex cleanly at smooth rounded pole
  const apexPoleIdx = buf.positions.length / 3;
  const apexDomeH = Math.min(0.65, Math.min(targetRx, targetRz) * 0.55);
  const poleX = endCenterX + distalCurveX;
  const poleY = endY - apexDomeH * 1.03;
  buf.positions.push(poleX, poleY, endCenterZ);
  buf.colors.push(COL_ROOT_APEX.r, COL_ROOT_APEX.g, COL_ROOT_APEX.b);
  buf.uvs.push(0.5, -poleY * 0.14);

  for (let i = 0; i < M; i++) {
    const iNext = (i + 1) % M;
    buf.indices.push(prevRing[i], prevRing[iNext], apexPoleIdx);
  }
}

/**
 * Build a single continuous scalloped-CEJ root for 1-rooted teeth (incisors, canines, 2nd/lower premolars).
 */
function buildSingleRoot(buf: RootMeshBuffers, spec: ToothSpec, mesialSign: number) {
  const N = 40;
  const heightSegs = 20;
  const apexDomeSegs = 4;
  const distalDir = -mesialSign;

  const isCanine = spec.type === 'canine';
  const isLowerInc = spec.type === 'incisor_lower';
  const isPremolar = spec.type.startsWith('premolar');

  const distalCurveX = distalDir * (isCanine ? 1.05 : isPremolar ? 0.90 : 0.72);
  const fluteDepth = isLowerInc || isPremolar ? 0.11 : isCanine ? 0.08 : 0.04;

  // Base CEJ ring (t = 0)
  const cejPts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const theta = (i / N) * Math.PI * 2;
    cejPts.push(evaluateRootCejRingPoint(spec, theta, mesialSign));
  }

  const endY = -spec.rootLength;
  const apexDomeH = 0.65;
  const rings: number[][] = [];

  for (let iv = 0; iv <= heightSegs + apexDomeSegs; iv++) {
    const isDome = iv > heightSegs;
    const t = Math.min(1.0, iv / heightSegs);
    const domeT = isDome ? (iv - heightSegs) / apexDomeSegs : 0;

    // Subtle cervical constriction around t=0.06, full body in upper half, smooth rounded apex dome
    const cervicalPinch = 1.0 - 0.045 * Math.exp(-((t - 0.07) ** 2) * 180.0);
    const bodyTaper = Math.pow(Math.max(0.14, 1.0 - 0.80 * Math.pow(t, 1.38)), 0.74) * cervicalPinch;
    const domeScale = isDome ? Math.cos(domeT * Math.PI * 0.48) : 1.0;

    // Slight distal apical-third curve + slight palatal inclination keeps roots centered in alveolar bone
    const cx = distalCurveX * Math.pow(t, 2.35);
    const cz = (spec.arch === 'upper' ? -0.35 : 0.15) * Math.pow(t, 1.8);

    const ring: number[] = [];
    const globalT = iv / (heightSegs + apexDomeSegs);

    for (let i = 0; i < N; i++) {
      const theta = (i / N) * Math.PI * 2;
      const st = Math.sin(theta);
      const base = cejPts[i];

      // Longitudinal proximal developmental depressions (mesial/distal flutes) + slight lingual narrowing
      const flute = -fluteDepth * Math.exp(-st * st * 12.0) * Math.sin(t * Math.PI) * (isDome ? 1 - domeT : 1);
      const lingNarrow = st < 0 ? 1.0 - 0.08 * -st * smoothstep(0.05, 0.55, t) : 1.0;

      const x = cx + base.x * bodyTaper * (1 + flute) * lingNarrow * domeScale;
      const z = cz + base.z * bodyTaper * domeScale;
      const yBase = base.y * (1 - smoothstep(0.0, 0.25, t));
      const y = isDome
        ? endY - Math.sin(domeT * Math.PI * 0.5) * apexDomeH
        : yBase + (endY - yBase) * t;

      const idx = buf.positions.length / 3;
      buf.positions.push(x, y, z);
      const col = sampleRootColor(globalT, 0);
      buf.colors.push(col.r, col.g, col.b);
      buf.uvs.push((i / N) * 1.8, -y * 0.14);
      ring.push(idx);
    }
    rings.push(ring);
  }

  for (let iv = 0; iv < rings.length - 1; iv++) {
    for (let i = 0; i < N; i++) {
      const iNext = (i + 1) % N;
      buf.indices.push(rings[iv][i], rings[iv][iNext], rings[iv + 1][i]);
      buf.indices.push(rings[iv][iNext], rings[iv + 1][iNext], rings[iv + 1][i]);
    }
  }

  const lastRing = rings[rings.length - 1];
  const poleIdx = buf.positions.length / 3;
  const poleZ = spec.arch === 'upper' ? -0.35 : 0.15;
  const poleY = endY - apexDomeH * 1.03;
  buf.positions.push(distalCurveX, poleY, poleZ);
  buf.colors.push(COL_ROOT_APEX.r, COL_ROOT_APEX.g, COL_ROOT_APEX.b);
  buf.uvs.push(0.5, -poleY * 0.14);
  for (let i = 0; i < N; i++) {
    const iNext = (i + 1) % N;
    buf.indices.push(lastRing[i], lastRing[iNext], poleIdx);
  }
}

/**
 * Build a SINGLE continuous unified bifurcated root mesh for 2-rooted teeth:
 *   - Upper 1st premolar (14/24): splits along X into Buccal (+Z) & Palatal (-Z) roots
 *   - Lower molars (36-38, 46-48): splits along Z into Mesial (+mesialSign*X) & Distal (-mesialSign*X) roots
 */
function buildUnifiedBifurcatedRoot(buf: RootMeshBuffers, spec: ToothSpec, mesialSign: number) {
  const N = 48; // 24 per branch outer arc
  const halfN = N / 2;
  const trunkSegs = 8;
  const bridgeSegs = 6; // interior points along shared furcation saddle bridge
  const isBuccalPalatal = spec.arch === 'upper'; // true = upper 4; false = lower molars
  const distalDir = -mesialSign;

  const tFurc = isBuccalPalatal ? 0.30 : 0.26;
  const furcY = -spec.rootLength * tFurc;
  // Split angle offset:
  //   Buccal/Palatal split: pinch at theta = 0 (+X) and theta = PI (-X) -> startOffset = 0
  //   Mesial/Distal split:  pinch at theta = PI/2 (+Z) and theta = 3PI/2 (-Z) -> startOffset = N/4
  const splitOffset = isBuccalPalatal ? 0 : N / 4;

  // 1) Root trunk from scalloped CEJ down to furcation saddle (developing deep opposing furcation flutes!)
  const cejPts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const theta = ((i + splitOffset) / N) * Math.PI * 2;
    cejPts.push(evaluateRootCejRingPoint(spec, theta, mesialSign));
  }

  const trunkRings: number[][] = [];
  for (let iv = 0; iv <= trunkSegs; iv++) {
    const u = iv / trunkSegs; // 0 at CEJ -> 1 at furcation pinch ring
    const pinchStrength = Math.pow(u, 1.45);
    const globalT = u * tFurc;
    const ring: number[] = [];

    for (let i = 0; i < N; i++) {
      const theta = ((i + splitOffset) / N) * Math.PI * 2;
      const base = cejPts[i];

      // Distance along the trunk perimeter to the two pinch axes (i = 0 and i = halfN)
      const dPinch = Math.min(
        Math.abs(i),
        Math.abs(i - halfN),
        Math.abs(i - N)
      );
      const pinchGaussian = Math.exp(-(dPinch * dPinch) / 14.0);

      // Gentle trunk taper + deep furcation flute pinching inward cleanly toward the saddle axis!
      const trunkTaper = 1.0 - 0.08 * u;
      let vx = base.x * trunkTaper;
      let vz = base.z * trunkTaper;

      if (isBuccalPalatal) {
        // Pinch X-sides inward toward x = 0 (figure-8 waist between buccal +Z and palatal -Z lobes)
        vx *= 1.0 - 0.58 * pinchStrength * pinchGaussian;
        vz *= 1.0 - 0.72 * pinchStrength * Math.exp(-(dPinch * dPinch) / 5.5);
      } else {
        // Pinch Z-sides inward toward z = 0 (figure-8 waist between mesial and distal lobes)
        vz *= 1.0 - 0.56 * pinchStrength * pinchGaussian;
        vx *= 1.0 - 0.74 * pinchStrength * Math.exp(-(dPinch * dPinch) / 5.5);
      }

      const yCej = base.y * (1 - smoothstep(0.0, 0.55, u));
      const y = THREE.MathUtils.lerp(yCej, furcY, u) + 0.25 * pinchStrength * Math.exp(-(dPinch * dPinch) / 5.5);

      const idx = buf.positions.length / 3;
      buf.positions.push(vx, y, vz);
      const col = sampleRootColor(globalT, pinchStrength * pinchGaussian * 0.45);
      buf.colors.push(col.r, col.g, col.b);
      buf.uvs.push((theta / (Math.PI * 2)) * 2.0, -y * 0.14);
      ring.push(idx);
    }
    trunkRings.push(ring);
  }

  for (let iv = 0; iv < trunkSegs; iv++) {
    for (let i = 0; i < N; i++) {
      const iNext = (i + 1) % N;
      buf.indices.push(trunkRings[iv][i], trunkRings[iv][iNext], trunkRings[iv + 1][i]);
      buf.indices.push(trunkRings[iv][iNext], trunkRings[iv + 1][iNext], trunkRings[iv + 1][i]);
    }
  }

  // 2) Shared curved furcation saddle bridge connecting pinch vertex p0 (i=0) to p1 (i=halfN)
  const furcRing = trunkRings[trunkSegs];
  const idxP0 = furcRing[0];
  const idxP1 = furcRing[halfN];
  const p0 = new THREE.Vector3(buf.positions[idxP0 * 3], buf.positions[idxP0 * 3 + 1], buf.positions[idxP0 * 3 + 2]);
  const p1 = new THREE.Vector3(buf.positions[idxP1 * 3], buf.positions[idxP1 * 3 + 1], buf.positions[idxP1 * 3 + 2]);

  const bridgeInterior: number[] = [];
  for (let k = 1; k < bridgeSegs; k++) {
    const f = k / bridgeSegs;
    const bp = p0.clone().lerp(p1, f);
    // Arch the furcation roof slightly coronally in the middle for an authentic anatomical dome
    bp.y += Math.sin(f * Math.PI) * 0.35;
    const idx = buf.positions.length / 3;
    buf.positions.push(bp.x, bp.y, bp.z);
    const col = sampleRootColor(tFurc, 0.55);
    buf.colors.push(col.r, col.g, col.b);
    buf.uvs.push(0.5 + f * 0.3, -bp.y * 0.14);
    bridgeInterior.push(idx);
  }

  // 3) Build closed start rings for Branch A (0..halfN + bridge reversed) and Branch B (halfN..N-1 + p0 + bridge)
  const ringA: number[] = [];
  for (let i = 0; i <= halfN; i++) ringA.push(furcRing[i]);
  for (let k = bridgeInterior.length - 1; k >= 0; k--) ringA.push(bridgeInterior[k]);

  const ringB: number[] = [];
  for (let i = halfN; i < N; i++) ringB.push(furcRing[i]);
  ringB.push(furcRing[0]);
  for (let k = 0; k < bridgeInterior.length; k++) ringB.push(bridgeInterior[k]);

  // 4) Extrude both child roots seamlessly from the shared furcation saddle!
  if (isBuccalPalatal) {
    // Upper 1st premolar: Branch A = Buccal (+Z), Branch B = Palatal (-Z)
    appendUnifiedRootBranch(buf, ringA, {
      endCenterX: 0,
      endCenterZ: spec.labiolingual * 0.21,
      startY: furcY,
      endY: -spec.rootLength,
      targetRx: spec.mesiodistal * 0.26,
      targetRz: spec.labiolingual * 0.20,
      distalCurveX: distalDir * 0.72,
      fluteAxis: 'x',
      fluteDepth: 0.06,
      tStart: tFurc
    });
    appendUnifiedRootBranch(buf, ringB, {
      endCenterX: 0,
      endCenterZ: -spec.labiolingual * 0.21,
      startY: furcY,
      endY: -spec.rootLength * 0.95,
      targetRx: spec.mesiodistal * 0.25,
      targetRz: spec.labiolingual * 0.19,
      distalCurveX: distalDir * 0.55,
      fluteAxis: 'x',
      fluteDepth: 0.05,
      tStart: tFurc
    });
  } else {
    // Lower molars: splitOffset = N/4 (+Z -> -X -> -Z is Branch A = -X; -Z -> +X -> +Z is Branch B = +X)
    const aIsMesial = mesialSign < 0;
    const mesialEndX = mesialSign * spec.mesiodistal * 0.24;
    const distalEndX = distalDir * spec.mesiodistal * 0.25;

    appendUnifiedRootBranch(buf, ringA, {
      endCenterX: aIsMesial ? mesialEndX : distalEndX,
      endCenterZ: 0.10,
      startY: furcY,
      endY: -spec.rootLength * (aIsMesial ? 1.0 : 0.96),
      targetRx: spec.mesiodistal * (aIsMesial ? 0.20 : 0.19),
      targetRz: spec.labiolingual * (aIsMesial ? 0.34 : 0.32),
      distalCurveX: distalDir * (aIsMesial ? 1.10 : 0.85),
      fluteAxis: 'z',
      fluteDepth: 0.09,
      tStart: tFurc
    });
    appendUnifiedRootBranch(buf, ringB, {
      endCenterX: aIsMesial ? distalEndX : mesialEndX,
      endCenterZ: 0.10,
      startY: furcY,
      endY: -spec.rootLength * (aIsMesial ? 0.96 : 1.0),
      targetRx: spec.mesiodistal * (aIsMesial ? 0.19 : 0.20),
      targetRz: spec.labiolingual * (aIsMesial ? 0.32 : 0.34),
      distalCurveX: distalDir * (aIsMesial ? 0.85 : 1.10),
      fluteAxis: 'z',
      fluteDepth: 0.09,
      tStart: tFurc
    });
  }
}

/**
 * Build a SINGLE continuous unified trifurcated root mesh for 3-rooted upper molars (16-18, 26-28):
 *   - Mesiobuccal (MB), Distobuccal (DB), and diverging Palatal root sharing one smooth trifurcation vault!
 */
function buildUnifiedTrifurcatedRoot(buf: RootMeshBuffers, spec: ToothSpec, mesialSign: number) {
  const N = 60; // 3 sectors of 20 segments each
  const segPerSector = N / 3; // 20
  const trunkSegs = 8;
  const spokeSegs = 4;
  const distalDir = -mesialSign;

  const tFurc = 0.25;
  const furcY = -spec.rootLength * tFurc;

  // Align the 3 pinch flutes with anatomical trifurcation flutes:
  //   theta = +PI/2  (buccal flute between MB & DB)
  //   theta = +7PI/6 (distal/mesial palatal flute)
  //   theta = +11PI/6 (mesial/distal palatal flute)
  // Starting at theta0 = PI/2 gives 3 sectors:
  //   Sector 0: [PI/2 .. 7PI/6]   -> (-X, +Z) buccal-negative-X
  //   Sector 1: [7PI/6 .. 11PI/6] -> (0, -Z)  PALATAL root!
  //   Sector 2: [11PI/6 .. 5PI/2] -> (+X, +Z) buccal-positive-X
  const thetaStart = Math.PI * 0.5;

  const cejPts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const theta = thetaStart + (i / N) * Math.PI * 2;
    cejPts.push(evaluateRootCejRingPoint(spec, theta, mesialSign));
  }

  const pinchIndices = [0, segPerSector, segPerSector * 2];

  // 1) Root trunk descending from exact scalloped CEJ down to 3-flute trifurcation pinch ring
  const trunkRings: number[][] = [];
  for (let iv = 0; iv <= trunkSegs; iv++) {
    const u = iv / trunkSegs;
    const pinchStrength = Math.pow(u, 1.45);
    const globalT = u * tFurc;
    const ring: number[] = [];

    for (let i = 0; i < N; i++) {
      const theta = thetaStart + (i / N) * Math.PI * 2;
      const base = cejPts[i];

      let minD = N;
      for (const pi of pinchIndices) {
        const d = Math.min(Math.abs(i - pi), Math.abs(i - pi - N), Math.abs(i - pi + N));
        if (d < minD) minD = d;
      }
      const pinchGauss = Math.exp(-(minD * minD) / 8.5);
      const radialPull = 1.0 - 0.06 * u - 0.52 * pinchStrength * pinchGauss;

      const vx = base.x * radialPull;
      const vz = base.z * radialPull;
      const yCej = base.y * (1 - smoothstep(0.0, 0.55, u));
      const y = THREE.MathUtils.lerp(yCej, furcY, u) + 0.24 * pinchStrength * pinchGauss;

      const idx = buf.positions.length / 3;
      buf.positions.push(vx, y, vz);
      const col = sampleRootColor(globalT, pinchStrength * pinchGauss * 0.48);
      buf.colors.push(col.r, col.g, col.b);
      buf.uvs.push((theta / (Math.PI * 2)) * 2.2, -y * 0.14);
      ring.push(idx);
    }
    trunkRings.push(ring);
  }

  for (let iv = 0; iv < trunkSegs; iv++) {
    for (let i = 0; i < N; i++) {
      const iNext = (i + 1) % N;
      buf.indices.push(trunkRings[iv][i], trunkRings[iv][iNext], trunkRings[iv + 1][i]);
      buf.indices.push(trunkRings[iv][iNext], trunkRings[iv + 1][iNext], trunkRings[iv + 1][i]);
    }
  }

  // 2) Trifurcation dome center vertex + 3 shared radial saddle spokes connecting pinch verts -> center
  const furcRing = trunkRings[trunkSegs];
  const centerIdx = buf.positions.length / 3;
  const centerPos = new THREE.Vector3(0, furcY + 0.45, 0);
  buf.positions.push(centerPos.x, centerPos.y, centerPos.z);
  const colDome = sampleRootColor(tFurc, 0.60);
  buf.colors.push(colDome.r, colDome.g, colDome.b);
  buf.uvs.push(0.5, -centerPos.y * 0.14);

  const spokes: number[][] = []; // spokes[s] = interior vertices from pinch s -> center
  for (let s = 0; s < 3; s++) {
    const pIdx = furcRing[pinchIndices[s]];
    const pPos = new THREE.Vector3(buf.positions[pIdx * 3], buf.positions[pIdx * 3 + 1], buf.positions[pIdx * 3 + 2]);
    const interior: number[] = [];
    for (let k = 1; k < spokeSegs; k++) {
      const f = k / spokeSegs;
      const sp = pPos.clone().lerp(centerPos, f);
      sp.y += Math.sin(f * Math.PI) * 0.18;
      const idx = buf.positions.length / 3;
      buf.positions.push(sp.x, sp.y, sp.z);
      const col = sampleRootColor(tFurc, 0.50 + 0.10 * f);
      buf.colors.push(col.r, col.g, col.b);
      buf.uvs.push(0.5 + f * 0.25, -sp.y * 0.14);
      interior.push(idx);
    }
    spokes.push(interior);
  }

  // 3) Assemble closed start ring for each of the 3 root sectors
  const sectorRings: number[][] = [];
  for (let s = 0; s < 3; s++) {
    const sNext = (s + 1) % 3;
    const startI = pinchIndices[s];
    const ring: number[] = [];
    // Outer arc from pinch s to pinch sNext (inclusive)
    for (let k = 0; k <= segPerSector; k++) {
      ring.push(furcRing[(startI + k) % N]);
    }
    // Inward along spoke sNext toward center
    for (let k = 0; k < spokes[sNext].length; k++) {
      ring.push(spokes[sNext][k]);
    }
    // Center trifurcation dome vertex
    ring.push(centerIdx);
    // Outward along spoke s back toward pinch s (excluding pinch s itself since it's ring[0])
    for (let k = spokes[s].length - 1; k >= 0; k--) {
      ring.push(spokes[s][k]);
    }
    sectorRings.push(ring);
  }

  // Sector 0 = (-X, +Z), Sector 1 = (0, -Z) Palatal, Sector 2 = (+X, +Z)
  const s0IsMB = mesialSign < 0;
  const mbEndX = mesialSign * spec.mesiodistal * 0.22;
  const dbEndX = distalDir * spec.mesiodistal * 0.23;

  // Sector 0 (MB or DB)
  appendUnifiedRootBranch(buf, sectorRings[0], {
    endCenterX: s0IsMB ? mbEndX : dbEndX,
    endCenterZ: spec.labiolingual * (s0IsMB ? 0.24 : 0.21),
    startY: furcY,
    endY: -spec.rootLength * (s0IsMB ? 0.96 : 0.92),
    targetRx: spec.mesiodistal * (s0IsMB ? 0.175 : 0.16),
    targetRz: spec.labiolingual * (s0IsMB ? 0.22 : 0.185),
    distalCurveX: distalDir * (s0IsMB ? 0.95 : 0.65),
    fluteAxis: 'z',
    fluteDepth: s0IsMB ? 0.08 : 0.04,
    tStart: tFurc
  });

  // Sector 1 (Palatal root — longest, broadest, diverging smoothly palatally within alveolar ridge)
  appendUnifiedRootBranch(buf, sectorRings[1], {
    endCenterX: 0,
    endCenterZ: -spec.labiolingual * 0.28,
    startY: furcY,
    endY: -spec.rootLength * 1.03,
    targetRx: spec.mesiodistal * 0.24,
    targetRz: spec.labiolingual * 0.20,
    distalCurveX: distalDir * 0.30,
    fluteAxis: 'x',
    fluteDepth: 0.05,
    tStart: tFurc
  });

  // Sector 2 (DB or MB)
  appendUnifiedRootBranch(buf, sectorRings[2], {
    endCenterX: s0IsMB ? dbEndX : mbEndX,
    endCenterZ: spec.labiolingual * (s0IsMB ? 0.21 : 0.24),
    startY: furcY,
    endY: -spec.rootLength * (s0IsMB ? 0.92 : 0.96),
    targetRx: spec.mesiodistal * (s0IsMB ? 0.16 : 0.175),
    targetRz: spec.labiolingual * (s0IsMB ? 0.185 : 0.22),
    distalCurveX: distalDir * (s0IsMB ? 0.65 : 0.95),
    fluteAxis: 'z',
    fluteDepth: s0IsMB ? 0.04 : 0.08,
    tStart: tFurc
  });
}

/**
 * Build anatomically accurate single, unified bifurcated, or unified trifurcated root geometry
 * seamlessly meeting the crown's scalloped CEJ collar.
 */
export function createRootGeometry(spec: ToothSpec, mesialSign = 1): THREE.BufferGeometry {
  const buf: RootMeshBuffers = {
    positions: [],
    colors: [],
    uvs: [],
    indices: []
  };

  if (spec.roots === 1) {
    buildSingleRoot(buf, spec, mesialSign);
  } else if (spec.roots === 2) {
    buildUnifiedBifurcatedRoot(buf, spec, mesialSign);
  } else {
    buildUnifiedTrifurcatedRoot(buf, spec, mesialSign);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(buf.positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(buf.colors, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uvs, 2));
  geom.setIndex(buf.indices);
  geom.computeVertexNormals();
  return geom;
}
