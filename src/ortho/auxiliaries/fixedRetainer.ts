/**
 * Reusable Bonded Fixed Lingual / Palatal Retainer Module (3-to-3 or 2-to-2 Retention).
 *
 * Authentic post-orthodontic retention appliance:
 *  - 'braided' (default): Coaxial multi-strand twisted `.0175"` stainless steel Twistflex wire
 *                         rendered as intertwined dual metallic helical strands smoothly contoured
 *                         across every bonded tooth's lingual/palatal enamel!
 *  - 'solid'            : Smooth round `.0195"` stainless steel canine-to-canine retainer wire
 *  - 'chain'            : Low-profile flat CAD/CAM Ortho-FlexTech / Memotain style lingual ribbon
 *  - Contoured translucent tooth-colored composite resin bonding pads seated over the wire on
 *    every bonded tooth!
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorFrame } from '../core/anchorResolver.ts';
import type { FixedRetainerSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';

function buildBraidedWireGeometry(
  curve: THREE.CatmullRomCurve3,
  strandRadius: number,
  twistPitchMm = 1.35
): THREE.BufferGeometry {
  const arcLen = curve.getLength();
  const twists = Math.max(6, Math.round(arcLen / twistPitchMm));
  const steps = Math.max(80, twists * 8);
  const radialSegs = 6;

  const positions: number[] = [];
  const indices: number[] = [];

  const appendStrand = (phaseOffset: number) => {
    const pts: THREE.Vector3[] = [];
    const prevT = curve.getTangent(0).normalize();
    const ref = Math.abs(prevT.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const n = new THREE.Vector3().crossVectors(prevT, ref).normalize();
    const b = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const axis = new THREE.Vector3();

    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const p = curve.getPoint(f);
      const tang = curve.getTangent(f).normalize();
      if (i > 0) {
        axis.crossVectors(prevT, tang);
        const s = axis.length();
        if (s > 1e-5) {
          axis.divideScalar(s);
          const ang = Math.acos(Math.max(-1, Math.min(1, prevT.dot(tang))));
          q.setFromAxisAngle(axis, ang);
          n.applyQuaternion(q);
        }
        n.addScaledVector(tang, -n.dot(tang)).normalize();
        prevT.copy(tang);
      }
      b.crossVectors(tang, n).normalize();

      const theta = f * twists * Math.PI * 2 + phaseOffset;
      const offsetR = strandRadius * 0.90;
      pts.push(
        p
          .clone()
          .addScaledVector(n, Math.cos(theta) * offsetR)
          .addScaledVector(b, Math.sin(theta) * offsetR)
      );
    }

    const baseIdx = positions.length / 3;
    const stride = radialSegs + 1;
    const prevT2 = pts[1].clone().sub(pts[0]).normalize();
    const n2 = new THREE.Vector3().crossVectors(prevT2, ref).normalize();
    const b2 = new THREE.Vector3();

    for (let i = 0; i < pts.length; i++) {
      const tang =
        i === 0
          ? pts[1].clone().sub(pts[0]).normalize()
          : i === pts.length - 1
            ? pts[i].clone().sub(pts[i - 1]).normalize()
            : pts[i + 1].clone().sub(pts[i - 1]).normalize();

      if (i > 0) {
        axis.crossVectors(prevT2, tang);
        const s = axis.length();
        if (s > 1e-5) {
          axis.divideScalar(s);
          const ang = Math.acos(Math.max(-1, Math.min(1, prevT2.dot(tang))));
          q.setFromAxisAngle(axis, ang);
          n2.applyQuaternion(q);
        }
        n2.addScaledVector(tang, -n2.dot(tang)).normalize();
        prevT2.copy(tang);
      }
      b2.crossVectors(tang, n2).normalize();

      const p = pts[i];
      for (let j = 0; j <= radialSegs; j++) {
        const phi = (j / radialSegs) * Math.PI * 2;
        const cp = Math.cos(phi) * strandRadius;
        const sp = Math.sin(phi) * strandRadius;
        positions.push(
          p.x + n2.x * cp + b2.x * sp,
          p.y + n2.y * cp + b2.y * sp,
          p.z + n2.z * cp + b2.z * sp
        );
      }
    }

    for (let i = 0; i < pts.length - 1; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = baseIdx + i * stride + j;
        const c = baseIdx + (i + 1) * stride + j;
        // (tangent, normal, binormal) here is left-handed, so wind the strand outward explicitly
        indices.push(a, a + 1, c);
        indices.push(a + 1, c + 1, c);
      }
    }
  };

  appendStrand(0);
  appendStrand(Math.PI);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export function createFixedRetainerAuxiliary(spec: FixedRetainerSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_fixedRetainer_${spec.id || 'anon'}`;

  const arch = spec.arch || 'lower';
  const defaultTeeth =
    arch === 'upper' ? ['12', '11', '21', '22'] : ['43', '42', '41', '31', '32', '33'];
  const teeth = (Array.isArray(spec.teeth) && spec.teeth.length >= 2 ? spec.teeth : defaultTeeth)
    .map((t) => resolveToothId(t))
    .filter((t): t is string => Boolean(t));

  const style = spec.style || 'braided';
  const vRatio = spec.vRatio ?? 0.56;

  const wireMat = context.materials.stainlessSteel;
  const padMat = spec.padColor
    ? context.materials.getElastomericMaterial(spec.padColor, spec.opacity ?? 0.88)
    : context.materials.compositeResin;

  const wireMesh = new THREE.Mesh(new THREE.BufferGeometry(), wireMat);
  wireMesh.castShadow = true;
  group.add(wireMesh);

  // Sculpted smooth composite bonding dome geometry (one per bonded tooth)
  const padGeom = new THREE.SphereGeometry(1.0, 14, 12);
  padGeom.scale(1.42, 1.02, 0.44);
  const padMeshes: THREE.Mesh[] = teeth.map(() => {
    const m = new THREE.Mesh(padGeom, padMat);
    m.castShadow = true;
    group.add(m);
    return m;
  });

  function update() {
    const resolved: AnchorFrame[] = [];
    for (const fdi of teeth) {
      const entry = context.dentalModel.teeth.get(fdi);
      if (!entry || entry.missing || !entry.group.visible) continue;
      const frame = context.anchorResolver.resolveToothSite(fdi, 'lingual', null, vRatio);
      if (frame) resolved.push(frame);
    }

    if (resolved.length < 2) {
      group.visible = false;
      return;
    }

    const archVisible =
      resolved[0].arch === 'upper'
        ? context.dentalModel.state.showUpper
        : context.dentalModel.state.showLower;
    if (!archVisible) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const wirePts: THREE.Vector3[] = [];
    for (let i = 0; i < resolved.length; i++) {
      const r = resolved[i];
      // Offset gently into lingual space so wire sits cleanly against enamel
      const pt = r.position.clone().addScaledVector(r.normal, 0.28);
      wirePts.push(pt);

      const pad = padMeshes[i];
      if (pad) {
        pad.visible = true;
        const zAx = r.normal.clone().normalize();
        const yAx = r.up.clone().normalize();
        const xAx = new THREE.Vector3().crossVectors(yAx, zAx).normalize();
        const yOrtho = new THREE.Vector3().crossVectors(zAx, xAx).normalize();
        pad.position.copy(r.position).addScaledVector(zAx, 0.24);
        pad.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAx, yOrtho, zAx));
      }
    }
    for (let i = resolved.length; i < padMeshes.length; i++) {
      padMeshes[i].visible = false;
    }

    const curve = new THREE.CatmullRomCurve3(wirePts, false, 'centripetal', 0.48);
    let geom: THREE.BufferGeometry;
    if (style === 'solid') {
      geom = new THREE.TubeGeometry(curve, Math.max(48, resolved.length * 14), 0.26, 10, false);
    } else if (style === 'chain') {
      // Flattened lingual CAD/CAM ribbon
      geom = new THREE.TubeGeometry(curve, Math.max(56, resolved.length * 16), 0.30, 6, false);
    } else {
      geom = buildBraidedWireGeometry(curve, 0.165, 1.35);
    }

    wireMesh.geometry.dispose();
    wireMesh.geometry = geom;
  }

  return {
    id: spec.id,
    type: 'fixedRetainer',
    group,
    update,
    dispose() {
      wireMesh.geometry.dispose();
      padGeom.dispose();
    }
  };
}
