/**
 * Reusable Non-Compliance Fixed Class II Corrector Module (Forsus FRD & Herbst Telescopic Rod).
 *
 * Dynamically telescopes and pivots EVERY animation frame (including mandible advancement & jaw opening!):
 *  - 'forsus' (default): Forsus Fatigue Resistant Device — upper molar EZ2 headgear-tube pivot clip,
 *                        telescopic stainless steel barrel, lower archwire hook push-rod plunger,
 *                        and a coaxial stainless-steel open-coil compression spring that visibly
 *                        compresses/expands as the arches move!
 *  - 'herbst'          : Rigid telescopic tube-and-plunger Class II mandibular advancement rod
 *                        with swivel axle pivots at both ends.
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorRef, ClassIICorrectorSpec } from '../core/scenarioTypes.ts';

export function createClassIICorrectorAuxiliary(spec: ClassIICorrectorSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_classIICorrector_${spec.id || 'anon'}`;

  const side = spec.side === 'left' ? 'left' : 'right';
  const style = spec.style || 'forsus';
  const turns = spec.turns ?? 14;

  const fromRef: AnchorRef =
    spec.from ?? { tooth: side === 'left' ? '26' : '16', site: 'auxTube' };
  const toRef: AnchorRef =
    spec.to ?? { wireBetween: side === 'left' ? ['33', '34'] : ['43', '44'], t: 0.5 };

  const steel = context.materials.stainlessSteel;
  const brushed = context.materials.brushedSteel;

  // Pivot container aligned along the telescopic axis (+Y = from upper molar toward lower archwire)
  const assembly = new THREE.Group();
  group.add(assembly);

  // 1) Upper EZ2 molar clip & swivel pivot yoke (seated at origin y = 0)
  const upperPivot = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.25, 14), brushed);
  upperPivot.rotation.x = Math.PI / 2;
  upperPivot.castShadow = true;
  assembly.add(upperPivot);

  const upperFlange = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.65, 16), steel);
  upperFlange.position.set(0, 1.4, 0);
  assembly.add(upperFlange);

  // 2) Outer telescopic cylinder barrel (unit length along +Y, scaled dynamically)
  const barrelGeom = new THREE.CylinderGeometry(0.92, 0.92, 1.0, 14);
  barrelGeom.translate(0, 0.5, 0);
  const barrelMesh = new THREE.Mesh(barrelGeom, steel);
  barrelMesh.castShadow = true;
  assembly.add(barrelMesh);

  // Mid sliding collar ring at distal end of outer barrel
  const barrelCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.24, 0.72, 16), brushed);
  assembly.add(barrelCollar);

  // 3) Inner stainless steel push-rod plunger (unit length along +Y, scaled dynamically)
  const rodGeom = new THREE.CylinderGeometry(0.56, 0.56, 1.0, 12);
  rodGeom.translate(0, 0.5, 0);
  const rodMesh = new THREE.Mesh(rodGeom, steel);
  rodMesh.castShadow = true;
  assembly.add(rodMesh);

  // 4) Lower archwire closed eyelet loop + crimp stop (positioned at y = dist)
  const lowerLoopGroup = new THREE.Group();
  const lowerEyelet = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.24, 10, 18), steel);
  lowerEyelet.rotation.y = Math.PI / 2;
  lowerLoopGroup.add(lowerEyelet);

  const lowerStop = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 1.0, 12), brushed);
  lowerStop.position.set(0, -0.95, 0);
  lowerLoopGroup.add(lowerStop);
  assembly.add(lowerLoopGroup);

  // 5) Coaxial open-coil compression spring (Forsus FRD signature visual!)
  let springMesh: THREE.Mesh | null = null;
  if (style === 'forsus') {
    springMesh = new THREE.Mesh(new THREE.BufferGeometry(), steel);
    springMesh.castShadow = true;
    assembly.add(springMesh);
  }

  let lastSpringLen = -1;
  function rebuildCoaxialSpring(springStart: number, springLen: number) {
    if (!springMesh || Math.abs(springLen - lastSpringLen) < 0.08) return;
    lastSpringLen = springLen;

    const coilR = 1.38;
    const wireR = 0.24;
    const steps = turns * 12;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const ang = f * turns * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(ang) * coilR,
          springStart + f * springLen,
          Math.sin(ang) * coilR
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geom = new THREE.TubeGeometry(curve, Math.round(steps * 1.25), wireR, 7, false);
    springMesh.geometry.dispose();
    springMesh.geometry = geom;
  }

  function update() {
    if (!context.dentalModel.state.showUpper || !context.dentalModel.state.showLower) {
      group.visible = false;
      return;
    }

    const rA = context.anchorResolver.resolve(fromRef);
    const rB = context.anchorResolver.resolve(toRef);
    if (!rA || !rB) {
      group.visible = false;
      return;
    }

    // Offset slightly buccally outside brackets so the telescopic rod & coaxial spring never clip enamel!
    const pA = rA.position.clone().addScaledVector(rA.normal, 1.55);
    const pB = rB.position.clone().addScaledVector(rB.normal, 1.28);

    const delta = pB.clone().sub(pA);
    const dist = delta.length();
    if (dist < 4.5) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const axisY = delta.clone().divideScalar(dist);
    const avgNorm = rA.normal.clone().add(rB.normal).normalize();
    const axisX = new THREE.Vector3().crossVectors(axisY, avgNorm);
    if (axisX.lengthSq() < 1e-4) axisX.set(1, 0, 0);
    axisX.normalize();
    const axisZ = new THREE.Vector3().crossVectors(axisX, axisY).normalize();

    assembly.position.copy(pA);
    assembly.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(axisX, axisY, axisZ));

    // Telescopic geometry proportions: outer barrel is ~58% of span (capped at 16mm), inner rod slides cleanly inside!
    const barrelLen = Math.min(16.0, Math.max(4.5, dist * 0.58));
    barrelMesh.position.set(0, 0.8, 0);
    barrelMesh.scale.set(1, barrelLen, 1);
    barrelCollar.position.set(0, 0.8 + barrelLen, 0);

    // Inner push-rod spans from inside the barrel out to the lower archwire loop
    const rodStart = Math.max(1.8, barrelLen * 0.35);
    const rodLen = Math.max(1.5, dist - rodStart - 0.5);
    rodMesh.position.set(0, rodStart, 0);
    rodMesh.scale.set(1, rodLen, 1);

    lowerLoopGroup.position.set(0, dist, 0);

    if (style === 'forsus') {
      const springStart = 1.75;
      const springLen = Math.max(3.2, barrelLen - 1.1);
      rebuildCoaxialSpring(springStart, springLen);
    }
  }

  return {
    id: spec.id,
    type: 'classIICorrector',
    group,
    update,
    dispose() {
      barrelGeom.dispose();
      rodGeom.dispose();
      if (springMesh) springMesh.geometry.dispose();
      assembly.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj !== barrelMesh && obj !== rodMesh && obj !== springMesh) {
          obj.geometry.dispose();
        }
      });
    }
  };
}
