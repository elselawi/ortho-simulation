/**
 * Reusable Individual-Tooth Torquing & Uprighting Spring Module:
 *  - 'warren'     : Classic Warren Torquing Spring threaded over the archwire flanking a single
 *                   bracket — twin mesial/distal helical coils + central U-shaped labial paddle
 *                   conforming directly to the live labial enamel surface at the cervical third
 *                   (palatal root torque) or incisal third (labial root torque) with zero clipping!
 *  - 'uprighting' : Single-coil Root Uprighting Spring (Begg / Tip-Edge / vertical-slot style)
 *                   with a compact buccal coil and an active arm hooking onto the archwire mesially
 *                   or distally to generate a 2nd-order root-paralleling couple!
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { TorquingSpringSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';
import { getToothSurfacePoint } from '../geometry/toothGeometry.ts';
import { resolveBracketVRatio } from '../geometry/bracketGeometry.ts';

function buildHelixArcPoints(
  center: THREE.Vector3,
  axis: THREE.Vector3,
  uVec: THREE.Vector3,
  vVec: THREE.Vector3,
  radius: number,
  pitchLen: number,
  turns: number,
  startAngle = 0
): THREE.Vector3[] {
  const steps = Math.round(turns * 14);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const ang = startAngle + f * turns * Math.PI * 2;
    const axial = (f - 0.5) * pitchLen;
    pts.push(
      center
        .clone()
        .addScaledVector(axis, axial)
        .addScaledVector(uVec, Math.cos(ang) * radius)
        .addScaledVector(vVec, Math.sin(ang) * radius)
    );
  }
  return pts;
}

export function createTorquingSpringAuxiliary(spec: TorquingSpringSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_torquingSpring_${spec.id || spec.tooth || 'anon'}`;

  const fdi = resolveToothId(spec.tooth);
  const style = spec.style || 'warren';
  const direction = spec.direction || (style === 'uprighting' ? 'distalRoot' : 'palatalRoot');
  const wireRadius = spec.wireRadius ?? 0.16;
  const mat = context.materials.getWireMaterial(spec.alloy || 'ss');

  const pivot = new THREE.Group();
  group.add(pivot);

  const springMesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  springMesh.castShadow = true;
  pivot.add(springMesh);

  let builtKey: string | null = null;
  const terminalMeshes = (spec.cinchBack ?? []).map(() => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    group.add(mesh);
    return mesh;
  });
  const terminalKeys: string[] = [];
  let tailPoints: THREE.Vector3[] = [];

  function buildGeometry(
    armSignX: number,
    padW: number,
    contactY: number,
    contactZ: number,
    midY: number,
    midZ: number
  ) {
    // Quantize surface contacts slightly so geometry only rebuilds when tooth/bracket moves meaningfully
    const key = `${style}_${direction}_${armSignX}_${padW.toFixed(2)}_${contactY.toFixed(2)}_${contactZ.toFixed(2)}_${midY.toFixed(2)}_${midZ.toFixed(2)}_${tailPoints.map(p => p.toArray().map(v => v.toFixed(2)).join(',')).join(';')}`;
    if (builtKey === key) return;
    builtKey = key;

    const pts: THREE.Vector3[] = [];

    if (style === 'uprighting') {
      // Compact 2-turn buccal coil positioned slightly gingival to the bracket center,
      // vertical stem engaging bracket slot, and active horizontal arm hooking over the archwire!
      const coilCenter = new THREE.Vector3(0, -1.68, 0.72);
      const axisZ = new THREE.Vector3(0, 0, 1);
      const uX = new THREE.Vector3(1, 0, 0);
      const vY = new THREE.Vector3(0, 1, 0);

      // Vertical pin engaging the bracket body (buccal to slot floor, never into enamel)
      pts.push(new THREE.Vector3(0, 0.92, 0.42));
      pts.push(new THREE.Vector3(0, -0.45, 0.54));
      pts.push(new THREE.Vector3(0, -1.25, 0.64));

      // 2-turn helical uprighting coil
      const coilPts = buildHelixArcPoints(coilCenter, axisZ, uX, vY, 0.70, 0.34, 2.0, Math.PI * 0.5);
      pts.push(...coilPts);

      // Active lever arm curving buccally then hooking cleanly onto the archwire mesially or distally
      const reach = armSignX * (padW * 0.5 + 2.65);
      pts.push(new THREE.Vector3(armSignX * 1.45, -2.05, 0.96));
      pts.push(new THREE.Vector3(armSignX * 2.95, -1.42, 0.98));
      pts.push(new THREE.Vector3(reach, -0.38, 0.74));
      pts.push(new THREE.Vector3(reach, 0.34, 0.34));
      pts.push(new THREE.Vector3(reach - armSignX * 0.34, 0.42, 0.06));
    } else {
      // Classic Warren Torquing Spring:
      // Left stabilizing tail -> Left 2.25-turn coil coaxial with archwire ->
      // Surface-conforming U-shaped labial pressure paddle resting cleanly ON outer enamel ->
      // Right 2.25-turn coil -> Right stabilizing tail!
      const isIncisal = direction === 'labialRoot';
      const spurSignY = isIncisal ? 1 : -1; // +Y = occlusal/incisal, -Y = gingival/cervical
      const coilX = padW * 0.5 + 0.58;
      const coilR = 0.56;
      const axisX = new THREE.Vector3(1, 0, 0);
      const uY = new THREE.Vector3(0, 1, 0);
      const vZ = new THREE.Vector3(0, 0, 1);

      // Left outer stabilizing leg resting cleanly along the labial face of the archwire
      if (tailPoints[0]) {
        pts.push(tailPoints[0].clone());
        pts.push(tailPoints[0].clone().lerp(new THREE.Vector3(-coilX - 0.78, 0.04, 0.46), 0.5));
      } else pts.push(new THREE.Vector3(-coilX - 1.55, 0.05, 0.44));
      pts.push(new THREE.Vector3(-coilX - 0.78, 0.04, 0.46));

      // Left helical torsion coil around the archwire
      const leftCoil = buildHelixArcPoints(
        new THREE.Vector3(-coilX, 0, 0.04),
        axisX,
        uY,
        vZ,
        coilR,
        0.68,
        2.25,
        0
      );
      pts.push(...leftCoil);

      // Central U-shaped labial paddle:
      // Clears bracket tie-wings cleanly at wing margin, then sweeps smoothly onto the EXACT
      // outer labial enamel surface (contactZ + wireRadius + clearance) so it NEVER embeds in enamel!
      const legOuterX = padW * 0.5 + 0.14;
      const padHalfW = Math.min(1.22, padW * 0.38);
      const wingClearZ = Math.max(0.66, midZ + 0.36);
      const shoulderZ = Math.max(contactZ + 0.14, midZ + 0.24);
      const cornerZ = contactZ + 0.06; // subtle labial relief at corners over curved mesiodistal enamel
      const apexZ = contactZ + 0.10;   // central crossbar rests crisply proud of labial enamel crest

      pts.push(new THREE.Vector3(-legOuterX, spurSignY * 1.18, wingClearZ));
      pts.push(new THREE.Vector3(-padHalfW - 0.32, midY, shoulderZ));
      pts.push(new THREE.Vector3(-padHalfW, contactY, cornerZ));
      pts.push(new THREE.Vector3(0, contactY + spurSignY * 0.16, apexZ));
      pts.push(new THREE.Vector3(padHalfW, contactY, cornerZ));
      pts.push(new THREE.Vector3(padHalfW + 0.32, midY, shoulderZ));
      pts.push(new THREE.Vector3(legOuterX, spurSignY * 1.18, wingClearZ));

      // Right helical torsion coil around the archwire
      const rightCoil = buildHelixArcPoints(
        new THREE.Vector3(coilX, 0, 0.04),
        axisX,
        uY,
        vZ,
        coilR,
        0.68,
        2.25,
        Math.PI * 0.5
      );
      pts.push(...rightCoil);

      // Right outer stabilizing leg resting cleanly along the archwire
      pts.push(new THREE.Vector3(coilX + 0.78, 0.04, 0.46));
      if (tailPoints[1]) {
        pts.push(new THREE.Vector3(coilX + 0.78, 0.04, 0.46).lerp(tailPoints[1], 0.5));
        pts.push(tailPoints[1].clone());
      } else pts.push(new THREE.Vector3(coilX + 1.55, 0.05, 0.44));
    }

    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.45);
    const geom = new THREE.TubeGeometry(curve, Math.max(104, pts.length * 2), wireRadius, 8, false);
    springMesh.geometry.dispose();
    springMesh.geometry = geom;
  }

  function update() {
    if (!fdi) {
      group.visible = false;
      return;
    }
    const entry = context.dentalModel.teeth.get(fdi);
    if (!entry || entry.missing || !entry.hasBracket || !entry.group.visible) {
      group.visible = false;
      return;
    }
    const archVisible =
      entry.spec.arch === 'upper' ? context.dentalModel.state.showUpper : context.dentalModel.state.showLower;
    if (!archVisible || !context.dentalModel.state.showBrackets) {
      group.visible = false;
      return;
    }

    const r = context.anchorResolver.resolveToothSite(fdi, 'slot');
    if (!r) {
      group.visible = false;
      return;
    }
    group.visible = true;

    // Strict right-handed bracket frame: +Y = occlusal, +Z = buccal
    const zAxis = r.normal.clone().normalize();
    const yAxis = r.up.clone().normalize();
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
    const yOrtho = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();

    const mesialSignInFrame = r.tangent.dot(xAxis) >= 0 ? 1 : -1;
    const armDirSign = direction === 'mesialRoot' ? mesialSignInFrame : -mesialSignInFrame;

    // Match exact tooth bracket width so coils flank tie-wings cleanly without clipping
    const isLowerIncisor = entry.spec.type === 'incisor_lower';
    const isLateral = entry.spec.type === 'incisor_lateral';
    const padW = isLowerIncisor ? 2.65 : isLateral ? 2.95 : 3.40;

    // Sample the LIVE labial enamel surface at the cervical (or incisal) third in bracket local coords!
    const baseV = resolveBracketVRatio(entry.spec, entry.bracketPlacement);
    const isIncisal = direction === 'labialRoot';
    const vTarget = isIncisal ? Math.min(0.84, baseV + 0.24) : Math.max(0.20, baseV - 0.22);
    const vMid = (baseV + vTarget) * 0.5;

    const surfContact = getToothSurfacePoint(entry.spec, 'buccal', vTarget, entry.baseline.mesialSign);
    const surfMid = getToothSurfacePoint(entry.spec, 'buccal', vMid, entry.baseline.mesialSign);

    const worldContact = entry.getWorldPoint(
      surfContact.position.clone().addScaledVector(surfContact.normal, wireRadius + 0.14)
    );
    const worldMid = entry.getWorldPoint(
      surfMid.position.clone().addScaledVector(surfMid.normal, wireRadius + 0.18)
    );

    const relContact = worldContact.sub(r.position);
    const relMid = worldMid.sub(r.position);

    const contactY = relContact.dot(yOrtho);
    const contactZ = relContact.dot(zAxis);
    const midY = relMid.dot(yOrtho);
    const midZ = relMid.dot(zAxis);

    // Resolve both braces in the live target frame; do not rotate neighboring supports
    // with the target crown. Ordering by local X handles either arch/quadrant.
    tailPoints = (spec.adjacentTeeth ?? []).flatMap(tooth => {
      const support = context.anchorResolver.resolveToothSite(tooth, 'slot');
      if (!support) return [];
      const rel = support.position.clone().addScaledVector(support.normal, wireRadius + 0.08).sub(r.position);
      return [new THREE.Vector3(rel.dot(xAxis), rel.dot(yOrtho), rel.dot(zAxis))];
    }).sort((a, b) => a.x - b.x);

    // Terminal bends are a separate part of the base archwire, not spring tails
    // or a crimp stop. Route distal to each terminal molar slot, then gingivally.
    terminalMeshes.forEach((mesh, i) => {
      const tooth = spec.cinchBack?.[i];
      const slot = tooth ? context.anchorResolver.resolveToothSite(tooth, 'slot') : null;
      mesh.visible = !!slot;
      if (!slot) return;
      const distal = slot.tangent.clone().normalize().negate();
      const end = slot.position.clone().addScaledVector(distal, 3.2);
      const points = [
        slot.position.clone(),
        slot.position.clone().addScaledVector(distal, 2.7),
        end,
        end.clone().addScaledVector(slot.up, -0.7),
        end.clone().addScaledVector(slot.up, -1.6).addScaledVector(distal, -0.35),
      ];
      const terminalKey = points.map(p => p.toArray().map(v => v.toFixed(3)).join(',')).join(';');
      if (terminalKeys[i] === terminalKey) return;
      terminalKeys[i] = terminalKey;
      const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
      mesh.geometry.dispose();
      mesh.geometry = new THREE.TubeGeometry(curve, 32, wireRadius, 8, false);
    });
    buildGeometry(armDirSign, padW, contactY, contactZ, midY, midZ);

    const mat4 = new THREE.Matrix4().makeBasis(xAxis, yOrtho, zAxis);
    pivot.position.copy(r.position);
    pivot.quaternion.setFromRotationMatrix(mat4);
    pivot.updateMatrixWorld(true);
  }

  return {
    id: spec.id,
    type: 'torquingSpring',
    group,
    update,
    dispose() {
      springMesh.geometry.dispose();
      terminalMeshes.forEach(mesh => mesh.geometry.dispose());
    }
  };
}
