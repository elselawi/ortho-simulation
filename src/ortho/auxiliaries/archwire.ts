/**
 * Dynamic Parametric Orthodontic Archwire Module.
 *
 * Threads smoothly through live world-space bracket slots of all active teeth
 * in an arch (or a custom subset for segmented mechanics).
 *
 * Supports:
 *  - Alloys: 'ss' (Stainless Steel), 'niti' (Nickel-Titanium), 'tma' (Beta-Titanium)
 *  - Cross-sections: 'round' or 'rectangular' (true swept Frenet-stabilized rectangular profile!)
 *  - Clinical gauges: '0.014"', '0.016"', '0.016x0.022"', '0.017x0.025"', '0.019x0.025"', etc.
 *  - Closing loops: 't-loop' or 'teardrop' between specified teeth
 *  - Reverse Curve of Spee (visual vertical deflection)
 *  - Live spline queries (`sampleBetween`, `sampleSubCurve`) for crimpable hooks & open coils!
 */

import * as THREE from 'three';
import { UPPER_BRACKETED_ORDER, LOWER_BRACKETED_ORDER } from '../constants/dentalData.ts';
import { resolveToothId } from '../core/toothIds.ts';
import type { AuxContext } from './index.ts';
import type { ArchName, WireClearanceBendSpec, WireEngagementSpec, WireLoopSpec, WireProfile, WireSpec } from '../core/scenarioTypes.ts';
import { getWedgeWireBow } from './wireDeflections.ts';
import { resolveEngagementPoints } from './wireEngagement.ts';
import { buildClearanceBendPoints } from './clearanceBendGeometry.ts';

/**
 * Parse wire gauge string like '0.019x0.025"' or '0.014"' into visual millimeter dimensions.
 * Scaled slightly (~1.35x) so fine .014" wires remain crisply visible in 3D view while
 * maintaining accurate relative thickness differences between round NiTi and heavy SS!
 */
export interface WireDimensions {
  profile: WireProfile;
  height: number;
  depth: number;
}

/** A live bracket-slot sample along the wire, cached for anchor lookups. */
export interface WireSlotNode {
  fdi: string;
  pos: THREE.Vector3;
  normal: THREE.Vector3;
  up: THREE.Vector3;
  /** Bracket-local mesiodistal (+X) axis in world space. */
  axisMesial: THREE.Vector3;
  /** True anatomical mesial direction, used to map a wedge's side onto the two seat edges. */
  anatomicalMesial: THREE.Vector3;
  /** Clear mesiodistal half-width of the bracket's labial slot opening (mm). */
  halfSpan: number;
}

/** Fully-defaulted wire spec used internally by the dynamic wire. */
export interface ResolvedWireSpec extends Required<Pick<WireSpec, 'alloy' | 'size' | 'visible'>> {
  arch: ArchName;
  profile?: WireProfile;
  id?: string;
  teeth?: string[] | null;
  loops?: WireLoopSpec[];
  clearanceBends?: WireClearanceBendSpec[];
  reverseCurveOfSpee?: boolean | number;
  distalOverhang?: number;
  segments?: WireSpec[];
  engagement?: WireEngagementSpec[];
}

