/**
 * "Modified Class II Elastics" — shortening the intermaxillary span turns a horizontal
 * retraction force into a dual vector that closes an anterior open bite.
 *
 * Teaching case:
 *  - Angle Class II division 1 with an anterior open bite: the mandible sits 2.6 mm back, the upper
 *    incisors are proclined 1.8 mm and torqued 12°, and both incisor segments are intruded, so the
 *    overjet measures ≈8.5 mm and the incisal edges miss by ≈2.1 mm (rendered measurement).
 *  - The conventional Class II elastic runs from the upper canine hook to the lower first molar hook
 *    — a long anteroposterior span. Its line of pull is shallow (≈20° to the occlusal plane), so it
 *    is almost entirely horizontal: 120 g delivers ≈113 g of distal/lower-mesial force and only
 *    ≈41 g vertically, and that vertical component acts on the molars, where it is more likely to
 *    extrude the posterior segment than to close the anterior bite. The overjet improves; the open
 *    bite does not.
 *  - Shortening the span to the upper canine → lower first premolar halves the horizontal run while
 *    the interarch vertical drop stays the same, so the same 120 g band now runs at ≈54°. The pull
 *    resolves into ≈70 g horizontal and ≈97 g vertical at each attachment: the upper anterior
 *    segment is retracted and extruded, the lower anterior segment is advanced and extruded, and the
 *    anterior bite closes as the overjet is corrected.
 *  - The same geometry is the mirror-image "modified Class III" setup: lower canine → upper first
 *    premolar, with the traction reversed. This scenario is the Class II half of that pair.
 *
 * Treatment pathway:
 *  1. Initial presentation               — Class II div 1, 8.5 mm overjet, 2.1 mm anterior open bite
 *  2. Leveling & alignment               — 0.016" NiTi, rotations resolved, no elastics yet
 *  3. Conventional Class II elastics     — U3 → L6, long shallow line: overjet down, bite still open
 *  4. Modified Class II elastics         — U3 → L4, short steep line: overjet corrected, bite closed
 *  5. Finishing & torque detailing       — 0.019x0.025" SS, light 60 g settling elastics
 *  6. Ideal Class I finish & retention   — passive wires, bonded upper canine-to-canine retainer
 */

import type { ElasticSpec, ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/** 120 g, 1/4" medium latex — the light intermaxillary force used for both setups. */
const ELASTIC_FORCE = 120;

/** Conventional Class II: upper canine hook → lower first molar hook (long, shallow span). */
const CONVENTIONAL_CLASS_II: ElasticSpec[] = [
  {
    type: 'elastic',
    anchors: [
      { tooth: '13', site: 'bracketHook' },
      { tooth: '46', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: ELASTIC_FORCE,
    thickness: 0.52,
    color: '#f0c97a'
  },
  {
    type: 'elastic',
    anchors: [
      { tooth: '23', site: 'bracketHook' },
      { tooth: '36', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: ELASTIC_FORCE,
    thickness: 0.52,
    color: '#f0c97a'
  }
];

/** Modified Class II: upper canine hook → lower first premolar hook (short, steep span). */
const MODIFIED_CLASS_II: ElasticSpec[] = [
  {
    type: 'elastic',
    anchors: [
      { tooth: '13', site: 'bracketHook' },
      { tooth: '44', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: ELASTIC_FORCE,
    thickness: 0.5,
    color: '#f0c97a'
  },
  {
    type: 'elastic',
    anchors: [
      { tooth: '23', site: 'bracketHook' },
      { tooth: '34', site: 'bracketHook' }
    ],
    style: 'classII',
    grams: ELASTIC_FORCE,
    thickness: 0.5,
    color: '#f0c97a'
  }
];

/** Light 60 g settling elastics once the overjet and the vertical has been corrected. */
const SETTLING_CLASS_II: ElasticSpec[] = MODIFIED_CLASS_II.map((elastic) => ({
  ...elastic,
  grams: 60,
  thickness: 0.46
}));

/**
 * Right-side force decomposition, drawn for clarity (the left side carries the mirror pair).
 * Cyan = anteroposterior component, amber = vertical/extrusive component.
 */
const HORIZONTAL_COLOR = '#22d3ee';
const VERTICAL_COLOR = '#f59e0b';

/** Shallow conventional vector: 120 g at ≈20° → ≈113 g horizontal, ≈41 g vertical. */
const CONVENTIONAL_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '13', site: 'bracketHook' },
    direction: 'distal',
    grams: 113,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '13', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 41,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'bracketHook' },
    direction: 'mesial',
    grams: 113,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 41,
    color: VERTICAL_COLOR
  }
];

/** Steep modified vector: 120 g at ≈54° → ≈70 g horizontal, ≈97 g vertical. */
const MODIFIED_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '13', site: 'bracketHook' },
    direction: 'distal',
    grams: 70,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '13', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 97,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '44', site: 'bracketHook' },
    direction: 'mesial',
    grams: 70,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '44', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 97,
    color: VERTICAL_COLOR
  }
];

