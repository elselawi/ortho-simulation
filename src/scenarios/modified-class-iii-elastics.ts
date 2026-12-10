/**
 * "Modified Class III Elastics" — the mirror image of the modified Class II setup: the same
 * shortened intermaxillary span, with the traction reversed, closes an anterior open bite while
 * correcting a negative overjet.
 *
 * Teaching case:
 *  - Angle Class III with an edge-to-edge / negative anterior relationship and an anterior open
 *    bite: the mandible sits 2.6 mm forward, the lower incisors are compensation-proclined, and
 *    both incisor segments are intruded, so the upper incisal edges sit behind and above the lower
 *    edges (≈−3.5 mm overjet, ≈0.9 mm open bite rendered).
 *  - Conventional Class III elastics run from the lower canine hook to the upper first molar hook —
 *    a long anteroposterior span. The line of pull is shallow (≈20°), so 120 g delivers ≈113 g
 *    horizontally (lower anterior distalized, upper posterior mesialized) and only ≈40 g
 *    vertically, at the molar. The overjet improves toward edge-to-edge; the open bite does not.
 *  - Modified Class III elastics run from the lower canine to the upper first premolar. The same
 *    interarch vertical drop over a much shorter horizontal run turns the line of pull to ≈38°:
 *    ≈95 g horizontal and ≈74 g vertical at each end. The lower canine is distalized and extruded,
 *    the upper first premolar is mesialized and extruded, and the splinted anterior segments follow:
 *    the lower anterior segment is retracted and extruded while the upper anterior segment is
 *    advanced and extruded. The negative overjet corrects and the anterior bite closes.
 *  - This is the exact mirror of `modified-class-ii-elastics` (upper canine → lower first premolar);
 *    only the direction of traction changes.
 *
 * Treatment pathway:
 *  1. Initial presentation               — Class III, −3.5 mm overjet, ≈0.9 mm anterior open bite
 *  2. Leveling & alignment               — 0.016" NiTi, rotations resolved, no elastics yet
 *  3. Conventional Class III elastics     — L3 → U6, long shallow line: overjet improved, bite open
 *  4. Modified Class III elastics         — L3 → U4, short steep line: overjet corrected, bite closed
 *  5. Finishing & torque detailing        — 0.019x0.025" SS, light 60 g settling elastics
 *  6. Ideal Class I finish & retention    — passive wires, bonded lower canine-to-canine retainer
 */

import type { ElasticSpec, ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/** 120 g, 1/4" medium latex — the same light intermaxillary force used in both setups. */
const ELASTIC_FORCE = 120;

/** Conventional Class III: lower canine hook → upper first molar hook (long, shallow span). */
const CONVENTIONAL_CLASS_III: ElasticSpec[] = [
  {
    type: 'elastic',
    anchors: [
      { tooth: '33', site: 'bracketHook' },
      { tooth: '26', site: 'bracketHook' }
    ],
    style: 'classIII',
    grams: ELASTIC_FORCE,
    thickness: 0.52,
    color: '#f0c97a'
  },
  {
    type: 'elastic',
    anchors: [
      { tooth: '43', site: 'bracketHook' },
      { tooth: '16', site: 'bracketHook' }
    ],
    style: 'classIII',
    grams: ELASTIC_FORCE,
    thickness: 0.52,
    color: '#f0c97a'
  }
];

/** Modified Class III: lower canine hook → upper first premolar hook (short, steep span). */
const MODIFIED_CLASS_III: ElasticSpec[] = [
  {
    type: 'elastic',
    anchors: [
      { tooth: '33', site: 'bracketHook' },
      { tooth: '24', site: 'bracketHook' }
    ],
    style: 'classIII',
    grams: ELASTIC_FORCE,
    thickness: 0.5,
    color: '#f0c97a'
  },
  {
    type: 'elastic',
    anchors: [
      { tooth: '43', site: 'bracketHook' },
      { tooth: '14', site: 'bracketHook' }
    ],
    style: 'classIII',
    grams: ELASTIC_FORCE,
    thickness: 0.5,
    color: '#f0c97a'
  }
];

/** Light 60 g settling elastics once the overjet and the vertical has been corrected. */
const SETTLING_CLASS_III: ElasticSpec[] = MODIFIED_CLASS_III.map((elastic) => ({
  ...elastic,
  grams: 60,
  thickness: 0.46
}));

/**
 * Left-side force decomposition, drawn for clarity (the right side carries the mirror pair).
 * Cyan = anteroposterior component, amber = vertical/extrusive component.
 */
const HORIZONTAL_COLOR = '#22d3ee';
const VERTICAL_COLOR = '#f59e0b';

/** Shallow conventional vector: 120 g at ≈19° → ≈113 g horizontal, ≈40 g vertical. */
const CONVENTIONAL_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '33', site: 'bracketHook' },
    direction: 'distal',
    grams: 113,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '33', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 40,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '26', site: 'bracketHook' },
    direction: 'mesial',
    grams: 113,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '26', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 40,
    color: VERTICAL_COLOR
  }
];