export function parseWireDimensions(
  sizeStr = '0.019x0.025"',
  profile: WireProfile = 'rectangular'
): WireDimensions {
  const clean = String(sizeStr).replace(/["'\s]/g, '').toLowerCase();
  const scale = 25.4 * 1.32; // inches -> mm * visual clarity factor
  const rectMatch = clean.match(/^(\d*\.?\d+)x(\d*\.?\d+)$/);
  if (rectMatch) {
    return {
      profile: 'rectangular',
      height: Math.max(0.28, parseFloat(rectMatch[1]) * scale),
      depth: Math.max(0.32, parseFloat(rectMatch[2]) * scale)
    };
  }
  const num = parseFloat(clean);
  if (!Number.isNaN(num) && num > 0) {
    const d = Math.max(0.28, num * scale);
    return {
      profile: profile || 'round',
      height: d,
      depth: profile === 'rectangular' ? d * 1.25 : d
    };
  }
  return { profile: 'rectangular', height: 0.52, depth: 0.68 };
}

/**
 * Sweep a clean round or beveled-rectangular cross-section along a 3D curve
 * using parallel transport / arch-up stabilized frames (zero Frenet twists!).
 */
function buildSweptWireGeometry(
  points: THREE.Vector3[],
  dims: WireDimensions,
  archUpVec: THREE.Vector3
): THREE.BufferGeometry {
  if (points.length < 2) return new THREE.BufferGeometry();

  const isRect = dims.profile === 'rectangular';
  const hh = dims.height * 0.5;
  const hd = dims.depth * 0.5;

  // Cross-section ring coordinates in (normal = buccal, binormal = occlusal/up)
  const ring: [number, number][] = [];
  if (isRect) {
    // Chamfered 8-vertex rectangle for crisp specular metallic edges
    const ch = Math.min(hh, hd) * 0.25;
    ring.push(
      [hd - ch, hh],
      [hd, hh - ch],
      [hd, -hh + ch],
      [hd - ch, -hh],
      [-hd + ch, -hh],
      [-hd, -hh + ch],
      [-hd, hh - ch],
      [-hd + ch, hh]
    );
  } else {
    const segs = 10;
    const r = hh;
    // Clockwise, matching the rectangular ring, so both profiles share one triangle winding
    for (let i = 0; i < segs; i++) {
      const a = -(i / segs) * Math.PI * 2;
      ring.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  const ringCount = ring.length;
  const positions: number[] = [];
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (i === 0) {
      tangent.subVectors(points[1], points[0]).normalize();
    } else if (i === points.length - 1) {
      tangent.subVectors(points[i], points[i - 1]).normalize();
    } else {
      tangent.subVectors(points[i + 1], points[i - 1]).normalize();
    }

    // Stabilized frame using archUpVec (world +Y or -Y) so rectangular wire stays flat in slots!
    normal.crossVectors(tangent, archUpVec);
    if (normal.lengthSq() < 1e-5) {
      normal.set(0, 0, 1);
    } else {
      normal.normalize();
    }
    binormal.crossVectors(normal, tangent).normalize();

    for (let j = 0; j < ringCount; j++) {
      const [rx, ry] = ring[j];
      const vx = p.x + normal.x * rx + binormal.x * ry;
      const vy = p.y + normal.y * rx + binormal.y * ry;
      const vz = p.z + normal.z * rx + binormal.z * ry;
      positions.push(vx, vy, vz);
    }
  }

  // Side walls: wound so the outward face is the front face (otherwise the tube
  // renders inside-out and the wire looks hollow from grazing angles).
  for (let i = 0; i < points.length - 1; i++) {
    for (let j = 0; j < ringCount; j++) {
      const jNext = (j + 1) % ringCount;
      const a = i * ringCount + j;
      const b = i * ringCount + jNext;
      const c = (i + 1) * ringCount + j;
      const d = (i + 1) * ringCount + jNext;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // Flat end caps on their own vertices so the cut ends read as solid metal instead of
  // sharing (and averaging) normals with the swept walls.
  const addCap = (center: THREE.Vector3, ringBase: number, flip: boolean) => {
    const centerIdx = positions.length / 3;
    positions.push(center.x, center.y, center.z);
    const capBase = positions.length / 3;
    for (let j = 0; j < ringCount; j++) {
      const src = (ringBase + j) * 3;
      positions.push(positions[src], positions[src + 1], positions[src + 2]);
    }
    for (let j = 0; j < ringCount; j++) {
      const jNext = (j + 1) % ringCount;
      if (flip) {
        indices.push(centerIdx, capBase + jNext, capBase + j);
      } else {
        indices.push(centerIdx, capBase + j, capBase + jNext);
      }
    }
  };

  addCap(points[0], 0, true);
  addCap(points[points.length - 1], (points.length - 1) * ringCount, false);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Insert gingival T-loop or teardrop closing loop control points between slot A and slot B.
 */
function buildLoopPoints(
  pA: THREE.Vector3,
  pB: THREE.Vector3,
  arch: ArchName,
  loopSpec: WireLoopSpec
): THREE.Vector3[] {
  const mid = pA.clone().add(pB).multiplyScalar(0.5);
  const dir = pB.clone().sub(pA);
  const span = dir.length();
  dir.normalize();

  // Gingival direction: +Y for upper, -Y for lower
  const gingDir = new THREE.Vector3(0, arch === 'upper' ? 1 : -1, 0);
  // Subtle outward buccal offset so loop clears gingival mucosa cleanly
  const outward = new THREE.Vector3(mid.x, 0, mid.z).normalize();
  const h = loopSpec.height || 6.2;
  const w = Math.min(span * 0.34, loopSpec.width || 2.8);

  if (loopSpec.style === 'teardrop' || loopSpec.style === 'bull') {
    return [
      mid.clone().addScaledVector(dir, -w * 0.45),
      mid.clone().addScaledVector(dir, -w * 0.6).addScaledVector(gingDir, h * 0.65).addScaledVector(outward, 0.7),
      mid.clone().addScaledVector(gingDir, h).addScaledVector(outward, 0.9),
      mid.clone().addScaledVector(dir, w * 0.6).addScaledVector(gingDir, h * 0.65).addScaledVector(outward, 0.7),
      mid.clone().addScaledVector(dir, w * 0.45)
    ];
  }

  // Classic Burstone T-loop
  return [
    mid.clone().addScaledVector(dir, -0.55),
    mid.clone().addScaledVector(dir, -0.55).addScaledVector(gingDir, h * 0.78).addScaledVector(outward, 0.8),
    mid.clone().addScaledVector(dir, -w * 1.15).addScaledVector(gingDir, h * 0.85).addScaledVector(outward, 0.9),
    mid.clone().addScaledVector(dir, -w * 1.0).addScaledVector(gingDir, h).addScaledVector(outward, 0.9),
    mid.clone().addScaledVector(dir, w * 1.0).addScaledVector(gingDir, h).addScaledVector(outward, 0.9),
    mid.clone().addScaledVector(dir, w * 1.15).addScaledVector(gingDir, h * 0.85).addScaledVector(outward, 0.9),
    mid.clone().addScaledVector(dir, 0.55).addScaledVector(gingDir, h * 0.78).addScaledVector(outward, 0.8),
    mid.clone().addScaledVector(dir, 0.55)
  ];
}

export class DynamicArchwire {
  spec: ResolvedWireSpec;
  context: AuxContext;
  group: THREE.Group;
  mesh: THREE.Mesh;
  slotMap: Map<string, { pos: THREE.Vector3; controlIndex: number; node: WireSlotNode }>;
  curve: THREE.Curve<THREE.Vector3> | null;
  sampledPoints: THREE.Vector3[];
  constructor(spec: WireSpec & { arch?: ArchName; id?: string }, context: AuxContext) {
    this.spec = {
      arch: 'upper',
      alloy: 'ss',
      size: '0.019x0.025"',
      profile: undefined,
      visible: true,
      teeth: null,
      loops: [],
      reverseCurveOfSpee: 0,
      distalOverhang: 1.4,
      ...spec
    };
    this.context = context;
    this.group = new THREE.Group();
    this.group.name = `archwire_${this.spec.arch}_${this.spec.id || 'main'}`;

    const mat = context.materials.getWireMaterial(this.spec.alloy);
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    this.slotMap = new Map(); // fdi -> { pos, curveT, index }
    this.curve = null;
    this.sampledPoints = [];
  }

  update() {
    if (this.spec.visible === false) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;

    const { dentalModel, anchorResolver } = this.context;
    const arch = this.spec.arch;
    const defaultOrder = arch === 'upper' ? UPPER_BRACKETED_ORDER : LOWER_BRACKETED_ORDER;
    const requestedOrder = Array.isArray(this.spec.teeth)
      ? this.spec.teeth.map((t) => resolveToothId(t)).filter((t): t is string => Boolean(t))
      : defaultOrder;

    // Collect live slot positions for every active bracketed tooth in arch order
    const slotNodes: WireSlotNode[] = [];
    for (const fdi of requestedOrder) {
      const entry = dentalModel.teeth.get(fdi);
      if (!entry || entry.missing || !entry.hasBracket || !entry.group.visible) continue;
      const anchor = anchorResolver.resolveToothSite(fdi, 'slot');
      if (!anchor) continue;

      // Use the bracket's own mesiodistal axis when available: the wire has to run parallel
      // to the slot so a rectangular section cannot slice diagonally through the tie-wings.
      const axisMesial = anchor.tangent.clone();
      const bracketGroup = entry.bracketGroup;
      if (bracketGroup) {
        bracketGroup.updateWorldMatrix(true, false);
        axisMesial.setFromMatrixColumn(bracketGroup.matrixWorld, 0).normalize();
      }

      // Engagement-aware wires use the physical bracket frame for both the slot centre and
      // its labial/up axes. The generic anchor normal is tooth-frame unless a resin pad is
      // present, which is not exact enough for a rotated slot or a straight bridge chord.
      const useBracketFrame = Boolean(this.spec.engagement?.length && bracketGroup);
      const bracketNormal = useBracketFrame && bracketGroup
        ? new THREE.Vector3(0, 0, 1).transformDirection(bracketGroup.matrixWorld).normalize()
        : anchor.normal.clone();
      const bracketUp = useBracketFrame && bracketGroup
        ? new THREE.Vector3(0, 1, 0).transformDirection(bracketGroup.matrixWorld).normalize()
        : anchor.up.clone();

      slotNodes.push({
        fdi,
        pos: anchor.position.clone(),
        normal: bracketNormal,
        up: bracketUp,
        axisMesial,
        anatomicalMesial: anchor.tangent.clone(),
        halfSpan: entry.bracketSlotHalfSpan
      });
    }

    if (slotNodes.length < 2) {
      this.mesh.visible = false;
      this.curve = null;
      return;
    }
    this.mesh.visible = true;

    // Orient every bracket's mesiodistal axis with the arch traversal direction so the
    // seated control points stay monotonically ordered along the wire.
    for (let i = 0; i < slotNodes.length; i++) {
      const node = slotNodes[i];
      const prev = slotNodes[i - 1];
      const next = slotNodes[i + 1];
      const forward = prev
        ? node.pos.clone().sub(prev.pos)
        : next
          ? next.pos.clone().sub(node.pos)
          : null;
      if (forward && node.axisMesial.dot(forward) < 0) {
        node.axisMesial.negate();
      }
    }

    // Seat span per bracket, clamped so tightly crowded teeth keep their points in order.
    const seatHalf = slotNodes.map((node, i) => {
      let half = Math.max(0, node.halfSpan);
      for (const neighbour of [slotNodes[i - 1], slotNodes[i + 1]]) {
        if (neighbour) half = Math.min(half, node.pos.distanceTo(neighbour.pos) * 0.42);
      }
      return half;
    });

    // A rotation wedge lifts the wire ONLY on the cushion side. The opposite seat edge stays at
    // the bracket slot, where the steel tie can hold the wire tight inside the bracket. Map the
    // wedge's anatomical mesial/distal side onto the traversal-oriented axisMesial (+/-).
    const wedgeLift = (node: WireSlotNode, positiveSide: boolean): number => {
      const bow = getWedgeWireBow(node.fdi);
      if (!bow || bow.arch !== arch) return 0;
      const mesialIsPositive = node.anatomicalMesial.dot(node.axisMesial) >= 0;
      const liftIsPositive = (bow.side === 'mesial') === mesialIsPositive;
      return liftIsPositive === positiveSide ? bow.amplitude : 0;
    };
    const seatLiftA = slotNodes.map((node) => wedgeLift(node, false));
    const seatLiftB = slotNodes.map((node) => wedgeLift(node, true));

    // Build the ordinary live-slot points first. Engagement is then applied as a geometric
    // override, so wires without the new declaration retain their original path exactly.
    const slotCenters = slotNodes.map((node, i) =>
      node.pos.clone().addScaledVector(node.normal, (seatLiftA[i] + seatLiftB[i]) * 0.5)
    );
    const slotSeatA = slotNodes.map((node, i) =>
      node.pos.clone().addScaledVector(node.axisMesial, -seatHalf[i]).addScaledVector(node.normal, seatLiftA[i])
    );
    const slotSeatB = slotNodes.map((node, i) =>
      node.pos.clone().addScaledVector(node.axisMesial, seatHalf[i]).addScaledVector(node.normal, seatLiftB[i])
    );
    const engagementPoints = resolveEngagementPoints(
      slotNodes, slotCenters, slotSeatA, slotSeatB, seatHalf, this.spec.engagement
    );

    // Ordinary spans remain Catmull-Rom curves. A fully bridged tooth is emitted as explicit
    // line segments; otherwise even collinear control points can bow under spline tangents.
    const controlPts: THREE.Vector3[] = [];
    const curveParts: THREE.Curve<THREE.Vector3>[] = [];
    let lastPoint: THREE.Vector3 | null = null;
    let clearanceSamples = 0;
    const flushOrdinarySpan = () => {
      if (controlPts.length >= 2) {
        curveParts.push(new THREE.CatmullRomCurve3([...controlPts], false, 'centripetal', 0.5));
      }
      if (controlPts.length > 0) lastPoint = controlPts[controlPts.length - 1].clone();
      controlPts.length = 0;
    };
    const pushControl = (point: THREE.Vector3) => {
      if (controlPts.length === 0 && lastPoint) controlPts.push(lastPoint.clone());
      const previous = controlPts[controlPts.length - 1];
      if (!previous || previous.distanceToSquared(point) > 1e-10) controlPts.push(point.clone());
    };
    const appendLine = (point: THREE.Vector3) => {
      if (controlPts.length > 0) flushOrdinarySpan();
      if (lastPoint && lastPoint.distanceToSquared(point) > 1e-10) {
        curveParts.push(new THREE.LineCurve3(lastPoint.clone(), point.clone()));
      }
      lastPoint = point.clone();
    };
    const firstDir = engagementPoints[0].center.clone().sub(engagementPoints[1].center).normalize();
    const lastDir = engagementPoints[engagementPoints.length - 1].center
      .clone()
      .sub(engagementPoints[engagementPoints.length - 2].center)
      .normalize();

    const overhang = this.spec.distalOverhang ?? 1.4;
    // Extend the tail from the final seat edge, including any declared bridge clearance.
    pushControl(engagementPoints[0].seatA.clone().addScaledVector(firstDir, overhang));

    const loopDefs = Array.isArray(this.spec.loops) ? this.spec.loops : [];
    const clearanceDefs = Array.isArray(this.spec.clearanceBends) ? this.spec.clearanceBends : [];

    this.slotMap.clear();

    // Reverse Curve of Spee: the bend is expressed as a sag BETWEEN the brackets — the wire stays
    // seated in every slot (an engaged wire can never leave the slot centreline). sign: occlusal
    // on the upper, apical on the lower; ~18% of the depth peaks mid-arch (2.2 bows ≈0.4 mm).
    const speeDepth = this.spec.reverseCurveOfSpee
      ? typeof this.spec.reverseCurveOfSpee === 'number'
        ? this.spec.reverseCurveOfSpee
        : 1
      : 0;
    const speeSign = arch === 'upper' ? 1 : -1;

    for (let i = 0; i < slotNodes.length; i++) {
      const node = slotNodes[i];
      const point = engagementPoints[i];
      if (point.bridged) {
        // A passive bridge is genuinely straight across the unseated bracket, not a spline
        // through its rotated slot. The next ordinary span starts at this final seat edge.
        appendLine(point.seatA);
        appendLine(point.center);
        appendLine(point.seatB);
        this.slotMap.set(node.fdi, { pos: point.center.clone(), controlIndex: -1, node });
      } else {
        // Seated wires retain three points across the physical slot width. On a wedge tooth
        // one edge rides over the cushion while the other remains at the slot.
        pushControl(point.seatA);
        pushControl(point.center);
        pushControl(point.seatB);
        this.slotMap.set(node.fdi, { pos: point.center.clone(), controlIndex: controlPts.length - 2, node });
      }

      // Check if a closing loop sits between slotNodes[i] and slotNodes[i+1]. A following
      // bridge owns its own straight connection, so do not add a loop/sag across that span.
      if (i < slotNodes.length - 1 && !engagementPoints[i + 1].bridged) {
        const nextNode = slotNodes[i + 1];
        const nextSeat = engagementPoints[i + 1].seatA;
        const seatB = point.seatB;
        const matchingLoop = loopDefs.find((lp: WireLoopSpec) => {
          if (!Array.isArray(lp.between) || lp.between.length !== 2) return false;
          const a = resolveToothId(lp.between[0]);
          const b = resolveToothId(lp.between[1]);
          return (a === node.fdi && b === nextNode.fdi) || (a === nextNode.fdi && b === node.fdi);
        });
        const matchingClearance = clearanceDefs.find((bend) => {
          const a = resolveToothId(bend.between[0]);
          const b = resolveToothId(bend.between[1]);
          return (a === node.fdi && b === nextNode.fdi) || (a === nextNode.fdi && b === node.fdi);
        });
        if (matchingClearance) {
          // A clearance is a stepped plateau, not a closing loop. Keep its radiused
          // corners out of the global cubic spline so it cannot bow/overshoot depth.
          flushOrdinarySpan();
          const outward = node.normal.clone().add(nextNode.normal).normalize();
          const bendPoints = buildClearanceBendPoints(
            [seatB.x, seatB.y, seatB.z], [nextSeat.x, nextSeat.y, nextSeat.z], arch,
            matchingClearance, [outward.x, outward.y, outward.z],
          ).map((p) => new THREE.Vector3(...p));
          const bendPath = new THREE.CurvePath<THREE.Vector3>();
          for (let j = 1; j < bendPoints.length; j++) {
            bendPath.add(new THREE.LineCurve3(bendPoints[j - 1], bendPoints[j]));
          }
          curveParts.push(bendPath);
          lastPoint = nextSeat.clone();
          clearanceSamples += bendPoints.length;
        } else if (matchingLoop) {
          const loopPts = buildLoopPoints(seatB, nextSeat, arch, matchingLoop);
          for (const loopPoint of loopPts) pushControl(loopPoint);
        } else if (speeDepth > 0) {
          // Inter-bracket sag: the engaged wire bows between the seats while every slot control
          // point stays ON the slot centreline, so the curve never unseats from a bracket.
          const mid = seatB.clone().add(nextSeat).multiplyScalar(0.5);
          const normPos = (i + 0.5) / Math.max(1, slotNodes.length - 1);
          const wave = Math.sin(normPos * Math.PI);
          mid.y += speeSign * wave * speeDepth * 0.18;
          pushControl(mid);
        }
      }
    }

    const lastIndex = engagementPoints.length - 1;
    pushControl(engagementPoints[lastIndex].seatB.clone().addScaledVector(lastDir, overhang));

    // Preserve the original cubic path exactly for wires without a bridge or clearance bend.
    const hasPathParts = curveParts.length > 0;
    if (!hasPathParts) {
      this.curve = new THREE.CatmullRomCurve3(controlPts, false, 'centripetal', 0.5);
    } else {
      flushOrdinarySpan();
      const path = new THREE.CurvePath<THREE.Vector3>();
      for (const part of curveParts) path.add(part);
      this.curve = path;
    }
    const totalSamples = !hasPathParts
      ? Math.max(96, controlPts.length * 14)
      : Math.max(96, slotNodes.length * 56 + clearanceSamples * 2);
    const curve = this.curve;
    this.sampledPoints = Array.from({ length: totalSamples + 1 }, (_, i) => curve.getPoint(i / totalSamples));

    const dims = parseWireDimensions(this.spec.size, this.spec.profile);
    const archUp = new THREE.Vector3(0, arch === 'upper' ? -1 : 1, 0);
    const newGeom = buildSweptWireGeometry(this.sampledPoints, dims, archUp);

    this.mesh.geometry.dispose();
    this.mesh.geometry = newGeom;
    this.mesh.material = this.context.materials.getWireMaterial(this.spec.alloy);
  }

  /**
   * Sample an exact point, tangent, buccal normal, and up vector along the archwire
   * between two teeth (for crimpable hooks, sliding jigs, or open coils!).
   */
  sampleBetween(
    fdiA: string,
    fdiB: string,
    t = 0.5
  ): { position: THREE.Vector3; tangent: THREE.Vector3; normal: THREE.Vector3; up: THREE.Vector3 } | null {
    const a = this.slotMap.get(fdiA);
    const b = this.slotMap.get(fdiB);
    if (!a || !b || !this.curve) return null;

    const subPts = this.getSubPointsBetween(fdiA, fdiB, 20);
    if (!subPts || subPts.length < 2) return null;

    const subCurve = new THREE.CatmullRomCurve3(subPts, false, 'centripetal');
    const clampedT = Math.max(0.02, Math.min(0.98, t));
    const position = subCurve.getPoint(clampedT);
    const tangent = subCurve.getTangent(clampedT).normalize();
    const normal = a.node.normal.clone().lerp(b.node.normal, clampedT).normalize();
    const up = a.node.up.clone().lerp(b.node.up, clampedT).normalize();

    return { position, tangent, normal, up };
  }

  /**
   * Extract ordered 3D points strictly along the archwire segment between two teeth.
   */
  getSubPointsBetween(fdiA: string, fdiB: string, segments = 24): THREE.Vector3[] | null {
    const a = this.slotMap.get(fdiA);
    const b = this.slotMap.get(fdiB);
    if (!a || !b || !this.sampledPoints.length) return null;

    // Find closest sampled indices to slot A and slot B
    let idxA = 0;
    let bestA = Infinity;
    let idxB = 0;
    let bestB = Infinity;
    for (let i = 0; i < this.sampledPoints.length; i++) {
      const dA = this.sampledPoints[i].distanceToSquared(a.pos);
      if (dA < bestA) {
        bestA = dA;
        idxA = i;
      }
      const dB = this.sampledPoints[i].distanceToSquared(b.pos);
      if (dB < bestB) {
        bestB = dB;
        idxB = i;
      }
    }

    const lo = Math.min(idxA, idxB);
    const hi = Math.max(idxA, idxB);
    if (hi - lo < 2) {
      return [a.pos.clone(), b.pos.clone()];
    }

    const slice = this.sampledPoints.slice(lo, hi + 1);
    if (idxA > idxB) slice.reverse();
    const subCurve = new THREE.CatmullRomCurve3(slice, false, 'centripetal');
    return subCurve.getPoints(segments);
  }

  dispose() {
    this.mesh.geometry.dispose();
  }
}
