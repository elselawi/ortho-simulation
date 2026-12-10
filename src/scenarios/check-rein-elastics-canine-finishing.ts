/**
 * "Check-Rein (Check-Back) Elastics" — a triangular V of light latex that seats the lower
 * canine into the upper embrasure while the two upper legs cancel their anteroposterior pulls.
 *
 * Teaching case:
 *  - Angle Class I finishing: the upper midline is coincident, the lower midline sits 0.55 mm to
 *    the patient's right, and the lower right canine is 0.55 mm distal, 0.75 mm short of the
 *    embrasure, rotated 8° mesial-out, and slightly lingual. The arches carry 0.022" appliances
 *    and rigid 0.019x0.025" SS stabilizing archwires.
 *  - A single diagonal band (upper right lateral Kobayashi hook -> lower right canine Kobayashi
 *    hook) is the tempting shortcut. Its 85 g line of pull is about 45° to the occlusal plane, so
 *    each end sees roughly 60 g horizontal and 60 g vertical. The canine is drawn up and mesially,
 *    but the pull crosses the crown: the canine tips mesially, the lateral is dragged distally,
 *    and the cusp is still 0.45 mm short of the embrasure.
 *  - The check-rein adds a Kobayashi tie-hook on the upper right first premolar: a three-anchor
 *    triangle of 1/4", 3.0 oz (85 g) latex. Each leg carries about 60 g, resolving into ≈42 g
 *    horizontal and ≈42 g vertical. At the upper lateral the horizontal is distal; at the upper
 *    premolar it is mesial. The two are equal and opposite and are carried by the rigid
 *    rectangular wire, so the upper arch has no net anteroposterior translation and no transverse
 *    cant. At the lower canine apex the two horizontal components also nearly cancel, leaving a
 *    ≈6 g Class II (mesial) seating component, while the two vertical components add to ≈84 g of
 *    pure extrusion. That vertical resultant seats the cusp into the embrasure without
 *    uncontrolled sagittal crown tipping.
 *  - The lower midline follows the canine into place; the upper arch is left level because the
 *    horizontal pulls cancel on the maxillary wire.
 *
 * Treatment pathway:
 *  1. Finishing presentation                 — canine high/distal/rotated, lower midline 0.55 mm right
 *  2. Single diagonal trial                   — the shortcut: tip, drag, cusp still short
 *  3. Check-rein V engagement                 — third Kobayashi on U4, triangle in place
 *  4. Seating the canine                      — 84 g vertical apex, midline settles, no cant
 *  5. Final occlusion & retention             — ideal finish, passive wires, bonded retainers
 */

