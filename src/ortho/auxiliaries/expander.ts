/**
 * Reusable Maxillary Palatal Expander Module (Hyrax RPE, MARPE, & Quad-Helix):
 *  - 'hyrax'     : Tooth-borne Rapid Palatal Expander with central machined stainless steel
 *                  jackscrew (keyhole spindle + twin guide pins) and 4 heavy `.045"` arms
 *                  soldered to lingual pads/bands on first premolars & first molars (`14,16,24,26`).
 *  - 'marpe'     : Miniscrew-Assisted RPE featuring central jackscrew + 4 machined palatal
 *                  TAD guide sleeves with seated gold-anodized titanium mini-implants + molar arms.
 *  - 'quadHelix' : Classic `.036"` stainless steel W-shaped expansion spring with 4 helical coils
 *                  (2 anterior palatal helices + 2 posterior molar helices) and lingual arms.
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorFrame } from '../core/anchorResolver.ts';
import type { ExpanderSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';

function buildPalatalHelixPts(
  center: THREE.Vector3,
  radius: number,
  turns: number,
  startAngle: number,
  cw = 1
): THREE.Vector3[] {
  const steps = Math.round(turns * 16);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const ang = startAngle + cw * f * turns * Math.PI * 2;
    const dy = (f - 0.5) * 0.65;
    pts.push(
      new THREE.Vector3(
        center.x + Math.cos(ang) * radius,
        center.y + dy,
        center.z + Math.sin(ang) * radius
      )
    );
  }
  return pts;
}

export function createExpanderAuxiliary(spec: ExpanderSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_expander_${spec.id || 'anon'}`;

  const style = spec.style || 'hyrax';
  const defaultTeeth = style === 'hyrax' ? ['14', '16', '24', '26'] : ['16', '26'];
  const teeth = (spec.teeth && spec.teeth.length >= 2 ? spec.teeth : defaultTeeth)
    .map((t) => resolveToothId(t))
    .filter((t): t is string => Boolean(t));

  const steel = context.materials.getWireMaterial(spec.alloy || 'ss');
  const brushed = context.materials.brushedSteel;
  const tiMat = context.materials.titaniumTad;
  const goldCollar = context.materials.tadAnodized;

  const dynamicMeshes: THREE.Mesh[] = [];

  // Shared lingual attachment pads for anchor teeth
  const padGeom = new THREE.BoxGeometry(3.2, 2.2, 0.85);
  const pads: THREE.Mesh[] = teeth.map(() => {
    const m = new THREE.Mesh(padGeom, brushed);
    m.castShadow = true;
    group.add(m);
    return m;
  });

  // --- Jackscrew assembly for Hyrax & MARPE ---
  const screwGroup = new THREE.Group();
  let housingL: THREE.Mesh | null = null;
  let housingR: THREE.Mesh | null = null;
  let spindleMesh: THREE.Mesh | null = null;
  let keyholeCollar: THREE.Mesh | null = null;
  let guideAnt: THREE.Mesh | null = null;
  let guidePost: THREE.Mesh | null = null;
  const marpeTads: THREE.Group[] = [];

  if (style === 'hyrax' || style === 'marpe') {
    group.add(screwGroup);

    const housingGeom = new THREE.BoxGeometry(3.1, 2.6, 8.6);
    housingL = new THREE.Mesh(housingGeom, steel);
    housingR = new THREE.Mesh(housingGeom, steel);
    housingL.castShadow = true;
    housingR.castShadow = true;
    screwGroup.add(housingL, housingR);

    // Central threaded expansion spindle (X-axis)
    const spindleGeom = new THREE.CylinderGeometry(0.95, 0.95, 10.5, 16);
    spindleGeom.rotateZ(Math.PI / 2);
    spindleMesh = new THREE.Mesh(spindleGeom, brushed);
    screwGroup.add(spindleMesh);

    // Central activation keyhole collar + visible dark socket
    const collarGeom = new THREE.CylinderGeometry(1.38, 1.38, 1.55, 16);
    collarGeom.rotateZ(Math.PI / 2);
    keyholeCollar = new THREE.Mesh(collarGeom, steel);
    screwGroup.add(keyholeCollar);

    const keyHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 2.95, 10),
      new THREE.MeshStandardMaterial({ color: 0x1a222d, roughness: 0.6, metalness: 0.3 })
    );
    keyholeCollar.add(keyHole);

    // Twin parallel guide rails (anterior & posterior)
    const railGeom = new THREE.CylinderGeometry(0.54, 0.54, 11.2, 12);
    railGeom.rotateZ(Math.PI / 2);
    guideAnt = new THREE.Mesh(railGeom, steel);
    guideAnt.position.set(0, 0, 2.95);
    guidePost = new THREE.Mesh(railGeom, steel);
    guidePost.position.set(0, 0, -2.95);
    screwGroup.add(guideAnt, guidePost);

    // 4 Palatal TAD sleeves + seated titanium mini-implants for MARPE!
    if (style === 'marpe') {
      const tadOffsets: [number, number][] = [
        [-3.9, 3.8],
        [3.9, 3.8],
        [-3.9, -3.8],
        [3.9, -3.8]
      ];
      for (const [ox, oz] of tadOffsets) {
        const tadUnit = new THREE.Group();
        tadUnit.position.set(ox, 0.35, oz);

        // Machined guide ring sleeve extending from jackscrew housing
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 1.9, 16), brushed);
        tadUnit.add(sleeve);

        // Connecting strut to jackscrew body
        const strut = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 1.45), brushed);
        strut.position.set(-Math.sign(ox) * 1.4, -0.1, -Math.sign(oz) * 0.65);
        tadUnit.add(strut);

        // Seated titanium mini-implant hex head (visible from occlusal view!)
        const hexHead = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 1.25, 6), goldCollar);
        hexHead.position.set(0, -1.15, 0);
        tadUnit.add(hexHead);

        // Endosseous titanium shaft projecting superiorly (+Y) into palatal bone
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.48, 6.2, 12), tiMat);
        shaft.position.set(0, 3.6, 0);
        tadUnit.add(shaft);

        screwGroup.add(tadUnit);
        marpeTads.push(tadUnit);
      }
    }
  }

  // Reusable arm/wire meshes
  const armMeshes: THREE.Mesh[] = [];
  if (style === 'quadHelix') {
    const qhMesh = new THREE.Mesh(new THREE.BufferGeometry(), steel);
    qhMesh.castShadow = true;
    group.add(qhMesh);
    armMeshes.push(qhMesh);
    dynamicMeshes.push(qhMesh);
  } else {
    for (let i = 0; i < teeth.length; i++) {
      const m = new THREE.Mesh(new THREE.BufferGeometry(), steel);
      m.castShadow = true;
      group.add(m);
      armMeshes.push(m);
      dynamicMeshes.push(m);
    }
  }

  function update() {
    if (!context.dentalModel.state.showUpper) {
      group.visible = false;
      return;
    }

    const resolved: { fdi: string; frame: AnchorFrame }[] = [];
    for (const fdi of teeth) {
      const frame = context.anchorResolver.resolveToothSite(fdi, 'lingual', null, 0.45);
      if (frame) resolved.push({ fdi, frame });
    }
    if (resolved.length < 2) {
      group.visible = false;
      return;
    }
    group.visible = true;

    // Seat lingual pads flush against anchor teeth
    const padPts: THREE.Vector3[] = [];
    for (let i = 0; i < resolved.length; i++) {
      const { frame } = resolved[i];
      const p = frame.position.clone().addScaledVector(frame.normal, 0.38);
      padPts.push(p);

      const pad = pads[i];
      if (pad) {
        const zAx = frame.normal.clone().normalize();
        const yAx = frame.up.clone().normalize();
        const xAx = new THREE.Vector3().crossVectors(yAx, zAx).normalize();
        const yOrtho = new THREE.Vector3().crossVectors(zAx, xAx).normalize();
        pad.position.copy(p);
        pad.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAx, yOrtho, zAx));
      }
    }

    // Compute centroid of anchor lingual pads
    const centroid = new THREE.Vector3();
    for (const p of padPts) centroid.add(p);
    centroid.divideScalar(padPts.length);

    // Measure live transverse width (for dynamic jackscrew opening!)
    let minX = Infinity;
    let maxX = -Infinity;
    for (const p of padPts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
    }
    const transverseWidth = maxX - minX;
    const vaultLift = spec.vaultLift ?? (style === 'quadHelix' ? 9.6 : 8.6);

    if (style === 'quadHelix') {
      // Classic 4-helix stainless steel palatal expansion spring!
      const pR = padPts[0].x < padPts[1].x ? padPts[0] : padPts[1];
      const pL = padPts[0].x < padPts[1].x ? padPts[1] : padPts[0];
      const vaultY = centroid.y + vaultLift;

      // Resolve lingual canine/premolar reference targets for lateral sweeping arms
      const rAntR = context.anchorResolver.resolveToothSite('14', 'lingual', null, 0.48);
      const rAntL = context.anchorResolver.resolveToothSite('24', 'lingual', null, 0.48);
      const armEndR = rAntR
        ? rAntR.position.clone().addScaledVector(rAntR.normal, 0.55)
        : new THREE.Vector3(pR.x * 0.85, pR.y, pR.z + 12.5);
      const armEndL = rAntL
        ? rAntL.position.clone().addScaledVector(rAntL.normal, 0.55)
        : new THREE.Vector3(pL.x * 0.85, pL.y, pL.z + 12.5);

      const postHelixR = new THREE.Vector3(pR.x * 0.72, centroid.y + 5.8, pR.z - 2.4);
      const postHelixL = new THREE.Vector3(pL.x * 0.72, centroid.y + 5.8, pL.z - 2.4);
      const antHelixR = new THREE.Vector3(pR.x * 0.34, vaultY - 0.8, centroid.z + 11.2);
      const antHelixL = new THREE.Vector3(pL.x * 0.34, vaultY - 0.8, centroid.z + 11.2);

      const pts: THREE.Vector3[] = [
        // Right lateral sweeping lingual arm -> Right molar pad -> Right posterior helix
        armEndR,
        new THREE.Vector3((armEndR.x + pR.x) * 0.5, (armEndR.y + pR.y) * 0.5 + 0.6, (armEndR.z + pR.z) * 0.5),
        pR.clone().add(new THREE.Vector3(0.4, 0.4, 0)),
        ...buildPalatalHelixPts(postHelixR, 1.75, 1.75, 0.2, 1),
        // Right palatal bridge ascending to Right anterior helix
        new THREE.Vector3(pR.x * 0.54, vaultY - 1.5, centroid.z + 5.5),
        ...buildPalatalHelixPts(antHelixR, 1.75, 1.75, Math.PI * 0.6, -1),
        // Anterior palatal cross-bridge
        new THREE.Vector3(0, vaultY - 0.4, centroid.z + 13.4),
        // Left anterior helix -> Left palatal bridge -> Left posterior helix
        ...buildPalatalHelixPts(antHelixL, 1.75, 1.75, Math.PI * 0.4, 1),
        new THREE.Vector3(pL.x * 0.54, vaultY - 1.5, centroid.z + 5.5),
        ...buildPalatalHelixPts(postHelixL, 1.75, 1.75, Math.PI - 0.2, -1),
        // Left molar pad -> Left lateral sweeping lingual arm
        pL.clone().add(new THREE.Vector3(-0.4, 0.4, 0)),
        new THREE.Vector3((armEndL.x + pL.x) * 0.5, (armEndL.y + pL.y) * 0.5 + 0.6, (armEndL.z + pL.z) * 0.5),
        armEndL
      ];

      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.45);
      const geom = new THREE.TubeGeometry(curve, 180, 0.44, 10, false);
      armMeshes[0].geometry.dispose();
      armMeshes[0].geometry = geom;
      return;
    }

    // Hyrax RPE & MARPE: seat central jackscrew snugly below palatal vault
    const screwCenter = new THREE.Vector3(centroid.x, centroid.y + vaultLift, centroid.z + 0.5);
    screwGroup.position.copy(screwCenter);

    // Jackscrew split gap reflects explicit activationMm OR adapts smoothly to live inter-molar expansion
    const baseGap = spec.activationMm !== undefined
      ? Math.max(0.8, Math.min(8.5, spec.activationMm))
      : Math.max(1.8, Math.min(7.5, (transverseWidth - 30.0) * 0.55 + 2.4));

    const housingOffsetX = baseGap * 0.5 + 1.55;
    if (housingL && housingR) {
      housingR.position.set(-housingOffsetX, 0, 0);
      housingL.position.set(housingOffsetX, 0, 0);
    }
    const railScale = Math.max(0.85, (housingOffsetX * 2 + 3.4) / 11.2);
    if (spindleMesh) spindleMesh.scale.set(railScale, 1, 1);
    if (guideAnt) guideAnt.scale.set(railScale, 1, 1);
    if (guidePost) guidePost.scale.set(railScale, 1, 1);

    // Sweep heavy .045" connector arms from jackscrew housings to every anchor tooth pad!
    for (let i = 0; i < padPts.length; i++) {
      const pPad = padPts[i];
      const sideX = pPad.x < screwCenter.x ? -1 : 1;
      const sideZ = pPad.z >= screwCenter.z ? 1 : -1;

      const pStart = screwCenter
        .clone()
        .add(new THREE.Vector3(sideX * (housingOffsetX + 1.1), -0.15, sideZ * 2.5));
      const pKnee1 = new THREE.Vector3(
        THREE.MathUtils.lerp(pStart.x, pPad.x, 0.42),
        THREE.MathUtils.lerp(pStart.y, pPad.y, 0.28),
        THREE.MathUtils.lerp(pStart.z, pPad.z, 0.55)
      );
      const pKnee2 = new THREE.Vector3(
        THREE.MathUtils.lerp(pStart.x, pPad.x, 0.80),
        THREE.MathUtils.lerp(pStart.y, pPad.y, 0.78),
        THREE.MathUtils.lerp(pStart.z, pPad.z, 0.90)
      );

      const armCurve = new THREE.CatmullRomCurve3([pStart, pKnee1, pKnee2, pPad], false, 'centripetal', 0.5);
      const armGeom = new THREE.TubeGeometry(armCurve, 26, 0.52, 10, false);
      armMeshes[i].geometry.dispose();
      armMeshes[i].geometry = armGeom;
    }
  }

  return {
    id: spec.id,
    type: 'expander',
    group,
    update,
    dispose() {
      padGeom.dispose();
      for (const m of dynamicMeshes) m.geometry.dispose();
      screwGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
    }
  };
}
