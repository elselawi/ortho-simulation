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
    // Parametric dental arch (ovoid/catenary-blended curve in XZ plane)
    // Anterior apex at Z = +zApex, posterior molars flare gently to width halfWidth
    zApex: 27.6,
    halfWidthPosterior: 28.4,
    anteriorCurvature: 19.6, // radius-like width scale in anterior region
    archLength: 52.5,
    occlusalPlaneY: 0.0,
    ySign: 1, // roots point +Y, crowns point -Y
    speeDepth: 1.1
  },
  lower: {
    // Slightly tighter than upper arch to create natural ~2.2 mm overjet and buccal overjet
    zApex: 25.3,
    halfWidthPosterior: 26.2,
    anteriorCurvature: 17.4,
    archLength: 50.5,
    occlusalPlaneY: 0.0,
    ySign: -1, // roots point -Y, crowns point +Y
    speeDepth: 1.25
  }
};

/**
 * Per-tooth-position anatomical templates (1 = central incisor ... 8 = third molar).
 * Dimensions calibrated to average adult Caucasian/universal clinical orthodontic tables (Wheeler / Moyers / MBT).
 */
export const UPPER_TOOTH_TEMPLATES: Record<number, ToothTemplate> = {
  1: {
    type: 'incisor_central',
    name: 'Central Incisor',
    mesiodistal: 8.6,
    labiolingual: 7.1,
    crownHeight: 10.4,
    rootLength: 13.0,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.46, // FA point from CEJ toward incisal (fraction of crownHeight)
    defaultTip: 4.0,
    defaultTorque: 14.0, // MBT +17°, slightly softened for visual labial root harmony
    defaultRotation: 0,
    verticalOffset: 1.15, // positive = deeper toward/past occlusal plane (creates overbite)
    inOutOffset: 0.0,
    hasIntegralHook: false
  },
  2: {
    type: 'incisor_lateral',
    name: 'Lateral Incisor',
    mesiodistal: 6.6,
    labiolingual: 6.2,
    crownHeight: 9.0,
    rootLength: 12.6,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.48,
    defaultTip: 8.0,
    defaultTorque: 9.0,
    defaultRotation: 0,
    verticalOffset: 0.55, // slightly shorter than central (~0.6 mm incisal step)
    inOutOffset: -0.45, // natural inset of upper lateral
    hasIntegralHook: false
  },
  3: {
    type: 'canine',
    name: 'Canine',
    mesiodistal: 7.7,
    labiolingual: 8.0,
    crownHeight: 10.2,
    rootLength: 16.5, // longest root in the arch
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.47,
    defaultTip: 8.0,
    defaultTorque: -3.0,
    defaultRotation: 0,
    verticalOffset: 1.05,
    inOutOffset: 0.35, // canine prominence
    hasIntegralHook: true
  },
  4: {
    type: 'premolar_first',
    name: 'First Premolar',
    mesiodistal: 7.0,
    labiolingual: 9.0,
    crownHeight: 8.4,
    rootLength: 13.6,
    roots: 2, // bifurcated buccal & palatal roots
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -7.0,
    defaultRotation: 0,
    verticalOffset: 0.45,
    inOutOffset: 0.1,
    hasIntegralHook: true
  },
  5: {
    type: 'premolar_second',
    name: 'Second Premolar',
    mesiodistal: 6.7,
    labiolingual: 8.9,
    crownHeight: 8.1,
    rootLength: 13.8,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -7.0,
    defaultRotation: 0,
    verticalOffset: 0.35,
    inOutOffset: 0.1,
    hasIntegralHook: true
  },
  6: {
    type: 'molar_first',
    name: 'First Molar',
    mesiodistal: 10.4,
    labiolingual: 11.1,
    crownHeight: 7.6,
    rootLength: 13.0,
    roots: 3, // MB, DB, Palatal
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -11.0,
    defaultRotation: -6.0, // subtle distobuccal offset
    verticalOffset: 0.25,
    inOutOffset: 0.35,
    hasIntegralHook: true
  },
  7: {
    type: 'molar_second',
    name: 'Second Molar',
    mesiodistal: 9.3,
    labiolingual: 10.6,
    crownHeight: 7.2,
    rootLength: 12.2,
    roots: 3,
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.50,
    defaultTip: 0.0,
    defaultTorque: -12.0,
    defaultRotation: -4.0,
    verticalOffset: 0.0,
    inOutOffset: 0.2,
    hasIntegralHook: true
  },
  8: {
    type: 'molar_third',
    name: 'Third Molar (Wisdom)',
    mesiodistal: 8.4,
    labiolingual: 9.6,
    crownHeight: 6.6,
    rootLength: 10.8,
    roots: 3,
    bracketed: false, // brackets span 7-to-7 only
    bracketType: 'none',
    faRatio: 0.50,
    defaultTip: -4.0,
    defaultTorque: -13.0,
    defaultRotation: -3.0,
    verticalOffset: -0.45,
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
    rootLength: 12.4,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.50,
    defaultTip: 0.0,
    defaultTorque: 2.0, // gentle physiological lower incisor proclination
    defaultRotation: 0,
    verticalOffset: 1.05, // rises ~1.05 mm above Y=0 for realistic ~2.2 mm overbite
    inOutOffset: 0.0,
    hasIntegralHook: false
  },
  2: {
    type: 'incisor_lower',
    name: 'Lateral Incisor',
    mesiodistal: 5.9,
    labiolingual: 6.2,
    crownHeight: 9.1,
    rootLength: 13.0,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.50,
    defaultTip: 1.0,
    defaultTorque: 2.0,
    defaultRotation: 0,
    verticalOffset: 1.0,
    inOutOffset: 0.0,
    hasIntegralHook: false
  },
  3: {
    type: 'canine',
    name: 'Canine',
    mesiodistal: 6.8,
    labiolingual: 7.4,
    crownHeight: 10.3,
    rootLength: 15.2,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.48,
    defaultTip: 3.5,
    defaultTorque: -4.0,
    defaultRotation: 0,
    verticalOffset: 1.15,
    inOutOffset: 0.25,
    hasIntegralHook: true
  },
  4: {
    type: 'premolar_lower',
    name: 'First Premolar',
    mesiodistal: 7.0,
    labiolingual: 7.7,
    crownHeight: 8.4,
    rootLength: 13.6,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -11.0,
    defaultRotation: 0,
    verticalOffset: 0.55,
    inOutOffset: 0.05,
    hasIntegralHook: true
  },
  5: {
    type: 'premolar_lower',
    name: 'Second Premolar',
    mesiodistal: 7.2,
    labiolingual: 8.2,
    crownHeight: 8.1,
    rootLength: 13.8,
    roots: 1,
    bracketed: true,
    bracketType: 'twin',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -15.0,
    defaultRotation: 0,
    verticalOffset: 0.45,
    inOutOffset: 0.1,
    hasIntegralHook: true
  },
  6: {
    type: 'molar_lower_first',
    name: 'First Molar',
    mesiodistal: 11.0,
    labiolingual: 10.4,
    crownHeight: 7.5,
    rootLength: 13.4,
    roots: 2, // mesial & distal roots
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -18.0,
    defaultRotation: 0,
    verticalOffset: 0.35,
    inOutOffset: 0.25,
    hasIntegralHook: true
  },
  7: {
    type: 'molar_lower_second',
    name: 'Second Molar',
    mesiodistal: 10.0,
    labiolingual: 10.0,
    crownHeight: 7.0,
    rootLength: 12.4,
    roots: 2,
    bracketed: true,
    bracketType: 'molar_tube',
    faRatio: 0.50,
    defaultTip: 2.0,
    defaultTorque: -20.0,
    defaultRotation: 0,
    verticalOffset: 0.55, // rises along Curve of Spee
    inOutOffset: 0.15,
    hasIntegralHook: true
  },
  8: {
    type: 'molar_lower_third',
    name: 'Third Molar (Wisdom)',
    mesiodistal: 9.2,
    labiolingual: 9.4,
    crownHeight: 6.5,
    rootLength: 11.0,
    roots: 2,
    bracketed: false, // brackets span 7-to-7 only
    bracketType: 'none',
    faRatio: 0.50,
    defaultTip: 4.0,
    defaultTorque: -22.0,
    defaultRotation: 0,
    verticalOffset: 0.75,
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
