/**
 * Reusable Auxiliary Cantilever / Intrusion / Canine-Traction Spring Module.
 *
 * Generates a realistic Beta-Titanium (TMA) or Stainless Steel auxiliary cantilever spring
 * from an anchorage point (`from`, e.g., `{ tooth: '16', site: 'auxTube' }` or `{ tad: 'tad-1' }`)
 * with an activation helix coil near the origin and a smooth arched arm ending in a terminal hook at `to`.
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { CantileverSpec } from '../core/scenarioTypes.ts';

export function createCantileverAuxiliary(spec: CantileverSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_cantilever_${spec.id || 'anon'}`;

  const mat = context.materials.getWireMaterial(spec.alloy || 'tma');
  const wireRadius = spec.wireRadius || 0.24;
  const gingivalBow = spec.bow !== undefined ? spec.bow : 3.2;

  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.castShadow = true;
  group.add(mesh);

  const helixMesh = new THREE.Mesh(new THREE.TorusGeometry(1.15, wireRadius, 8, 22), mat);
  group.add(helixMesh);

  function update() {
    const rA = context.anchorResolver.resolve(spec.from);
    const rB = context.anchorResolver.resolve(spec.to);
    if (!rA || !rB) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const pA = rA.position.clone();
    const pB = rB.position.clone();
    const span = pA.distanceTo(pB);
    if (span < 2.0) {
      group.visible = false;
      return;
    }

    const avgNormal = rA.normal.clone().add(rB.normal).normalize();
    if (avgNormal.lengthSq() < 1e-4) avgNormal.set(0, 0, 1);

    // Gingival direction (-up) so cantilever sweeps gracefully in the buccal vestibule
    const gingDir = rA.up.clone().negate().normalize();
    const dir = pB.clone().sub(pA).normalize();

    // Position activation helix loop slightly forward of molar auxiliary tube
    const helixPos = pA
      .clone()
      .addScaledVector(dir, Math.min(3.5, span * 0.2))
      .addScaledVector(avgNormal, 0.9)
      .addScaledVector(gingDir, 0.9);
    helixMesh.position.copy(helixPos);
    helixMesh.lookAt(helixPos.clone().add(avgNormal));

    const mid1 = pA
      .clone()
      .lerp(pB, 0.35)
      .addScaledVector(avgNormal, 1.8)
      .addScaledVector(gingDir, gingivalBow);
    const mid2 = pA
      .clone()
      .lerp(pB, 0.72)
      .addScaledVector(avgNormal, 1.5)
      .addScaledVector(gingDir, gingivalBow * 0.75);

    const pts = [pA, helixPos, mid1, mid2, pB];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const geom = new THREE.TubeGeometry(curve, 44, wireRadius, 8, false);
    mesh.geometry.dispose();
    mesh.geometry = geom;
  }

  return {
    id: spec.id,
    type: 'cantilever',
    group,
    update,
    dispose() {
      mesh.geometry.dispose();
      helixMesh.geometry.dispose();
    }
  };
}
