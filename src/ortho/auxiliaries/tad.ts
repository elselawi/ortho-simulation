/**
 * Reusable Titanium Orthodontic Mini-Implant (TAD / Temporary Anchorage Device) Module.
 *
 * High-detail clinical geometry:
 *  - Endosseous threaded titanium screw shaft (visible inside translucent gingiva / X-ray view!)
 *  - Smooth anodized transmucosal gingival collar
 *  - Hexagonal driver flange
 *  - Orthodontic button head with undercut neck groove for NiTi coils, power chains, or elastics
 *
 * Placement options:
 *  - Interradicular: `{ betweenTeeth: ['15', '16'], apicalOffset: 6.5, buccalOffset: 1.0 }`
 *  - Infrazygomatic Crest (IZC): `{ betweenTeeth: ['16', '17'], apicalOffset: 9.5, buccalOffset: 2.2, insertionAngle: 35 }`
 *  - Mandibular Buccal Shelf: `{ betweenTeeth: ['46', '47'], apicalOffset: 8.5, buccalOffset: 2.4, insertionAngle: 30 }`
 *  - Palatal slope: `{ betweenTeeth: ['15', '16'], side: 'palatal', apicalOffset: 7.5 }`
 *
 * Registers its live head anchor under `spec.id` for `{ tad: '<id>' }` references!
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorRef, TadSpec } from '../core/scenarioTypes.ts';

export function createTadAuxiliary(spec: TadSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_tad_${spec.id || 'anon'}`;

  const screwLength = spec.length || 8.0; // mm endosseous length
  const screwRadius = (spec.diameter || 1.6) * 0.5;
  const insertionAngleDeg = spec.insertionAngle !== undefined ? spec.insertionAngle : 22; // slight apical angulation

  const ti = context.materials.titaniumTad;
  const collarMat = context.materials.tadAnodized;

  const pivot = new THREE.Group();
  group.add(pivot);

  // Local TAD axis:
  //   z = 0 -> gingival mucosal emergence surface
  //   z < 0 -> threaded screw penetrating into alveolar bone (length = screwLength)
  //   z > 0 -> transmucosal collar + hex neck + button head projecting into vestibule

  // 1) Tapered core screw shaft
  const shaftGeom = new THREE.CylinderGeometry(screwRadius * 0.72, screwRadius * 0.30, screwLength, 14);
  shaftGeom.rotateX(Math.PI / 2);
  const shaft = new THREE.Mesh(shaftGeom, ti);
  shaft.position.z = -screwLength * 0.5;
  pivot.add(shaft);

  // 2) Helical screw threads along endosseous shaft
  const threadTurns = Math.round(screwLength * 1.15);
  const threadPts: THREE.Vector3[] = [];
  const steps = threadTurns * 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = -0.5 - t * (screwLength - 1.1);
    const angle = t * threadTurns * Math.PI * 2;
    const r = screwRadius * (1.0 - 0.52 * Math.pow(t, 1.8));
    threadPts.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, z));
  }
  const threadCurve = new THREE.CatmullRomCurve3(threadPts);
  const threadMesh = new THREE.Mesh(new THREE.TubeGeometry(threadCurve, steps, 0.13, 5, false), ti);
  pivot.add(threadMesh);

  // 3) Smooth anodized transmucosal collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(screwRadius * 1.05, screwRadius * 0.88, 1.35, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 0.45;
  collar.castShadow = true;
  pivot.add(collar);

  // 4) Hexagonal driver flange
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.65, 6), ti);
  hex.rotation.x = Math.PI / 2;
  hex.position.z = 1.38;
  hex.castShadow = true;
  pivot.add(hex);

  // 5) Attachment neck waist + rounded button head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.65, 14), collarMat);
  neck.rotation.x = Math.PI / 2;
  neck.position.z = 1.98;
  pivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(1.12, 16, 12), ti);
  head.scale.set(1.0, 1.0, 0.55);
  head.position.z = 2.50;
  head.castShadow = true;
  pivot.add(head);

  // Live anchor marker right at the TAD attachment neck!
  const headMarker = new THREE.Object3D();
  headMarker.position.set(0, 0, 2.02);
  pivot.add(headMarker);

  const anchorSpec: AnchorRef =
    spec.anchor ?? {
    arch: spec.arch,
    betweenTeeth: spec.betweenTeeth,
    side: spec.side || 'buccal',
    apicalOffset: spec.apicalOffset !== undefined ? spec.apicalOffset : 6.4,
    buccalOffset: spec.buccalOffset !== undefined ? spec.buccalOffset : 0.9
  };

  function update() {
    const resolved = context.anchorResolver.resolve(anchorSpec);
    if (!resolved) {
      group.visible = false;
      return;
    }
    group.visible = true;

    // Align +Z outward along buccal/palatal normal, tilted slightly apically so screw clears roots
    const zAxis = resolved.normal.clone().normalize();
    const yAxis = resolved.up.clone().normalize(); // occlusal
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
    const yOrtho = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();

    const mat4 = new THREE.Matrix4().makeBasis(xAxis, yOrtho, zAxis);
    const baseQuat = new THREE.Quaternion().setFromRotationMatrix(mat4);

    // Tilt screw tip apically (rotating +Z head slightly occlusally around +X)
    const tiltQuat = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(1, 0, 0),
      (insertionAngleDeg * Math.PI) / 180
    );

    pivot.position.copy(resolved.position);
    pivot.quaternion.copy(baseQuat).multiply(tiltQuat);
    pivot.updateMatrixWorld(true);
  }

  if (spec.id) {
    context.anchorResolver.registerNamedAnchor(spec.id, () => {
      headMarker.updateWorldMatrix(true, false);
      const pos = new THREE.Vector3();
      headMarker.getWorldPosition(pos);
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
    type: 'tad',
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
