/**
 * "Figure-Eight O-Ring" — twisting the standard elastomeric module into tight wire engagement.
 *
 * Teaching case:
 *  - An Angle Class I case at the end of leveling: 0.022" twin brackets and standard elastomeric
 *    O-rings. Every tooth came onto the wire on schedule except the upper left lateral incisor,
 *    which still sits rotated 20° mesial-out. At that bracket the wire is a straight labial
 *    bridge between the adjacent seated teeth, not a wire forced through the rotated slot.
 *  - Why it stalls: a loosely stretched standard module cannot seat the wire in the rotated
 *    bracket. The wire's first-order rotational couple leaks through the slack instead of
 *    acting on the bracket. A larger rectangular wire has the same problem until the module
 *    is twisted into a figure-eight and the wire is explicitly seated in the live slot.
 *  - The fix is a 180° twist of the SAME standard O-ring before it is stretched across the
 *    mesial and distal tie-wings. Folded into a figure-eight, the module engages the wings with
 *    two crossed strands over the wire: the seating tension pressing the archwire against the
 *    slot floor doubles, first- and third-order slot play substantially reduce, and the contact
 *    force at the mesial and distal slot walls rises. The tightened engagement gives the wire a
 *    stronger first-order rotational couple that seats the incompletely corrected tie-wing fully
 *    onto the wire — and the rotation that stalled for weeks finishes in one appointment.
 *  - The technique is shown on a larger 0.016x0.022" rectangular NiTi and then a 0.019x0.025"
 *    stainless working arch. The figure-eight stage starts with the wire bowed into the still-
 *    rotated slot; the working stage explicitly keeps the larger wire seated rather than
 *    reverting to the straight unseated bridge.
 *
 * Visualization note: the twisted module is rendered with the bracket's integral elastomeric
 * ring (the loop halves engaged around the mesial and distal wing pairs) plus two crossed
 * elastomeric strands over the slot — the figure-eight crossover pressing the wire down. The
 * strands are routed as straight intra-bracket spans (crossbite routing) so they hug the bracket
 * face instead of being pushed buccally by the inter-bracket clearance logic.
 *
 * Treatment pathway:
 *  1. Presentation       — late leveling, 0.014" NiTi straight bridge, 20° residual rotation
 *  2. The stall          — larger rectangular NiTi remains unseated under the standard module
 *  3. Figure-eight twist — the same larger wire bows into the live slot as rotation completes
 *  4. Working arch       — 0.019x0.025" stainless wire explicitly seated; figure-eight remains
 */

import type { AnchorRef, ElasticSpec, ForceVectorSpec, Scenario, WireSpec } from '../ortho/core/scenarioTypes.ts';

/** Wire geometry is prescribed independently from tooth movement. In particular, `seat: 0`
 * keeps the wire on a straight chord between the adjacent seated brackets instead of dragging
 * it through the rotated lateral's slot. `seat: 1` follows the physical slot and therefore
 * shows the local bow needed to engage that rotated bracket. Repeat the declaration whenever
 * a stage replaces the complete wire set. */
const ROUND_UNSEATED_UPPER: WireSpec = {
  alloy: 'niti',
  size: '0.014"',
  profile: 'round',
  visible: true,
  engagement: [{ tooth: '22', seat: 0, between: ['21', '23'], buccalOffset: 0.85 }]
};

const ROUND_LOWER: WireSpec = { alloy: 'niti', size: '0.014"', profile: 'round', visible: true };

const RECTANGULAR_UNSEATED_UPPER: WireSpec = {
  alloy: 'niti',
  size: '0.016x0.022"',
  profile: 'rectangular',
  visible: true,
  engagement: [{ tooth: '22', seat: 0, between: ['21', '23'], buccalOffset: 0.85 }]
};

const RECTANGULAR_SEATED_UPPER: WireSpec = {
  ...RECTANGULAR_UNSEATED_UPPER,
  engagement: [{ tooth: '22', seat: 1, between: ['21', '23'] }]
};

const RECTANGULAR_LOWER: WireSpec = {
  alloy: 'niti',
  size: '0.016x0.022"',
  profile: 'rectangular',
  visible: true
};

const WORKING_SEATED_UPPER: WireSpec = {
  alloy: 'ss',
  size: '0.019x0.025"',
  profile: 'rectangular',
  visible: true,
  engagement: [{ tooth: '22', seat: 1 }]
};

