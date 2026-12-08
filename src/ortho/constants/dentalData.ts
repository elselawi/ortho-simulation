/**
 * Complete anatomical specifications for all 32 permanent human teeth.
 * All linear measurements are in millimeters (1 Three.js unit = 1 mm).
 * Angles are in degrees following clinical orthodontic conventions:
 *  - tip (+): crown mesial angulation (Andrews Key II)
 *  - torque (+): crown labial/buccal inclination (Andrews Key III)
 *  - rotation (+): mesial-out (mesiobuccal) rotation around long axis
 */

export type ToothClassType =
  | 'incisor_central'
  | 'incisor_lateral'
  | 'incisor_lower'
  | 'canine'
  | 'premolar_first'
  | 'premolar_second'
  | 'premolar_lower'
  | 'molar_first'
  | 'molar_second'
  | 'molar_third'
  | 'molar_lower_first'
  | 'molar_lower_second'
  | 'molar_lower_third';

export type BracketType = 'twin' | 'molar_tube' | 'none';

/** Anatomical template for one tooth position (1 = central incisor ... 8 = third molar). */
export interface ToothTemplate {
  type: ToothClassType;
  name: string;
  /** Mesiodistal crown width (mm). */
  mesiodistal: number;
  /** Labiolingual crown thickness (mm). */
  labiolingual: number;
  /** Crown height from CEJ to incisal/occlusal edge (mm). */
  crownHeight: number;
  rootLength: number;
  roots: number;
  bracketed: boolean;
  bracketType: BracketType;
  /** FA point position as a fraction of crown height from the CEJ. */
  faRatio: number;
  defaultTip: number;
  defaultTorque: number;
  defaultRotation: number;
  verticalOffset: number;
  inOutOffset: number;
  hasIntegralHook: boolean;
}

/** One entry of `ALL_TEETH`: anatomical template plus its arch/quadrant identity. */
export interface ToothSpec extends ToothTemplate {
  /** Canonical FDI id, e.g. `'16'`. */
  fdi: string;
  /** Universal number 1–32. */
  universal: number;
  /** Clinical shorthand, e.g. `'UR6'`. */
  clinical: string;
  arch: 'upper' | 'lower';
  side: 'right' | 'left';
  quadrant: 1 | 2 | 3 | 4;
  /** 1 = central incisor ... 8 = third molar. */
  position: number;
  fullName: string;
}

export interface ArchParams {
  zApex: number;
  halfWidthPosterior: number;
  anteriorCurvature: number;
  archLength: number;
  occlusalPlaneY: number;
  /** +1 when roots point +Y, -1 when they point -Y. */
  ySign: 1 | -1;
  speeDepth: number;
}

export const ARCH_PARAMS: Record<'upper' | 'lower', ArchParams> = {
  upper: {
    // Parametric ovoid-parabolic dental arch in XZ plane:
    // Broad natural anterior curve (central yaw ~8.5 deg, lateral ~27 deg, canine ~45 deg)
    // flaring smoothly into posterior buccal corridors
    zApex: 27.9,
    halfWidthPosterior: 29.2,
    anteriorCurvature: 21.8,
    archLength: 50.6,
    occlusalPlaneY: 0.0,
    ySign: 1, // roots point +Y, crowns point -Y
    speeDepth: 0.55
  },
  lower: {
    // Nested inside upper arch for ~2.2 mm anterior overjet, textbook Angle Class I canine & molar seating
    zApex: 25.95,
    halfWidthPosterior: 26.8,
    anteriorCurvature: 19.8,
    archLength: 46.8,
    occlusalPlaneY: 0.0,
    ySign: -1, // roots point -Y, crowns point +Y
    speeDepth: 0.85
  }
};

/**
 * Per-tooth-position anatomical templates (1 = central incisor ... 8 = third molar).
 * Dimensions calibrated to average adult clinical orthodontic tables (Wheeler / Moyers / MBT)
 * with textbook W/H ratios (1: 81.9%, 2: 74.0%, 3: 75.7%), high-low-high anterior zeniths,
 * smooth 7-to-7 straight-wire bracket slot heights, and a harmonious consonant smile arc.
 */
