/**
 * Tooth identifier normalization supporting:
 *  - FDI notation: '11'..'18', '21'..'28', '31'..'38', '41'..'48' (string or number)
 *  - Clinical shorthand: 'UR1'..'UR8', 'UL1'..'UL8', 'LL1'..'LL8', 'LR1'..'LR8' (case-insensitive)
 *  - Universal notation: '#1'..'#32' or 'U1'..'U32' (note: bare numbers 11-18, 21-28, 31-38, 41-48 map to FDI;
 *    use '#1'..'#32' for unambiguous Universal notation)
 */

import { ALL_TEETH, type ToothSpec } from '../constants/dentalData.ts';

const FDI_MAP = new Map<string, ToothSpec>();
const CLINICAL_MAP = new Map<string, ToothSpec>();
const UNIVERSAL_MAP = new Map<string, ToothSpec>();

for (const t of ALL_TEETH) {
  FDI_MAP.set(t.fdi, t);
  CLINICAL_MAP.set(t.clinical.toUpperCase(), t);
  UNIVERSAL_MAP.set(String(t.universal), t);
}

/**
 * Resolve any supported tooth notation to its canonical FDI string (e.g. '11', '36').
 * Returns null if invalid.
 */
export function resolveToothId(input: unknown): string | null {
  if (input === null || input === undefined) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  // Direct FDI ('11'..'48')
  if (FDI_MAP.has(raw)) {
    return raw;
  }

  // Clinical ('UR1', 'ul6', 'LR3', etc.)
  const upper = raw.toUpperCase();
  if (CLINICAL_MAP.has(upper)) {
    return CLINICAL_MAP.get(upper)!.fdi;
  }

  // Universal prefixed ('#1'..'#32' or 'UNIV1'..'UNIV32')
  const univMatch = upper.match(/^(?:#|UNIV)(\d{1,2})$/);
  if (univMatch && UNIVERSAL_MAP.has(univMatch[1]!)) {
    return UNIVERSAL_MAP.get(univMatch[1]!)!.fdi;
  }

  return null;
}

export function getToothSpec(input: unknown): ToothSpec | null {
  const fdi = resolveToothId(input);
  return fdi ? (FDI_MAP.get(fdi) ?? null) : null;
}

export function isValidToothId(input: unknown): boolean {
  return resolveToothId(input) !== null;
}

/**
 * Normalize a dictionary keyed by any tooth notation into canonical FDI keys.
 */
export function normalizeToothMap<T>(map: Record<string, T> | null | undefined): Record<string, T> {
  const out: Record<string, T> = {};
  if (!map || typeof map !== 'object') return out;
  for (const [key, val] of Object.entries(map)) {
    const fdi = resolveToothId(key);
    if (fdi) {
      out[fdi] = val;
    }
  }
  return out;
}
