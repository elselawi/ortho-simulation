/**
 * Reusable Orthodontic Hooks Module:
 *  - Crimpable Archwire Ball Hook (crimped directly onto any archwire segment)
 *  - Extended Power Arm (long gingival arm reaching toward Center of Resistance for bodily retraction)
 *  - Kobayashi Ligature Hook
 *
 * Clinical Soft-Tissue Safety Design:
 *  The hook stem always flares gently BUCCALLY/LABIALLY (+Z outward away from attached gingiva)
 *  before curving distally at the ball tip — preventing gingival impingement or mucosal inflammation!
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { HookSpec } from '../core/scenarioTypes.ts';

export function createHookAuxiliary(spec: HookSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_hook_${spec.id || 'anon'}`;

  const style = spec.style || 'crimpable'; // 'crimpable' | 'powerArm' | 'kobayashi'
  const length = spec.length !== undefined ? spec.length : style === 'powerArm' ? 6.4 : 3.2;
  const direction = spec.direction || 'gingival'; // 'gingival' | 'occlusal'
  const bendDir: 'distal' | 'mesial' | 'straight' =
    spec.bend === 'mesial' || spec.bend === 'straight' || spec.bend === 'distal'
      ? spec.bend
      : spec.direction === 'mesial' || spec.direction === 'straight'
        ? spec.direction
        : 'distal';
  const buccalClearance = spec.buccalClearance !== undefined ? spec.buccalClearance : 1.05;
  const steel = context.materials.stainlessSteel;

  const pivot = new THREE.Group();
  group.add(pivot);

  // 1) Precision crimped sleeve wrapping around archwire
  const sleeveLen = style === 'kobayashi' ? 0.9 : 1.55;
  const sleeveGeom = new THREE.CylinderGeometry(0.45, 0.45, sleeveLen, 12);
  sleeveGeom.rotateZ(Math.PI / 2);
  const sleeve = new THREE.Mesh(sleeveGeom, steel);
  sleeve.castShadow = true;
  pivot.add(sleeve);

  // 2) Stem rising safely BUCCALLY (+Z strictly increasing away from gingiva!) and curving distally at tip
  const stemMesh = new THREE.Mesh(new THREE.BufferGeometry(), steel);
  stemMesh.castShadow = true;
  pivot.add(stemMesh);

  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.39, 12, 10), steel);
  pivot.add(ballMesh);

  const tipMarker = new THREE.Object3D();
  pivot.add(tipMarker);

  let builtBendSign: number | null = null;
  function rebuildStemGeometry(sign: number) {
    if (builtBendSign === sign) return;
    builtBendSign = sign;
    const curvePts = [
      new THREE.Vector3(0, 0, 0.28),
      new THREE.Vector3(0, length * 0.28, 0.28 + buccalClearance * 0.58),
      new THREE.Vector3(sign * 0.24, length * 0.72, 0.28 + buccalClearance * 0.94),
      new THREE.Vector3(sign * 0.95, length, 0.28 + buccalClearance)
    ];
    const stemCurve = new THREE.CatmullRomCurve3(curvePts);
    stemMesh.geometry.dispose();
    stemMesh.geometry = new THREE.TubeGeometry(stemCurve, 16, 0.21, 8, false);

    const tipLocal = curvePts[curvePts.length - 1];
    ballMesh.position.copy(tipLocal);
    tipMarker.position.copy(tipLocal);
  }
  rebuildStemGeometry(1);

  const anchorSpec =
    spec.anchor ||
    (spec.wireBetween ? { wireBetween: spec.wireBetween, t: spec.t ?? 0.5, arch: spec.arch } : null);

  function update() {
    const resolved = context.anchorResolver.resolve(anchorSpec);
    if (!resolved) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const tangent = resolved.tangent.clone().normalize();
    const normal = resolved.normal.clone().normalize();
    // Gingival points apically (-resolved.up)
    const stemAxis =
      direction === 'occlusal'
        ? resolved.up.clone().normalize()
        : resolved.up.clone().negate().normalize();

    // Strict right-handed orthonormal frame where +Z ALWAYS points BUCCALLY outward away from gingiva!
    const xAxis = new THREE.Vector3().crossVectors(stemAxis, normal).normalize();
    const zAxis = new THREE.Vector3().crossVectors(xAxis, stemAxis).normalize();

    // Wire tangent runs Patient Right -> Patient Left; distal points posteriorly away from midline
    const distalWorld = resolved.position.x < 0 ? tangent.clone().negate() : tangent.clone();
    const distalSign = Math.sign(distalWorld.dot(xAxis)) || 1;
    const desiredSign = bendDir === 'straight' ? 0 : bendDir === 'mesial' ? -distalSign : distalSign;
    rebuildStemGeometry(desiredSign);

    const mat4 = new THREE.Matrix4().makeBasis(xAxis, stemAxis, zAxis);
    pivot.position.copy(resolved.position);
    pivot.quaternion.setFromRotationMatrix(mat4);
    pivot.updateMatrixWorld(true);
  }

  if (spec.id) {
    context.anchorResolver.registerNamedAnchor(spec.id, () => {
      tipMarker.updateWorldMatrix(true, false);
      const pos = new THREE.Vector3();
      tipMarker.getWorldPosition(pos);
      const resolved = context.anchorResolver.resolve(anchorSpec);
      return {
        position: pos,
        normal: resolved ? resolved.normal.clone() : new THREE.Vector3(0, 0, 1),
        tangent: resolved ? resolved.tangent.clone() : new THREE.Vector3(1, 0, 0),
        up: resolved ? resolved.up.clone() : new THREE.Vector3(0, 1, 0),
        arch: resolved ? resolved.arch : 'upper'
      };
    });
  }

  return {
    id: spec.id,
    type: 'hook',
    group,
    update,
    dispose() {
      if (spec.id) context.anchorResolver.unregisterNamedAnchor(spec.id);
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
    }
  };
}
