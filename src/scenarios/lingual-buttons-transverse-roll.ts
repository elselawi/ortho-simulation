/**
 * "Lingual Buttons to Counteract Transverse Roll" — a bonded lingual button on the lower first
 * molar turns an unwanted roll/rotation into balanced moments, so the molar translates mesially and
 * extrudes instead of rolling lingually.
 *
 * Teaching case:
 *  - Angle Class II division 1: the upper arch is 1.0 mm forward and the lower arch 1.8 mm back,
 *    the upper incisors are proclined 1.4 mm and torqued 9°, so the overjet measures ≈6.5 mm.
 *  - Conventional buccal Class II elastics run from the upper canine hook to the lower first molar
 *    buccal hook. The line of pull is about 20° above the occlusal plane: 150 g delivers ≈141 g
 *    mesially and ≈50 g vertically. The vertical component is applied buccal to the molar's center
 *    of resistance, so it produces a lingual crown-tipping moment (the crown's buccal cusps rise and
 *    the lingual cusps drop — a steeper curve of Wilson) and, because the mesial component is also
 *    buccal to the CR, a mesiolingual rotation about the vertical axis. Over months the molar rolls
 *    and rotates while it translates forward.
 *  - A bonded stainless-steel lingual button on the same molar moves the attachment to the lingual
 *    surface. The same class of force now has a *lingual* moment arm: the vertical component lifts
 *    the lingual side of the crown (buccal crown tipping) and the mesial component drives the
 *    lingual surface mesially (distolingual rotation). These are the exact opposites of the buccal
 *    side effects. Worn as a counter-band, the lingual attachment uprights and derotates the molar.
 *  - When the buccal and lingual bands are worn together, their transverse and rotational moments
 *    cancel while their mesial and extrusive components add, so the heavy 0.019x0.025" SS wire sees
 *    a molar that translates bodily and extrudes without rolling or rotating.
 *  - The lingual button accepts a Class II band attached directly to the lingual side: the band runs
 *    from the upper canine hook to the lower first molar lingual button. Paired with the buccal
 *    Class II band on the same canine, the two moments balance while the mesial and extrusive
 *    components add.
 *
 * Treatment pathway:
 *  1. Initial presentation                  — Class II division 1, 6.5 mm overjet, upright molars
 *  2. Leveling & alignment                  — 0.016" NiTi, rotations resolved, no elastics yet
 *  3. Conventional buccal Class II elastics — molars translate but roll lingually + rotate mesially
 *  4. Bond the lingual buttons              — bands off; the button is the counter-moment platform
 *  5. Lingual Class II to the button        — the counter-moment is demonstrated on the lingual side
 *  6. Balanced buccal + lingual Class II    — moments cancel; the crown uprights and the molar
 *                                             translates and extrudes
 *  7. Ideal Class I finish & retention      — passive heavy SS wire, bonded lower retainer
 */

