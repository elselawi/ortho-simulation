/**
 * Procedural Parametric 3D Dental Anatomy Generator.
 *
 * Generates high-resolution, anatomically distinct crowns + multi-rooted structures
 * for all 32 permanent teeth (central/lateral incisors, canines, premolars, 4- & 5-cusp molars)
 * in strict right-handed tooth-local space:
 *   +Y = occlusal/incisal (crown: 0 -> crownHeight)
 *   -Y = apical           (roots: 0 -> -rootLength)
 *   +Z = buccal/labial
 *   -Z = lingual/palatal
 *   +X = right-handed horizontal axis (mesial direction = mesialSign * +X)
 */

import * as THREE from 'three';
import type { ToothClassType, ToothSpec } from '../constants/dentalData.ts';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Compute occlusal/incisal relief height modulation & enamel groove depth
 * for a given normalized crown coordinate (nx, nz in [-1, 1], with mesialSign).
 */
function sampleOcclusalSurface(
  type: ToothClassType,
  nx: number,
  nz: number,
  mesialSign: number
) {
  // mx > 0 means mesial side, mx < 0 means distal side
  const mx = nx * mesialSign;

  if (type === 'incisor_central' || type === 'incisor_lateral' || type === 'incisor_lower') {
    // Crisp incisal edge slightly labial of center, gently rounded distal corner
    const distalCornerDrop = mx < 0 ? 0.08 * Math.pow(-mx, 2.4) : 0.025 * Math.pow(mx, 2.4);
    const edgeCurve = -0.04 * (nz - 0.15) * (nz - 0.15);
    const mamelon = 0.012 * Math.cos(nx * Math.PI * 3.0) * (1 - Math.abs(nz) * 0.5);
    const height = 1.0 - distalCornerDrop + edgeCurve + mamelon;
    return { height, groove: 0 };
  }

  if (type === 'canine') {
    // True anterior spade-shaped canine cusp ridge (NO premolar table, NO central spike!)
    // Cusp tip sits on the labial incisal ridge slightly mesial of midline (mx ~ +0.10).
    // Mesial cusp slope (mx > 0.10) is shorter & gentler; distal cusp slope (mx < 0.10) is longer & steeper.
    const dMesial = Math.max(0, mx - 0.10);
    const dDistal = Math.max(0, 0.10 - mx);
    const slopeDrop =
      dMesial > 0
        ? 0.22 * Math.pow(dMesial / 0.90, 1.45)
        : 0.29 * Math.pow(dDistal / 1.10, 1.42);
    // Gentle labiolingual blade bevel toward the lingual fossa
    const bladeBevel = -0.055 * (nz - 0.14) * (nz - 0.14);
    const height = 1.02 - slopeDrop + bladeBevel;
    return { height, groove: 0 };
  }

  if (type === 'premolar_first' || type === 'premolar_second' || type === 'premolar_lower') {
    // Buccal cusp (+z) taller than lingual/palatal cusp (-z), central mesiodistal groove
    const isLowerFirst = type === 'premolar_lower';
    const buccalPeak = Math.exp(-((mx - 0.04) ** 2 * 2.4 + (nz - 0.56) ** 2 * 5.2));
    const lingualPeak = Math.exp(-((mx + 0.04) ** 2 * 2.4 + (nz + 0.54) ** 2 * 5.2));
    const marginalRidge = 0.10 * Math.pow(Math.abs(mx), 2.5) * Math.exp(-(nz * nz) * 2.5);
    const centralGroove = Math.exp(-(nz * nz) * 16.0) * (1 - 0.55 * mx * mx);

    const bHeight = 0.22 * buccalPeak;
    const lHeight = (isLowerFirst ? 0.12 : 0.17) * lingualPeak;
    const grooveDepth = 0.14 * centralGroove;

    const height = 0.87 + bHeight + lHeight + marginalRidge - grooveDepth;
    return { height, groove: clamp(centralGroove * 0.9, 0, 1) };
  }

  // Molars (4-cusp upper, 5-cusp lower 1st, 4-cusp lower 2nd/3rd)
  const isLowerFirst = type === 'molar_lower_first';
  const isUpper = type === 'molar_first' || type === 'molar_second' || type === 'molar_third';

  let cusps;
  if (isLowerFirst) {
    // 5 cusps: MB, DB, Distal, ML, DL
    cusps = [
      { x: 0.48, z: 0.54, h: 0.20, sx: 4.0, sz: 5.0 },  // MB
      { x: -0.08, z: 0.56, h: 0.19, sx: 4.5, sz: 5.0 }, // DB
      { x: -0.62, z: 0.34, h: 0.15, sx: 5.5, sz: 5.5 }, // Distal
      { x: 0.44, z: -0.52, h: 0.21, sx: 4.2, sz: 5.0 }, // ML
      { x: -0.44, z: -0.52, h: 0.19, sx: 4.2, sz: 5.0 } // DL
    ];
  } else if (isUpper) {
    // 4 cusps: MB, DB, MP (largest!), DP + subtle oblique ridge between MP and DB
    cusps = [
      { x: 0.46, z: 0.54, h: 0.20, sx: 4.0, sz: 4.8 },  // MB
      { x: -0.44, z: 0.50, h: 0.17, sx: 4.5, sz: 4.8 }, // DB
      { x: 0.36, z: -0.52, h: 0.22, sx: 3.4, sz: 4.4 }, // MP
      { x: -0.48, z: -0.48, h: 0.15, sx: 5.0, sz: 5.0 } // DP
    ];
  } else {
    // 4 cusps cruciate (lower 2nd/3rd molar)
    cusps = [
      { x: 0.46, z: 0.52, h: 0.19, sx: 4.2, sz: 4.8 },
      { x: -0.46, z: 0.52, h: 0.18, sx: 4.2, sz: 4.8 },
      { x: 0.46, z: -0.52, h: 0.20, sx: 4.2, sz: 4.8 },
      { x: -0.46, z: -0.52, h: 0.18, sx: 4.2, sz: 4.8 }
    ];
  }

  let cuspSum = 0;
  for (const c of cusps) {
    cuspSum += c.h * Math.exp(-((mx - c.x) ** 2 * c.sx + (nz - c.z) ** 2 * c.sz));
  }

  // Oblique ridge on upper molars connecting MP (0.36, -0.52) to DB (-0.44, 0.50)
  let obliqueRidge = 0;
  if (isUpper) {
    const lineDist = Math.abs((mx + 0.04) * 0.78 + (nz + 0.01) * 0.62);
    obliqueRidge = 0.055 * Math.exp(-lineDist * lineDist * 14.0) * smoothstep(0.95, 0.25, Math.hypot(mx, nz));
  }

  // Central mesiodistal groove + buccal/lingual cross groove
  const mdGroove = Math.exp(-(nz * nz) * 18.0) * (1 - 0.42 * mx * mx);
  const blGroove = Math.exp(-(mx * mx) * 18.0) * (1 - 0.35 * nz * nz);
  const groove = clamp(Math.max(mdGroove, blGroove * 0.85) - obliqueRidge * 6.0, 0, 1);

  const height = 0.84 + cuspSum + obliqueRidge - 0.145 * groove;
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
) {
  const { type, mesiodistal, labiolingual, crownHeight } = spec;
  const halfW = mesiodistal * 0.5;
  const halfD = labiolingual * 0.5;

  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const mx = ct * mesialSign; // > 0 mesial, < 0 distal

  const isAnterior =
    type === 'incisor_central' ||
    type === 'incisor_lateral' ||
    type === 'incisor_lower' ||
    type === 'canine';
  const isMolar = type.startsWith('molar');
  const isPremolar = type.startsWith('premolar');

  // Superellipse exponent makes incisors/molars nicely squared with soft line angles
  const superExp = isMolar ? 0.68 : isAnterior ? 0.78 : 0.84;
  const sx = Math.sign(ct) * Math.pow(Math.abs(ct), superExp);
  const sz = Math.sign(st) * Math.pow(Math.abs(st), superExp);

  // Cervical constriction -> height of contour (bulge) -> occlusal taper
  let widthScale;
  let depthScale;
  let labialShift = 0;

  if (type === 'incisor_central' || type === 'incisor_lateral' || type === 'incisor_lower') {
    // Narrower at CEJ, widens toward incisal edge, thins labiolingually into sharp incisal edge!
    widthScale = 0.72 + 0.30 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.68);
    // Taper distal corner slightly near incisal
    if (mx < 0 && v > 0.65) {
      widthScale -= 0.08 * (-mx) * smoothstep(0.65, 1.0, v);
    }
    // Labiolingual thickness: thick at cervical cingulum (v ~ 0.25), thin blade at incisal (v = 1)
    const cingulum = 0.96 + 0.08 * Math.exp(-((v - 0.22) ** 2) * 22);
    const incisalThin = 1.0 - 0.78 * Math.pow(v, 1.45);
    depthScale = Math.max(0.16, cingulum * incisalThin);

    // Incisal edge sits slightly labial; lingual fossa scoops inward in middle-to-incisal lingual surface
    labialShift = halfD * 0.24 * Math.pow(v, 1.25);
    if (st < 0) {
      const fossa = smoothstep(0.26, 0.55, v) * smoothstep(1.0, 0.78, v) * (1 - 0.68 * ct * ct);
      labialShift += halfD * 0.26 * fossa * (-st);
    }
    // Gentle labial convexity + subtle vertical developmental lobes
    if (st > 0) {
      const lobe = 0.025 * Math.cos(ct * Math.PI * 2.5) * smoothstep(0.15, 0.8, v);
      depthScale += lobe * st;
    }
  } else if (type === 'canine') {
    // Anatomically accurate canine (cuspid): anterior wedge cross-section with pentagonal labial silhouette!
    // Widens from CEJ to contact heights (mesial contact higher ~0.64, distal contact lower ~0.52),
    // then tapers smoothly along mesial & distal cusp slopes into a rounded labial cusp ridge.
    const contactPeakV = mx >= 0 ? 0.63 : 0.53;
    const widen = 0.74 + 0.27 * Math.sin(Math.min(1, v / contactPeakV) * Math.PI * 0.5);
    const cuspSlopeT = smoothstep(contactPeakV, 1.0, v);
    // Gentle pentagonal taper (never pinches into a spike!)
    widthScale = widen * (1.0 - 0.22 * Math.pow(cuspSlopeT, 1.35));

    // Anterior wedge profile: plump cervical lingual cingulum -> thin incisal cusp ridge blade!
    const cingulum = 0.96 + 0.12 * Math.exp(-((v - 0.23) ** 2) * 20);
    const bladeThin = 1.0 - 0.78 * Math.pow(v, 1.42);
    depthScale = Math.max(0.16, cingulum * bladeThin);

    // Broad, smooth vertical labial ridge (middle developmental lobe) running cervico-incisally
    if (st > 0) {
      const midLobe = 0.11 * Math.exp(-((mx - 0.06) ** 2) * 3.8) * st * Math.sin(v * Math.PI * 0.92);
      depthScale += midLobe;
    }

    // Incisal cusp ridge sits slightly labial; shallow lingual fossae flank subtle lingual ridge
    labialShift = halfD * 0.22 * Math.pow(v, 1.2);
    if (st < 0) {
      const fossa = smoothstep(0.28, 0.58, v) * smoothstep(1.0, 0.78, v) * (1 - 0.55 * ct * ct);
      // Subtle central lingual ridge divides mesial & distal lingual fossae
      const lingRidge = 0.45 * Math.exp(-ct * ct * 9.0);
      labialShift += halfD * 0.24 * fossa * (1 - lingRidge) * (-st);
    }
  } else if (isPremolar) {
    // Cervical constriction -> broad convex buccal/lingual bulge at v ~ 0.42 -> slight occlusal table convergence
    widthScale = 0.78 + 0.24 * Math.sin(Math.pow(v, 0.78) * Math.PI * 0.74);
    depthScale = 0.80 + 0.22 * Math.sin(Math.pow(v, 0.75) * Math.PI * 0.74);
    // Subtle buccal/lingual developmental contour
    if (st > 0) {
      depthScale += 0.04 * Math.exp(-ct * ct * 4.5) * st;
    }
  } else {
    // Molars: stout cervical neck -> prominent buccal/lingual height of contour -> rounded occlusal perimeter
    widthScale = 0.82 + 0.20 * Math.sin(Math.pow(v, 0.75) * Math.PI * 0.72);
    depthScale = 0.84 + 0.18 * Math.sin(Math.pow(v, 0.75) * Math.PI * 0.72);
    // Subtle buccal developmental groove indentation on molars
    if (st > 0.4) {
      depthScale -= 0.045 * Math.exp(-ct * ct * 18.0) * smoothstep(0.25, 0.9, v);
    }
  }

  const x = sx * halfW * widthScale;
  const z = sz * halfD * depthScale + labialShift;

  // Height y with cervical line scallop (curves slightly occlusally on mesial/distal interproximal sides!)
  const cejScallop = (isAnterior ? 0.11 : 0.05) * crownHeight * (ct * ct) * (1 - v);
  let y = v * crownHeight + cejScallop;

  // Modulate upper rim near v=1 to match occlusal/incisal silhouette smoothly
  const rimStart = type === 'canine' ? 0.54 : 0.72;
  if (v > rimStart) {
    const rimBlend = smoothstep(rimStart, 1.0, v);
    const { height } = sampleOcclusalSurface(type, ct * 0.92, st * 0.92, mesialSign);
    y = y * (1 - rimBlend) + (height * crownHeight) * rimBlend;
  }

  return new THREE.Vector3(x, y, z);
}

