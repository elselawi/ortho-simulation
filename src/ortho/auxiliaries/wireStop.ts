/**
 * Reusable Archwire Stops, Gurin Locks & Protective Bumper Sleeves Module:
 *  - 'crimpable' : Compact split stainless steel cylinder crimped directly onto a live archwire
 *                  (midline wire-slide stop, arch-length stop mesial to molar tube, open-coil stop)
 *  - 'gurin'     : Precision adjustable Gurin screw-lock with knurled hex tightening nut + optional
 *                  gingival elastic hook post (registers `spec.id` as a live named anchor!)
 *  - 'sleeve'    : Translucent frosted silicone/Teflon protective bumper tubing threaded coaxially
 *                  along a live archwire span (e.g. across an extraction space or edentulous span)
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorRef, WireStopSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';

export function createWireStopAuxiliary(spec: WireStopSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_wireStop_${spec.id || 'anon'}`;

  const style = spec.style || (spec.between ? 'sleeve' : 'crimpable');
  const steel = context.materials.stainlessSteel;
  const brushed = context.materials.brushedSteel;

  // --- Mode 1: Protective Bumper Sleeve spanning between two teeth along live archwire ---
  if (style === 'sleeve') {
    const sleeveMat = spec.color
      ? context.materials.getElastomericMaterial(spec.color, spec.opacity ?? 0.72)
      : context.materials.siliconeSleeve;
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), sleeveMat);
    mesh.castShadow = true;
    group.add(mesh);

    const pair = Array.isArray(spec.between) ? spec.between : spec.wireBetween;

    function updateSleeve() {
      if (!Array.isArray(pair) || pair.length < 2) {
        group.visible = false;
        return;
      }
      const fdiA = resolveToothId(pair[0]);
      const fdiB = resolveToothId(pair[1]);
      if (!fdiA || !fdiB) {
        group.visible = false;
        return;
      }
      const entryA = context.dentalModel.teeth.get(fdiA);
      const arch = spec.arch || (entryA ? entryA.spec.arch : 'upper');
      const archVisible =
        arch === 'upper' ? context.dentalModel.state.showUpper : context.dentalModel.state.showLower;
      if (!archVisible || !context.dentalModel.state.showWires) {
        group.visible = false;
        return;
      }

      const wire = context.dentalModel.getActiveWire(arch);
      let spinePts = wire?.getSubPointsBetween ? wire.getSubPointsBetween(fdiA, fdiB, 28) : null;
      if (!spinePts || spinePts.length < 2) {
        const rA = context.anchorResolver.resolveToothSite(fdiA, 'slot');
        const rB = context.anchorResolver.resolveToothSite(fdiB, 'slot');
        if (!rA || !rB) {
          group.visible = false;
          return;
        }
        spinePts = [rA.position.clone(), rB.position.clone()];
      }

      const fullCurve = new THREE.CatmullRomCurve3(spinePts, false, 'centripetal', 0.5);
      const totalLen = fullCurve.getLength();
      if (totalLen < 2.6) {
        group.visible = false;
        return;
      }
      group.visible = true;

      // Trim cleanly just inside both bracket edges
      const trimFrac = Math.min(0.24, 1.55 / totalLen);
      const pts: THREE.Vector3[] = [];
      const segs = 28;
      for (let i = 0; i <= segs; i++) {
        const t = trimFrac + (i / segs) * (1 - trimFrac * 2);
        pts.push(fullCurve.getPoint(t));
      }
      const trimmed = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
      const geom = new THREE.TubeGeometry(trimmed, 32, 0.56, 12, false);
      mesh.geometry.dispose();
      mesh.geometry = geom;
    }

    return {
      id: spec.id,
      type: 'wireStop',
      group,
      update: updateSleeve,
      dispose() {
        mesh.geometry.dispose();
      }
    };
  }

  // --- Mode 2 & 3: Point-mounted Crimpable Stop or Gurin Lock ---
  const pivot = new THREE.Group();
  group.add(pivot);
  const tipMarker = new THREE.Object3D();
  pivot.add(tipMarker);

  const length = spec.length ?? (style === 'gurin' ? 2.35 : 1.95);

  if (style === 'gurin') {
    // Machined Gurin Lock body: rectangular slotted housing + threaded buccal barrel + hex tightening nut + optional hook post
    const housing = new THREE.Mesh(new THREE.BoxGeometry(length, 1.48, 1.25), brushed);
    housing.castShadow = true;
    pivot.add(housing);

    // Threaded barrel projecting buccally (+Z)
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.15, 14), steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, 0.86);
    barrel.castShadow = true;
    pivot.add(barrel);

    // Hexagonal tightening nut on buccal end
    const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.55, 6), steel);
    hexNut.rotation.x = Math.PI / 2;
    hexNut.position.set(0, 0, 1.38);
    hexNut.castShadow = true;
    pivot.add(hexNut);

    // Recessed slotted screw head detail
    const screwSlot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.12), brushed);
    screwSlot.position.set(0, 0, 1.66);
    pivot.add(screwSlot);

    if (spec.hook !== false) {
      // Short buccally-cleared gingival hook post on the Gurin lock
      const hookCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.45, 0.48),
        new THREE.Vector3(0, 1.55, 0.95),
        new THREE.Vector3(0.42, 2.65, 1.15)
      ]);
      const hookStem = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 12, 0.20, 8, false), steel);
      hookStem.castShadow = true;
      pivot.add(hookStem);

      const hookBall = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), steel);
      hookBall.position.set(0.42, 2.65, 1.15);
      pivot.add(hookBall);
      tipMarker.position.set(0.42, 2.65, 1.15);
    } else {
      tipMarker.position.set(0, 0, 1.38);
    }
  } else {
    // Classic compact Crimpable Archwire Stop: chamfered stainless steel split cylinder with crimp waist!
    const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, length, 14), steel);
    mainTube.rotation.z = Math.PI / 2;
    mainTube.castShadow = true;
    pivot.add(mainTube);

    // Subtle mesial & distal crimped end-collars for realistic machined stop silhouette
    for (const sx of [-1, 1]) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.34, 14), brushed);
      collar.rotation.z = Math.PI / 2;
      collar.position.set(sx * (length * 0.42), 0, 0);
      pivot.add(collar);
    }
    tipMarker.position.set(0, 0, 0.62);
  }

  const anchorSpec: AnchorRef | null =
    spec.anchor ??
    (spec.wireBetween ? { wireBetween: spec.wireBetween, t: spec.t ?? 0.5, arch: spec.arch } : null);

  function updateStop() {
    const resolved = context.anchorResolver.resolve(anchorSpec);
    if (!resolved) {
      group.visible = false;
      return;
    }
    const archVisible =
      resolved.arch === 'upper' ? context.dentalModel.state.showUpper : context.dentalModel.state.showLower;
    if (!archVisible || !context.dentalModel.state.showWires) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const tangent = resolved.tangent.clone().normalize();
    // +Y points gingivally (-resolved.up) so Gurin hook always flares gingivally
    const gingAxis = resolved.up.clone().negate().normalize();
    const normal = resolved.normal.clone().normalize();

    const yAxis = gingAxis.clone().addScaledVector(tangent, -gingAxis.dot(tangent)).normalize();
    const zAxis = new THREE.Vector3().crossVectors(tangent, yAxis).normalize();
    if (zAxis.dot(normal) < 0) {
      zAxis.negate();
      tangent.negate();
    }

    const mat4 = new THREE.Matrix4().makeBasis(tangent, yAxis, zAxis);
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
    type: 'wireStop',
    group,
    update: updateStop,
    dispose() {
      if (spec.id) context.anchorResolver.unregisterNamedAnchor(spec.id);
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
    }
  };
}
