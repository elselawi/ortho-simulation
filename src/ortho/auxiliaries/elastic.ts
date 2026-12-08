/**
 * Reusable Dynamic Orthodontic Elastics Module (with Buccal Bracket Collision Clearance).
 *
 * Supports:
 *  - 2-point elastics (Class II, Class III, Crossbite, Midline Diagonal): realistic closed
 *    double-strand stretched latex band wrapping cleanly around both anchor hooks.
 *  - Multi-point (3+ anchors) elastics (Vertical Triangle, Anterior/Posterior Box, Trapezoid).
 *
 * Collision-Free Buccal Draping:
 *  Intermediate stations along every buccal/intermaxillary span are automatically projected
 *  buccally outside intervening brackets & enamel crowns so elastics NEVER clip behind brackets!
 *  (Crossbite elastics involving a palatal/lingual anchor automatically bypass buccal projection.)
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorFrame } from '../core/anchorResolver.ts';
import type { AnchorRef, AnchorRefShape, ElasticSpec } from '../core/scenarioTypes.ts';

function isPalatalOrLingualRef(ref: AnchorRef): boolean {
  if (!ref || typeof ref !== 'object') return false;
  const anchor = ref as AnchorRefShape;
  const site = String(anchor.site || anchor.surface || '').toLowerCase();
  return site === 'palatal' || site === 'lingual';
}

/**
 * Push a world-space point strictly buccal of any nearby bracket tie-wing face so
 * intermaxillary elastics drape smoothly IN FRONT OF intervening brackets.
 */
function enforceBuccalBracketClearance(
  point: THREE.Vector3,
  context: AuxContext,
  minClearance = 1.45
): THREE.Vector3 {
  const teeth = context.dentalModel.teeth;
  const out = point.clone();

  for (const entry of teeth.values()) {
    if (!entry.group.visible || entry.missing) continue;
    const archVisible =
      entry.spec.arch === 'upper'
        ? context.dentalModel.state.showUpper
        : context.dentalModel.state.showLower;
    if (!archVisible) continue;

    const anchor = context.anchorResolver.resolveToothSite(entry.fdi, 'slot');
    if (!anchor) continue;

    const toPt = out.clone().sub(anchor.position);
    const buccalDist = toPt.dot(anchor.normal);

    // Lateral/vertical distance perpendicular to buccal normal
    const tangentProj = toPt.clone().addScaledVector(anchor.normal, -buccalDist);
    const perpDist = tangentProj.length();

    // Influence radius around each bracket (covers bracket width + adjacent embrasure)
    const influenceR = entry.spec.mesiodistal * 0.62;
    if (perpDist < influenceR && buccalDist > -6.5 && buccalDist < minClearance) {
      // Smooth bell-shaped push so transitions between brackets stay silky smooth
      const weight = Math.cos((perpDist / influenceR) * Math.PI * 0.5);
      const needed = (minClearance - buccalDist) * Math.pow(weight, 0.55);
      if (needed > 0) {
        out.addScaledVector(anchor.normal, needed);
      }
    }
  }

  return out;
}

/**
 * Build a cleared 3D centerline path between pA and pB, ensuring every intermediate sample
 * clears intervening brackets buccally.
 */
function buildClearedSpanPoints(
  rA: AnchorFrame,
  rB: AnchorFrame,
  context: AuxContext,
  isCrossbite: boolean,
  extraLift = 0.55
): { pA: THREE.Vector3; pB: THREE.Vector3; mids: THREE.Vector3[] } {
  const pA = rA.position.clone().addScaledVector(rA.normal, isCrossbite ? 0.15 : 0.45);
  const pB = rB.position.clone().addScaledVector(rB.normal, isCrossbite ? 0.15 : 0.45);

  const steps = 6;
  const pts: THREE.Vector3[] = [];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const avgNorm = rA.normal.clone().lerp(rB.normal, t).normalize();
    let p = pA.clone().lerp(pB, t);
    if (!isCrossbite) {
      const archBell = Math.sin(t * Math.PI) * extraLift;
      p.addScaledVector(avgNorm, archBell);
      p = enforceBuccalBracketClearance(p, context, 1.55);
    }
    pts.push(p);
  }

  // Gentle Laplacian smoothing pass over intermediate points for crisp natural band tension
  if (!isCrossbite && pts.length >= 3) {
    const smoothed = pts.map((p) => p.clone());
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < smoothed.length; i++) {
        const prev = i === 0 ? pA : smoothed[i - 1];
        const next = i === smoothed.length - 1 ? pB : smoothed[i + 1];
        const avg = prev.clone().add(next).multiplyScalar(0.5);
        // Only smooth outward/tangent, never pull inward behind clearance!
        smoothed[i].lerp(avg, 0.28);
        smoothed[i] = enforceBuccalBracketClearance(smoothed[i], context, 1.48);
      }
    }
    return { pA, pB, mids: smoothed };
  }

  return { pA, pB, mids: pts };
}

