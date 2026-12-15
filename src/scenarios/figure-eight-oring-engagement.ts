/**
 * "Figure-Eight O-Ring" — twisting the standard elastomeric module into tight wire engagement.
 *
 * Teaching case:
 *  - An Angle Class I case at the end of leveling: 0.022" twin brackets, a light round 0.014"
 *    NiTi wire engaged on every bracket under standard elastomeric O-rings. Every tooth came
 *    onto the wire on schedule except the upper left lateral incisor, which still sits rotated
 *    20° mesial-out — the classic stubborn mild rotation of the late leveling stage.
 *  - Why it stalls: a round wire inside a 0.022" slot leaves first-order play, and a loosely
 *    stretched standard module cannot close it. The seating force pressing the wire against the
 *    slot floor stays low, wall contact at the mesial and distal slot walls stays light, and the
 *    wire's first-order rotational couple leaks through the slack instead of acting on the
 *    bracket. Another cycle on the same module buys a few degrees and then stalls.
 *  - The fix is a 180° twist of the SAME standard O-ring before it is stretched across the
 *    mesial and distal tie-wings. Folded into a figure-eight, the module engages the wings with
 *    two crossed strands over the wire: the seating tension pressing the archwire against the
 *    slot floor doubles, first- and third-order slot play substantially reduce, and the contact
 *    force at the mesial and distal slot walls rises. The tightened engagement gives the wire a
 *    stronger first-order rotational couple that seats the incompletely corrected tie-wing fully
 *    onto the wire — and the rotation that stalled for weeks finishes in one appointment.
 *  - The technique is made for the light wires it lives on: round 0.014"/0.016" NiTi and
 *    undersized rectangular NiTi in a 0.022" slot (0.016x0.022"). When the heavier working arch
 *    arrives, the same twisted module keeps pressing the undersized rectangle against the slot
 *    floor, closing third-order torque play as well — no steel ligatures, no bracket re-bonding,
 *    a thirty-second chairside move.
 *
 * Visualization note: the twisted module is rendered with the bracket's integral elastomeric
 * ring (the loop halves engaged around the mesial and distal wing pairs) plus two crossed
 * elastomeric strands over the slot — the figure-eight crossover pressing the wire down. The
 * strands are routed as straight intra-bracket spans (crossbite routing) so they hug the bracket
 * face instead of being pushed buccally by the inter-bracket clearance logic.
 *
 * Treatment pathway:
 *  1. Presentation       — late leveling, 0.014" NiTi, 20° mesial-out residual on the lateral
 *  2. The stall          — eight more weeks on standard modules: half the rotation, then stuck
 *  3. Figure-eight twist — the twisted module: doubled seating force, couple completes rotation
 *  4. Working arch       — 0.016x0.022" NiTi engages a seated bracket; torque play stays closed
 */