import type { ElasticSpec, ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/** Latex elastics for the buccal Class II and lingual Class II configurations. */
const ELASTIC_COLOR = '#f0c97a';

/** Cyan = mesiodistal component, amber = vertical/extrusive component. */
const MESIAL_COLOR = '#22d3ee';
const VERTICAL_COLOR = '#f59e0b';
/** Green = the buccal (outward) component applied at the lingual button. */
const LINGUAL_OUTWARD_COLOR = '#34d399';

/** 150 g ≈ 5.3 oz: the conventional buccal Class II band. */
const BUCCAL_CLASS_II: ElasticSpec[] = [
  {
    type: 'elastic',
    anchors: [
      { tooth: '13', site: 'bracketHook' },
      { tooth: '46', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: 150,
    thickness: 0.52,
    color: ELASTIC_COLOR
  },
  {
    type: 'elastic',
    anchors: [
      { tooth: '23', site: 'bracketHook' },
      { tooth: '36', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: 150,
    thickness: 0.52,
    color: ELASTIC_COLOR
  }
];

/**
 * The same Class II band, but the lower end is clipped to the bonded lingual button instead of the
 * buccal hook. This is the correction phase: the attachment crosses to the lingual side of the CR.
 */
const LINGUAL_CLASS_II: ElasticSpec[] = [
  {
    type: 'elastic',
    anchors: [{ tooth: '13', site: 'bracketHook' }, { aux: 'btn-46-lingual' }],
    style: 'classII',
    grams: 150,
    thickness: 0.52,
    color: ELASTIC_COLOR
  },
  {
    type: 'elastic',
    anchors: [{ tooth: '23', site: 'bracketHook' }, { aux: 'btn-36-lingual' }],
    style: 'classII',
    grams: 150,
    thickness: 0.52,
    color: ELASTIC_COLOR
  }
];

/**
 * Balanced phase: the buccal Class II band and a second Class II band attached directly to the
 * lingual button both run from the upper canine hook. The lower ends are the buccal hook and the
 * lingual button, so the two bands share an upper anchor and apply mirrored moments at the molar.
 */
const BALANCED_BANDS: ElasticSpec[] = [
  {
    type: 'elastic',
    anchors: [
      { tooth: '13', site: 'bracketHook' },
      { tooth: '46', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: 120,
    thickness: 0.52,
    color: ELASTIC_COLOR
  },
  {
    type: 'elastic',
    anchors: [{ tooth: '13', site: 'bracketHook' }, { aux: 'btn-46-lingual' }],
    style: 'classII',
    grams: 150,
    thickness: 0.52,
    color: '#e8b96b'
  },
  {
    type: 'elastic',
    anchors: [
      { tooth: '23', site: 'bracketHook' },
      { tooth: '36', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: 120,
    thickness: 0.52,
    color: ELASTIC_COLOR
  },
  {
    type: 'elastic',
    anchors: [{ tooth: '23', site: 'bracketHook' }, { aux: 'btn-36-lingual' }],
    style: 'classII',
    grams: 150,
    thickness: 0.52,
    color: '#e8b96b'
  }
];

/** Stainless-steel lingual buttons — declared in every stage that anchors an elastic to them. */
const LINGUAL_BUTTONS = [
  {
    type: 'button' as const,
    id: 'btn-46-lingual',
    tooth: '46',
    surface: 'lingual' as const,
    style: 'button' as const,
    vRatio: 0.62
  },
  {
    type: 'button' as const,
    id: 'btn-36-lingual',
    tooth: '36',
    surface: 'lingual' as const,
    style: 'button' as const,
    vRatio: 0.62
  }
];

/** Conventional buccal vector: 150 g at ≈20° → ≈141 g mesial + ≈50 g vertical, at the buccal hook. */
const BUCCAL_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '46', site: 'bracketHook' },
    direction: 'mesial',
    grams: 141,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 50,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'bracketHook' },
    direction: 'mesial',
    grams: 141,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 50,
    color: VERTICAL_COLOR
  }
];

/**
 * Lingual vector: the same 150 g Class II band, now on the lingual surface. The mesial and vertical
 * components are unchanged; only the moment arm has crossed to the lingual side of the CR.
 */
const LINGUAL_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '46', site: 'lingual', vRatio: 0.62 },
    direction: 'mesial',
    grams: 141,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'lingual', vRatio: 0.62 },
    direction: 'occlusal',
    grams: 50,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'lingual', vRatio: 0.62 },
    direction: 'mesial',
    grams: 141,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'lingual', vRatio: 0.62 },
    direction: 'occlusal',
    grams: 50,
    color: VERTICAL_COLOR
  }
];

/**
 * Balanced pair: the buccal band (120 g → ≈113 g mesial + ≈40 g vertical) and the lingual Class II
 * band from the upper canine hook (150 g → ≈135 g mesial + ≈55 g vertical + ≈35 g outward). The
 * vertical/outward components on the lingual side oppose the buccal vertical component across the
 * CR.
 *
 * Note: at a *lingual* anchor the resolved surface normal points lingually, so the DSL direction
 * `'lingual'` is the one that draws the outward (buccal) component away from the lingual button.
 */
