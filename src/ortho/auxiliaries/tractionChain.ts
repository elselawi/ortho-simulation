/**
 * Reusable Surgical Gold / Stainless-Steel Traction Chain Module (Impacted Tooth Eruption).
 *
 * Authentic jeweler's interlocking oval chain links alternating 90° orthogonally between
 * consecutive links so each link genuinely threads through its neighbors!
 * Connects a bonded surgical eyelet on an impacted canine/premolar (`from`) to an archwire
 * segment, auxiliary cantilever, TAD, or adjacent bracket (`to`), finished with a stainless
 * steel tie-off ligature loop at the traction end.
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { TractionChainSpec } from '../core/scenarioTypes.ts';

function appendInterlockingOvalLink(
  positions: number[],
  indices: number[],
  center: THREE.Vector3,
  axisAlong: THREE.Vector3,
  axisPlane: THREE.Vector3,
  axisNormal: THREE.Vector3,
  halfLen: number,
  halfWidth: number,
  wireR: number
): void {
  const ringSegs = 20;
  const tubeSegs = 7;
  const baseIdx = positions.length / 3;
  const pCenter = new THREE.Vector3();
  const rOut = new THREE.Vector3();

  for (let i = 0; i <= ringSegs; i++) {
    const theta = (i / ringSegs) * Math.PI * 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    const sx = Math.sign(ct) * Math.pow(Math.abs(ct), 0.72) * halfLen;
    const sy = Math.sign(st) * Math.pow(Math.abs(st), 0.85) * halfWidth;

    pCenter
      .copy(center)
      .addScaledVector(axisAlong, sx)
      .addScaledVector(axisPlane, sy);

    rOut
      .set(0, 0, 0)
      .addScaledVector(axisAlong, ct / Math.max(0.2, halfLen))
      .addScaledVector(axisPlane, st / Math.max(0.2, halfWidth))
      .normalize();

    for (let j = 0; j <= tubeSegs; j++) {
      const phi = (j / tubeSegs) * Math.PI * 2;
      const cp = Math.cos(phi) * wireR;
      const sp = Math.sin(phi) * wireR;
      positions.push(
        pCenter.x + rOut.x * cp + axisNormal.x * sp,
        pCenter.y + rOut.y * cp + axisNormal.y * sp,
        pCenter.z + rOut.z * cp + axisNormal.z * sp
      );
    }
  }

  const stride = tubeSegs + 1;
  for (let i = 0; i < ringSegs; i++) {
    for (let j = 0; j < tubeSegs; j++) {
      const a = baseIdx + i * stride + j;
      const b = a + 1;
      const c = baseIdx + (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }
}

export function createTractionChainAuxiliary(spec: TractionChainSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_tractionChain_${spec.id || 'anon'}`;

  const alloyKey = String(spec.alloy || 'gold').toLowerCase();
  const chainMat =
    alloyKey === 'gold'
      ? context.materials.surgicalGold
      : context.materials.getWireMaterial(alloyKey);
  const tieMat = context.materials.stainlessSteel;

  const linkPitch = spec.linkLength ?? 1.65;

  const chainMesh = new THREE.Mesh(new THREE.BufferGeometry(), chainMat);
  chainMesh.castShadow = true;
  group.add(chainMesh);

  // Small stainless-steel traction ligature ring tying the final gold link to the archwire/cantilever
  const tieRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 8, 16), tieMat);
  group.add(tieRing);

  function update() {
    const rA = context.anchorResolver.resolve(spec.from);
    const rB = context.anchorResolver.resolve(spec.to);
    if (!rA || !rB) {
      group.visible = false;
      return;
    }

    const pA = rA.position.clone();
    const pB = rB.position.clone();
    const span = pA.distanceTo(pB);
    if (span < 1.2) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const avgNormal = rA.normal.clone().add(rB.normal).normalize();
    if (avgNormal.lengthSq() < 1e-4) avgNormal.set(0, 0, 1);

    // Gentle physiological arch clearing the alveolar ridge crest
    const midLift = Math.min(1.6, span * 0.08);
    const midCtrl = pA.clone().lerp(pB, 0.5).addScaledVector(avgNormal, midLift);
    const curve = new THREE.QuadraticBezierCurve3(pA, midCtrl, pB);
    const arcLen = curve.getLength();

    const linkCount = Math.max(2, Math.min(24, Math.round(arcLen / linkPitch)));
    const actualPitch = arcLen / linkCount;
    const halfLen = actualPitch * 0.64; // overlap > 0.5 so consecutive orthogonal links genuinely interlock!
    const halfWidth = Math.min(0.68, actualPitch * 0.42);
    const wireR = Math.max(0.14, Math.min(0.22, actualPitch * 0.11));

    const positions: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i < linkCount; i++) {
      const t = (i + 0.5) / linkCount;
      const center = curve.getPoint(t);
      const tang = curve.getTangent(t).normalize();

      const u = new THREE.Vector3().crossVectors(tang, avgNormal);
      if (u.lengthSq() < 1e-4) u.set(0, 1, 0);
      u.normalize();
      const v = new THREE.Vector3().crossVectors(tang, u).normalize();

      // Alternate link plane 90° every link for authentic interlocking jeweler's chain!
      const isEven = i % 2 === 0;
      const axisPlane = isEven ? u : v;
      // Always right-handed (tangent, plane, normal): taking the alternate axis blindly
      // mirrored every second link and rendered half the chain inside-out.
      const axisNorm = new THREE.Vector3().crossVectors(tang, axisPlane).normalize();

      appendInterlockingOvalLink(
        positions,
        indices,
        center,
        tang,
        axisPlane,
        axisNorm,
        halfLen,
        halfWidth,
        wireR
      );
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    chainMesh.geometry.dispose();
    chainMesh.geometry = geom;

    // Position terminal SS ligature tie loop around the destination anchor
    tieRing.position.copy(pB);
    const endTang = curve.getTangent(1).normalize();
    tieRing.lookAt(pB.clone().add(endTang));
  }

  return {
    id: spec.id,
    type: 'tractionChain',
    group,
    update,
    dispose() {
      chainMesh.geometry.dispose();
      tieRing.geometry.dispose();
    }
  };
}