export default {
  meta: {
    id: 'modified-class-ii-elastics',
    title: 'Modified Class II Elastics — Short Span, Steep Vector, Bite Closure',
    subtitle:
      'Conventional U3 → L6 elastics vs. modified U3 → L4 elastics · the same 120 g band at ≈20° and ≈54° · overjet correction with anterior bite closure',
    classification: 'Angle Class II Division 1 with Anterior Open Bite',
    category: 'Intermaxillary Elastics & Vertical Control',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class II division 1 with a 2.6 mm retruded mandible and an 8.5 mm overjet, complicated by a 2.1 mm anterior open bite: both incisor segments are intruded 1.7 mm and 1.4 mm. Conventional Class II elastics run from the upper canine to the lower first molar. That long anteroposterior span sets a shallow line of pull — about twenty degrees above the occlusal plane — so 120 g delivers roughly 113 g horizontally and only 41 g vertically, and the vertical component loads the molars rather than drawing the incisors together. The overjet improves to about 5.4 mm; the bite is still open by 1.7 mm. Shortening the span to the upper canine and the lower first premolar keeps the same interarch vertical drop over less than half the horizontal run, so the same band runs at about fifty-four degrees: roughly 70 g horizontal and 97 g vertical at each end. The modified Class II elastic retracts and extrudes the upper anterior segment, advances and extrudes the lower anterior segment, corrects the overjet to about 2.8 mm and closes the open bite to about one millimetre of positive overbite. Torque detailing and light settling elastics finish the case.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Class II division 1: proclined, intruded upper incisors; the open bite is the vertical
      // problem that the conventional elastic will ignore.
      '11': { buccal: 1.8, torque: 12, tip: 2, intrusion: 1.7 },
      '21': { buccal: 1.8, torque: 12, tip: 2, intrusion: 1.7 },
      '12': { buccal: 1.3, torque: 9, intrusion: 1.5, rotation: -7 },
      '22': { buccal: 1.3, torque: 9, intrusion: 1.5, rotation: 6 },
      '13': { buccal: 0.4, tip: 3, rotation: 5 },
      '23': { buccal: 0.4, tip: 3, rotation: -4 },
      '14': { buccal: 0.15, rotation: -3 },
      '24': { buccal: 0.15, rotation: 2 },
      '15': { rotation: 2 },
      '25': { rotation: -2 },

      // The mandible is retruded 2.6 mm; the lower incisors are compensation-proclined and
      // intruded 1.4 mm; with the proclination this renders as a ≈2.1 mm anterior open bite.
      '41': { buccal: 0.4, torque: 4, intrusion: 1.4, rotation: 3 },
      '31': { buccal: 0.4, torque: 4, intrusion: 1.4, rotation: -3 },
      '42': { buccal: 0.35, torque: 3, intrusion: 1.4, rotation: -4 },
      '32': { buccal: 0.35, torque: 3, intrusion: 1.4, rotation: 5 },
      '43': { buccal: 0.2, rotation: 2 },
      '33': { buccal: 0.2, rotation: -2 },
      '44': { rotation: -2 },
      '34': { rotation: 2 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: -2.6, vertical: 0, transverse: 0 }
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
      name: 'Initial Presentation',
      timeframe: 'Month 0',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Angle Class II division 1 with an anterior open bite. The lower arch is 2.6 mm retruded and the upper incisors are proclined 1.8 mm and torqued 12°, giving an 8.5 mm overjet; both incisor segments are intruded by 1.7 mm and 1.4 mm, so the incisal edges miss each other by about two millimetres. The case needs sagittal correction and vertical closure at the same time.',
      mechanicsNote:
        'Diagnosis: 0.022" edgewise appliances, 0.014" NiTi initial wires · no intermaxillary mechanics yet.',
      teeth: {},
      auxiliaries: []
    },

    {
      id: 'leveling',
      name: 'Leveling & Alignment',
      timeframe: 'Months 1–4',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        '0.016" NiTi upper and lower archwires level and align both arches. The anterior rotations resolve, but the overjet and the open bite are unchanged: leveling moves teeth along the arch, it does not change the intermaxillary relationship.',
      mechanicsNote:
        '0.016" NiTi upper & lower · rotations resolved · no elastics, so the sagittal and vertical problems are still fully present.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { rotation: 0 },
        '22': { rotation: 0 },
        '13': { rotation: 0 },
        '23': { rotation: 0 },
        '14': { rotation: 0, buccal: 0.15 },
        '24': { rotation: 0, buccal: 0.15 },
        '15': { rotation: 0 },
        '25': { rotation: 0 },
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
      id: 'conventional-class-ii',
      name: 'Conventional Class II Elastics — Long, Shallow Span',
      timeframe: 'Months 5–10',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Bilateral conventional Class II elastics run from the upper canine hook to the lower first molar hook. The span is long, so the line of pull sits only about twenty degrees above the occlusal plane: 120 g delivers ≈113 g horizontally and just ≈41 g vertically. The upper anterior segment is retracted and the lower arch advances, cutting the overjet from 8.5 to about 5.4 mm, but the anterior open bite is still open at about 1.7 mm — the incisors remain intruded and the small vertical component is loading the molars, not the incisal segments.',
      mechanicsNote:
        '0.019x0.025" SS working wires · bilateral Class II elastics U3 → L6 at 120 g · long span ≈20° · dominant horizontal force, minimal useful vertical pull.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { buccal: 0.8, torque: 8, tip: 1 },
        '21': { buccal: 0.8, torque: 8, tip: 1 },
        '12': { buccal: 0.7, torque: 7 },
        '22': { buccal: 0.7, torque: 7 },
        '13': { distal: 0.35, extrusion: 0.35 },
        '23': { distal: 0.35, extrusion: 0.35 },
        // The lower first molars carry the elastic and mesialize a little — the anchorage the
        // modified setup will spare.
        '46': { mesial: 0.4 },
        '36': { mesial: 0.4 }
      },
      archShifts: {
        lower: { sagittal: -1.5 }
      },
      auxiliaries: CONVENTIONAL_CLASS_II,
      forceVectors: CONVENTIONAL_VECTORS
    },

    {
      id: 'modified-class-ii',
      name: 'Modified Class II Elastics — Short, Steep Span',
      timeframe: 'Months 11–17',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The band is shortened to the upper canine hook and the lower first premolar hook. The interarch vertical drop is unchanged but the horizontal run is cut to less than half, so the same 120 g elastic now runs at about fifty-four degrees. The force resolves into ≈70 g horizontal and ≈97 g vertical at each end: the upper anterior segment retracts (overjet 5.4 → 2.8 mm, torque held against flaring) while it and the lower anterior segment extrude. The upper canine extrudes 1.35 mm, the lower first premolar 1.0 mm, and the incisor segments follow the wire: the open bite closes from 1.7 mm open to about 0.9 mm of positive overbite. The lower molar is no longer in the force path: the small mesial movement it still shows is the whole lower arch advancing toward Class I, not molar drag from the elastic.',
      mechanicsNote:
        '0.019x0.025" SS working wires · bilateral modified Class II elastics U3 → L4 at 120 g · short span ≈54° · ≈70 g horizontal + ≈97 g vertical at each attachment · anterior bite closure simultaneous with overjet correction.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        // Anterior retraction continues; the vertical correction is the new ingredient.
        '11': { buccal: 0.1, torque: 3, intrusion: 0.3, tip: 0 },
        '21': { buccal: 0.1, torque: 3, intrusion: 0.3, tip: 0 },
        '12': { buccal: 0.1, torque: 3, intrusion: 0.3 },
        '22': { buccal: 0.1, torque: 3, intrusion: 0.3 },
        // Extrusive pull at the canine end of the band.
        '13': { distal: 0.6, extrusion: 1.35 },
        '23': { distal: 0.6, extrusion: 1.35 },
        // Extrusive pull at the premolar end, transmitted to the lower anterior segment.
        '44': { mesial: 0.5, extrusion: 1.0 },
        '34': { mesial: 0.5, extrusion: 1.0 },
        '43': { extrusion: 0.5 },
        '33': { extrusion: 0.5 },
        '41': { buccal: 0.4, torque: 2, intrusion: 0.6 },
        '31': { buccal: 0.4, torque: 2, intrusion: 0.6 },
        '42': { buccal: 0.35, torque: 2, intrusion: 0.6 },
        '32': { buccal: 0.35, torque: 2, intrusion: 0.6 }
      },
      archShifts: {
        lower: { sagittal: -0.4 }
      },
      auxiliaries: MODIFIED_CLASS_II,
      forceVectors: MODIFIED_VECTORS
    },

    {
      id: 'finishing',
      name: 'Finishing & Torque Detailing',
      timeframe: 'Months 18–21',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'With the overjet corrected and the bite closed, the working wire stays 0.019x0.025" SS and the elastics are stepped down to 60 g. Root torque is detailed on the upper incisors under a free crown (`centerOfRotation: crown`), the contacts settle, and the vertical result holds at about 1.1 mm of overbite.',
      mechanicsNote:
        '0.019x0.025" SS · light 60 g modified Class II elastics for settling · Warren-style torque detailing on the upper incisors (CoR = crown).',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { buccal: 0.1, torque: 0, tip: 0, intrusion: 0.3, centerOfRotation: 'crown' },
        '21': { buccal: 0.1, torque: 0, tip: 0, intrusion: 0.3, centerOfRotation: 'crown' },
        '12': { buccal: 0.1, torque: 0, intrusion: 0.3 },
        '22': { buccal: 0.1, torque: 0, intrusion: 0.3 },
        '13': { distal: 0.6, extrusion: 1.35, tip: 2 },
        '23': { distal: 0.6, extrusion: 1.35, tip: 2 },
        '41': { buccal: 0.4, torque: 0, intrusion: 0.6 },
        '31': { buccal: 0.4, torque: 0, intrusion: 0.6 },
        '42': { buccal: 0.35, torque: 0, intrusion: 0.6 },
        '32': { buccal: 0.35, torque: 0, intrusion: 0.6 }
      },
      archShifts: {
        lower: { sagittal: -0.4 }
      },
      auxiliaries: SETTLING_CLASS_II
    },

    {
      id: 'final-occlusion',
      name: 'Ideal Class I Finish & Retention',
      timeframe: 'Month 22',
      duration: 3.4,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Full Angle Class I finish: Class I canine and molar relationships, a normal overjet, about two millimetres of positive overbite, and the upper incisor roots torqued into the alveolus. A bonded braided canine-to-canine retainer protects the corrected overjet and the closed bite.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025" SS · bonded braided Twistflex retainer, upper canine to canine.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: [
        {
          type: 'fixedRetainer',
          arch: 'upper',
          teeth: ['13', '12', '11', '21', '22', '23'],
          style: 'braided',
          vRatio: 0.58
        }
      ]
    }
  ]
} satisfies Scenario;
