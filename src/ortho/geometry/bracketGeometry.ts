/**
 * Precision Orthodontic Fixed Appliance Geometry (0.018" & 0.022" Open-Slot Systems):
 *
 *  - Twin Edgewise / MBT Brackets (5-to-5):
 *      • Contoured mesh bonding pad (z: 0.00 -> 0.24)
 *      • Recessed slot floor (z: 0.22 -> 0.58) strictly lingual to the wire
 *      • TRUE open labial horizontal U-channel slot (z: 0.58 -> 1.52) sized accurately
 *        for 0.018" (0.62 mm visual) or 0.022" (0.76 mm visual) slot systems!
 *      • 4 beveled tie-wings strictly above & below the open slot with authentic ligature undercuts
 *      • Elastomeric ligature O-ring seated under tie-wing undercuts, never occluding the wire center
 *      • Buccally-cleared integral gingival ball hook (curves gently outward +Z away from gingiva!)
 *
 *  - Convertible Molar Buccal Tubes (6s & 7s):
 *      • Built with separate gingival/occlusal/lingual/buccal walls forming a TRUE open rectangular bore
 *        so the continuous archwire passes smoothly through without clipping or disappearing!
 *      • Auxiliary gingival round tube on First Molars (6s)
 *      • Buccally-cleared mesiogingival ball hook
 */

import * as THREE from 'three';
import type { ToothSpec } from '../constants/dentalData.ts';
import type { BracketPlacement } from '../core/scenarioTypes.ts';

/**
 * Open labial aperture of a bracket slot, in bracket-local millimetres along the
 * mesiodistal (+X) axis. The archwire is seated across this span so it cannot
 * cut diagonally through the tie-wings or the slot floor.
 */
export interface BracketSlotBounds {
  /** Half of the clear mesiodistal opening of the slot channel. */
  halfSpan: number;
}

/** Options accepted when (re)building one bracket or molar tube. */
export interface BracketBuildOptions {
  slotSize?: string;
  placement?: BracketPlacement;
  hook?: boolean | string;
  ligatureColor?: string;
}

/** Materials bag supplied by `createMaterials()`. */
export type BracketMaterials = ReturnType<typeof import('../constants/materials.ts').createMaterials>;

export const BRACKET_SLOT_HEIGHTS: Record<string, number> = {
  '0.018': 0.62, // 0.018" * 25.4 * 1.32 visual clarity scale
  '0.022': 0.76  // 0.022" * 25.4 * 1.32 visual clarity scale
};

export const BRACKET_PLACEMENT_RATIOS: Record<string, number | null> = {
  apical: 0.34,
  gingival: 0.34,
  mid: null, // uses tooth's natural Andrews FA point (~0.46-0.50)
  center: null,
  fa: null,
  coronal: 0.63,
  incisal: 0.63,
  occlusal: 0.63
};

export function resolveBracketVRatio(toothSpec: ToothSpec, placement: BracketPlacement = 'mid'): number {
  if (typeof placement === 'number' && Number.isFinite(placement)) {
    return Math.max(0.24, Math.min(0.76, placement));
  }
  const key = String(placement || 'mid').toLowerCase();
  const mapped = BRACKET_PLACEMENT_RATIOS[key];
  return mapped !== null && mapped !== undefined ? mapped : toothSpec.faRatio;
}

function createRoundedBox(w: number, h: number, d: number, radius = 0.12) {
  const shape = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: Math.min(0.06, d * 0.24),
    bevelSize: Math.min(0.055, r * 0.48),
    bevelSegments: 3
  });
  geom.translate(0, 0, -d * 0.5);
  return geom;
}

/**
 * Create a subtly curved orthodontic mesh bonding pad that hugs the convex labial enamel
 * surface smoothly without floating mesial/distal corners.
 */