const BALANCED_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '46', site: 'bracketHook' },
    direction: 'mesial',
    grams: 113,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 40,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'lingual', vRatio: 0.62 },
    direction: 'mesial',
    grams: 135,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'lingual', vRatio: 0.62 },
    direction: 'occlusal',
    grams: 55,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'lingual', vRatio: 0.62 },
    direction: 'lingual',
    grams: 35,
    color: LINGUAL_OUTWARD_COLOR
  },
  {
    origin: { tooth: '36', site: 'bracketHook' },
    direction: 'mesial',
    grams: 113,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 40,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'lingual', vRatio: 0.62 },
    direction: 'mesial',
    grams: 135,
    showCR: true,
    color: MESIAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'lingual', vRatio: 0.62 },
    direction: 'occlusal',
    grams: 55,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'lingual', vRatio: 0.62 },
    direction: 'lingual',
    grams: 35,
    color: LINGUAL_OUTWARD_COLOR
  }
];

export default {
  meta: {
    id: 'lingual-buttons-transverse-roll',
    title: 'Lingual Buttons to Counteract Transverse Roll — Balanced Molar Translation',
    subtitle:
      'Buccal Class II elastics roll the lower first molar lingually and rotate it mesially · a bonded lingual button adds the opposing moments · the molar translates mesially and extrudes without rolling',
    classification: 'Angle Class II Division 1 — Transverse Molar Roll During Class II Mechanics',
    category: 'Intermaxillary Elastics & Transverse Control',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class II division 1 with a 6.5 mm overjet and upright lower first molars. Conventional buccal Class II elastics run from the upper canine hook to the lower first molar buccal hook. The band sits about twenty degrees above the occlusal plane, so 150 g resolves into about 141 g mesially and 50 g vertically. That vertical component is applied buccal to the molar center of resistance and rolls the crown lingually, steepening the curve of Wilson, while the buccal mesial component rotates the crown mesiolingually around the vertical axis. Bonded stainless-steel lingual buttons move the attachment to the lingual surface. The same force now lifts the lingual side of the crown and drives the lingual surface mesially, producing buccal crown tipping and a distolingual rotation — the exact opposites. Worn as a counter-band, the lingual attachment uprights and derotates the molars. With the buccal and lingual bands worn together, the transverse and rotational moments cancel while the mesial and extrusive components add: the heavy 0.019x0.025" SS wire sees pure mesial bodily translation and vertical extrusion. The lingual button accepts a Class II band attached directly to the lingual side; with the buccal band on the same upper canine, the two moments balance while the mesial and extrusive components add.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Class II division 1: proclined upper incisors; the upper arch sits 1.0 mm forward and the
      // lower arch 1.8 mm back, so the overjet measures about 6.5 mm.
      '11': { buccal: 1.4, torque: 9, tip: 2 },
      '21': { buccal: 1.4, torque: 9, tip: 2 },
      '12': { buccal: 1.0, torque: 7, rotation: -6 },
      '22': { buccal: 1.0, torque: 7, rotation: 5 },
      '13': { buccal: 0.4, tip: 3, rotation: 3 },
      '23': { buccal: 0.4, tip: 3, rotation: -3 },

      // Mild lower anterior crowding: rotations to resolve during leveling.
      '41': { buccal: 0.3, torque: 2, rotation: 3 },
      '31': { buccal: 0.3, torque: 2, rotation: -3 },
      '42': { rotation: -8 },
      '32': { rotation: 6 },
      '43': { rotation: 2 },
      '33': { rotation: -2 },
      '44': { rotation: -2 },
      '34': { rotation: 2 }

      // Both lower first molars start upright (torque 0°, rotation 0°). The roll and the
      // mesiolingual rotation are *created* by the buccal elastics in stage 2.
    },

    archShifts: {
      upper: { sagittal: 1.0, vertical: 0, transverse: 0 },
      lower: { sagittal: -1.8, vertical: 0, transverse: 0 }
    },

    wires: {
      upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Initial Presentation — Class II Division 1',
      timeframe: 'Month 0',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Angle Class II division 1. The upper arch sits 1.0 mm forward and the lower arch 1.8 mm back; the upper incisors are proclined 1.4 mm and torqued 9°, so the overjet measures about 6.5 mm. Both lower first molars are upright, with no transverse roll and no rotation — this is the baseline the Class II mechanics will disturb.',
      mechanicsNote:
        'Diagnosis: 0.022" edgewise appliances, 0.014" NiTi initial wires · lower first molars upright (0° torque, 0° rotation) · no intermaxillary mechanics yet.',
      teeth: {},
      auxiliaries: []
    },

    {
      id: 'leveling',
      name: 'Leveling & Alignment',
      timeframe: 'Months 1–4',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        '0.016" NiTi upper and lower archwires level and align both arches. The lower anterior rotations resolve and the arch form coordinates, but the Class II relationship and the upright molars are unchanged — leveling moves teeth along the arch, it does not load the molars transversely.',
      mechanicsNote:
        '0.016" NiTi upper & lower · lower rotations resolved · no elastics, so the lower first molars remain upright.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { rotation: 0, buccal: 1.0 },
        '22': { rotation: 0, buccal: 1.0 },
        '13': { rotation: 0 },
        '23': { rotation: 0 },
        '41': { rotation: 0 },
        '31': { rotation: 0 },
        '42': { rotation: 0 },
        '32': { rotation: 0 },
        '43': { rotation: 0 },
        '33': { rotation: 0 },
        '44': { rotation: 0 },
        '34': { rotation: 0 }
      },
      auxiliaries: []
    },

    {
      id: 'conventional-buccal-class-ii',
      name: 'Conventional Buccal Class II Elastics — The Roll Appears',
      timeframe: 'Months 5–10',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Bilateral 150 g Class II elastics run from the upper canine hook to the lower first molar buccal hook. The elastic line sits about twenty degrees above the occlusal plane, so the force resolves into about 141 g mesial and 50 g vertical at the molar. The mesial component advances the lower arch and the molar; the vertical component, applied buccal to the center of resistance, rolls the crown lingually, and the buccal mesial pull rotates it mesiolingually. The molars translate forward, but they also steepen the curve of Wilson and rotate.',
      mechanicsNote:
        '0.019x0.025" SS working wires · bilateral Class II elastics U3 → L6 buccal hooks at 150 g · ≈141 g mesial + ≈50 g vertical at each lower molar · vertical force buccal to the CR → lingual crown tipping + mesiolingual rotation.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { buccal: 1.1, torque: 7, tip: 1 },
        '21': { buccal: 1.1, torque: 7, tip: 1 },
        '12': { buccal: 0.8, torque: 6 },
        '22': { buccal: 0.8, torque: 6 },
        '13': { distal: 0.5, extrusion: 0.3, tip: 2 },
        '23': { distal: 0.5, extrusion: 0.3, tip: 2 },
        '16': { mesial: 0.3 },
        '26': { mesial: 0.3 },
        '41': { buccal: 0.4, torque: 3 },
        '31': { buccal: 0.4, torque: 3 },
        '42': { buccal: 0.3, torque: 2 },
        '32': { buccal: 0.3, torque: 2 },
        // The unwanted response: the molar advances and extrudes, but the crown rolls lingually
        // (torque −9°) and rotates mesiolingually (rotation −8°).
        '46': { mesial: 0.4, extrusion: 0.5, torque: -9, rotation: -8 },
        '36': { mesial: 0.4, extrusion: 0.5, torque: -9, rotation: -8 }
      },
      archShifts: {
        upper: { sagittal: 0.6 },
        lower: { sagittal: -1.3 }
      },
      auxiliaries: BUCCAL_CLASS_II,
      forceVectors: BUCCAL_VECTORS
    },

    {
      id: 'lingual-buttons-bonded',
      name: 'Bond the Lingual Buttons',
      timeframe: 'Month 11',
      duration: 2.0,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The buccal Class II bands are removed for the moment and stainless-steel lingual buttons are bonded at mid-crown on the lingual surface of both lower first molars. The molars are still rolled and mesially rotated from the previous phase; the buttons are the counter-moment platform. The next stage reattaches the Class II bands to these buttons.',
      mechanicsNote:
        '0.019x0.025" SS · lingual buttons 46/36 at vRatio 0.62 · no elastics in this step · the buttons are placed where the band will apply its force lingual to the center of resistance.',
      teeth: {},
      auxiliaries: LINGUAL_BUTTONS
    },

    {
      id: 'lingual-button-class-ii',
      name: 'Lingual Buttons + Lingual Class II Elastics — The Counter-Moment',
      timeframe: 'Months 11–12',
      duration: 2.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The buccal bands are off and the Class II bands are clipped directly to the lingual buttons. The force direction is unchanged — still mesial and extrusive — but its moment arm has crossed to the lingual side of the center of resistance. The vertical component now lifts the lingual side of the crown (buccal crown tipping) and the mesial component drives the lingual surface forward (distolingual rotation), the exact opposites of the buccal side effects. This step demonstrates the counter-moment; the next stage pairs it with the buccal band so the crown can upright without overcorrecting.',
      mechanicsNote:
        '0.019x0.025" SS · lingual buttons 46/36 at vRatio 0.62 · Class II elastics U3 → L6 lingual buttons at 150 g · counter-moment demonstrated with the molars held at the previous pose until the moments are balanced.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {},
      auxiliaries: [...LINGUAL_BUTTONS, ...LINGUAL_CLASS_II],
      forceVectors: LINGUAL_VECTORS
    },

    {
      id: 'balanced-bands',
      name: 'Balanced Buccal + Lingual Class II Bands — Correction and Translation',
      timeframe: 'Months 13–21',
      duration: 4.8,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The buccal Class II bands return and a second lingual Class II band joins each of them from the upper canine hook to the lower first molar lingual button. Both bands share the canine anchor; their lower ends are the buccal hook and the lingual button. The buccal band pulls mesially and rolls the crown lingually; the lingual band pulls mesially and rolls it buccally. The two transverse moments cancel, as do the two rotational moments, while the mesial and extrusive components add. The previously rolled crown uprights and derotates while the lower first molars translate bodily forward and extrude — the pure mesial bodily translation the technique is designed to produce.',
      mechanicsNote:
        '0.019x0.025" SS · buccal Class II U3 → L6 hooks at 120 g + lingual Class II U3 → L6 lingual buttons at 150 g · moments balanced across the CR · the rolled crown uprights/derotates while the molar translates and extrudes.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { buccal: 0.8, torque: 5, tip: 0 },
        '21': { buccal: 0.8, torque: 5, tip: 0 },
        '12': { buccal: 0.6, torque: 4 },
        '22': { buccal: 0.6, torque: 4 },
        '13': { distal: 0.8, extrusion: 0.4, tip: 2 },
        '23': { distal: 0.8, extrusion: 0.4, tip: 2 },
        '16': { mesial: 0.6 },
        '26': { mesial: 0.6 },
        '41': { buccal: 0.6, torque: 4 },
        '31': { buccal: 0.6, torque: 4 },
        '42': { buccal: 0.5, torque: 3 },
        '32': { buccal: 0.5, torque: 3 },
        // Balanced: the molar keeps advancing and extruding, but the torque and rotation stay at 0°.
        '46': { mesial: 0.4, extrusion: 1.0, torque: 0, rotation: 0 },
        '36': { mesial: 0.4, extrusion: 1.0, torque: 0, rotation: 0 }
      },
      archShifts: {
        upper: { sagittal: 0.0 },
        lower: { sagittal: -0.4 }
      },
      auxiliaries: [...LINGUAL_BUTTONS, ...BALANCED_BANDS],
      forceVectors: BALANCED_VECTORS
    },

    {
      id: 'final-occlusion',
      name: 'Ideal Class I Finish & Retention',
      timeframe: 'Month 22',
      duration: 3.6,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Full Angle Class I finish: the overjet and the Class II relationship are corrected, the lower first molars are upright in the arch with no residual roll or rotation, and the occlusal plane is level. The heavy 0.019x0.025" SS wire is passive, and a bonded braided lower canine-to-canine retainer protects the corrected arch form.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025" SS · lingual buttons removed · bonded braided Twistflex retainer, lower canine to canine.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: [
        {
          type: 'fixedRetainer',
          arch: 'lower',
          teeth: ['43', '42', '41', '31', '32', '33'],
          style: 'braided',
          vRatio: 0.56
        }
      ]
    }
  ]
} satisfies Scenario;
