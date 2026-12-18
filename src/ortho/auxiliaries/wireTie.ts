/**
 * Reusable Active Wire Tie / Threaded Wire Segment Module.
 *
 * A short round wire (for example 0.012" NiTi) can either:
 *  - run from a named eyelet/attachment to a live archwire point, or
 *  - be threaded from a bracket slot, through one or more intermediate anchors (such as an
 *    eyelet) and on to other brackets. With enough bracket-slot through anchors it forms a
 *    continuous archwire; span anchors can shape a bow around a rotated tooth. This is how a
 *    real 12 NiTi arch can be threaded through a rotated tooth's eyelet and engaged in its
 *    neighbours' brackets without a rectangular base archwire underneath it.
 *
 * It is deliberately not an elastomer: the rendered tube uses the alloy's wire material and
 * updates from every anchor each animation frame.
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { WireTieSpec } from '../core/scenarioTypes.ts';

export function createWireTieAuxiliary(spec: WireTieSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_wireTie_${spec.id || 'anon'}`;

  const wireRadius = spec.wireRadius ?? 0.16;
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), context.materials.getWireMaterial(spec.alloy || 'niti'));
  mesh.castShadow = true;
  group.add(mesh);

  function update() {
    const throughRefs = Array.isArray(spec.through) ? spec.through : [];
    const requested = [spec.from, ...throughRefs, spec.to];
    const resolved = requested.map((ref) => context.anchorResolver.resolve(ref));
    if (resolved.some((r) => !r)) {
      group.visible = false;
      return;
    }
    const anchors = resolved as NonNullable<(typeof resolved)[number]>[];

    let curve: THREE.Curve<THREE.Vector3>;
    let pathLength = 0;

    if (throughRefs.length > 0) {
      // Threaded segment: [previous bracket] -> ...through points... -> [next bracket].
      // No artificial bow is added because the intermediate attachment already gives the path
      // its real three-dimensional shape. The through point is pulled back along its normal by
      // `threadInset` so an eyelet's wire passes through the ring centre rather than its outer tip.
      const inset = spec.threadInset ?? 0;
      const points = anchors.map((r, index) => {
        const isThrough = index > 0 && index < anchors.length - 1;
        const ref = requested[index];
        // The inset is for a named eyelet/attachment the wire is threaded through. Bracket
        // slots and ordinary tooth control points must stay exactly on their sites.
        const isNamedAttachment = typeof ref === 'object' && ref !== null && 'aux' in ref;
        const p = r.position.clone();
        if (isThrough && isNamedAttachment) p.addScaledVector(r.normal, -inset);
        return p;
      });
      pathLength = points.slice(1).reduce((total, p, i) => total + p.distanceTo(points[i]), 0);
      if (pathLength < 0.6) {
        group.visible = false;
        return;
      }
      curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
    } else {
      const rA = anchors[0];
      const rB = anchors[1];
      const pA = rA.position.clone().addScaledVector(rA.normal, 0.12);
      const pB = rB.position.clone().addScaledVector(rB.normal, 0.16);
      const span = pA.distanceTo(pB);
      if (span < 1.0) {
        group.visible = false;
        return;
      }
      const avgNormal = rA.normal.clone().add(rB.normal).normalize();
      if (avgNormal.lengthSq() < 1e-4) avgNormal.set(0, 0, 1);
      const bow = spec.bow ?? 0.45;
      const mid = pA.clone().lerp(pB, 0.5).addScaledVector(avgNormal, bow);
      curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
      pathLength = span;
    }

    group.visible = true;
    const geom = new THREE.TubeGeometry(curve, Math.max(24, Math.round(pathLength * 10)), wireRadius, 7, false);
    mesh.geometry.dispose();
    mesh.geometry = geom;
    mesh.material = context.materials.getWireMaterial(spec.alloy || 'niti');
  }

  return {
    id: spec.id,
    type: 'wireTie',
    group,
    update,
    dispose() {
      mesh.geometry.dispose();
    }
  };
}
