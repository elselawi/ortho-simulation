/**
 * "Kobayashi Ligature" — one hook on a hookless lateral, three uses.
 *
 * This is a focused tool demo, not a full treatment case:
 *  - A mild Angle Class II tendency on working wires, the upper midline drifted to the right, and
 *    the upper right lateral incisor sitting short of the bite — localized anterior open bite.
 *  - The premise: none of the front teeth carries an integral hook, so nothing anterior can receive
 *    an elastic. The fix is ONE Kobayashi ligature — a preformed dead-soft stainless-steel tie with
 *    a spot-welded labial hook — twisted onto that lateral. Its gingival J-hook registers as a live
 *    anchor, and everything else in the reel hangs from it:
 *      1. SHORT CLASS II — an elastic from the lateral tie back to the lower first molar hook
 *         (flip the vector for a Class III case).
 *      2. BOX ELASTIC — wrapped from the tie around the lower incisors and canine to close the
 *         lateral's open bite.
 *      3. MIDLINE ELASTIC — hooked diagonally across to the lower left canine, walking the drifted
 *         midlines back toward each other.
 *
 * Stage map:
 *  1. Presentation            — the three findings, no hooks on the front teeth
 *  2. The tie                 — one Kobayashi ligature on the upper right lateral
 *  3. Short Class II          — lateral tie -> lower molar hook (Class III flip noted)
 *  4. Box elastic             — lateral tie -> lower incisors/canine; the gap closes
 *  5. Midline elastic         — lateral tie -> lower left canine; the midlines recenter
 *  6. Hold                    — one tie, three vectors
 */

