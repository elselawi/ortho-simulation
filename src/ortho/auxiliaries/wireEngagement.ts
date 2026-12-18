/**
 * Declarative wire-slot engagement geometry.
 *
 * A bridged tooth is not a wire node at its rotated slot. Its centre is interpolated on the
 * straight chord between two seated neighbouring slots, with an optional labial clearance.
 * `seat: 1` returns to the ordinary live-slot path; intermediate values blend the two states.
 * The archwire builder uses `bridged` to emit exact line segments for a fully unseated tooth,
 * rather than allowing a Catmull-Rom spline to bend the supposedly straight bridge.
 */

import * as THREE from 'three';
import type { WireEngagementSpec } from '../core/scenarioTypes.ts';
import { resolveToothId } from '../core/toothIds.ts';

export interface EngagementWireNode {
  fdi: string;
  pos: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface EngagementPoint {
  center: THREE.Vector3;
  seatA: THREE.Vector3;
  seatB: THREE.Vector3;
  /** True only for a fully unseated (`seat: 0`) node, which must be emitted as straight lines. */
  bridged: boolean;
}

interface ResolvedEngagement {
  seat: number;
  buccalOffset: number;
  between?: [string, string];
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

/**
 * Blend live slot points with straight bridge points. The input slot arrays already include
 * any auxiliary-specific lift (for example a rotation wedge), so default wires are unchanged.
 */
export function resolveEngagementPoints(
  nodes: EngagementWireNode[],
  slotCenters: THREE.Vector3[],
  slotSeatA: THREE.Vector3[],
  slotSeatB: THREE.Vector3[],
  halfSpans: number[],
  specs: WireEngagementSpec[] | undefined
): EngagementPoint[] {
  const ordinary = nodes.map((_, i) => ({
    center: slotCenters[i].clone(),
    seatA: slotSeatA[i].clone(),
    seatB: slotSeatB[i].clone(),
    bridged: false
  }));
  if (!specs?.length || nodes.length < 3) return ordinary;

  const byFdi = new Map<string, ResolvedEngagement>();
  for (const spec of specs) {
    const fdi = resolveToothId(spec.tooth);
    if (!fdi) continue;
    const rawSeat = spec.seat ?? 1;
    byFdi.set(fdi, {
      seat: Number.isFinite(rawSeat) ? clamp01(rawSeat) : 1,
      buccalOffset: Number.isFinite(spec.buccalOffset) ? Math.max(0, spec.buccalOffset ?? 0) : 0,
      between: spec.between?.map((tooth) => resolveToothId(tooth) ?? '') as [string, string] | undefined
    });
  }
  if (byFdi.size === 0) return ordinary;

  const indexByFdi = new Map(nodes.map((node, i) => [node.fdi, i] as const));
  const seatAt = (index: number) => byFdi.get(nodes[index]?.fdi)?.seat ?? 1;

  return nodes.map((node, i) => {
    const spec = byFdi.get(node.fdi);
    if (!spec || spec.seat >= 1) return ordinary[i];

    let left = -1;
    let right = -1;
    if (spec.between) {
      const a = indexByFdi.get(spec.between[0]);
      const b = indexByFdi.get(spec.between[1]);
      if (a !== undefined && b !== undefined) {
        left = Math.min(a, b);
        right = Math.max(a, b);
      }
    } else {
      left = i - 1;
      while (left >= 0 && seatAt(left) < 1) left--;
      right = i + 1;
      while (right < nodes.length && seatAt(right) < 1) right++;
    }

    // A bridge needs two distinct seated anchors around an interior target. Without a valid
    // pair, retaining the ordinary slot is safer than inventing a chord through the bracket.
    if (left < 0 || right >= nodes.length || left >= right || i <= left || i >= right) {
      return ordinary[i];
    }

    const leftCenter = slotCenters[left];
    const rightCenter = slotCenters[right];
    const chord = rightCenter.clone().sub(leftCenter);
    const chordLength = chord.length();
    if (chordLength < 1e-6) return ordinary[i];

    const t = clamp01((i - left) / (right - left));
    const axis = chord.clone().normalize();
    const normal = nodes[left].normal.clone().add(nodes[right].normal);
    if (normal.lengthSq() < 1e-8) normal.copy(node.normal);
    normal.normalize();

    const bridgeCenter = leftCenter.clone().lerp(rightCenter, t).addScaledVector(normal, spec.buccalOffset);
    const half = Math.min(Math.max(0, halfSpans[i]), chordLength * 0.42);
    const bridgeA = bridgeCenter.clone().addScaledVector(axis, -half);
    const bridgeB = bridgeCenter.clone().addScaledVector(axis, half);
    const seat = spec.seat;

    return {
      center: bridgeCenter.clone().lerp(slotCenters[i], seat),
      seatA: bridgeA.clone().lerp(slotSeatA[i], seat),
      seatB: bridgeB.clone().lerp(slotSeatB[i], seat),
      bridged: seat === 0
    };
  });
}
