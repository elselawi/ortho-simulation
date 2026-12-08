/**
 * Reusable Transpalatal Arch (TPA), Nance Appliance, & Lower Lingual Holding Arch Module.
 *
 * Spans bilaterally between left and right molar lingual surfaces (e.g. `teeth: ['16', '26']`
 * for upper TPA/Nance, or `teeth: ['46', '36']` for lower lingual arch):
 *  - 'tpa' (default): Heavy .036" stainless steel arch hugging the palatal vault with classic midline omega loop!
 *  - 'nance': Palatal arch extending anteriorly with translucent pink acrylic Nance button against anterior palatal rugae
 *  - 'lingualArch': Lower lingual holding arch contouring smoothly behind lower incisors
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { PalatalArchSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';

export function createPalatalArchAuxiliary(spec: PalatalArchSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_palatalArch_${spec.id || 'anon'}`;

  const style = spec.style || 'tpa'; // 'tpa' | 'nance' | 'lingualArch'
  const defaultTeeth = style === 'lingualArch' ? ['46', '36'] : ['16', '26'];
  const teeth = (spec.teeth || defaultTeeth)
    .map((t) => resolveToothId(t))
    .filter((t): t is string => Boolean(t));

  const steel = context.materials.stainlessSteel;
  const wireMesh = new THREE.Mesh(new THREE.BufferGeometry(), steel);
  wireMesh.castShadow = true;
  group.add(wireMesh);

  // Molar lingual sheaths
  const sheathGeom = new THREE.BoxGeometry(2.8, 1.5, 1.2);
  const sheathL = new THREE.Mesh(sheathGeom, context.materials.brushedSteel);
  const sheathR = new THREE.Mesh(sheathGeom, context.materials.brushedSteel);
  group.add(sheathL, sheathR);

  // Optional acrylic Nance palatal button
  let nanceButton: THREE.Mesh | null = null;
  if (style === 'nance') {
    const acrylicMat = context.materials.getElastomericMaterial(0xe88f9e, 0.84);
    const btnGeom = new THREE.SphereGeometry(4.5, 18, 14);
    btnGeom.scale(1.15, 0.36, 0.95);
    nanceButton = new THREE.Mesh(btnGeom, acrylicMat);
    group.add(nanceButton);
  }

  function update() {
    if (teeth.length < 2) {
      group.visible = false;
      return;
    }

    const rA = context.anchorResolver.resolveToothSite(teeth[0], 'lingual', null, 0.45);
    const rB = context.anchorResolver.resolveToothSite(teeth[1], 'lingual', null, 0.45);
    if (!rA || !rB) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const pA = rA.position.clone().addScaledVector(rA.normal, 0.4);
    const pB = rB.position.clone().addScaledVector(rB.normal, 0.4);
    sheathR.position.copy(pA);
    sheathL.position.copy(pB);

    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    let pts;

    if (style === 'lingualArch') {
      // Contour forward behind the lower anterior lingual cingula!
      const rL1 = context.anchorResolver.resolveToothSite('41', 'lingual', null, 0.35);
      const rL2 = context.anchorResolver.resolveToothSite('31', 'lingual', null, 0.35);
      const antMid =
        rL1 && rL2
          ? rL1.position.clone().add(rL2.position).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.5, -1.6))
          : new THREE.Vector3(0, mid.y, 17.0);

      const midR = pA.clone().lerp(antMid, 0.52);
      midR.x = pA.x * 0.72;
      const midL = pB.clone().lerp(antMid, 0.52);
      midL.x = pB.x * 0.72;

      pts = [pA, midR, antMid, midL, pB];
    } else if (style === 'nance') {
      const vaultY = mid.y + (spec.vaultLift ?? 11.2);
      const buttonPos = new THREE.Vector3(mid.x, vaultY - 1.2, mid.z + 16.5);
      if (nanceButton) nanceButton.position.copy(buttonPos);

      pts = [
        pA,
        new THREE.Vector3(pA.x * 0.72, mid.y + 7.5, mid.z + 5.0),
        new THREE.Vector3(pA.x * 0.28, vaultY - 0.8, mid.z + 13.5),
        buttonPos,
        new THREE.Vector3(pB.x * 0.28, vaultY - 0.8, mid.z + 13.5),
        new THREE.Vector3(pB.x * 0.72, mid.y + 7.5, mid.z + 5.0),
        pB
      ];
    } else {
      // Classic Transpalatal Arch (TPA) arching smoothly over palatal vault with midline omega loop!
      const vaultY = mid.y + (spec.vaultLift ?? 10.6);
      const omegaDir = spec.omegaDirection === 'anterior' ? 1 : -1; // usually opens posteriorly
      pts = [
        pA,
        new THREE.Vector3(pA.x * 0.72, mid.y + 6.8, mid.z),
        new THREE.Vector3(pA.x * 0.24, vaultY, mid.z),
        new THREE.Vector3(pA.x * 0.14, vaultY + 0.2, mid.z + omegaDir * 3.2),
        new THREE.Vector3(0, vaultY + 0.3, mid.z + omegaDir * 4.4),
        new THREE.Vector3(pB.x * 0.14, vaultY + 0.2, mid.z + omegaDir * 3.2),
        new THREE.Vector3(pB.x * 0.24, vaultY, mid.z),
        new THREE.Vector3(pB.x * 0.72, mid.y + 6.8, mid.z),
        pB
      ];
    }

    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const geom = new THREE.TubeGeometry(curve, 64, 0.48, 10, false);
    wireMesh.geometry.dispose();
    wireMesh.geometry = geom;
  }

  return {
    id: spec.id,
    type: 'palatalArch',
    group,
    update,
    dispose() {
      wireMesh.geometry.dispose();
      sheathGeom.dispose();
      if (nanceButton) nanceButton.geometry.dispose();
    }
  };
}