import type {
  ElasticSpec,
  ForceVectorSpec,
  LigatureWireSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* The one hero auxiliary                                               */
/* ------------------------------------------------------------------ */

/**
 * Preformed dead-soft stainless-steel Kobayashi ligature on the upper right lateral incisor: a full
 * single-tooth tie over the four tie-wing undercuts terminating in a gingival J-hook. `id` registers
 * the hook tip as a live named anchor, so every elastic below attaches via `{ aux: 'kobi-12' }`.
 */
const KOBI_12: LigatureWireSpec = {
  type: 'ligatureWire',
  id: 'kobi-12',
  style: 'kobayashi',
  tooth: '12',
  alloy: 'ss',
  wireRadius: 0.15
};

/* ------------------------------------------------------------------ */
/* The three demo elastics — all anchored on that one hook              */
/* ------------------------------------------------------------------ */

/** Short Class II: lateral tie -> lower first molar hook (flip the vector for a Class III case). */
const CLASSII_R: ElasticSpec = {
  type: 'elastic',
  style: 'classII',
  anchors: [{ aux: 'kobi-12' }, { tooth: '46', site: 'bracketHook' }],
  color: '#f0c97a',
  thickness: 0.36
};

/** Anterior box elastic: lateral tie -> lower lateral slot -> lower canine hook. */
const BOX_R: ElasticSpec = {
  type: 'elastic',
  style: 'box',
  anchors: [{ aux: 'kobi-12' }, { tooth: '42', site: 'slot' }, { tooth: '43', site: 'bracketHook' }],
  color: '#f0c97a',
  thickness: 0.36
};

/** Midline elastic: hooked diagonally across the arch — lateral tie -> lower left canine hook. */
const MIDLINE: ElasticSpec = {
  type: 'elastic',
  anchors: [{ aux: 'kobi-12' }, { tooth: '33', site: 'bracketHook' }],
  color: '#f0c97a',
  thickness: 0.36
};

/* ------------------------------------------------------------------ */
/* Force-vector overlays                                                */
/* ------------------------------------------------------------------ */

const CLASSII_VECTOR: Omit<ForceVectorSpec, 'type'> = {
  origin: { aux: 'kobi-12' },
  to: { tooth: '46', site: 'bracketHook' },
  grams: 120,
  color: '#f59e0b'
};

const MIDLINE_VECTOR: Omit<ForceVectorSpec, 'type'> = {
  origin: { aux: 'kobi-12' },
  to: { tooth: '33', site: 'bracketHook' },
  grams: 100,
  color: '#22d3ee'
};

/* ------------------------------------------------------------------ */
/* Scenario                                                             */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'kobayashi-ligature-hookless-anchors',
    title: 'Kobayashi Ligature — One Hook, Three Uses',
    subtitle:
      'A lateral that never carries a hook gets one · short Class II, box, and midline elastics all run from it',
    classification: 'Angle Class II Tendency',
    category: 'Ligature & Auxiliary Anchor Mechanics',
    defaultCamera: 'threeQuarterRight',
    summary:
      'A focused demo of the Kobayashi ligature on a hookless upper lateral incisor. The presentation is a mild Class II tendency on rigid working wires, with the upper midline drifted to the right and the upper right lateral sitting short of the bite — and no integral hook anywhere on the front teeth, so nothing anterior can receive an elastic. One preformed dead-soft stainless-steel Kobayashi tie — a full tie over the tie-wings with a spot-welded labial hook — is twisted onto that lateral, and its gingival J-hook becomes a rigid anchor for three uses in turn: a short Class II elastic running from the tie back to the lower first molar hook (the same tie reversed serves a Class III case), an anterior box elastic wrapped from the tie around the lower incisors and canine that closes the lateral\u2019s open bite, and a diagonal midline elastic hooked to the lower left canine that walks the drifted midlines back toward each other.'
  },

  // t = 0: a mild Class II tendency on rigid working wires, upper midline drifted to the right
  // (transverse -1.5), the upper right lateral 1.5 mm short of the bite, and elastomeric O-rings
  // everywhere — no integral hook on any anterior tooth.
  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    // Mild Class II tendency (upper 1.5 forward, lower 1.5 back) plus a dental midline drifted to
    // the patient's right (upper transverse -1.5).
    archShifts: {
      upper: { sagittal: 1.5, vertical: 0, transverse: -1.5 },
      lower: { sagittal: -1.5, vertical: 0, transverse: 0 }
    },

    teeth: {
      // The under-erupted right lateral — the tooth that gets the tie, and the localized open bite
      // the box elastic closes. Incisors never carry an integral hook.
      '12': { intrusion: 1.5, bracket: { hook: false } }
    },

    wires: {
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Presentation — Three Findings, No Hooks',
      timeframe: 'Working phase',
      duration: 3.5,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A mild Class II tendency on 0.019x0.025" stainless-steel working wires, the upper midline drifted to the patient\u2019s right, and the upper right lateral incisor sitting 1.5 mm short of the bite. The canines and molars carry integral hooks; the front teeth do not — so no anterior tooth can receive an elastic.',
      mechanicsNote:
        '0.022" appliances · 0.019x0.025" SS working wires · mild Class II tendency · upper midline 1.5 mm to the right · right lateral 1.5 mm short of the bite · elastomeric O-rings only.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'the-tie',
      name: 'The Kobayashi Tie — One Hook on the Lateral',
      timeframe: 'Working phase',
      duration: 4.5,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The fix is one auxiliary: a preformed dead-soft stainless-steel Kobayashi ligature twisted around the upper right lateral\u2019s four tie-wings. The tie replaces the elastomeric O-ring, seats the archwire fully into the slot, and terminates in a spot-welded gingival J-hook that registers as a rigid anchor — the hook this tooth never had.',
      mechanicsNote:
        'Kobayashi ligature on the upper right lateral registers a live hook anchor ({ aux: kobi-12 }) · full tie-wing engagement replaces the O-ring · every elastic in the following stages attaches to this one hook.',
      teeth: {},
      auxiliaries: [KOBI_12]
    },
    {
      id: 'short-class-ii',
      name: 'Short Class II Elastic from the Lateral Tie',
      timeframe: 'Use 1',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Use one: a short Class II elastic hooks onto the lateral\u2019s Kobayashi tie and runs back to the lower first molar hook, settling the molar relationship while adding a light anterior retraction component. Reversed — from the tie forward to the opposite arch — the same tie carries a short Class III vector.',
      mechanicsNote:
        'Elastic lateral Kobayashi hook -> lower first molar hook (~120 g) · lower arch settles 0.5 mm forward · the identical tie reversed gives a short Class III vector on a Class III case.',
      archShifts: {
        lower: { sagittal: -1.0 }
      },
      teeth: {},
      auxiliaries: [KOBI_12, CLASSII_R],
      forceVectors: [CLASSII_VECTOR]
    },
    {
      id: 'box-elastic',
      name: 'Anterior Box Elastic through the Lateral Tie',
      timeframe: 'Use 2',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Use two: an anterior box elastic engages the lateral\u2019s tie, wraps the lower incisors and canine, and pulls both arches toward each other — extruding the under-erupted lateral and closing its open bite, exactly the vertical work a hookless bracket could never receive.',
      mechanicsNote:
        'Anterior box elastic: lateral Kobayashi hook -> lower lateral slot -> lower canine hook · reciprocal extrusion of the right lateral and the lower anteriors · the localized open bite closes.',
      teeth: {
        '12': { intrusion: 0.3 },
        '42': { extrusion: 0.3 },
        '43': { extrusion: 0.25 }
      },
      auxiliaries: [KOBI_12, BOX_R]
    },
    {
      id: 'midline-elastic',
      name: 'Midline Elastic — Diagonal across the Arch',
      timeframe: 'Use 3',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Use three: the same tie receives a diagonal midline elastic hooked across to the lower left canine. The asymmetric pull walks the upper midline back toward the centre while the lower midline comes to meet it, closing the dental midline discrepancy — mechanics that need exactly the anchor this tie provides.',
      mechanicsNote:
        'Diagonal midline elastic: lateral Kobayashi hook -> lower left canine hook (~100 g) · upper midline 1.5 mm -> 0.5 mm right · lower midline meets it · the two dental midlines align.',
      archShifts: {
        upper: { transverse: -0.5 },
        lower: { transverse: -0.5 }
      },
      teeth: {},
      auxiliaries: [KOBI_12, MIDLINE],
      forceVectors: [MIDLINE_VECTOR]
    },
    {
      id: 'result-hold',
      name: 'One Tie, Three Vectors',
      timeframe: 'Summary',
      duration: 4.0,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      description:
        'The hold says it all: one Kobayashi ligature on a hookless lateral served a short Class II vector, a box elastic that closed the open bite, and a midline elastic that recentered the arches — every active anchor in the demo hanging from the one spot-welded hook the tie added.',
      mechanicsNote:
        'Active elastics removed · the lateral sits in the occlusal plane · midlines aligned · one Kobayashi tie delivered all three vectors.',
      teeth: {},
      auxiliaries: [KOBI_12]
    }
  ]
} satisfies Scenario;