export const UPPER_TOOTH_TEMPLATES: Record<number, ToothTemplate> = {
  1: {
    type: 'incisor_central',
    name: 'Central Incisor',
    mesiodistal: 8.6,
    labiolingual: 7.0,
    crownHeight: 10.5, // W/H = 81.9% (ideal 80-83%)
    rootLength: 13.0,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.56, // smooth 7-to-7 straight-wire slot plane (~3.25-3.40 mm)
    defaultTip: 3.2,
    defaultTorque: 11.0,
    defaultRotation: 0,
    verticalOffset: 1.55, // incisal edge at Y ~ -1.20 mm (~2.2 mm overbite)
    inOutOffset: 0.0,
    hasIntegralHook: false
  },
  2: {
    type: 'incisor_lateral',
    name: 'Lateral Incisor',
    mesiodistal: 6.55,
    labiolingual: 6.1,
    crownHeight: 8.85, // W/H = 74.0% (ideal 73-76%); ~0.95 mm more coronal zenith than 1 & 3
    rootLength: 12.6,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.525,
    defaultTip: 5.5,
    defaultTorque: 7.5,
    defaultRotation: 0,
    verticalOffset: 0.78, // ~0.60 mm gingival step vs central for consonant smile arc
    inOutOffset: -0.26, // subtle natural lateral inset
    hasIntegralHook: false
  },
  3: {
    type: 'canine',
    name: 'Canine',
    mesiodistal: 7.65,
    labiolingual: 7.9,
    crownHeight: 10.1, // W/H = 75.7% (ideal 75-78%); high zenith matching central (high-low-high!)
    rootLength: 15.8, // longest root in the arch
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.535, // aligns smoothly with 12 & 14 slots
    defaultTip: 5.5,
    defaultTorque: -3.0,
    defaultRotation: 0,
    verticalOffset: 0.65, // cusp tip consonant with central (~-1.05 mm), zenith high (~9.05 mm)
    inOutOffset: 0.24, // natural canine prominence
    hasIntegralHook: true
  },
  4: {
    type: 'premolar_first',
    name: 'First Premolar',
    mesiodistal: 7.0,
    labiolingual: 8.9,
    crownHeight: 8.35,
    rootLength: 13.4,
    roots: 2, // bifurcated buccal & palatal roots
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.48,
    defaultTip: 2.0,
    defaultTorque: -7.0,
    defaultRotation: 0,
    verticalOffset: 0.42, // clean Class I buccal cusp overlap
    inOutOffset: 0.08,
    hasIntegralHook: true
  },
  5: {
    type: 'premolar_second',
    name: 'Second Premolar',
    mesiodistal: 6.7,
    labiolingual: 8.8,
    crownHeight: 8.05,
    rootLength: 13.6,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.48,
    defaultTip: 2.0,
    defaultTorque: -7.5,
    defaultRotation: 0,
    verticalOffset: 0.28,
    inOutOffset: 0.08,
    hasIntegralHook: true
  },
  6: {
    type: 'molar_first',
    name: 'First Molar',
    mesiodistal: 10.4,
    labiolingual: 11.1,
    crownHeight: 7.55,
    rootLength: 12.8,
    roots: 3, // MB, DB, Palatal
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.43,
    defaultTip: 2.0,
    defaultTorque: -10.5,
    defaultRotation: -5.0, // subtle mesiopalatal/distobuccal Class I offset
    verticalOffset: 0.15, // MB cusp seats cleanly into L6 buccal groove
    inOutOffset: 0.28,
    hasIntegralHook: true
  },
  7: {
    type: 'molar_second',
    name: 'Second Molar',
    mesiodistal: 9.3,
    labiolingual: 10.5,
    crownHeight: 7.15,
    rootLength: 12.0,
    roots: 3,
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.42,
    defaultTip: 0.0,
    defaultTorque: -11.5,
    defaultRotation: -3.5,
    verticalOffset: 0.0,
    inOutOffset: 0.16,
    hasIntegralHook: true
  },
  8: {
    type: 'molar_third',
    name: 'Third Molar (Wisdom)',
    mesiodistal: 8.4,
    labiolingual: 9.5,
    crownHeight: 6.5,
    rootLength: 10.6,
    roots: 3,
    bracketed: false, // brackets span 7-to-7 only
    bracketType: 'none',
    faRatio: 0.42,
    defaultTip: -3.0,
    defaultTorque: -12.5,
    defaultRotation: -2.5,
    verticalOffset: -0.25,
    inOutOffset: 0.0,
    hasIntegralHook: false
  }
};