export function createElasticAuxiliary(spec: ElasticSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_elastic_${spec.id || 'anon'}`;

  const mat = spec.color
    ? context.materials.getElastomericMaterial(spec.color, spec.opacity ?? 0.90)
    : context.materials.elasticAmber;

  const baseThickness = spec.thickness || 0.34;
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.castShadow = true;
  group.add(mesh);

  const anchorRefs = Array.isArray(spec.anchors)
    ? spec.anchors
    : [spec.from, spec.to].filter((r): r is AnchorRef => Boolean(r));

  const isCrossbite =
    Boolean(spec.crossbite) || anchorRefs.some((ref) => isPalatalOrLingualRef(ref));

  function update() {
    if (anchorRefs.length < 2) {
      group.visible = false;
      return;
    }

    const resolved = anchorRefs
      .map((r) => context.anchorResolver.resolve(r))
      .filter((r): r is AnchorFrame => Boolean(r));
    if (resolved.length < 2) {
      group.visible = false;
      return;
    }
    group.visible = true;

    let loopPts: THREE.Vector3[] = [];
    let perimeter = 0;

    if (resolved.length === 2) {
      const rA = resolved[0];
      const rB = resolved[1];
      const dist = rA.position.distanceTo(rB.position);
      if (dist < 0.5) {
        group.visible = false;
        return;
      }

      const { pA, pB, mids } = buildClearedSpanPoints(
        rA,
        rB,
        context,
        isCrossbite,
        spec.lift !== undefined ? spec.lift : 0.65
      );

      const axis = pB.clone().sub(pA).normalize();
      const avgNormal = rA.normal.clone().add(rB.normal).normalize();
      if (avgNormal.lengthSq() < 1e-4) avgNormal.set(0, 0, 1);

      let side = new THREE.Vector3().crossVectors(axis, avgNormal);
      if (side.lengthSq() < 1e-4) side.set(0, 1, 0);
      side.normalize();

      const loopR = 0.50;
      const midSep = Math.max(0.24, 0.44 - dist * 0.006);

      // Upper strand (pA -> mids -> pB)
      loopPts.push(pA.clone().addScaledVector(axis, -loopR));
      loopPts.push(pA.clone().addScaledVector(side, loopR));
      for (const m of mids) {
        loopPts.push(m.clone().addScaledVector(side, midSep));
      }
      loopPts.push(pB.clone().addScaledVector(side, loopR));
      loopPts.push(pB.clone().addScaledVector(axis, loopR));

      // Lower return strand (pB -> reversed mids -> pA)
      loopPts.push(pB.clone().addScaledVector(side, -loopR));
      for (let i = mids.length - 1; i >= 0; i--) {
        loopPts.push(mids[i].clone().addScaledVector(side, -midSep));
      }
      loopPts.push(pA.clone().addScaledVector(side, -loopR));

      perimeter = dist * 2;
    } else {
      // Multi-point Triangle / Box / Trapezoid closed loop with buccal clearance on every edge!
      const centroid = new THREE.Vector3();
      for (const r of resolved) centroid.add(r.position);
      centroid.divideScalar(resolved.length);

      for (let i = 0; i < resolved.length; i++) {
        const cur = resolved[i];
        const next = resolved[(i + 1) % resolved.length];
        const outDir = cur.position.clone().sub(centroid).normalize();
        const pCur = cur.position
          .clone()
          .addScaledVector(outDir, 0.30)
          .addScaledVector(cur.normal, isCrossbite ? 0.2 : 0.55);
        loopPts.push(pCur);

        const { mids } = buildClearedSpanPoints(cur, next, context, isCrossbite, 0.55);
        // Sample 2 cleared midpoints per polygon edge
        if (mids.length >= 3) {
          loopPts.push(mids[1], mids[mids.length - 2]);
        } else if (mids.length > 0) {
          loopPts.push(mids[Math.floor(mids.length / 2)]);
        }
        perimeter += cur.position.distanceTo(next.position);
      }
    }

    const stretchFactor = Math.max(0.70, Math.min(1.12, 1.06 - perimeter * 0.005));
    const radius = baseThickness * stretchFactor;

    const curve = new THREE.CatmullRomCurve3(loopPts, true, 'centripetal', 0.45);
    const segs = Math.max(64, loopPts.length * 6);
    const geom = new THREE.TubeGeometry(curve, segs, radius, 8, true);

    mesh.geometry.dispose();
    mesh.geometry = geom;
  }

  return {
    id: spec.id,
    type: 'elastic',
    group,
    update,
    dispose() {
      mesh.geometry.dispose();
    }
  };
}