import type { AuxSpec, ElasticSpec, ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* Force palette & vector decomposition                                */
/* ------------------------------------------------------------------ */

const HORIZONTAL_COLOR = '#22d3ee';
const VERTICAL_COLOR = '#f59e0b';
const CLASS_TWO_COLOR = '#c084fc';

/** 1/4", 3.0 oz (≈85 g) light-to-medium intraoral latex. */
const ELASTIC_GRAMS = 85;
const ELASTIC_THICKNESS = 0.42;
const ELASTIC_COLOR = '#f0c97a';

/* ------------------------------------------------------------------ */
/* Kobayashi tie-hooks: the three elastic posts                        */
/* ------------------------------------------------------------------ */

const KOBAYASHI_HOOKS: AuxSpec[] = [
  {
    type: 'ligatureWire',
    id: 'kobi-ur2',
    style: 'kobayashi',
    tooth: '12',
    pigtailCorner: 'distogingival',
    wireRadius: 0.14
  },
  {
    type: 'ligatureWire',
    id: 'kobi-ur4',
    style: 'kobayashi',
    tooth: '14',
    pigtailCorner: 'distogingival',
    wireRadius: 0.14
  },
  {
    type: 'ligatureWire',
    id: 'kobi-lr3',
    style: 'kobayashi',
    tooth: '43',
    pigtailCorner: 'distogingival',
    wireRadius: 0.14
  }
];

/* ------------------------------------------------------------------ */
/* Stage 2 — the tempting single diagonal                              */
/* ------------------------------------------------------------------ */

const SINGLE_DIAGONAL_HOOKS: AuxSpec[] = [
  {
    type: 'ligatureWire',
    id: 'kobi-ur2',
    style: 'kobayashi',
    tooth: '12',
    pigtailCorner: 'distogingival',
    wireRadius: 0.14
  },
  {
    type: 'ligatureWire',
    id: 'kobi-lr3',
    style: 'kobayashi',
    tooth: '43',
    pigtailCorner: 'distogingival',
    wireRadius: 0.14
  }
];

const SINGLE_DIAGONAL: ElasticSpec = {
  type: 'elastic',
  anchors: [{ aux: 'kobi-ur2' }, { aux: 'kobi-lr3' }],
  style: 'classII',
  grams: ELASTIC_GRAMS,
  thickness: ELASTIC_THICKNESS,
  color: ELASTIC_COLOR
};

/**
 * Single diagonal at ≈45°: 85 g band → ≈60 g horizontal + ≈60 g vertical at each attachment.
 * The upper horizontal pulls the lateral distally and the lower horizontal pulls the canine
 * mesially; nothing balances either of them.
 */
const SINGLE_DIAGONAL_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'bracketHook' },
    direction: 'distal',
    grams: 60,
    length: 5.2,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '12', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 60,
    length: 5.2,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '43', site: 'bracketHook' },
    direction: 'mesial',
    grams: 60,
    length: 5.2,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '43', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 60,
    length: 5.2,
    color: VERTICAL_COLOR
  }
];

/* ------------------------------------------------------------------ */
/* Stage 3/4 — the check-rein V                                        */
/* ------------------------------------------------------------------ */

const CHECK_REIN: ElasticSpec = {
  type: 'elastic',
  anchors: [{ aux: 'kobi-ur2' }, { aux: 'kobi-lr3' }, { aux: 'kobi-ur4' }],
  style: 'triangle',
  grams: ELASTIC_GRAMS,
  thickness: ELASTIC_THICKNESS,
  color: ELASTIC_COLOR
};

/**
 * Check-rein decomposition: ≈60 g per leg → ≈42 g horizontal + ≈42 g vertical.
 * The upper horizontals (distal at U2, mesial at U4) oppose and cancel on the SS wire.
 * At L3 the horizontals oppose too, leaving a ≈6 g Class II seating component; the verticals
 * add to ≈84 g of extrusion at the apex of the V.
 */
const CHECK_REIN_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'bracketHook' },
    direction: 'distal',
    grams: 42,
    length: 4.6,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '12', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 42,
    length: 4.6,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '14', site: 'bracketHook' },
    direction: 'mesial',
    grams: 42,
    length: 4.6,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '14', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 42,
    length: 4.6,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '43', site: 'bracketHook' },
    direction: 'mesial',
    grams: 6,
    length: 2.6,
    showCR: true,
    color: CLASS_TWO_COLOR
  },
  {
    origin: { tooth: '43', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 84,
    length: 6.4,
    color: VERTICAL_COLOR
  }
];

/* ------------------------------------------------------------------ */
/* Common wire set                                                     */
/* ------------------------------------------------------------------ */

const STABILIZING_WIRES = {
  upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
  lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
} as const;