export const LOWER_TOOTH_TEMPLATES: Record<number, ToothTemplate> = {
  1: {
    type: 'incisor_lower',
    name: 'Central Incisor',
    mesiodistal: 5.4,
    labiolingual: 5.9,
    crownHeight: 8.8,
    rootLength: 12.2,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.54,
    defaultTip: 0.5,
    defaultTorque: 2.5, // gentle physiological lower incisor proclination
    defaultRotation: 0,
    verticalOffset: 1.25, // incisal edge Y ~ +0.98 mm (~2.2 mm overbite with U11)
    inOutOffset: 0.0,
    hasIntegralHook: false
  },
  2: {
    type: 'incisor_lower',
    name: 'Lateral Incisor',
    mesiodistal: 5.9,
    labiolingual: 6.2,
    crownHeight: 9.1,
    rootLength: 12.8,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.555,
    defaultTip: 1.5,
    defaultTorque: 2.0,
    defaultRotation: 0,
    verticalOffset: 1.22,
    inOutOffset: 0.0,
    hasIntegralHook: false
  },
  3: {
    type: 'canine',
    name: 'Canine',
    mesiodistal: 6.8,
    labiolingual: 7.4,
    crownHeight: 10.1,
    rootLength: 14.8,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.585,
    defaultTip: 3.5,
    defaultTorque: -3.5,
    defaultRotation: 0,
    verticalOffset: 1.05, // cusp tip seats cleanly in U2-U3 embrasure
    inOutOffset: 0.22,
    hasIntegralHook: true
  },
  4: {
    type: 'premolar_lower',
    name: 'First Premolar',
    mesiodistal: 7.0,
    labiolingual: 7.7,
    crownHeight: 8.4,
    rootLength: 13.4,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -10.5,
    defaultRotation: 0,
    verticalOffset: 0.72,
    inOutOffset: 0.05,
    hasIntegralHook: true
  },
  5: {
    type: 'premolar_lower',
    name: 'Second Premolar',
    mesiodistal: 7.15,
    labiolingual: 8.2,
    crownHeight: 8.1,
    rootLength: 13.6,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.48,
    defaultTip: 2.0,
    defaultTorque: -14.5,
    defaultRotation: 0,
    verticalOffset: 0.58,
    inOutOffset: 0.08,
    hasIntegralHook: true
  },
  6: {
    type: 'molar_lower_first',
    name: 'First Molar',
    mesiodistal: 11.1,
    labiolingual: 10.4,
    crownHeight: 7.5,
    rootLength: 13.2,
    roots: 2, // mesial & distal roots
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.43,
    defaultTip: 2.0,
    defaultTorque: -17.5,
    defaultRotation: 0,
    verticalOffset: 0.30, // buccal groove receives U6 MB cusp cleanly
    inOutOffset: 0.22,
    hasIntegralHook: true
  },
  7: {
    type: 'molar_lower_second',
    name: 'Second Molar',
    mesiodistal: 10.0,
    labiolingual: 10.0,
    crownHeight: 7.0,
    rootLength: 12.2,
    roots: 2,
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.41,
    defaultTip: 2.0,
    defaultTorque: -19.5,
    defaultRotation: 0,
    verticalOffset: 0.35, // gentle upward posterior Curve of Spee
    inOutOffset: 0.14,
    hasIntegralHook: true
  },
  8: {
    type: 'molar_lower_third',
    name: 'Third Molar (Wisdom)',
    mesiodistal: 9.2,
    labiolingual: 9.4,
    crownHeight: 6.5,
    rootLength: 10.8,
    roots: 2,
    bracketed: false, // brackets span 7-to-7 only
    bracketType: 'none',
    faRatio: 0.41,
    defaultTip: 3.5,
    defaultTorque: -20.5,
    defaultRotation: 0,
    verticalOffset: 0.40,
    inOutOffset: 0.0,
    hasIntegralHook: false
  }
};