/**
 * Query exact labial/buccal surface position & outward normal for placing brackets,
 * molar tubes, buccal buttons, or lingual buttons flush against the crown enamel!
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
  // Compute outward normal (ensure dot with expected side direction > 0)
  const expectedDir = new THREE.Vector3(0, 0, side === 'lingual' || side === 'palatal' ? -1 : 1);
  const normal = new THREE.Vector3().crossVectors(dV, dT).normalize();
  if (normal.dot(expectedDir) < 0) normal.negate();

  return { position: p, normal };
}

/**
 * Build a complete watertight, vertex-colored crown BufferGeometry for a given tooth spec.
 */
export function createCrownGeometry(spec: ToothSpec, mesialSign = 1): THREE.BufferGeometry {
  const radialSegs = 40;
  const heightSegs = 18;
  const capRings = 6; // concentric rings for sculpted occlusal table / incisal dome

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  // Realistic enamel vertex color palette (warm cervical ivory -> bright pearl crown -> subtle fossa tone)
  const colCervical = new THREE.Color(0xe6d9bc);
  const colBody = new THREE.Color(0xf6f2e7);
  const colIncisal = new THREE.Color(0xfbf9f3);
  const colGroove = new THREE.Color(0xd8ccb3);
  const tmpColor = new THREE.Color();

  const rowStride = radialSegs + 1;

  // 1) Lateral crown wall rings (v = 0 .. 1)
  for (let iv = 0; iv <= heightSegs; iv++) {
    const v = iv / heightSegs;
    for (let iu = 0; iu <= radialSegs; iu++) {
      const theta = (iu / radialSegs) * Math.PI * 2;
      const pt = evaluateCrownPoint(spec, theta, v, mesialSign);
      positions.push(pt.x, pt.y, pt.z);

      // Enamel color gradient from cervical -> mid-body -> incisal/cusp edge
      if (v < 0.35) {
        tmpColor.lerpColors(colCervical, colBody, smoothstep(0.0, 0.35, v));
      } else {
        tmpColor.lerpColors(colBody, colIncisal, smoothstep(0.35, 1.0, v));
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let iv = 0; iv < heightSegs; iv++) {
    for (let iu = 0; iu < radialSegs; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = (iv + 1) * rowStride + iu;
      const d = c + 1;
      // Verify winding: theta goes 0 -> 2PI (counter-clockwise looking down -Y in XZ? Wait:
      // x = cos(t), z = sin(t). At t=0: (1,0,0). At t=PI/2: (0,0,1). d/dt = (0,0,1), d/dv = (0,1,0).
      // (d/dt) x (d/dv) = (0,0,1) x (0,1,0) = (-1,0,0) inward!
      // So outward winding is (a, c, b) and (b, c, d)!
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // 2) Sculpted Occlusal / Incisal Cap (concentric rings shrinking from perimeter r=1 to center r=0)
  const rimStartRow = heightSegs;
  const capBaseIndex = positions.length / 3;

  for (let ir = 1; ir <= capRings; ir++) {
    const r = 1.0 - ir / capRings; // shrinks from ~0.83 down to 0
    for (let iu = 0; iu <= radialSegs; iu++) {
      const theta = (iu / radialSegs) * Math.PI * 2;
      const rimPt = evaluateCrownPoint(spec, theta, 1.0, mesialSign);

      // Compute radial centroid of rim (approx x=0, z=labialShift)
      const rimOp = evaluateCrownPoint(spec, theta + Math.PI, 1.0, mesialSign);
      const cx = (rimPt.x + rimOp.x) * 0.5;
      const cz = (rimPt.z + rimOp.z) * 0.5;

      const x = cx + (rimPt.x - cx) * r;
      const z = cz + (rimPt.z - cz) * r;

      const nx = Math.cos(theta) * r;
      const nz = Math.sin(theta) * r;
      const { height, groove } = sampleOcclusalSurface(spec.type, nx, nz, mesialSign);

      // Blend smoothly from exact rim height at r=1 to sculpted occlusal surface inward
      const y = rimPt.y * Math.pow(r, 2.2) + (height * spec.crownHeight) * (1 - Math.pow(r, 2.2));
      positions.push(x, y, z);

      tmpColor.lerpColors(colIncisal, colGroove, groove * 0.78);
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  // Stitch outer crown rim to cap rings (outward normal points +Y)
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
  positions.push(0, 0.05, 0);
  colors.push(colCervical.r, colCervical.g, colCervical.b);
  for (let iu = 0; iu < radialSegs; iu++) {
    indices.push(iu, iu + 1, bottomCenterIdx);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Helper to generate one tapered, gently curved anatomical root prong from y=startY down to y=-length.
 */
function appendRootProng(
  positions: number[],
  colors: number[],
  indices: number[],
  {
    startX = 0,
    startZ = 0,
    endX = 0,
    endZ = 0,
    rxTop = 2.4,
    rzTop = 2.8,
    startY = 0.25,
    length = 13.0,
    distalCurveX = 0,
    radialSegs = 22,
    heightSegs = 14
  }
) {
  const baseIdx = positions.length / 3;
  const rowStride = radialSegs + 1;

  const colCej = new THREE.Color(0xdecba3);
  const colMid = new THREE.Color(0xd7be8f);
  const colApex = new THREE.Color(0xc8aa74);
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= heightSegs; iv++) {
    const t = iv / heightSegs; // 0 at cervical trunk -> 1 at root apex
    const y = startY - t * length;

    // Smooth anatomical root taper (maintains bulk in cervical half, rounds smoothly at apex)
    const taper = Math.pow(Math.max(0.02, 1.0 - Math.pow(t, 1.38)), 0.72);
    const rx = rxTop * taper;
    const rz = rzTop * taper;

    // Smooth curved root centerline + slight distal apical curvature
    const cx = startX + (endX - startX) * smoothstep(0.0, 0.85, t) + distalCurveX * Math.pow(t, 2.2);
    const cz = startZ + (endZ - startZ) * smoothstep(0.0, 0.85, t);

    for (let iu = 0; iu <= radialSegs; iu++) {
      const theta = (iu / radialSegs) * Math.PI * 2;
      const x = cx + Math.cos(theta) * rx;
      const z = cz + Math.sin(theta) * rz;
      positions.push(x, y, z);

      if (t < 0.5) {
        tmpColor.lerpColors(colCej, colMid, t * 2);
      } else {
        tmpColor.lerpColors(colMid, colApex, (t - 0.5) * 2);
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  // Note: as iv increases, y DECREASES (-Y). So outward winding is reversed vs crown!
  for (let iv = 0; iv < heightSegs; iv++) {
    for (let iu = 0; iu < radialSegs; iu++) {
      const a = baseIdx + iv * rowStride + iu;
      const b = a + 1;
      const c = baseIdx + (iv + 1) * rowStride + iu;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // Rounded apex cap
  const apexIdx = positions.length / 3;
  const endCenterX = endX + distalCurveX;
  positions.push(endCenterX, startY - length - 0.15, endZ);
  colors.push(colApex.r, colApex.g, colApex.b);
  const lastRow = baseIdx + heightSegs * rowStride;
  for (let iu = 0; iu < radialSegs; iu++) {
    indices.push(lastRow + iu, lastRow + iu + 1, apexIdx);
  }
}

/**
 * Build anatomically accurate single, bifurcated, or trifurcated root geometry for any tooth.
 */
export function createRootGeometry(spec: ToothSpec, mesialSign = 1) {
  const { roots, mesiodistal, labiolingual, rootLength, arch } = spec;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const rxBase = mesiodistal * 0.35;
  const rzBase = labiolingual * 0.38;
  const distalDir = -mesialSign; // slight natural distal apical curvature

  if (roots === 1) {
    appendRootProng(positions, colors, indices, {
      rxTop: rxBase,
      rzTop: rzBase,
      startY: 0.9,
      length: rootLength + 0.5,
      distalCurveX: distalDir * 0.85
    });
  } else if (roots === 2 && arch === 'upper') {
    // Upper first premolar: bifurcated buccal (+Z) and palatal (-Z) roots from shared trunk
    appendRootProng(positions, colors, indices, {
      rxTop: rxBase * 0.96,
      rzTop: rzBase * 0.96,
      startY: 0.9,
      length: rootLength * 0.40,
      distalCurveX: 0
    });
    appendRootProng(positions, colors, indices, {
      startZ: labiolingual * 0.12,
      endZ: labiolingual * 0.24,
      rxTop: rxBase * 0.72,
      rzTop: rzBase * 0.56,
      startY: -rootLength * 0.16,
      length: rootLength * 0.84,
      distalCurveX: distalDir * 0.75
    });
    appendRootProng(positions, colors, indices, {
      startZ: -labiolingual * 0.12,
      endZ: -labiolingual * 0.24,
      rxTop: rxBase * 0.70,
      rzTop: rzBase * 0.54,
      startY: -rootLength * 0.16,
      length: rootLength * 0.80,
      distalCurveX: distalDir * 0.55
    });
  } else if (roots === 2 && arch === 'lower') {
    // Lower molars: stout trunk splitting into mesial (+mesialSign) and distal (-mesialSign) roots
    appendRootProng(positions, colors, indices, {
      rxTop: rxBase * 1.06,
      rzTop: rzBase * 1.02,
      startY: 0.95,
      length: rootLength * 0.36
    });
    // Mesial root (slightly longer, curves distally)
    appendRootProng(positions, colors, indices, {
      startX: mesialSign * mesiodistal * 0.14,
      endX: mesialSign * mesiodistal * 0.24,
      rxTop: rxBase * 0.56,
      rzTop: rzBase * 0.86,
      startY: -rootLength * 0.12,
      length: rootLength * 0.88,
      distalCurveX: distalDir * 1.15
    });
    // Distal root
    appendRootProng(positions, colors, indices, {
      startX: distalDir * mesiodistal * 0.14,
      endX: distalDir * mesiodistal * 0.26,
      rxTop: rxBase * 0.54,
      rzTop: rzBase * 0.82,
      startY: -rootLength * 0.12,
      length: rootLength * 0.84,
      distalCurveX: distalDir * 0.95
    });
  } else {
    // Upper molars (3 roots): shared trunk + Mesiobuccal (MB), Distobuccal (DB), and diverging Palatal root!
    appendRootProng(positions, colors, indices, {
      rxTop: rxBase * 1.08,
      rzTop: rzBase * 1.04,
      startY: 0.95,
      length: rootLength * 0.34
    });
    // Mesiobuccal root
    appendRootProng(positions, colors, indices, {
      startX: mesialSign * mesiodistal * 0.15,
      startZ: labiolingual * 0.14,
      endX: mesialSign * mesiodistal * 0.23,
      endZ: labiolingual * 0.28,
      rxTop: rxBase * 0.52,
      rzTop: rzBase * 0.58,
      startY: -rootLength * 0.12,
      length: rootLength * 0.86,
      distalCurveX: distalDir * 1.05
    });
    // Distobuccal root
    appendRootProng(positions, colors, indices, {
      startX: distalDir * mesiodistal * 0.15,
      startZ: labiolingual * 0.12,
      endX: distalDir * mesiodistal * 0.25,
      endZ: labiolingual * 0.24,
      rxTop: rxBase * 0.48,
      rzTop: rzBase * 0.52,
      startY: -rootLength * 0.12,
      length: rootLength * 0.82,
      distalCurveX: distalDir * 0.7
    });
    // Palatal root (longest, broadest, diverging palatally)
    appendRootProng(positions, colors, indices, {
      startX: 0,
      startZ: -labiolingual * 0.14,
      endX: 0,
      endZ: -labiolingual * 0.34,
      rxTop: rxBase * 0.64,
      rzTop: rzBase * 0.56,
      startY: -rootLength * 0.12,
      length: rootLength * 0.94,
      distalCurveX: distalDir * 0.35
    });
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}