export default {
  meta: {
    id: 'check-rein-elastics-canine-finishing',
    title: 'Check-Rein Elastics — Canine Seating & Midline Finishing',
    subtitle:
      'A single diagonal tips the canine and drags the lateral · a third Kobayashi hook on the upper first premolar turns it into a balanced V · 84 g of vertical seat at the lower canine, zero net upper-arch pull',
    classification: 'Angle Class I Finishing with Residual Lower Midline and Canine Seating',
    category: 'Finishing Mechanics & Elastics',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class I finishing case with a lower midline that sits 0.55 mm to the patient right and a lower right canine that is distal, short of the upper embrasure, rotated 8 degrees and slightly lingual. The arches carry 0.022-inch appliances and 0.019 by 0.025-inch stainless steel stabilizing wires. A single diagonal band from the upper right lateral to the lower right canine is the tempting shortcut: about 60 grams of its 85-gram pull is horizontal and 60 grams vertical at each end, but the line of pull crosses the canine crown, so the canine tips mesially, the lateral is dragged distally, and the cusp stays about 0.45 mm short of the embrasure. The check-rein adds a Kobayashi tie-hook on the upper right first premolar and engages a 1/4-inch, 3.0-ounce triangular latex band across the upper lateral, lower canine and upper premolar. Each leg carries about 60 grams, resolving into 42 grams horizontal and 42 grams vertical. The distal pull at the lateral and the mesial pull at the premolar are equal and opposite on the 0.019 by 0.025-inch wire, so the upper arch has no net anteroposterior translation and no transverse cant. At the lower canine apex the horizontals nearly cancel, leaving a subtle 6-gram Class II seating component, while the two 42-gram vertical components add to 84 grams of extrusion. The cusp seats into the embrasure, the crown uprights under the rectangular wire, and the lower midline settles without disturbing the upper midline.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // The lower right canine is the finishing problem: high, distal, rotated and slightly lingual.
      '43': { distal: 0.55, intrusion: 0.75, lingual: 0.3, rotation: 8, tip: 2 },
      // A small compensation in the lower right lateral keeps the contact tight behind the
      // displaced canine; it is not an active part of the elastic mechanics.
      '42': { distal: 0.1 },
      '44': { mesial: 0.1 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      // The lower dental midline is 0.55 mm to the patient's right (-X).
      lower: { sagittal: 0, vertical: 0, transverse: -0.55 }
    },

    wires: STABILIZING_WIRES,

    auxiliaries: []
  },

  stages: [
    {
      id: 'finishing-presentation',
      name: 'Finishing Presentation',
      timeframe: 'Month 0',
      duration: 3.2,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Angle Class I finishing. The upper midline is coincident and both arches are level, but the lower midline sits 0.55 mm to the patient right. The lower right canine is 0.55 mm distal, 0.75 mm short of the embrasure between the upper right lateral incisor and the upper right canine, rotated 8 degrees mesial-out and slightly lingual. The 0.022-inch appliances carry rigid 0.019 by 0.025-inch stainless steel wires; no active auxiliaries are in place yet.',
      mechanicsNote:
        '0.022-inch edgewise appliances · 0.019x0.025-inch SS stabilizing wires · upper midline coincident · lower midline 0.55 mm right · lower right canine high, distal, rotated and lingual.',
      teeth: {},
      wires: STABILIZING_WIRES,
      auxiliaries: []
    },

    {
      id: 'single-diagonal-trial',
      name: 'Single Diagonal Trial — The Tempting Shortcut',
      timeframe: 'Weeks 1–2',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A single 1/4-inch, 3.0-ounce band runs from a Kobayashi tie-hook on the upper right lateral to one on the lower right canine. The 85-gram line of pull is about 45 degrees to the occlusal plane, so each end sees roughly 60 grams horizontal and 60 grams vertical. The lower canine is drawn up and mesially, but the pull crosses the crown: the canine tips 4 degrees further mesially, the lateral is dragged 0.15 mm distally and 0.15 mm extruded, and the cusp is still about 0.45 mm short of the embrasure. The lower midline comes back 0.15 mm toward the centre as the canine is drawn mesially.',
      mechanicsNote:
        '1/4-inch, 3.0 oz (85 g) latex · single diagonal U2 Kobayashi to L3 Kobayashi · ≈60 g horizontal + 60 g vertical at each attachment · no counterbalancing leg · adverse canine tip and lateral drag.',
      teeth: {
        '12': { distal: 0.15, extrusion: 0.15, tip: -2, rotation: -2 },
        '43': { distal: 0.4, intrusion: 0.45, lingual: 0.3, rotation: 11, tip: 6 },
        '42': { distal: 0.1 },
        '44': { mesial: 0.1 }
      },
      archShifts: {
        lower: { transverse: -0.4 }
      },
      wires: STABILIZING_WIRES,
      auxiliaries: [...SINGLE_DIAGONAL_HOOKS, SINGLE_DIAGONAL],
      forceVectors: SINGLE_DIAGONAL_VECTORS
    },

    {
      id: 'check-rein-engagement',
      name: 'Check-Rein V — Engagement',
      timeframe: 'Week 3',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A third Kobayashi tie-hook on the upper right first premolar turns the diagonal into the check-rein triangle. The anterior leg runs down and back from the upper lateral; the posterior leg runs up and back from the upper premolar. Each leg carries about 60 grams, resolving into about 42 grams horizontal and 42 grams vertical. The distal horizontal at the lateral and the mesial horizontal at the premolar are equal and opposite on the rigid rectangular wire; the two vertical components add at the lower canine apex. The elastic is engaged at 85 grams before the active seating stage.',
      mechanicsNote:
        '0.022-inch slot · 0.019x0.025-inch SS · Kobayashi hooks U2, L3 and U4 · 1/4-inch, 3.0 oz (85 g) triangle · ≈60 g per leg → 42 g horizontal + 42 g vertical · upper horizontals cancel · ≈84 g vertical + 6 g Class II at the apex.',
      teeth: {},
      wires: STABILIZING_WIRES,
      auxiliaries: [...KOBAYASHI_HOOKS, CHECK_REIN],
      forceVectors: CHECK_REIN_VECTORS
    },

    {
      id: 'seating-the-canine',
      name: 'Seating the Canine — Vertical Resultant at the Apex',
      timeframe: 'Weeks 4–9',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The vertical resultant completes the seating with the remaining 0.45 mm of extrusion, and the subtle Class II component adds 0.4 mm of mesial movement into the embrasure; measured from the initial presentation, the canine has come 0.75 mm down and 0.55 mm mesially. The rectangular 0.019 by 0.025-inch wire controls the crown as it uprights 6 degrees around the apex and derotates 11 degrees. The lower midline settles from 0.4 mm right to within a tenth of a millimetre as the canine seats. The upper lateral re-levels as the two upper legs share the vertical load, and the upper arch remains level: no unilateral transverse cant and no net upper-arch anteroposterior translation.',
      mechanicsNote:
        'Check-rein V at 85 g · ≈84 g vertical resultant at L3 · ≈6 g Class II seating · 0.019x0.025-inch SS controls crown tip · lower midline closes as the cusp enters the embrasure · upper arch level.',
      teeth: {
        '12': { distal: 0, extrusion: 0, tip: 0, rotation: 0 },
        '43': {
          distal: 0,
          intrusion: 0,
          lingual: 0,
          rotation: 0,
          tip: 0,
          centerOfRotation: 'apex'
        },
        '42': { distal: 0 },
        '44': { mesial: 0 }
      },
      archShifts: {
        lower: { transverse: -0.05 }
      },
      wires: STABILIZING_WIRES,
      auxiliaries: [...KOBAYASHI_HOOKS, CHECK_REIN],
      forceVectors: CHECK_REIN_VECTORS
    },

    {
      id: 'final-occlusion',
      name: 'Final Occlusion & Retention',
      timeframe: 'Week 10',
      duration: 3.4,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Ideal Class I finish with coincident midlines, a cleanly seated lower right canine, a level occlusal plane and passive 0.019 by 0.025-inch stainless steel wires. Bonded braided retainers protect the upper and lower anterior segments.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025-inch SS · bonded braided retainers U3–U3 and L3–L3 · no active elastics.',
      wires: STABILIZING_WIRES,
      auxiliaries: [
        {
          type: 'fixedRetainer',
          arch: 'upper',
          teeth: ['13', '12', '11', '21', '22', '23'],
          style: 'braided',
          vRatio: 0.58
        },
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
