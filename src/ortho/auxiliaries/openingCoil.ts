/**
 * Reusable Dynamic NiTi Open-Coil Spring Module.
 *
 * Threaded DIRECTLY around the live archwire spline between two teeth (`between: ['11', '13']`),
 * expanding its helical pitch naturally as the teeth move apart to open space (e.g., for a
 * blocked-out lateral incisor, impacted canine, or molar distalization)!
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorRefShape, OpeningCoilSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';

export function createOpeningCoilAuxiliary(spec: OpeningCoilSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_openingCoil_${spec.id || 'anon'}`;

  const mat = context.materials.getWireMaterial(spec.alloy || 'niti');
  const coilRadius = spec.coilRadius || 0.62;
  const wireRadius = spec.wireRadius || 0.14;
  const turns = spec.turns || 11;

  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.castShadow = true;
  group.add(mesh);

  const pair = Array.isArray(spec.between) ? spec.between : [spec.from, spec.to];

  function update() {
    if (pair.length < 2) {
      group.visible = false;
      return;
    }

    const toothOf = (ref: unknown): string | undefined =>
      typeof ref === 'string' ? ref : (ref as AnchorRefShape | undefined)?.tooth;

    const fdiA = resolveToothId(toothOf(pair[0]));
    const fdiB = resolveToothId(toothOf(pair[1]));
    if (!fdiA || !fdiB) {
      group.visible = false;
      return;
    }

    const entryA = context.dentalModel.teeth.get(fdiA);
    const arch = spec.arch || (entryA ? entryA.spec.arch : 'upper');
    const wire = context.dentalModel.getActiveWire(arch);

    let spinePts = null;
    if (wire && wire.getSubPointsBetween) {
      spinePts = wire.getSubPointsBetween(fdiA, fdiB, 32);
    }
    if (!spinePts || spinePts.length < 2) {
      const rA = context.anchorResolver.resolveToothSite(fdiA, 'slot');
      const rB = context.anchorResolver.resolveToothSite(fdiB, 'slot');
      if (!rA || !rB) {
        group.visible = false;
        return;
      }
      spinePts = [rA.position.clone(), rB.position.clone()];
    }

    const spineCurve = new THREE.CatmullRomCurve3(spinePts);
    const totalLen = spineCurve.getLength();
    if (totalLen < 2.8) {
      group.visible = false;
      return;
    }
    group.visible = true;

    // Trim slightly inside both bracket edges so coil pushes cleanly against tie-wings!
    const trimFrac = Math.min(0.24, 1.55 / totalLen);
    const tStart = trimFrac;
    const tEnd = 1.0 - trimFrac;

    const samplesPerTurn = 10;
    const totalSteps = turns * samplesPerTurn;
    const upRef = new THREE.Vector3(0, 1, 0);
    const helixPts: THREE.Vector3[] = [];

    for (let i = 0; i <= totalSteps; i++) {
      const frac = i / totalSteps;
      const t = tStart + frac * (tEnd - tStart);
      const center = spineCurve.getPoint(t);
      const tangent = spineCurve.getTangent(t).normalize();

      let n1 = new THREE.Vector3().crossVectors(tangent, upRef);
      if (n1.lengthSq() < 1e-4) n1.set(0, 0, 1);
      n1.normalize();
      const n2 = new THREE.Vector3().crossVectors(tangent, n1).normalize();

      const angle = frac * turns * Math.PI * 2;
      const pt = center
        .clone()
        .addScaledVector(n1, Math.cos(angle) * coilRadius)
        .addScaledVector(n2, Math.sin(angle) * coilRadius);
      helixPts.push(pt);
    }

    const helixCurve = new THREE.CatmullRomCurve3(helixPts);
    const geom = new THREE.TubeGeometry(helixCurve, Math.round(totalSteps * 1.5), wireRadius, 6, false);
    mesh.geometry.dispose();
    mesh.geometry = geom;
  }

  return {
    id: spec.id,
    type: 'openingCoil',
    group,
    update,
    dispose() {
      mesh.geometry.dispose();
    }
  };
}