const WORKING_LOWER: WireSpec = {
  alloy: 'ss',
  size: '0.019x0.025"',
  profile: 'rectangular',
  visible: true
};

/* ------------------------------------------------------------------ */
/* The figure-eight module — one standard O-ring, twisted 180°          */
/* ------------------------------------------------------------------ */

/**
 * The two crossed strands of the figure-eight module on the rotated bracket. Each strand runs
 * diagonally from under one tie-wing tip to the opposite wing pair, and the strands cross
 * directly over the archwire at the slot centre — the crossover that presses the wire down.
 * Endpoints sit at the four wing corners (±0.9 mm mesial/distal of the bracket centre at the
 * gingival/occlusal wing tips), routed as straight spans along the bracket face.
 */
const STRAND_MG_DO: AnchorRef[] = [
  { tooth: '22', site: 'gingival', offset: [0.9, 0, 0] },
  { tooth: '22', site: 'occlusal', offset: [-0.9, 0, 0] }
];

const STRAND_DG_MO: AnchorRef[] = [
  { tooth: '22', site: 'gingival', offset: [-0.9, 0, 0] },
  { tooth: '22', site: 'occlusal', offset: [0.9, 0, 0] }
];

const FIG8_STRAND_A: ElasticSpec = {
  type: 'elastic',
  id: 'fig8-22-strand-a',
  anchors: STRAND_MG_DO,
  crossbite: true,
  thickness: 0.26,
  color: '#f0c97a'
};

const FIG8_STRAND_B: ElasticSpec = {
  type: 'elastic',
  id: 'fig8-22-strand-b',
  anchors: STRAND_DG_MO,
  crossbite: true,
  thickness: 0.26,
  color: '#f0c97a'
};

const FIG8_MODULE_22: ElasticSpec[] = [FIG8_STRAND_A, FIG8_STRAND_B];

/* ------------------------------------------------------------------ */
/* Force-vector overlays — the first-order couple the wire delivers     */
/* ------------------------------------------------------------------ */

/**
 * The derotation couple on the upper left lateral, transmitted to the slot walls by wire
 * engagement. For a mesial-out rotation the mesial wall is pushed palatally and the distal wall
 * labially. Under the loose standard module the couple leaks through the slot play (short
 * arrows); under the figure-eight module the closed engagement delivers the full couple
 * (long arrows). Magnitudes are qualitative overlay weights, not measured forces.
 */
const COUPLE_22_LEAKY: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '22', site: 'slot', offset: [2, 0, 0] }, direction: 'palatal', grams: 30, color: '#e879f9' },
  { origin: { tooth: '22', site: 'slot', offset: [-2, 0, 0] }, direction: 'labial', grams: 30, color: '#f59e0b' }
];

const COUPLE_22_TIGHT: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '22', site: 'slot', offset: [2, 0, 0] }, direction: 'palatal', grams: 70, length: 6.5, color: '#e879f9' },
  { origin: { tooth: '22', site: 'slot', offset: [-2, 0, 0] }, direction: 'labial', grams: 70, color: '#f59e0b' }
];

