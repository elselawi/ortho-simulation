import type { ArchName, WireClearanceBendSpec } from '../core/scenarioTypes.ts';

export type Point3 = [number, number, number];
const lerp = (a: Point3, b: Point3, t: number): Point3 =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const distance = (a: Point3, b: Point3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/**
 * Pure geometric step-down: endpoints stay seated; four rounded corners connect
 * two short baseline lands and a long, constant-depth occlusal plateau.
 * Quadratic corner fillets stay inside the polyline hull (no depth overshoot).
 * The result is densely sampled so callers must NOT refit it with a cubic spline.
 */
export function buildClearanceBendPoints(
  start: Point3,
  end: Point3,
  arch: ArchName,
  spec: Pick<WireClearanceBendSpec, 'depth' | 'buccalClearance' | 'transitionFraction'>,
  outward: Point3 = [0, 0, 1],
): Point3[] {
  const { depth, buccalClearance = 0, transitionFraction = 0.15 } = spec;
  if (!Number.isFinite(depth) || depth <= 0) throw new RangeError('Clearance depth must be finite and positive.');
  if (!Number.isFinite(buccalClearance) || buccalClearance < 0) throw new RangeError('Buccal clearance must be finite and nonnegative.');
  if (!Number.isFinite(transitionFraction) || transitionFraction < 0.05 || transitionFraction > 0.4) {
    throw new RangeError('Clearance transitionFraction must be between 0.05 and 0.4.');
  }
  if (![...start, ...end, ...outward].every(Number.isFinite)) throw new RangeError('Clearance points must be finite.');
  const span = distance(start, end);
  if (span < 1e-6) throw new RangeError('Clearance endpoints must be distinct.');
  // Outward is horizontal: optional clearance cannot alter the requested Y depth.
  const horizontal = Math.hypot(outward[0], outward[2]);
  if (buccalClearance > 0 && horizontal < 1e-6) throw new RangeError('Buccal clearance requires a horizontal outward direction.');
  const offset: Point3 = [
    horizontal ? outward[0] / horizontal * buccalClearance : 0,
    arch === 'upper' ? -depth : depth,
    horizontal ? outward[2] / horizontal * buccalClearance : 0,
  ];
  const addOffset = (p: Point3): Point3 => [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]];
  const a = lerp(start, end, transitionFraction);
  const b = lerp(start, end, 1 - transitionFraction);
  const vertices: Point3[] = [start, a, addOffset(a), addOffset(b), b, end];
  // Fillet cut length scales with free span and is bounded on each adjoining leg.
  const cut = Math.min(span * 0.035, depth * 0.25, 0.65);
  const points: Point3[] = [[...start]];
  const lineTo = (target: Point3) => {
    const from = points[points.length - 1];
    const steps = Math.max(1, Math.ceil(distance(from, target) / 0.2));
    for (let i = 1; i <= steps; i++) points.push(lerp(from, target, i / steps));
  };
  for (let i = 1; i < vertices.length - 1; i++) {
    const prev = vertices[i - 1], corner = vertices[i], next = vertices[i + 1];
    const before = lerp(corner, prev, Math.min(cut / distance(corner, prev), 0.25));
    const after = lerp(corner, next, Math.min(cut / distance(corner, next), 0.25));
    lineTo(before);
    for (let j = 1; j <= 12; j++) {
      const t = j / 12;
      points.push(lerp(lerp(before, corner, t), lerp(corner, after, t), t));
    }
  }
  lineTo(end);
  return points;
}
