/**
 * "Boot" / Box Elastics with an A-P Component — offsetting the hooks turns a vertical
 * seating box into an oblique line of pull that closes a localized posterior open bite
 * and corrects a mild Class II at the same time.
 *
 * Teaching case:
 *  - Angle Class II subdivision right with a localized right posterior open bite. The upper
 *    right canine and premolars sit about two millimetres mesial to their ideal positions,
 *    the lower right first and second premolars about half a millimetre distal, and the
 *    upper right first premolar plus the lower right premolars are intruded. The right
 *    posterior teeth therefore miss vertically by ≈2.4 mm at the first premolar and ≈1.7 mm
 *    at the second premolar, while the left side is in Angle Class I occlusion.
 *  - A conventional four-point box on the upper and lower first and second premolars seats
 *    the posterior segment vertically, but its vertical legs are almost parallel to the
 *    interarch drop: measured at only about ten degrees, it contributes almost no sagittal
 *    correction.
 *  - Moving the upper pair of hooks one tooth mesially — upper canine and first premolar to
 *    lower first and second premolars — inclines both vertical legs of the box to about
 *    thirty-three degrees. The latex band (1/4", 4.0 oz ≈ 113 g) now resolves each leg into
 *    a primary extrusive component (≈94 g) that closes the posterior open bite and a
 *    secondary sagittal component (≈62 g). Because the upper pair is mesial to the lower
 *    pair, the upper end is pulled distally and the lower end mesially: a Class II component
 *    that corrects the subdivision. Shifting the upper pair one tooth distally instead
 *    would reverse the sagittal component into a Class III vector.
 *  - Two teeth carry each arch's end of the box through the working archwire, so the segment
 *    is loaded as a unit rather than one bracket being rotated by a single diagonal band.
 *
 * Treatment pathway:
 *  1. Initial presentation            — right posterior open bite + Class II subdivision
 *  2. Leveling & alignment            — 0.016x0.022" NiTi, rotations resolved
 *  3. Offset box elastics             — 0.019x0.025" SS, U3/U4 → L4/L5 box at 4.0 oz
 *  4. Finishing & detailing           — 0.019x0.025" SS, passive settling
 *  5. Ideal Class I finish & retention — passive wires + bonded upper 3-to-3 retainer
 */

import type { ElasticSpec, ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/** 4.0 oz medium latex ≈ 113 g. The clinical range is 3.5–4.5 oz (≈99–128 g). */
const BOX_FORCE = 113;

/**
 * The teaching box: upper canine + first premolar to lower first + second premolars.
 * The array is ordered around the perimeter of the box — upper mesial, upper distal,
 * lower distal, lower mesial — so the renderer closes the loop without crossing itself.
 */
const OFFSET_BOX: ElasticSpec[] = [
  {
    type: 'elastic',
    id: 'box-ap-right',
    anchors: [
      { tooth: '13', site: 'bracketHook' },
      { tooth: '14', site: 'bracketHook' },
      { tooth: '45', site: 'bracketHook' },
      { tooth: '44', site: 'bracketHook' }
    ],
    style: 'box',
    grams: BOX_FORCE,
    thickness: 0.5,
    color: '#e8c27a'
  }
];

/** A light 3.5 oz (≈99 g) settling box once the vertical and sagittal corrections hold. */
const SETTLING_BOX: ElasticSpec[] = OFFSET_BOX.map((elastic) => ({
  ...elastic,
  id: 'box-ap-right-settling',
  grams: 99,
  thickness: 0.46
}));

const HORIZONTAL_COLOR = '#22d3ee';
const VERTICAL_COLOR = '#f59e0b';

/**
 * Right-side force decomposition for the offset box, drawn on the posterior leg (14 → 45)
 * for clarity; the anterior leg is parallel. The numbers are measured from the rendered
 * bracket-hook geometry. The amber arrows are the primary (extrusive) component; the cyan
 * arrows are the secondary sagittal (Class II) component.
 */
const OFFSET_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '14', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 94,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '14', site: 'bracketHook' },
    direction: 'distal',
    grams: 62,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '45', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 94,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '45', site: 'bracketHook' },
    direction: 'mesial',
    grams: 62,
    color: HORIZONTAL_COLOR
  }
];

