/**
 * Photorealistic Stretched Elastomeric Power Chain (C-Chain) Module.
 *
 * Authored clinical orthodontic geometry:
 *  1. Stretched rounded-rectangular elastomeric engagement collars seated in the ligature
 *     undercut *behind* the tie-wing heads of every twin bracket (tubes/buttons carry the
 *     collar on their buccal face instead).
 *  2. Continuous repeating stretched oval polyurethane chain eyelets (with true open
 *     central oval holes and seamless inter-link webs!) spanning every interbracket gap
 *     labial to the archwire, hugging smoothly along its contour!
 *  3. Physically authentic Poisson thinning & link elongation as spans stretch wider!
 *
 * Options:
 *  - anchors: ordered list of tooth IDs or anchor descriptors (e.g. ['13','12','11','21','22','23'])
 *  - color: hex or CSS color (default '#79a8c9' clinical pearl-blue / silver-clear)
 *  - spacing: 'closed' | 'short' | 'long' (unstretched link pitch)
 */

import * as THREE from 'three';
import type { AuxContext } from './index.ts';
import type { AnchorFrame } from '../core/anchorResolver.ts';
import type { PowerChainSpec } from '../core/scenarioTypes.ts';

const PITCH_BY_SPACING = {
  closed: 2.35,
  short: 2.95,
  long: 3.55
};

/**
 * Append a flat-profile stretched oval elastomeric chain ring (stadium / oval torus with true open hole!)
 * oriented in world space at `center` with local axes `(axisTangent, axisUp, axisNormal)`.
 */