/** Steep modified vector: 120 g at ≈38° → ≈95 g horizontal, ≈74 g vertical. */
const MODIFIED_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '33', site: 'bracketHook' },
    direction: 'distal',
    grams: 95,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '33', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 74,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '24', site: 'bracketHook' },
    direction: 'mesial',
    grams: 95,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '24', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 74,
    color: VERTICAL_COLOR
  }
];

export default {
  meta: {
    id: 'modified-class-iii-elastics',
    title: 'Modified Class III Elastics — Short Span, Steep Vector, Bite Closure',
    subtitle:
      'Conventional L3 → U6 elastics vs. modified L3 → U4 elastics · the same 120 g band at ≈19° and ≈38° · negative overjet correction with anterior bite closure',
    classification: 'Angle Class III with Anterior Crossbite Tendency and Open Bite',
    category: 'Intermaxillary Elastics & Vertical Control',
    defaultCamera: 'threeQuarterLeft',
    summary:
      'Angle Class III with a 2.6 mm forward mandible and a negative overjet of about three and a half millimetres, complicated by a small anterior open bite. Conventional Class III elastics run from the lower canine to the upper first molar: a long anteroposterior span that sets a shallow line of pull of about nineteen degrees, so 120 g delivers roughly 113 g horizontally and only 40 g vertically, at the molar. The overjet improves toward edge-to-edge, but the bite stays open. Shortening the span to the lower canine and the upper first premolar halves the horizontal run, so the same band runs at about thirty-eight degrees with roughly 95 g horizontal and 74 g vertical at each end. The lower anterior segment is retracted and extruded, the upper anterior segment is advanced and extruded, the negative overjet is corrected to about two millimetres, and the anterior bite closes to about one millimetre of overbite. This is the mirror of the modified Class II setup.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Class III with an anterior open bite: the upper incisors are upright/retroclined and
      // intruded, the lower incisors are compensation-proclined and intruded.
      '11': { palatal: 0.5, torque: -4, intrusion: 1.6, tip: -2 },
      '21': { palatal: 0.5, torque: -4, intrusion: 1.6, tip: -2 },
      '12': { palatal: 0.35, torque: -2, intrusion: 1.4, rotation: -6 },
      '22': { palatal: 0.35, torque: -2, intrusion: 1.4, rotation: 5 },
      '13': { palatal: 0.2, tip: -2, rotation: -4 },
      '23': { palatal: 0.2, tip: -2, rotation: 3 },
      '14': { rotation: -3 },
      '24': { rotation: 2 },
      '15': { rotation: 2 },
      '25': { rotation: -2 },

      '41': { buccal: 0.6, torque: 5, intrusion: 1.4, rotation: 3 },
      '31': { buccal: 0.6, torque: 5, intrusion: 1.4, rotation: -3 },
      '42': { buccal: 0.55, torque: 4, intrusion: 1.4, rotation: -4 },
      '32': { buccal: 0.55, torque: 4, intrusion: 1.4, rotation: 5 },
      '43': { buccal: 0.2, rotation: 2 },
      '33': { buccal: 0.2, rotation: -2 },
      '44': { rotation: -2 },
      '34': { rotation: 2 },
      '45': { rotation: 1 },
      '35': { rotation: -1 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 2.6, vertical: 0, transverse: 0 }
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
        'Angle Class III with an anterior open bite. The lower arch sits 2.6 mm forward and the lower incisors are compensation-proclined, so the upper incisal edges lie behind the lowers — an edge-to-edge to negative overjet — while both incisor segments are intruded and do not overlap vertically. The case needs the sagittal relationship reversed and the anterior bite closed at the same time.',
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
      cameraHint: 'lowerOcclusal',
      description:
        '0.016" NiTi upper and lower archwires level and align both arches. The rotations resolve, but the negative overjet and the anterior open bite are unchanged: leveling does not alter the intermaxillary relationship.',
      mechanicsNote:
        '0.016" NiTi upper & lower · rotations resolved · no elastics, so the Class III relationship and the vertical problem are still fully present.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { rotation: 0 },
        '22': { rotation: 0 },
        '13': { rotation: 0 },
        '23': { rotation: 0 },
        '14': { rotation: 0 },
        '24': { rotation: 0 },
        '15': { rotation: 0 },
        '25': { rotation: 0 },
        '41': { rotation: 0 },
        '31': { rotation: 0 },
        '42': { rotation: 0 },
        '32': { rotation: 0 },
        '43': { rotation: 0 },
        '33': { rotation: 0 },
        '44': { rotation: 0 },
        '34': { rotation: 0 },
        '45': { rotation: 0 },
        '35': { rotation: 0 }
      },
      auxiliaries: []
    },

    {
      id: 'conventional-class-iii',
      name: 'Conventional Class III Elastics — Long, Shallow Span',
      timeframe: 'Months 5–10',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterLeft',
      description:
        'Bilateral conventional Class III elastics run from the lower canine hook to the upper first molar hook. The long span sets a line of pull only about nineteen degrees above the occlusal plane: 120 g delivers ≈113 g horizontally and just ≈40 g vertically. The lower anterior segment is distalized and the upper arch advances, so the negative overjet improves toward edge-to-edge; the anterior open bite is still open, and the small vertical component is loading the upper molar rather than drawing the incisal segments together.',
      mechanicsNote:
        '0.019x0.025" SS working wires · bilateral Class III elastics L3 → U6 at 120 g · long span ≈19° · dominant horizontal force, minimal useful vertical pull.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { palatal: 0.3, torque: -2, tip: -1 },
        '21': { palatal: 0.3, torque: -2, tip: -1 },
        '12': { palatal: 0.2, torque: -1 },
        '22': { palatal: 0.2, torque: -1 },
        // The upper first molars carry the elastic and mesialize — the anchorage the modified
        // setup will spare.
        '26': { mesial: 0.4 },
        '16': { mesial: 0.4 },
        '41': { buccal: 0.35, torque: 3 },
        '31': { buccal: 0.35, torque: 3 },
        '42': { buccal: 0.3, torque: 3 },
        '32': { buccal: 0.3, torque: 3 },
        '33': { distal: 0.3, extrusion: 0.3 },
        '43': { distal: 0.3, extrusion: 0.3 }
      },
      archShifts: {
        upper: { sagittal: 0.5 },
        lower: { sagittal: 1.4 }
      },
      auxiliaries: CONVENTIONAL_CLASS_III,
      forceVectors: CONVENTIONAL_VECTORS
    },

    {
      id: 'modified-class-iii',
      name: 'Modified Class III Elastics — Short, Steep Span',
      timeframe: 'Months 11–17',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterLeft',
      description:
        'The band is shortened to the lower canine hook and the upper first premolar hook. The interarch vertical drop is unchanged but the horizontal run is halved, so the same 120 g elastic now runs at about thirty-eight degrees and resolves into ≈95 g horizontal and ≈74 g vertical at each end. The lower anterior segment is distalized (overjet toward normal) and extruded, the upper anterior segment is advanced and extruded, and the open bite closes to about one millimetre of positive overbite. The upper molar is no longer in the force path; the small mesial drift it still shows is the whole upper arch advancing, not elastic drag on the molar.',
      mechanicsNote:
        '0.019x0.025" SS working wires · bilateral modified Class III elastics L3 → U4 at 120 g · short span ≈38° · ≈95 g horizontal + ≈74 g vertical at each attachment · anterior bite closure simultaneous with overjet correction.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { palatal: 0.1, torque: -1, intrusion: 0.4, tip: 0 },
        '21': { palatal: 0.1, torque: -1, intrusion: 0.4, tip: 0 },
        '12': { palatal: 0.1, torque: 0, intrusion: 0.4 },
        '22': { palatal: 0.1, torque: 0, intrusion: 0.4 },
        // Extrusive pull at the upper premolar end, transmitted to the upper anterior segment.
        '24': { mesial: 0.5, extrusion: 1.0 },
        '14': { mesial: 0.5, extrusion: 1.0 },
        '23': { extrusion: 0.5 },
        '13': { extrusion: 0.5 },
        // Extrusive pull at the lower canine end; the lower anterior segment follows.
        '33': { distal: 0.8, extrusion: 1.3 },
        '43': { distal: 0.8, extrusion: 1.3 },
        '41': { buccal: 0.2, torque: 2, intrusion: 0.4 },
        '31': { buccal: 0.2, torque: 2, intrusion: 0.4 },
        '42': { buccal: 0.2, torque: 2, intrusion: 0.4 },
        '32': { buccal: 0.2, torque: 2, intrusion: 0.4 }
      },
      archShifts: {
        upper: { sagittal: 0.9 },
        lower: { sagittal: 0.4 }
      },
      auxiliaries: MODIFIED_CLASS_III,
      forceVectors: MODIFIED_VECTORS
    },

    {
      id: 'finishing',
      name: 'Finishing & Torque Detailing',
      timeframe: 'Months 18–21',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterLeft',
      description:
        'With the negative overjet reversed and the bite closed, the working wire stays 0.019x0.025" SS and the elastics are stepped down to 60 g. Root torque is detailed on the lower incisors under a free crown (`centerOfRotation: crown`), the contacts settle, and the vertical result holds at about one millimetre of overbite.',
      mechanicsNote:
        '0.019x0.025" SS · light 60 g modified Class III elastics for settling · torque detailing on the lower incisors (CoR = crown).',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { palatal: 0.1, torque: 0, intrusion: 0.4, tip: 0 },
        '21': { palatal: 0.1, torque: 0, intrusion: 0.4, tip: 0 },
        '12': { palatal: 0.1, torque: 0, intrusion: 0.4 },
        '22': { palatal: 0.1, torque: 0, intrusion: 0.4 },
        '24': { mesial: 0.5, extrusion: 1.0, tip: 0 },
        '14': { mesial: 0.5, extrusion: 1.0, tip: 0 },
        '23': { extrusion: 0.5 },
        '13': { extrusion: 0.5 },
        '33': { distal: 0.8, extrusion: 1.3, tip: 0 },
        '43': { distal: 0.8, extrusion: 1.3, tip: 0 },
        '41': { buccal: 0.2, torque: 0, intrusion: 0.4, centerOfRotation: 'crown' },
        '31': { buccal: 0.2, torque: 0, intrusion: 0.4, centerOfRotation: 'crown' },
        '42': { buccal: 0.2, torque: 0, intrusion: 0.4 },
        '32': { buccal: 0.2, torque: 0, intrusion: 0.4 }
      },
      archShifts: {
        upper: { sagittal: 0.9 },
        lower: { sagittal: 0.4 }
      },
      auxiliaries: SETTLING_CLASS_III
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
        'Full Angle Class I finish: Class I canine and molar relationships, a normal positive overjet, about two millimetres of overbite, and the lower incisor roots torqued into the alveolus. A bonded braided canine-to-canine retainer protects the retracted lower anterior segment.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025" SS · bonded braided Twistflex retainer, lower canine to canine.',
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
          vRatio: 0.58
        }
      ]
    }
  ]
} satisfies Scenario;