function createContouredPad(w: number, h: number, d: number, radius = 0.32, curveK = 0.032) {
  const geom = createRoundedBox(w, h, d, radius);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Curve mesial/distal & gingival/occlusal pad edges slightly lingually (-Z) to hug curved enamel
    const bend = -(x * x * curveK + y * y * (curveK * 0.45));
    pos.setZ(i, z + bend);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Create a clinically accurate gingival ball hook that curves safely BUCCALLY (+Z)
 * away from the gingival tissue as it travels gingivally (-Y) and distally (-mesialSign).
 */
function createBallHook(basePos: THREE.Vector3, mesialSign: number, material: THREE.Material) {
  const group = new THREE.Group();
  const distalDir = -mesialSign;

  const curve = new THREE.CatmullRomCurve3([
    basePos.clone(),
    basePos.clone().add(new THREE.Vector3(distalDir * 0.18, -0.45, 0.24)),
    basePos.clone().add(new THREE.Vector3(distalDir * 0.48, -1.02, 0.42)),
    basePos.clone().add(new THREE.Vector3(distalDir * 0.86, -1.28, 0.46))
  ]);

  const stemGeom = new THREE.TubeGeometry(curve, 12, 0.15, 8, false);
  const stemMesh = new THREE.Mesh(stemGeom, material);
  group.add(stemMesh);

  const tipPos = curve.getPoint(1);
  const ballGeom = new THREE.SphereGeometry(0.29, 12, 10);
  const ballMesh = new THREE.Mesh(ballGeom, material);
  ballMesh.position.copy(tipPos);
  group.add(ballMesh);

  return { group, tipPos };
}

/** Shared dimensions for actual twin heads and auxiliary engagement (bracket-local mm). */
/** Existing pad dimensions/profile, shared with differential adhesive geometry. */
export function bondingPadDimensions(toothSpec: ToothSpec) {
  if (toothSpec.bracketType === 'molar_tube') return {
    width: toothSpec.position === 6 ? 4.4 : 3.9, height: 3.1, curveK: 0.026, backZ: -0.03,
  };
  return {
    width: toothSpec.type === 'incisor_lower' ? 2.65 : toothSpec.type === 'incisor_lateral' ? 2.95 : 3.40,
    height: toothSpec.type === 'incisor_lower' ? 2.85 : 3.20,
    curveK: toothSpec.type === 'canine' || toothSpec.type.startsWith('premolar') ? 0.042 : 0.026,
    backZ: -0.03,
  };
}

export function twinWingDimensions(toothSpec: ToothSpec, slotSize = '0.022') {
  const slotHeight = BRACKET_SLOT_HEIGHTS[slotSize] ?? BRACKET_SLOT_HEIGHTS['0.022'];
  const padW = toothSpec.type === 'incisor_lower' ? 2.65 : toothSpec.type === 'incisor_lateral' ? 2.95 : 3.40;
  const padH = toothSpec.type === 'incisor_lower' ? 2.85 : 3.20;
  const wingW = padW * 0.32;
  const wingH = Math.max(0.72, (padH - slotHeight) * 0.44);
  return { padW, padH, wingW, wingH, wingOffsetX: padW * 0.25,
    wingCenterY: slotHeight * 0.5 + 0.05 + wingH * 0.5, slotHeight };
}

/**
 * Build a precision Twin Edgewise / MBT bracket with TRUE open labial 0.018" or 0.022" archwire slot.
 */
export function createTwinBracket(
  toothSpec: ToothSpec,
  mesialSign: number,
  materials: BracketMaterials,
  options: BracketBuildOptions = {}
) {
  const group = new THREE.Group();
  group.name = `bracket_${toothSpec.fdi}`;

  const slotKey = String(options.slotSize || '0.022').replace(/["'\s]/g, '');

  const { padW, padH, wingW, wingH, wingOffsetX, wingCenterY } = twinWingDimensions(toothSpec, slotKey);
  const padD = 0.24;

  const steel = materials.stainlessSteel;
  const brushed = materials.brushedSteel;
  const ligatureMat = options.ligatureColor
    ? materials.getElastomericMaterial(options.ligatureColor)
    : materials.ligatureDefault;

  // 1) Contoured mesh bonding base pad flush on curved labial enamel (z: -0.05 -> 0.21)
  const padCurve = toothSpec.type === 'canine' || toothSpec.type.startsWith('premolar') ? 0.042 : 0.026;
  const padMesh = new THREE.Mesh(createContouredPad(padW, padH, padD, 0.30, padCurve), brushed);
  padMesh.position.set(0, 0, padD * 0.5 - 0.03);
  padMesh.castShadow = true;
  group.add(padMesh);

  // 2) Lingual slot-floor base block (strictly BEHIND the archwire! z: 0.20 -> 0.56)
  const floorD = 0.36;
  const floorZ = 0.20 + floorD * 0.5;
  const floorMesh = new THREE.Mesh(createRoundedBox(padW * 0.80, padH * 0.72, floorD, 0.14), brushed);
  floorMesh.position.set(0, 0, floorZ);
  group.add(floorMesh);

  // 3) Horizontal slot walls & 4 tie-wings strictly ABOVE (+Y) and BELOW (-Y) the open horizontal slot!
  // Open horizontal slot spans y in [-slotHeight/2, +slotHeight/2], z in [0.56, 1.54] — 100% OPEN LABIALLY!
  // Dimensions shared with semantic wing anchors; no tooth-frame approximations.

  // Neck connecting slot floor to each tie-wing head (leaves genuine ligature undercut!)
  const neckD = 0.48;
  const neckZ = 0.56 + neckD * 0.5;
  const neckGeom = createRoundedBox(wingW * 0.78, wingH * 0.72, neckD, 0.08);

  // Labial tie-wing head (extends forward to z = 1.54, framing the gleaming wire inside!)
  const headD = 0.52;
  const headZ = 0.56 + neckD + headD * 0.45;
  const headGeom = createRoundedBox(wingW, wingH, headD, 0.14);

  const wingCoords = [
    [-wingOffsetX, wingCenterY],
    [wingOffsetX, wingCenterY],
    [-wingOffsetX, -wingCenterY],
    [wingOffsetX, -wingCenterY]
  ];
  for (const [wx, wy] of wingCoords) {
    const neck = new THREE.Mesh(neckGeom, brushed);
    neck.position.set(wx, wy, neckZ);
    group.add(neck);

    const head = new THREE.Mesh(headGeom, steel);
    head.position.set(wx, wy, headZ);
    head.castShadow = true;
    group.add(head);
  }

  // Exact open-slot archwire center: sits snugly inside the U-channel (z = 0.56..1.52)
  // Wire labial face sits right around z ~ 1.32-1.44 so it gleams continuously through every bracket!
  const slotZ = 1.06;
  const slotPos = new THREE.Vector3(0, 0, slotZ);

  // 4) Elastomeric Ligature O-ring:
  // Seats under the occlusal/gingival tie-wing undercuts (z ~ 0.84) and arches neatly over
  // the wire at the mesial/distal wing edges (z ~ 1.44) — leaving the wire center 100% visible!
  const ligPts: THREE.Vector3[] = [];
  const ligRx = wingOffsetX + wingW * 0.46;
  const ligRy = wingCenterY + wingH * 0.28;
  const segs = 28;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const rx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.55) * ligRx;
    const ry = Math.sign(sa) * Math.pow(Math.abs(sa), 0.55) * ligRy;
    // Tuck behind wing tips vertically (z ~ 0.86), arch cleanly over wire horizontally (z ~ 1.46)
    const rz = 0.86 + 0.60 * Math.pow(Math.abs(ca), 2.2);
    ligPts.push(new THREE.Vector3(rx, ry, rz));
  }
  const ligCurve = new THREE.CatmullRomCurve3(ligPts, true);
  const ligMesh = new THREE.Mesh(new THREE.TubeGeometry(ligCurve, 32, 0.145, 8, true), ligatureMat);
  ligMesh.name = 'ligature';
  group.add(ligMesh);

  // 5) Optional buccally-cleared integral gingival ball hook (default on canines & premolars)
  const hasHook = options.hook !== undefined ? Boolean(options.hook) : toothSpec.hasIntegralHook;
  let hookTipPos = new THREE.Vector3(-mesialSign * wingOffsetX, -wingCenterY - 0.55, headZ + 0.25);
  if (hasHook) {
    const baseHook = new THREE.Vector3(-mesialSign * wingOffsetX, -wingCenterY - wingH * 0.25, headZ);
    const hook = createBallHook(baseHook, mesialSign, steel);
    group.add(hook.group);
    hookTipPos = hook.tipPos;
  }

  return {
    group,
    ligatureMesh: ligMesh,
    slotSize: slotKey,
    slotBounds: { halfSpan: padW * 0.44 },
    anchors: {
      slot: slotPos,
      bracketHook: hookTipPos,
      gingivalHook: hookTipPos,
      gingival: new THREE.Vector3(0, -wingCenterY - wingH * 0.45, headZ),
      occlusal: new THREE.Vector3(0, wingCenterY + wingH * 0.45, headZ)
    }
  };
}

/**
 * Build a Bondable Molar Buccal Tube (6s & 7s) with a TRUE HOLLOW rectangular main tunnel
 * so the archwire passes continuously straight through without any solid occlusion!
 */
export function createMolarTube(
  toothSpec: ToothSpec,
  mesialSign: number,
  materials: BracketMaterials,
  options: BracketBuildOptions = {}
) {
  const group = new THREE.Group();
  group.name = `molar_tube_${toothSpec.fdi}`;

  const slotKey = String(options.slotSize || '0.022').replace(/["'\s]/g, '');

  const slotHeight = BRACKET_SLOT_HEIGHTS[slotKey] || BRACKET_SLOT_HEIGHTS['0.022'];
  const isFirstMolar = toothSpec.position === 6;
  const padW = isFirstMolar ? 4.4 : 3.9;
  const padH = 3.1;
  const padD = 0.24;

  const steel = materials.stainlessSteel;
  const brushed = materials.brushedSteel;

  // 1) Contoured molar bonding pad hugging convex buccal enamel (z: -0.04 -> 0.20)
  const padMesh = new THREE.Mesh(createContouredPad(padW, padH, padD, 0.34, 0.026), brushed);
  padMesh.position.set(0, 0, padD * 0.5 - 0.03);
  padMesh.castShadow = true;
  group.add(padMesh);

  // 2) True Hollow Rectangular Buccal Tube housing (4 walls around open bore centered at y=0.14, z=1.02)
  const tubeW = padW * 0.84;
  const boreH = slotHeight + 0.08;
  // Bore depth clears the ~0.84 mm visual thickness of a 0.019x0.025" wire plus seating play
  const boreD = 1.12;
  const wallT = 0.28;
  const slotY = 0.14;
  const slotZ = 1.02;

  // Lingual floor wall
  const wallLing = new THREE.Mesh(
    createRoundedBox(tubeW, boreH + wallT * 2, wallT + 0.12, 0.06),
    brushed
  );
  wallLing.position.set(0, slotY, slotZ - boreD * 0.5 - wallT * 0.5);
  group.add(wallLing);

  // Occlusal roof wall
  const wallOcc = new THREE.Mesh(
    createRoundedBox(tubeW, wallT, boreD + wallT * 1.4, 0.08),
    steel
  );
  wallOcc.position.set(0, slotY + boreH * 0.5 + wallT * 0.5, slotZ);
  wallOcc.castShadow = true;
  group.add(wallOcc);

  // Gingival floor wall
  const wallGing = new THREE.Mesh(
    createRoundedBox(tubeW, wallT, boreD + wallT * 1.4, 0.08),
    steel
  );
  wallGing.position.set(0, slotY - boreH * 0.5 - wallT * 0.5, slotZ);
  wallGing.castShadow = true;
  group.add(wallGing);

  // Buccal cover straps at mesial & distal ends (convertible tube look — wire visibly gleams in central slot!)
  const strapW = tubeW * 0.28;
  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(
      createRoundedBox(strapW, boreH + wallT * 1.6, wallT * 0.85, 0.07),
      steel
    );
    strap.position.set(side * (tubeW * 0.34), slotY, slotZ + boreD * 0.5 + wallT * 0.32);
    strap.castShadow = true;
    group.add(strap);
  }

  const slotPos = new THREE.Vector3(0, slotY, slotZ);

  // 3) Auxiliary gingival round tube on First Molars (6s)
  let auxTubePos = new THREE.Vector3(mesialSign * (tubeW * 0.44), -0.88, slotZ - 0.06);
  if (isFirstMolar) {
    const auxCyl = new THREE.CylinderGeometry(0.40, 0.40, tubeW * 0.78, 12);
    auxCyl.rotateZ(Math.PI / 2);
    const auxMesh = new THREE.Mesh(auxCyl, steel);
    auxMesh.position.set(0, -0.88, slotZ - 0.08);
    group.add(auxMesh);
    auxTubePos = new THREE.Vector3(mesialSign * (tubeW * 0.44), -0.88, slotZ - 0.08);
  }

  // 4) Buccally-cleared Mesiogingival Molar Ball Hook
  const hasHook = options.hook !== undefined ? Boolean(options.hook) : true;
  let hookTipPos = new THREE.Vector3(mesialSign * (tubeW * 0.36), -1.38, slotZ + 0.45);
  if (hasHook) {
    const hookBase = new THREE.Vector3(mesialSign * (tubeW * 0.36), -0.35, slotZ + 0.38);
    const hook = createBallHook(hookBase, mesialSign, steel);
    group.add(hook.group);
    hookTipPos = hook.tipPos;
  }

  return {
    group,
    ligatureMesh: null,
    slotSize: slotKey,
    slotBounds: { halfSpan: tubeW * 0.44 },
    anchors: {
      slot: slotPos,
      bracketHook: hookTipPos,
      gingivalHook: hookTipPos,
      auxTube: auxTubePos,
      gingival: new THREE.Vector3(0, -1.15, slotZ + 0.25),
      occlusal: new THREE.Vector3(0, 1.05, slotZ + 0.25)
    }
  };
}