export default {
  meta: {
    id: 'box-elastics-ap-component',
    title: 'Box Elastics with an A-P Component — Offset the Hooks, Correct Two Planes',
    subtitle:
      'A four-hook box shifted one tooth mesially turns vertical seating into an oblique line of pull: primary extrusion for a posterior open bite, secondary Class II correction for the subdivision, with no single-tooth rotational couple',
    classification: 'Angle Class II Subdivision Right with a Localized Right Posterior Open Bite',
    category: 'Intermaxillary Elastics & Vertical Control',
    defaultCamera: 'threeQuarterRight',
    summary:
      'A localized right posterior open bite — about two and a half millimetres between the upper right first premolar and the lower right premolars — presents with a two-millimetre Class II subdivision on the same side. The four-point box is built on the upper canine and first premolar and the lower first and second premolars, with the upper pair one tooth mesial to the lower pair. That offset inclines both vertical legs of the box to about thirty-three degrees from vertical. A 1/4-inch, 4.0-ounce latex band (≈113 g) therefore resolves each leg into a primary extrusive component of about ninety-four grams that seats the posterior segment and a secondary sagittal component of about sixty-two grams that corrects the Class II — distal on the upper pair, mesial on the lower pair. A conventional box between the first and second premolars sits at only about ten degrees and puts almost all of its force into extrusion. Two teeth share each end of the offset box through the coordinated 0.019x0.025-inch stainless steel archwires, so the segment translates instead of a single bracket being rotated. The open bite closes and the canine relationship finishes Class I; replacing the upper pair one tooth distal would reverse the sagittal component and produce a Class III vector instead.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Right-side Class II subdivision: the upper buccal segment is mesial, the lower
      // segment is slightly distal. The incisor compensation keeps the contacts closed.
      '11': { mesial: 0.3 },
      '12': { mesial: 0.9 },
      '13': { mesial: 1.4, rotation: 3 },
      '14': { mesial: 2.0, intrusion: 1.5, rotation: 5 },
      '15': { mesial: 2.0, intrusion: 1.1, rotation: -4 },
      '16': { mesial: 1.8 },

      '43': { distal: 0.4, rotation: -2 },
      '44': { distal: 0.5, intrusion: 0.9, rotation: -5 },
      '45': { distal: 0.5, intrusion: 0.6, rotation: 4 },
      '46': { distal: 0.4 }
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
      cameraHint: 'threeQuarterRight',
      description:
        'Angle Class II subdivision right with a localized right posterior open bite. The upper right canine and premolars sit about two millimetres mesial to their ideal positions, the lower right first and second premolars about half a millimetre distal, and the upper right first premolar and lower right premolars are intruded. The first premolar pair misses by about two and a half millimetres and the second premolar pair by about one and a half millimetres. The left side is in Class I occlusion; 0.014-inch nickel-titanium wires are in place.',
      mechanicsNote:
        '0.022-inch edgewise appliances · 0.014-inch NiTi initial wires · no intermaxillary mechanics yet.',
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
        '0.016x0.022-inch nickel-titanium archwires level and align both arches. The premolar rotations resolve, but the posterior open bite and the right-side Class II relationship are unchanged: leveling moves teeth along the arch, it does not alter the intermaxillary relationship.',
      mechanicsNote:
        '0.016x0.022-inch NiTi upper & lower · rotations resolved · the vertical and sagittal problems are still fully present.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '13': { rotation: 0 },
        '14': { rotation: 0 },
        '15': { rotation: 0 },
        '43': { rotation: 0 },
        '44': { rotation: 0 },
        '45': { rotation: 0 }
      },
      auxiliaries: []
    },

    {
      id: 'offset-box',
      name: 'Offset Box Elastics — Vertical Seating + A-P Component',
      timeframe: 'Months 5–10',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The working arches are coordinated 0.019x0.025-inch stainless steel. A 1/4-inch, 4.0-ounce box runs from the upper canine and first premolar hooks to the lower first and second premolar hooks. Because the upper pair is one tooth mesial to the lower pair, both vertical legs lean distally downward at about thirty-three degrees from vertical. The measured line of pull splits each leg into a dominant extrusive component of about ninety-four grams and a sagittal component of about sixty-two grams: the upper end is drawn distally, the lower end mesially. The upper right first premolar extrudes 1.5 mm and the upper second premolar 1.1 mm as the segment seats; the lower right first and second premolars extrude 0.9 and 0.6 mm. At the same time the upper right canine moves about 1.2 mm distally, the upper right first premolar about 1.8 mm distally, and the lower right premolars about 0.5 mm mesially, correcting about two millimetres of the subdivision. The last two-tenths of a millimetre is detailed in finishing. Two teeth carry each end of the box through the working archwire, so the segment translates rather than a single tooth rotating.',
      mechanicsNote:
        '0.019x0.025-inch SS working wires · four-point box U3/U4 → L4/L5 at 4.0 oz (≈113 g) · measured legs ≈33° from vertical, decomposing to ≈94 g extrusion + ≈62 g sagittal per leg · the mirrored offset (upper pair one tooth distal) would reverse the A-P vector to Class III.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        // The upper posterior segment distalizes and the lower segment mesializes; the
        // extrusive component completes the posterior seating at the same time.
        '13': { mesial: 0.2 },
        '14': { mesial: 0.2, intrusion: 0 },
        '15': { mesial: 0.2, intrusion: 0 },
        '16': { mesial: 0.2 },
        '43': { distal: 0 },
        '44': { distal: 0, intrusion: 0 },
        '45': { distal: 0, intrusion: 0 },
        '46': { distal: 0 }
      },
      auxiliaries: OFFSET_BOX,
      forceVectors: OFFSET_VECTORS
    },

    {
      id: 'finishing',
      name: 'Finishing & Detailing',
      timeframe: 'Months 11–12',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The posterior teeth are seated, the right canine is Class I and the overbite is positive. The working wires remain 0.019x0.025-inch stainless steel; the box is stepped down to a 3.5-ounce settling band for four weeks and comes off at the debond visit. The final two-tenths of a millimetre at the premolars, plus the upper right incisor settling, are detailed as the box’s secondary vector resolves.',
      mechanicsNote:
        '0.019x0.025-inch SS · 3.5 oz (≈99 g) settling box for four weeks · the last active auxiliary; removed in the final stage.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { mesial: 0 },
        '12': { mesial: 0 },
        '13': { mesial: 0 },
        '14': { mesial: 0, intrusion: 0 },
        '15': { mesial: 0, intrusion: 0 },
        '16': { mesial: 0 },
        '43': { distal: 0 },
        '44': { distal: 0, intrusion: 0 },
        '45': { distal: 0, intrusion: 0 },
        '46': { distal: 0 }
      },
      auxiliaries: SETTLING_BOX
    },

    {
      id: 'final-occlusion',
      name: 'Ideal Class I Finish & Retention',
      timeframe: 'Month 13',
      duration: 3.4,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Ideal Angle Class I finish: the right canine and molar relationships match the left, the posterior open bite is fully seated with positive overbite, and both arches are aligned. A bonded braided upper canine-to-canine retainer protects the result; the final records are taken with passive 0.019x0.025-inch stainless steel wires.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025-inch SS · bonded braided Twistflex retainer, upper canine to canine.',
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