function appendStretchedOvalLink(
  positions: number[],
  indices: number[],
  center: THREE.Vector3,
  axisTangent: THREE.Vector3,
  axisUp: THREE.Vector3,
  axisNormal: THREE.Vector3,
  halfLen: number,
  halfWidth: number,
  tubeRadiusT: number,
  tubeRadiusN: number
) {
  const ringSegs = 20;
  const tubeSegs = 7;
  const baseIdx = positions.length / 3;

  const pCenter = new THREE.Vector3();
  const rOut = new THREE.Vector3();

  for (let i = 0; i <= ringSegs; i++) {
    const theta = (i / ringSegs) * Math.PI * 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    // Super-elliptical elongated oval ring (authentic molded C-chain link silhouette!)
    const sx = Math.sign(ct) * Math.pow(Math.abs(ct), 0.72) * halfLen;
    const sy = Math.sign(st) * Math.pow(Math.abs(st), 0.82) * halfWidth;

    pCenter
      .copy(center)
      .addScaledVector(axisTangent, sx)
      .addScaledVector(axisUp, sy);

    // Outward radial direction in the (tangent, up) plane of the chain ribbon
    rOut
      .set(0, 0, 0)
      .addScaledVector(axisTangent, ct / Math.max(0.2, halfLen))
      .addScaledVector(axisUp, st / Math.max(0.2, halfWidth))
      .normalize();

    for (let j = 0; j <= tubeSegs; j++) {
      const phi = (j / tubeSegs) * Math.PI * 2;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);

      // Flattened molded polyurethane ribbon profile (wider in plane, flatter labiolingually!)
      const vx = pCenter.x + rOut.x * (cp * tubeRadiusT) + axisNormal.x * (sp * tubeRadiusN);
      const vy = pCenter.y + rOut.y * (cp * tubeRadiusT) + axisNormal.y * (sp * tubeRadiusN);
      const vz = pCenter.z + rOut.z * (cp * tubeRadiusT) + axisNormal.z * (sp * tubeRadiusN);
      positions.push(vx, vy, vz);
    }
  }

  const stride = tubeSegs + 1;
  for (let i = 0; i < ringSegs; i++) {
    for (let j = 0; j < tubeSegs; j++) {
      const a = baseIdx + i * stride + j;
      const b = a + 1;
      const c = baseIdx + (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }
}

/**
 * Append a taut rounded-square elastomeric collar hugging all 4 bracket tie-wings.
 *
 * `depth` shifts the whole ring along the buccal normal of the anchor: a twin bracket
 * seats the ring *behind* the tie-wing heads (in the ligature undercut), while tubes and
 * buttons carry it on their buccal face.
 */
function appendBracketCollar(
  positions: number[],
  indices: number[],
  anchor: AnchorFrame,
  halfW = 1.48,
  halfH = 1.24,
  depth = 0.36
): void {
  const zAxis = anchor.normal.clone().normalize();
  const yAxis = anchor.up.clone().normalize();
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
  const yOrtho = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();

  const center = anchor.position.clone().addScaledVector(zAxis, depth);

  const ringSegs = 24;
  const tubeSegs = 7;
  const baseIdx = positions.length / 3;
  const tubeR = anchor.wingAttachment ? 0.16 : 0.24;
  const tubeN = anchor.wingAttachment ? 0.13 : 0.19;

  const pCenter = new THREE.Vector3();
  const rOut = new THREE.Vector3();

  for (let i = 0; i <= ringSegs; i++) {
    const theta = (i / ringSegs) * Math.PI * 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    // Squircle wrapping tightly around all 4 tie-wings
    const sx = Math.sign(ct) * Math.pow(Math.abs(ct), 0.52) * halfW;
    const sy = Math.sign(st) * Math.pow(Math.abs(st), 0.52) * halfH;
    // Slight labial arch over wire at left/right sides, seated snugly behind wing tips at top/bottom
    const sz = anchor.wingAttachment
      ? -0.22 + 0.86 * Math.pow(Math.abs(ct), 6)
      : -0.18 + 0.32 * Math.pow(Math.abs(ct), 1.8);

    pCenter
      .copy(center)
      .addScaledVector(xAxis, sx)
      .addScaledVector(yOrtho, sy)
      .addScaledVector(zAxis, sz);

    rOut
      .set(0, 0, 0)
      .addScaledVector(xAxis, ct)
      .addScaledVector(yOrtho, st)
      .normalize();

    for (let j = 0; j <= tubeSegs; j++) {
      const phi = (j / tubeSegs) * Math.PI * 2;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);

      positions.push(
        pCenter.x + rOut.x * (cp * tubeR) + zAxis.x * (sp * tubeN),
        pCenter.y + rOut.y * (cp * tubeR) + zAxis.y * (sp * tubeN),
        pCenter.z + rOut.z * (cp * tubeR) + zAxis.z * (sp * tubeN)
      );
    }
  }

  const stride = tubeSegs + 1;
  for (let i = 0; i < ringSegs; i++) {
    for (let j = 0; j < tubeSegs; j++) {
      const a = baseIdx + i * stride + j;
      const b = a + 1;
      const c = baseIdx + (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }
}

/** The visible chain meets the selected collar, never an unrelated slot center. */
export function chainAttachmentEdge(anchor: AnchorFrame, toward: THREE.Vector3): THREE.Vector3 {
  const point = anchor.position.clone().addScaledVector(anchor.normal, 0.64);
  if (anchor.wingAttachment) {
    const x = new THREE.Vector3().crossVectors(anchor.up, anchor.normal).normalize();
    const sign = toward.clone().sub(anchor.position).dot(x) >= 0 ? 1 : -1;
    point.addScaledVector(x, sign * anchor.wingAttachment.halfW);
  }
  return point;
}

export function createPowerChainAuxiliary(spec: PowerChainSpec, context: AuxContext) {
  const group = new THREE.Group();
  group.name = `aux_powerChain_${spec.id || 'anon'}`;

  const mat = context.materials.getElastomericMaterial(spec.color || 0x7ca7c9, spec.opacity ?? 0.92);
  const anchorRefs = Array.isArray(spec.anchors) ? spec.anchors : [];
  const nominalPitch =
    (PITCH_BY_SPACING as Record<string, number>)[String(spec.spacing)] || PITCH_BY_SPACING.closed;

  const chainMesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  chainMesh.castShadow = true;
  group.add(chainMesh);

  function update() {
    if (anchorRefs.length < 2) {
      group.visible = false;
      return;
    }

    const resolved = anchorRefs
      .map((r) => context.anchorResolver.resolve(r))
      .filter((r): r is AnchorFrame => Boolean(r));
    if (resolved.length < 2 || resolved.length !== anchorRefs.length) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const positions: number[] = [];
    const indices: number[] = [];

    // 1) Add stretched tie-wing engagement collars on every anchor in the chain.
    //    Twin brackets seat the ring in the ligature undercut *behind* the wing heads;
    //    molar tubes / buttons carry it on their buccal face.
    for (const r of resolved) {
      const entry = r.toothFdi ? context.dentalModel.teeth.get(r.toothFdi) : undefined;
      const isTwinBracket = entry !== undefined && entry.spec.bracketType !== 'molar_tube';
      const isToothBracket = Boolean(r.toothFdi);
      appendBracketCollar(
        positions,
        indices,
        r,
        r.wingAttachment?.halfW ?? (isToothBracket ? 1.48 : 0.95),
        r.wingAttachment?.halfH ?? (isToothBracket ? 1.24 : 0.95),
        r.wingAttachment ? 0 : (isTwinBracket ? -0.3 : 0.36)
      );
    }

    // 2) Add repeating stretched oval C-chain links spanning every consecutive anchor pair!
    for (let i = 0; i < resolved.length - 1; i++) {
      const rA = resolved[i];
      const rB = resolved[i + 1];

      // Sit the ribbon labial to the archwire (its lingual face clears the wire's front face)
      const pA = chainAttachmentEdge(rA, rB.position);
      const pB = chainAttachmentEdge(rB, rA.position);
      const chordDist = pA.distanceTo(pB);
      if (chordDist < 1.6) continue;

      const avgNormal = rA.normal.clone().add(rB.normal).normalize();
      const avgUp = rA.up.clone().add(rB.up).normalize();

      // Gentle labial arch following the dental archwire curvature
      const midLift = Math.min(0.55, 0.1 + chordDist * 0.022);
      const midCtrl = pA.clone().lerp(pB, 0.5).addScaledVector(avgNormal, midLift);
      const spanCurve = new THREE.QuadraticBezierCurve3(pA, midCtrl, pB);
      const totalSpan = spanCurve.getLength();

      // Trim cleanly to the outer edges of both bracket engagement collars!
      const trimA = rA.wingAttachment ? 0 : (rA.toothFdi ? 1.38 : 0.85);
      const trimB = rB.wingAttachment ? 0 : (rB.toothFdi ? 1.38 : 0.85);
      const activeSpan = Math.max(1.2, totalSpan - trimA - trimB);

      const tStart = Math.min(0.42, trimA / totalSpan);
      const tEnd = Math.max(0.58, 1.0 - trimB / totalSpan);

      // Compute realistic number of stretched C-chain links (at least 2 across an interbracket gap,
      // 3-5 across a diastema or extraction space!)
      const linkCount = Math.max(2, Math.min(8, Math.round(activeSpan / nominalPitch)));
      const actualLinkLen = activeSpan / linkCount;
      const stretchRatio = Math.max(0.95, Math.min(2.1, actualLinkLen / nominalPitch));

      // Poisson effect: stretched links get slightly narrower vertically and thinner in cross-section,
      // revealing crisp open oval eyelets along the tension line!
      const halfLen = actualLinkLen * 0.56; // subtle 12% overlap fuses adjacent links into continuous chain!
      const halfWidth = Math.max(0.42, 0.72 / Math.pow(stretchRatio, 0.42));
      const tubeT = Math.max(0.17, 0.24 / Math.pow(stretchRatio, 0.28));
      const tubeN = Math.max(0.13, 0.18 / Math.pow(stretchRatio, 0.25));

      for (let k = 0; k < linkCount; k++) {
        const frac = (k + 0.5) / linkCount;
        const t = tStart + frac * (tEnd - tStart);

        const linkCenter = spanCurve.getPoint(t);
        const tangent = spanCurve.getTangent(t).normalize();
        const localNormal = rA.normal.clone().lerp(rB.normal, t).normalize();

        // Orthogonalize up vector in the chain plane
        const localUp = new THREE.Vector3().crossVectors(localNormal, tangent).normalize();
        if (localUp.dot(avgUp) < 0) localUp.negate();
        // Right-handed (tangent, up, normal) frame, always: flipping the normal axis on
        // top of the up flip mirrors the sweep and renders the links inside-out.
        const orthoNormal = new THREE.Vector3().crossVectors(tangent, localUp).normalize();

        appendStretchedOvalLink(
          positions,
          indices,
          linkCenter,
          tangent,
          localUp,
          orthoNormal,
          halfLen,
          halfWidth,
          tubeT,
          tubeN
        );
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    chainMesh.geometry.dispose();
    chainMesh.geometry = geom;
  }

  return {
    id: spec.id,
    type: 'powerChain',
    group,
    update,
    dispose() {
      chainMesh.geometry.dispose();
    }
  };
}
