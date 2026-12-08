/**
 * Reusable Dynamic NiTi Closed-Coil Spring Module.
 *
 * Generates a realistic superelastic Nickel-Titanium closing spring spanning
 * between any two anchors (`from`, `to` — e.g., TAD -> crimpable hook, or molar hook -> canine hook):
 *  - Precision circular end eyelets engaging both anchor hooks
 *  - Tight helical NiTi spring body whose pitch stretches/compresses dynamically every frame!
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { ClosingCoilSpec } from '../core/scenarioTypes.ts';

export function createClosingCoilAuxiliary(spec: ClosingCoilSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_closingCoil_${spec.id || 'anon'}`;

  const mat = context.materials.getWireMaterial(spec.alloy || 'niti');
  const coilRadius = spec.coilRadius || 0.56;
  const wireRadius = spec.wireRadius || 0.13;
  const turns = spec.turns || 16;

  const springMesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  springMesh.castShadow = true;
  group.add(springMesh);

  const eyeletGeom = new THREE.TorusGeometry(0.55, 0.14, 8, 16);
  const eyeletStart = new THREE.Mesh(eyeletGeom, mat);
  const eyeletEnd = new THREE.Mesh(eyeletGeom, mat);
  group.add(eyeletStart, eyeletEnd);

  function update() {
    const rA = context.anchorResolver.resolve(spec.from);
    const rB = context.anchorResolver.resolve(spec.to);
    if (!rA || !rB) {
      group.visible = false;
      return;
    }

    const pA = rA.position.clone().addScaledVector(rA.normal, 0.25);
    const pB = rB.position.clone().addScaledVector(rB.normal, 0.25);
    const dir = pB.clone().sub(pA);
    const dist = dir.length();
    if (dist < 2.2) {
      group.visible = false;
      return;
    }
    group.visible = true;
    dir.normalize();

    const avgNormal = rA.normal.clone().add(rB.normal).normalize();
    if (avgNormal.lengthSq() < 1e-4) avgNormal.set(0, 0, 1);

    // Build orthonormal frame along the coil axis
    const uVec = new THREE.Vector3().crossVectors(dir, avgNormal);
    if (uVec.lengthSq() < 1e-4) uVec.set(0, 1, 0);
    uVec.normalize();
    const vVec = new THREE.Vector3().crossVectors(uVec, dir).normalize();

    // Orient eyelets at both ends
    const eyeMat = new THREE.Matrix4().makeBasis(dir, uVec, vVec);
    const eyeQuat = new THREE.Quaternion().setFromRotationMatrix(eyeMat);
    eyeletStart.position.copy(pA);
    eyeletStart.quaternion.copy(eyeQuat);
    eyeletEnd.position.copy(pB);
    eyeletEnd.quaternion.copy(eyeQuat);

    // Helical coil starts/ends slightly inset from eyelets with clean crimp necks
    const inset = Math.min(1.15, dist * 0.18);
    const activeLen = Math.max(0.8, dist - inset * 2);
    const startPt = pA.clone().addScaledVector(dir, inset);

    // Subtle outward bow if coil spans across multiple curved teeth
    const bow = Math.min(1.1, dist * 0.035);
    const samplesPerTurn = 9;
    const totalSteps = turns * samplesPerTurn;
    const pts: THREE.Vector3[] = [];

    // Lead-in straight neck
    pts.push(pA.clone().addScaledVector(dir, 0.45));

    for (let i = 0; i <= totalSteps; i++) {
      const t = i / totalSteps;
      const angle = t * turns * Math.PI * 2;
      const ca = Math.cos(angle) * coilRadius;
      const sa = Math.sin(angle) * coilRadius;
      const archLift = Math.sin(t * Math.PI) * bow;

      const pt = startPt
        .clone()
        .addScaledVector(dir, t * activeLen)
        .addScaledVector(uVec, ca)
        .addScaledVector(vVec, sa + archLift);
      pts.push(pt);
    }

    // Lead-out straight neck
    pts.push(pB.clone().addScaledVector(dir, -0.45));

    const curve = new THREE.CatmullRomCurve3(pts);
    const geom = new THREE.TubeGeometry(curve, Math.round(totalSteps * 1.5), wireRadius, 6, false);
    springMesh.geometry.dispose();
    springMesh.geometry = geom;
  }

  return {
    id: spec.id,
    type: 'closingCoil',
    group,
    update,
    dispose() {
      springMesh.geometry.dispose();
      eyeletGeom.dispose();
    }
  };
}
