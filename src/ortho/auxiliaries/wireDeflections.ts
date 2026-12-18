/**
 * Live wire-deflection registry shared between auxiliaries and the DynamicArchwire builder.
 *
 * Elastomeric rotation wedges are squeezed BETWEEN the archwire and the prominent tie-wing, so
 * the wire is lifted labially over the cushion ON THAT SIDE while the opposite side remains
 * seated in the slot under the steel tie. Wedges register the lifted side here at
 * instantiation and clear it on dispose; every DynamicArchwire rebuild consults the registry
 * so the swept wire geometry tilts across the bracket instead of floating over the whole slot.
 *
 * One wedge per tooth: a second wedge on the same bracket overwrites the first entry (the
 * compressible cushion with the greater thickness wins, as registered last).
 */

import type { ArchName } from '../core/scenarioTypes.ts';

export interface WedgeWireBow {
  /** FDI tooth carrying the seated rotation wedge. */
  fdi: string;
  /** Arch of the wedged tooth — only wires on this arch bow over the cushion. */
  arch: ArchName;
  /** Wing-pair side carrying the cushion; the opposite side stays seated in the slot. */
  side: 'mesial' | 'distal';
  /** Labial deflection amplitude in millimetres applied to the wire at this bracket. */
  amplitude: number;
}

const bowsByFdi = new Map<string, WedgeWireBow>();

/** Register (or replace) the wire bow contributed by the wedge seated on `bow.fdi`. */
export function setWedgeWireBow(bow: WedgeWireBow): void {
  bowsByFdi.set(bow.fdi, bow);
}

/** Remove the wire bow when the wedge on `fdi` is disposed (stage change / removal). */
export function clearWedgeWireBow(fdi: string): void {
  bowsByFdi.delete(fdi);
}

/** Lookup used by the DynamicArchwire builder while sweeping the wire path. */
export function getWedgeWireBow(fdi: string): WedgeWireBow | undefined {
  return bowsByFdi.get(fdi);
}
