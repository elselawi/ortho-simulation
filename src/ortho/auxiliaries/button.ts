/**
 * Reusable Bondable Buttons, Eyelets & Bite Turbos Module:
 *  - 'button' (default): Stainless steel bondable lingual/palatal/buccal button (mesh base + stem + mushroom cap)
 *  - 'eyelet': Low-profile surgical traction eyelet (ideal for impacted canines)
 *  - 'biteTurbo': Translucent blue composite anterior palatal bite ramp or posterior occlusal bite block
 *
 * Registers its live attachment head under `spec.id` so elastics, power chains, or cantilevers
 * can attach directly to `{ aux: '<button-id>' }`!
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorRef, ButtonSpec } from '../core/scenarioTypes.ts';

export function createButtonAuxiliary(spec: ButtonSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_button_${spec.id || 'anon'}`;

  const style = spec.style || 'button'; // 'button' | 'eyelet' | 'biteTurbo'
  const surface = spec.surface || spec.site || (style === 'biteTurbo' ? 'palatal' : 'lingual');
  const pivot = new THREE.Group();
  group.add(pivot);

  const tipMarker = new THREE.Object3D();

  if (style === 'biteTurbo') {
    // Translucent clinical blue resin bite ramp / occlusal turbo
    const mat = spec.color
      ? context.materials.getElastomericMaterial(spec.color, 0.86)
      : context.materials.biteTurboBlue;
    const w = spec.width || 3.6;
    const h = spec.height || 2.8;
    const d = spec.depth || 2.1;

    // Wedge-shaped rounded composite cushion
    const rampGeom = new THREE.SphereGeometry(1, 18, 14);
    rampGeom.scale(w * 0.5, h * 0.5, d * 0.5);
    const ramp = new THREE.Mesh(rampGeom, mat);
    ramp.position.set(0, 0, d * 0.32);
    ramp.castShadow = true;
    pivot.add(ramp);
    tipMarker.position.set(0, 0, d * 0.65);
  } else if (style === 'eyelet') {
    const steel = context.materials.stainlessSteel;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.30, 16), context.materials.brushedSteel);
    base.rotation.x = Math.PI / 2;
    base.position.z = 0.12;
    pivot.add(base);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.22, 10, 18), steel);
    ring.position.z = 0.78;
    ring.rotation.y = Math.PI / 2;
    pivot.add(ring);

    tipMarker.position.set(0, 0, 1.15);
  } else {
    // Classic orthodontic bondable lingual/buccal button (base pad + waisted stem + mushroom cap)
    const steel = context.materials.stainlessSteel;
    const brushed = context.materials.brushedSteel;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.32, 18), brushed);
    base.rotation.x = Math.PI / 2;
    base.position.z = 0.12;
    base.castShadow = true;
    pivot.add(base);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.85, 14), steel);
    stem.rotation.x = Math.PI / 2;
    stem.position.z = 0.62;
    pivot.add(stem);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.08, 18, 14), steel);
    cap.scale.set(1.0, 1.0, 0.48);
    cap.position.z = 1.15;
    cap.castShadow = true;
    pivot.add(cap);

    // Attachment groove sits right under the mushroom cap
    tipMarker.position.set(0, 0, 0.88);
  }

  pivot.add(tipMarker);

  const anchorSpec: AnchorRef =
    spec.anchor ?? {
      tooth: spec.tooth ?? '',
      site: surface,
      vRatio: spec.vRatio,
      offset: spec.offset
    };

  function update() {
    const resolved = context.anchorResolver.resolve(anchorSpec);
    if (!resolved) {
      group.visible = false;
      return;
    }
    group.visible = true;

    // Local +Z points along outward surface normal
    const zAxis = resolved.normal.clone().normalize();
    const yAxis = resolved.up.clone().normalize();
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
    const yOrtho = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();

    const mat4 = new THREE.Matrix4().makeBasis(xAxis, yOrtho, zAxis);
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
    type: style === 'biteTurbo' ? 'biteTurbo' : 'button',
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