import type { AnchorRef, ElasticSpec, ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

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
      'An Angle Class I case at the end of leveling on 0.014" round NiTi: every tooth is aligned except the upper left lateral incisor, which still sits 20° mesial-out. A round wire in a 0.022" slot leaves first-order play, and a loosely stretched standard O-ring cannot close it — the seating force on the slot floor stays low, wall contact at the mesial and distal slot walls stays light, and the wire\u2019s first-order rotational couple leaks through the slack. Another cycle on the same module corrects about half the rotation and then stalls. The fix is a 180° twist of the same O-ring before it is stretched across the mesial and distal tie-wings: folded into a figure-eight, the module engages the wings with two crossed strands over the wire, doubling the seating tension that presses the archwire against the slot floor, substantially reducing first- and third-order slot play and raising the contact force at the mesial and distal slot walls. The tightened engagement generates a stronger first-order rotational couple that seats the incompletely corrected tie-wing fully onto the wire, and the rotation finishes in one appointment. The technique is made for round 0.014"/0.016" NiTi and undersized rectangular NiTi (0.016x0.022" in a 0.022" slot) just before the heavier working arches — the same twisted module keeps the undersized rectangle pressed onto the slot floor and closes third-order torque play as well, with no steel ligatures and no re-bonding.'
  },

  // t = 0: month 5, end of leveling. 0.014" NiTi engaged 7-to-7 under standard amber modules.
  // The only residual is the stubborn upper left lateral incisor, 20° mesial-out.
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
      upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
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
        'The leveling wire has done its job everywhere except one bracket: the upper left lateral incisor still sits 20° mesial-out, its mesial tie-wing standing incompletely seated off the wire. The contralateral lateral came out on schedule — this is the stubborn mild rotation every finishing stage meets.',
      mechanicsNote:
        '0.022" twin brackets · standard elastomeric O-rings on every bracket · 0.014" round NiTi upper & lower · upper left lateral 20° mesial-out · no auxiliaries.',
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
        'The tempting move is to leave the standard module on and wait. It does not work: a round wire inside a 0.022" slot leaves first-order play, and a loosely stretched module cannot close it. The seating force pressing the wire against the slot floor stays low, wall contact at the mesial and distal slot walls stays light, and the wire\u2019s rotational couple leaks through the slack. Two visits later the lateral has given up nine degrees — and stalls.',
      mechanicsNote:
        'Standard O-ring left in place · upper left lateral 20° -> 11° mesial-out in eight weeks, then stuck · round 0.014" NiTi leaves first-order slot play · loose module = low seating force, light mesial/distal wall contact · weak rotational couple (short overlay arrows).',
      teeth: {
        '22': { rotation: 11 }
      },
      auxiliaries: [],
      forceVectors: COUPLE_22_LEAKY
    },
    {
      id: 'figure-eight-twist',
      name: 'The Figure-Eight Twist — Doubled Seating Force',
      timeframe: 'Month 7 · one appointment',
      duration: 9.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterLeft',
      description:
        'The fix costs one module and thirty seconds: the SAME standard O-ring is twisted 180° into a figure-eight before it is stretched across the mesial and distal tie-wings. The crossed strands engage the wings with the crossover seated directly over the wire, doubling the seating tension that presses the archwire against the slot floor and raising the contact force at the mesial and distal slot walls. With first-order play closed, the wire\u2019s rotational couple acts fully on the bracket, seats the incompletely corrected tie-wing onto the wire, and carries the lateral through the rest of its rotation in one appointment.',
      mechanicsNote:
        'Figure-eight twisted O-ring on the upper left lateral: crossed strands over the wire, wings engaged mesial & distal · seating tension on the slot floor doubled · first-order slot play closed · mesial/distal wall contact force up · stronger first-order couple (long overlay arrows) · rotation 11° -> 0°.',
      teeth: {
        '22': { rotation: 0 }
      },
      auxiliaries: FIG8_MODULE_22,
      forceVectors: COUPLE_22_TIGHT
    },
    {
      id: 'working-arch-transition',
      name: 'Working Arch — the Rectangle Into a Seated Bracket',
      timeframe: 'Month 8 · wire progression',
      duration: 8.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'With the rotation finished, the case steps up to its working arch: 0.016x0.022" NiTi — an undersized rectangle in a 0.022" slot, and exactly the wire class the figure-eight was made for. The twisted module stays engaged and keeps pressing the rectangle against the slot floor, closing third-order torque play along with the remaining first-order play, so the working wire expresses itself through a fully seated bracket from day one. No steel ligatures were tied, and no bracket was re-bonded.',
      mechanicsNote:
        'Wire progression to 0.016x0.022" NiTi upper & lower (undersized rectangle in a 0.022" slot) · figure-eight module left engaged · third-order torque play closed with the first-order play · rotation holds at 0° · working wire expresses through a fully seated bracket.',
      teeth: {},
      auxiliaries: FIG8_MODULE_22,
      forceVectors: COUPLE_22_TIGHT,
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      }
    }
  ]
} satisfies Scenario;
