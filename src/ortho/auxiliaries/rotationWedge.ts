/**
 * Reusable Elastomeric Rotation Wedge Module (Steiner / Directional Derotation Cushion).
 *
 * Mounted on the mesial or distal tie-wing pair of a rotated twin bracket:
 *  - Molded translucent elastomeric sleeve gripping only that tie-wing pair (the opposite pair
 *    stays free for the stainless steel ligature that completes the couple)
 *  - Sculpted triangular/trapezoidal resilient rubber wedge cushion that fills the open slot
 *    channel BEHIND the archwire on the specified side (`side: 'mesial' | 'distal'`) — the wire
 *    no longer seats in that slot: it rides labially over the cushion with a visible local
 *    deflection (registered in the shared wire-bow registry), and the compressed cushion pushes
 *    the prominent tie-wing lingualward, visually illustrating the active derotation couple!
 *
 * Replaces the default elastomeric O-ring on the target bracket while active and restores it on dispose.
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { RotationWedgeSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';
import { setWedgeWireBow, clearWedgeWireBow } from './wireDeflections.ts';

/** Cushion cross-section depth (bracket-local, relative to the slot centre): wing base -> crest. */
const CUSHION_Z_BACK = -0.5;
const CUSHION_Z_CREST = 0.46;

/** Labial wire deflection produced by a wedge of the given cushion thickness (mm). */
function wedgeBowAmplitude(thickness: number): number {
  // Keeps the bowed wire's back face (~amplitude - 0.42) just clear of the cushion crest.
  return Math.min(1.1, 0.72 + thickness * 0.26);
}

function createWedgeCushionGeometry(
  sideSign: number,
  wingOffsetX: number,
  wingW: number,
  wingSpanY: number
): THREE.BufferGeometry {
  // 2D cross-section in the (X = mesial/distal, Z = buccal/lingual) plane, extruded along Y (occlusal-gingival).
  // The cushion fills the slot channel from the wing base up to a crest that sits just behind
  // the labially deflected archwire — the wire rides over it, never through it.
  const xInner = sideSign * (wingOffsetX * 0.22);
  const xMid = sideSign * (wingOffsetX + wingW * 0.42);
  const xOuter = sideSign * (wingOffsetX + wingW * 0.52 + 1.08);

  const zBack = CUSHION_Z_BACK;
  const zCrest = CUSHION_Z_CREST;
  const zInnerFront = 0.1;
  const zOuterFront = 0.2;
  const zOuterBack = -0.42;

  const shape = new THREE.Shape();
  if (sideSign > 0) {
    shape.moveTo(xInner, zBack);
    shape.lineTo(xOuter, zOuterBack);
    shape.quadraticCurveTo(xOuter + 0.14, (zCrest + zOuterFront) * 0.55, xOuter - 0.14, zOuterFront);
    shape.quadraticCurveTo(xMid + sideSign * 0.3, zCrest, xMid, zCrest);
    shape.quadraticCurveTo(xMid - sideSign * 0.24, zCrest * 0.9, xInner, zInnerFront);
    shape.closePath();
  } else {
    shape.moveTo(xInner, zBack);
    shape.lineTo(xInner, zInnerFront);
    shape.quadraticCurveTo(xMid - sideSign * 0.24, zCrest * 0.9, xMid, zCrest);
    shape.quadraticCurveTo(xMid + sideSign * 0.3, zCrest, xOuter - 0.14, zOuterFront);
    shape.quadraticCurveTo(xOuter + 0.14, (zCrest + zOuterFront) * 0.55, xOuter, zOuterBack);
    shape.closePath();
  }

  const height = wingSpanY * 1.92;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.12,
    bevelSegments: 3
  });
  // ExtrudeGeometry extrudes along +Z; rotate so extrusion axis becomes Y (occlusal-gingival)
  // and shape's 2D Y becomes 3D Z (buccal)!
  geom.translate(0, 0, -height * 0.5);
  geom.rotateX(Math.PI / 2);
  return geom;
}

function createBracketCollarGeometry(rx: number, ry: number, cx = 0): THREE.BufferGeometry {
  const segs = 28;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const x = cx + Math.sign(ca) * Math.pow(Math.abs(ca), 0.52) * rx;
    const y = Math.sign(sa) * Math.pow(Math.abs(sa), 0.52) * ry;
    const z = -0.18 + 0.56 * Math.pow(Math.abs(ca), 2.1);
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, 36, 0.21, 8, true);
}

