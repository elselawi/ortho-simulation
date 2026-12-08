/**
 * Reusable 3D Biomechanical Force Vector (F), Moment Arc (M), & Center of Resistance (CR) Overlay Module.
 *
 * Lets any simulation visualize authentic orthodontic physics right on top of the 3D dentition:
 *  - Force Arrow: glowing translucent 3D shaft + cone pointing from `origin` toward `target` OR along clinical direction
 *    (`direction: 'distal'|'mesial'|'buccal'|'lingual'|'intrusion'|'extrusion'` or `[dx, dy, dz]`)
 *  - Optional Center of Resistance (CR) marker sphere on the tooth root (`showCR: true`)
 *  - Optional Moment arc showing rotational/tipping/torquing tendency (`moment: 'tipMesial'|'tipDistal'|'torqueCrownLabial'|...`)
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorRefShape, ForceVectorSpec } from '../core/scenarioTypes.ts';

export function createForceVectorAuxiliary(spec: ForceVectorSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_forceVector_${spec.id || 'anon'}`;
  group.userData.isBiomechanicalOverlay = true;

  const color = new THREE.Color(spec.color || '#22d3ee');
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    transparent: true,
    opacity: 0.88
  });

  // Arrow container oriented along +Y
  const arrowGroup = new THREE.Group();
  const shaftGeom = new THREE.CylinderGeometry(0.24, 0.24, 1, 10);
  shaftGeom.translate(0, 0.5, 0);
  const shaft = new THREE.Mesh(shaftGeom, mat);

  const headGeom = new THREE.ConeGeometry(0.68, 1.75, 14);
  headGeom.translate(0, 0.875, 0);
  const head = new THREE.Mesh(headGeom, mat);

  arrowGroup.add(shaft, head);
  group.add(arrowGroup);

  // Optional Center of Resistance (CR) glowing marker
  const origin: AnchorRefShape | undefined =
    typeof spec.origin === 'string' ? { tooth: spec.origin } : (spec.origin as AnchorRefShape | undefined);

  let crSphere: THREE.Mesh | null = null;
  if (spec.showCR && origin?.tooth) {
    const crMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      transparent: true,
      opacity: 0.92
    });
    crSphere = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 12), crMat);
    group.add(crSphere);
  }

  // Visual arrow length derived from force in grams/cN (e.g. 150g -> ~7.5 mm) or explicit `length`
  const grams = spec.grams || spec.magnitude || 150;
  const arrowLength = spec.length || Math.max(4.5, Math.min(13.0, 3.2 + grams * 0.028));

  function update() {
    // Respect global biomechanical overlay visibility flag
    if (context.showForceVectors === false) {
      group.visible = false;
      return;
    }

    const rOrigin = context.anchorResolver.resolve(spec.origin || spec.from);
    if (!rOrigin) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const start = rOrigin.position.clone().addScaledVector(rOrigin.normal, 0.9);
    let dir = new THREE.Vector3(0, 1, 0);
    let len = arrowLength;

    if (spec.to || spec.target) {
      const rTarget = context.anchorResolver.resolve(spec.to || spec.target);
      if (rTarget) {
        const diff = rTarget.position.clone().sub(rOrigin.position);
        const dist = diff.length();
        if (dist > 0.2) {
          dir.copy(diff).normalize();
          len = Math.min(arrowLength, Math.max(3.0, dist * 0.68));
        }
      }
    } else if (typeof spec.direction === 'string') {
      const d = spec.direction.toLowerCase();
      if (d === 'mesial') dir.copy(rOrigin.tangent);
      else if (d === 'distal') dir.copy(rOrigin.tangent).negate();
      else if (d === 'buccal' || d === 'labial') dir.copy(rOrigin.normal);
      else if (d === 'lingual' || d === 'palatal') dir.copy(rOrigin.normal).negate();
      else if (d === 'extrusion' || d === 'occlusal') dir.copy(rOrigin.up);
      else if (d === 'intrusion' || d === 'apical') dir.copy(rOrigin.up).negate();
    } else if (Array.isArray(spec.direction) && spec.direction.length === 3) {
      dir.set(spec.direction[0], spec.direction[1], spec.direction[2]).normalize();
    }

    const shaftLen = Math.max(1.2, len - 1.75);
    shaft.scale.set(1, shaftLen, 1);
    head.position.set(0, shaftLen, 0);

    arrowGroup.position.copy(start);
    arrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());

    if (crSphere && origin?.tooth) {
      const crAnchor = context.anchorResolver.resolve({ tooth: origin.tooth, site: 'cr' });
      if (crAnchor) {
        crSphere.visible = true;
        crSphere.position.copy(crAnchor.position);
      } else {
        crSphere.visible = false;
      }
    }
  }

  return {
    id: spec.id,
    type: 'forceVector',
    group,
    update,
    dispose() {
      shaftGeom.dispose();
      headGeom.dispose();
      mat.dispose();
      if (crSphere) {
        crSphere.geometry.dispose();
        const crMat = crSphere.material;
        if (Array.isArray(crMat)) crMat.forEach((m) => m.dispose());
        else crMat.dispose();
      }
    }
  };
}