/* ------------------------------------------------------------------ */
/* Scenario                                                             */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'figure-eight-oring-engagement',
    title: 'Figure-Eight O-Ring — Tight Engagement to Finish Stubborn Rotations',
    subtitle:
      'The same standard elastomeric module, twisted 180° into a figure-eight: doubled seating force closes slot play and finishes mild rotations on light NiTi without steel ligatures',
    classification: 'Angle Class I · late leveling',
    category: 'Finishing & Rotation Mechanics',
    defaultCamera: 'upperOcclusal',
    summary:
      'An Angle Class I late-leveling case with a rotated upper left lateral incisor. Before figure-eight ligation, the wire is a straight labial bridge between the adjacent seated brackets, not a wire forced through the rotated slot. The larger rectangular wire retains the same unseated geometry under a loose standard module. The figure-eight stage then declares live-slot engagement: the wire bows into the still-rotated slot and relaxes as derotation completes. A later stainless working arch is also explicitly seated, with the figure-eight module retained.'
  },

  // t = 0: month 5, end of leveling. The lateral is 20° mesial-out; its wire is a straight
  // labial bridge between 21 and 23 rather than being forced through the rotated slot.
  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid',
      ligatureColor: '#f0c97a'
    },

    teeth: {
      // The stubborn residual: upper left lateral incisor rotated mesial-out. The mesial
      // tie-wing stands labially prominent and incompletely seated onto the wire.
      '22': { rotation: 20 }
    },

    wires: {
      upper: ROUND_UNSEATED_UPPER,
      lower: ROUND_LOWER
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Late Leveling — the Stubborn Residual',
      timeframe: 'Month 5 · end of leveling',
      duration: 3.2,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The leveling wire has done its job everywhere except one bracket: the upper left lateral incisor still sits 20° mesial-out. At this bracket the wire stays straight between the adjacent seated teeth, with labial clearance instead of being bent into the rotated slot.',
      mechanicsNote:
        '0.022" twin brackets · standard elastomeric O-rings · 0.014" round NiTi upper & lower · upper left lateral 20° mesial-out · wire seat 0: straight 21–23 bridge with 0.85 mm labial clearance · no auxiliaries.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'standard-module-stall',
      name: 'The Stall — Another Cycle on the Standard Module',
      timeframe: 'Months 6–7 · two visits',
      duration: 7.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The wire is now a larger 0.016x0.022" rectangular NiTi, but the loose standard module still cannot seat it in the rotated lateral. The wire remains a straight labial bridge between the adjacent seated brackets rather than being forced through the rotated slot. Two visits later the lateral has given up nine degrees — and stalls.',
      mechanicsNote:
        'Standard O-ring left in place · upper left lateral 20° -> 11° mesial-out in eight weeks · larger 0.016x0.022" rectangular NiTi · straight bridge between 21 and 23 with 0.85 mm labial clearance at 22 · loose module = weak rotational couple (short overlay arrows).',
      teeth: {
        '22': { rotation: 11 }
      },
      auxiliaries: [],
      forceVectors: COUPLE_22_LEAKY,
      wires: {
        upper: RECTANGULAR_UNSEATED_UPPER,
        lower: RECTANGULAR_LOWER
      }
    },
    {
      id: 'figure-eight-twist',
      name: 'The Figure-Eight Twist — Doubled Seating Force',
      timeframe: 'Month 7 · one appointment',
      duration: 9.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The fix costs one module and thirty seconds: the SAME standard O-ring is twisted 180° into a figure-eight before it is stretched across the mesial and distal tie-wings. At stage entry the larger rectangular wire follows the still-rotated slot, so its local bow is visible inside the bracket from both occlusal and frontal views. The crossed strands press the wire into the slot; as the couple acts, the lateral derotates and the bow relaxes with the bracket.',
      mechanicsNote:
        'Figure-eight twisted O-ring on the upper left lateral · larger 0.016x0.022" rectangular NiTi changes from straight bridge (seat 0) to live-slot engagement (seat 1) · bowed wire inside the rotated slot at stage entry · crossed strands over the wire · stronger first-order couple · rotation 11° -> 0°.',
      teeth: {
        '22': { rotation: 0 }
      },
      auxiliaries: FIG8_MODULE_22,
      forceVectors: COUPLE_22_TIGHT,
      wires: {
        upper: RECTANGULAR_SEATED_UPPER,
        lower: RECTANGULAR_LOWER
      }
    },
    {
      id: 'working-arch-transition',
      name: 'Working Arch — the Larger Wire Fully Seated',
      timeframe: 'Month 8 · wire progression',
      duration: 8.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'With the rotation finished, the case steps up to a 0.019x0.025" stainless-steel working arch. The new wire is explicitly declared seated in the lateral slot; it is not silently forced through an unengaged bracket. The figure-eight module remains in place, and the frontal and occlusal views show the larger wire contained by the slot.',
      mechanicsNote:
        'Wire progression to 0.019x0.025" stainless steel upper & lower · figure-eight module left engaged · upper lateral seat 1 (live slot) · rotation holds at 0° · larger working wire fully seated rather than bridged.',
      teeth: {},
      auxiliaries: FIG8_MODULE_22,
      forceVectors: COUPLE_22_TIGHT,
      wires: {
        upper: WORKING_SEATED_UPPER,
        lower: WORKING_LOWER
      }
    }
  ]
} satisfies Scenario;