export function createRotationWedgeAuxiliary(spec: RotationWedgeSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_rotationWedge_${spec.id || spec.tooth || 'anon'}`;

  const fdi = resolveToothId(spec.tooth);
  const side = spec.side === 'distal' ? 'distal' : 'mesial';
  const sideSign = side === 'mesial' ? 1 : -1;
  const thickness = spec.thickness ?? 0.92;
  const replaceElastomeric = spec.replaceElastomeric !== false;

  const mat = context.materials.getElastomericMaterial(spec.color || '#5da7d1', spec.opacity ?? 0.92);

  const pivot = new THREE.Group();
  group.add(pivot);

  const entry = fdi ? context.dentalModel.teeth.get(fdi) : null;
  const isLowerIncisor = entry?.spec.type === 'incisor_lower';
  const isLateral = entry?.spec.type === 'incisor_lateral';

  const padW = isLowerIncisor ? 2.65 : isLateral ? 2.95 : 3.40;
  const padH = isLowerIncisor ? 2.85 : 3.20;
  const wingW = padW * 0.32;
  const wingOffsetX = padW * 0.25;
  const wingSpanY = padH * 0.38;

  // The compressed cushion wedges the archwire out of its slot: register the labial bow so the
  // DynamicArchwire sweeps the wire riding over this cushion (cleared again on dispose)!
  if (fdi && entry) {
    setWedgeWireBow({ fdi, arch: entry.spec.arch, side, amplitude: wedgeBowAmplitude(thickness) });
  }

  // 1) Molded tie-wing engagement sleeve: it grips only the wedge-side wing pair, leaving the
  // opposite pair free for the steel ligature that completes the couple.
  const collarMesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  collarMesh.castShadow = true;
  pivot.add(collarMesh);

  // 2) Sculpted resilient elastomeric rotation wedge cushion on mesial or distal wing
  // Rebuilt cleanly for the exact right-handed quadrant sign so normals NEVER flip!
  const wedgeMesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  wedgeMesh.castShadow = true;
  pivot.add(wedgeMesh);

  // 3) Small elastomeric retaining nubs hugging the labial edge of the wedged wing
  const nubGeom = new THREE.SphereGeometry(0.24, 10, 8);
  const nubTop = new THREE.Mesh(nubGeom, mat);
  const nubBot = new THREE.Mesh(nubGeom, mat);
  nubTop.scale.set(1.25, 0.85, 0.72);
  nubBot.scale.set(1.25, 0.85, 0.72);
  pivot.add(nubTop, nubBot);

  let builtSign: number | null = null;
  function ensureWedgeSign(effectiveSign: number) {
    if (builtSign === effectiveSign) return;
    builtSign = effectiveSign;
    wedgeMesh.geometry.dispose();
    wedgeMesh.geometry = createWedgeCushionGeometry(
      effectiveSign,
      wingOffsetX,
      wingW,
      wingSpanY
    );
    collarMesh.geometry.dispose();
    collarMesh.geometry = createBracketCollarGeometry(
      wingW * 0.62 + 0.16,
      wingSpanY + 0.08,
      effectiveSign * wingOffsetX
    );
    const nubX = effectiveSign * (wingOffsetX + wingW * 0.42);
    nubTop.position.set(nubX, wingSpanY * 0.72, 0.3);
    nubBot.position.set(nubX, -wingSpanY * 0.72, 0.3);
  }
  ensureWedgeSign(sideSign);

  let hiddenLigature: THREE.Mesh | null = null;

  function update() {
    if (!fdi) {
      group.visible = false;
      return;
    }
    const toothEntry = context.dentalModel.teeth.get(fdi);
    if (!toothEntry || toothEntry.missing || !toothEntry.hasBracket || !toothEntry.group.visible) {
      group.visible = false;
      return;
    }
    const archVisible =
      toothEntry.spec.arch === 'upper'
        ? context.dentalModel.state.showUpper
        : context.dentalModel.state.showLower;
    if (!archVisible || !context.dentalModel.state.showBrackets) {
      group.visible = false;
      return;
    }

    const r = context.anchorResolver.resolveToothSite(fdi, 'slot');
    if (!r) {
      group.visible = false;
      return;
    }
    group.visible = true;

    if (replaceElastomeric && toothEntry.ligatureMesh && toothEntry.ligatureMesh.visible) {
      toothEntry.ligatureMesh.visible = false;
      hiddenLigature = toothEntry.ligatureMesh;
    }

    // Strict right-handed orthonormal frame: +Y = occlusal, +Z = buccal, +X = yAxis × zAxis
    const zAxis = r.normal.clone().normalize();
    const yAxis = r.up.clone().normalize();
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
    const yOrtho = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();

    // Align target mesial/distal side with local +X or -X
    const mesialSignInFrame = r.tangent.dot(xAxis) >= 0 ? 1 : -1;
    ensureWedgeSign(sideSign * mesialSignInFrame);

    const mat4 = new THREE.Matrix4().makeBasis(xAxis, yOrtho, zAxis);
    pivot.position.copy(r.position);
    pivot.quaternion.setFromRotationMatrix(mat4);
    pivot.updateMatrixWorld(true);
  }

  return {
    id: spec.id,
    type: 'rotationWedge',
    group,
    update,
    dispose() {
      if (fdi) clearWedgeWireBow(fdi);
      if (hiddenLigature) {
        hiddenLigature.visible = true;
        hiddenLigature = null;
      }
      collarMesh.geometry.dispose();
      wedgeMesh.geometry.dispose();
      nubGeom.dispose();
    }
  };
}