/**
 * Generates the complete catalog of all 32 permanent teeth ordered canonically:
 * Upper Right (18..11), Upper Left (21..28), Lower Left (38..31), Lower Right (41..48).
 */
export function buildAllTeethCatalog(): ToothSpec[] {
  const catalog: ToothSpec[] = [];

  // Quadrant 1: Upper Right (FDI 18..11 -> Universal 1..8)
  for (let pos = 8; pos >= 1; pos--) {
    const universal = 9 - pos; // 8->1, 1->8
    const fdi = `1${pos}`;
    const tpl = UPPER_TOOTH_TEMPLATES[pos];
    catalog.push({
      fdi,
      universal,
      clinical: `UR${pos}`,
      arch: 'upper',
      side: 'right',
      quadrant: 1,
      position: pos,
      fullName: `Upper Right ${tpl.name}`,
      ...tpl
    });
  }

  // Quadrant 2: Upper Left (FDI 21..28 -> Universal 9..16)
  for (let pos = 1; pos <= 8; pos++) {
    const universal = 8 + pos; // 1->9, 8->16
    const fdi = `2${pos}`;
    const tpl = UPPER_TOOTH_TEMPLATES[pos];
    catalog.push({
      fdi,
      universal,
      clinical: `UL${pos}`,
      arch: 'upper',
      side: 'left',
      quadrant: 2,
      position: pos,
      fullName: `Upper Left ${tpl.name}`,
      ...tpl
    });
  }

  // Quadrant 3: Lower Left (FDI 38..31 -> Universal 17..24)
  for (let pos = 8; pos >= 1; pos--) {
    const universal = 25 - pos; // 8->17, 1->24
    const fdi = `3${pos}`;
    const tpl = LOWER_TOOTH_TEMPLATES[pos];
    catalog.push({
      fdi,
      universal,
      clinical: `LL${pos}`,
      arch: 'lower',
      side: 'left',
      quadrant: 3,
      position: pos,
      fullName: `Lower Left ${tpl.name}`,
      ...tpl
    });
  }

  // Quadrant 4: Lower Right (FDI 41..48 -> Universal 25..32)
  for (let pos = 1; pos <= 8; pos++) {
    const universal = 24 + pos; // 1->25, 8->32
    const fdi = `4${pos}`;
    const tpl = LOWER_TOOTH_TEMPLATES[pos];
    catalog.push({
      fdi,
      universal,
      clinical: `LR${pos}`,
      arch: 'lower',
      side: 'right',
      quadrant: 4,
      position: pos,
      fullName: `Lower Right ${tpl.name}`,
      ...tpl
    });
  }

  return catalog;
}

export const ALL_TEETH = buildAllTeethCatalog();

/**
 * Arch order from Patient Right (8) -> Midline (1) -> Patient Left (8)
 * Useful for continuous splines (archwires, gingiva sweeps).
 */
export const UPPER_ARCH_ORDER = [
  '18', '17', '16', '15', '14', '13', '12', '11',
  '21', '22', '23', '24', '25', '26', '27', '28'
];

export const LOWER_ARCH_ORDER = [
  '48', '47', '46', '45', '44', '43', '42', '41',
  '31', '32', '33', '34', '35', '36', '37', '38'
];

export const UPPER_BRACKETED_ORDER = UPPER_ARCH_ORDER.filter((id) => !id.endsWith('8'));
export const LOWER_BRACKETED_ORDER = LOWER_ARCH_ORDER.filter((id) => !id.endsWith('8'));
