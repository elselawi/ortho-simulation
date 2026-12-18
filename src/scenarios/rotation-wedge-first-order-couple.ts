/**
 * "Rotation Wedges" — first-order rotational couples without offset bends.
 *
 * Teaching case:
 *  - An Angle Class I case in its finishing stage: every space closed, 0.019x0.025" stainless
 *    steel engaged, arch form aligned — except three stubborn residuals. The upper right lateral
 *    incisor is rotated 14° mesial-out, the upper right first premolar 9° distal-out, and the
 *    lower right lateral incisor 7° mesial-out is jamming its distal contact.
 *  - The tempting move is to cut first-order offset bends into the finishing wire. A bend in a
 *    continuous full-dimension steel wire flexes the WHOLE wire: the target tooth derotates a
 *    fraction of its rotation while the reaction couples spill into the adjacent brackets, the
 *    arch form zig-zags, and every re-activation means pulling the wire and bending again.
 *  - The fix is the ROTATION WEDGE: a small compressible polyurethane cushion, available either
 *    as a slip-on sleeve that hooks over a single tie-wing of the twin bracket or as a tie-on
 *    module integrated with a 0.010" stainless steel ligature. Seated between the archwire and
 *    the LABIALLY PROMINENT tie-wing, the cushion fills the slot behind the wire — the wire rides
 *    visibly labial over it, deflected out of its slot — and pushes that wing lingualward; the
 *    opposite, LINGUALLY DISPLACED wing pair is tied directly to the wire with a rigid 0.010"
 *    stainless steel wing-pair ligature and is pushed labialward. The lingualward push paired with the
 *    labialward push is a pure first-order couple around the tooth's long axis — acting on this
 *    bracket alone, with no offset bend anywhere in the wire.
 *  - One wedge then serves the whole finish:
 *      1. Derotation — the wedges finish the stubborn incisor and premolar rotations on a
 *         passive, unbent rectangular wire (the neighbors re-align themselves on the same wire).
 *      2. Overcorrection — fresh wedges drive the severe rotations PAST ideal before debonding,
 *         so the supracrestal gingival fibers relax onto ideal instead of back into the rotation.
 *      3. Contact fine-tuning — a light wedge on the lower lateral incisor (distal wing) nudges
 *         the tooth rotationally until the tight interproximal contact seats evenly.
 *
 * Treatment pathway:
 *  1. Presentation        — finishing stage, three residual rotations on full-size steel
 *  2. The offset-bend trap — bends cut into the wire: partial correction, neighbors dragged
 *  3. Verdict             — a third of the rotation, twice the bench time, arch form disturbed
 *  4. The wedge couple    — wedge behind the wire + rigid opposite-wing tie: pure rotation couple
 *  5. Overcorrection      — rotations driven past ideal to absorb fiber relapse
 *  6. Contact fine-tune   — a distal-wing wedge seats the tight lower incisor contact
 *  7. Debond settling     — wedges off; fibers pull the overcorrection back onto ideal
 */

import type {
  ForceVectorSpec,
  LigatureWireSpec,
  RotationWedgeSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* Rotation wedges — one per prominent tie-wing                         */
/* ------------------------------------------------------------------ */

/**
 * Elastomeric rotation wedge seated between the archwire and the labially prominent tie-wing.
 * `side` names the wing the wedge pushes LINGUALWARD — for an upper tooth rotated mesial-out
 * that is the mesial wing; for one rotated distal-out it is the distal wing.
 */
const WEDGE_12: RotationWedgeSpec = {
  type: 'rotationWedge',
  tooth: '12',
  side: 'mesial',
  thickness: 1.0,
  color: '#5da7d1'
};

const WEDGE_14: RotationWedgeSpec = {
  type: 'rotationWedge',
  tooth: '14',
  side: 'distal',
  thickness: 0.95,
  color: '#5da7d1'
};

const WEDGE_42: RotationWedgeSpec = {
  type: 'rotationWedge',
  tooth: '42',
  side: 'distal',
  thickness: 0.8,
  color: '#5da7d1'
};

/**
 * Rigid 0.010" stainless steel tie on the tie-wing pair OPPOSITE the cushion: the wing-pair loop
 * pushes the lingually displaced wings labialward toward the wire, while the cushion under the
 * other pair pushes those wings lingualward — the two halves of the first-order couple. Anchoring
 * the short tie to a single wing site keeps the loop off the wedge side (and puts the pigtail on
 * that same opposite side).
 */
const TIE_12: LigatureWireSpec = {
  type: 'ligatureWire',
  style: 'short',
  anchors: [{ tooth: '12', site: 'distalWing' }],
  pigtailCorner: 'distogingival',
  wireRadius: 0.16,
  alloy: 'ss'
};
const TIE_14: LigatureWireSpec = {
  ...TIE_12,
  anchors: [{ tooth: '14', site: 'mesialWing' }],
  pigtailCorner: 'mesiogingival'
};
const TIE_42: LigatureWireSpec = {
  ...TIE_12,
  anchors: [{ tooth: '42', site: 'mesialWing' }],
  pigtailCorner: 'mesiogingival'
};

/** Wedge behind the wire + rigid SS opposite-wing tie on each rotated bracket. */
const WEDGE_SET: (RotationWedgeSpec | LigatureWireSpec)[] = [
  WEDGE_12,
  TIE_12,
  WEDGE_14,
  TIE_14
];

/** Contact fine-tune stage: the same hardware plus the light distal-wing wedge on the lower lateral. */
const WEDGE_SET_42: (RotationWedgeSpec | LigatureWireSpec)[] = [
  WEDGE_12,
  TIE_12,
  WEDGE_14,
  TIE_14,
  WEDGE_42,
  TIE_42
];

/* ------------------------------------------------------------------ */
/* Force-vector overlays — the derotation couple, wing by wing          */
/* ------------------------------------------------------------------ */

/**
 * The couple on each rotated tooth: the wedge pushes the labially prominent wing lingualward
 * (magenta) while the rigid SS opposite-wing tie pulls the lingually displaced wings labialward (amber). Two
 * opposing vectors on opposite sides of the bracket = pure rotation around the long axis. The
 * lingualward arrows are fuchsia and slightly longer so they never merge with the blue cushion
 * they press against; the resolver starts each arrow 0.9 mm labial of its origin, clear of the
 * cushion crest.
 */
const COUPLE_12: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '12', site: 'slot', offset: [2, 0, 0] }, direction: 'lingual', grams: 60, length: 6, color: '#e879f9' },
  { origin: { tooth: '12', site: 'slot', offset: [-2, 0, 0] }, direction: 'labial', grams: 60, color: '#f59e0b' }
];

const COUPLE_14: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '14', site: 'slot', offset: [-2, 0, 0] }, direction: 'lingual', grams: 60, length: 6, color: '#e879f9' },
  { origin: { tooth: '14', site: 'slot', offset: [2, 0, 0] }, direction: 'buccal', grams: 60, color: '#f59e0b' }
];

/** Contact fine-tune couple: distal-wing wedge pushes lingualward, the mesial-wing tie pulls out. */
const COUPLE_42: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '42', site: 'slot', offset: [-2, 0, 0] }, direction: 'lingual', grams: 40, length: 6, color: '#e879f9' },
  { origin: { tooth: '42', site: 'slot', offset: [2, 0, 0] }, direction: 'labial', grams: 40, color: '#f59e0b' }
];

const WEDGE_COUPLES: Omit<ForceVectorSpec, 'type'>[] = [...COUPLE_12, ...COUPLE_14];

/* ------------------------------------------------------------------ */
/* Scenario                                                             */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'rotation-wedge-first-order-couple',
    title: 'Rotation Wedges — First-Order Couples Without Offset Bends',
    subtitle:
      'A compressible wedge under the wire pushes the prominent tie-wing lingually while the tight ligature pulls the opposite wing labially — pure derotation on an unbent rectangular wire',
    classification: 'Angle Class I · finishing stage',
    category: 'Finishing & Rotation Mechanics',
    defaultCamera: 'upperOcclusal',
    summary:
      'An Angle Class I finishing case on 0.019x0.025" stainless steel with three stubborn residuals: the upper right lateral incisor rotated 14° mesial-out, the upper right first premolar 9° distal-out, and the lower right lateral incisor 7° distal-out binding its distal contact. The tempting move — first-order offset bends in the finishing wire — flexes the whole wire: the target teeth correct only a fraction of their rotation while the reaction couples drag the adjacent brackets out of line and every re-activation costs another wire pull. The fix is the elastomeric rotation wedge: a small compressible polyurethane cushion, either a slip-on sleeve hooking over a single tie-wing of the twin bracket or a tie-on module integrated with a 0.010" stainless steel ligature. Seated between the archwire and the labially prominent tie-wing it deflects the wire labially out of the slot and pushes that wing lingualward, while the rigid stainless steel tie on the opposite tie-wing pair pulls the lingually displaced wings labialward — a push paired with a pull, a pure first-order rotational couple around the tooth\u2019s long axis acting on that bracket alone. The wedges finish the stubborn rotations, drive them past ideal before debonding so the supracrestal gingival fibers relax onto ideal instead of back into the rotation, and fine-tune the tight lower incisor contact — all on the same unbent rectangular wire.'
  },

  // t = 0: finishing stage. Full-size steel engaged everywhere, every space closed — the only
  // findings left are three rotations and the contact they are jamming.
  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // The stubborn incisor: upper right lateral rotated mesial-out — the mesial tie-wing is
      // the labially prominent one, so that is the wing the wedge will seat under.
      '12': { rotation: 14 },

      // The premolar: upper right first premolar rotated distal-out — prominent wing distal.
      '14': { rotation: -9 },

      // The jammed contact: lower right lateral incisor rotated distal-out — the distal tie-wing
      // is the labially prominent one, and the rotation is binding its distal contact with the
      // canine. Negative rotation = distal-out in the renderer (positive is mesial-out on every
      // tooth), so the wedge's distal wing is the prominent wing the cushion presses.
      '42': { rotation: -7 }
    },

    wires: {
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'finishing-presentation',
      name: 'Finishing Stage — Three Residual Rotations',
      timeframe: 'Month 14 · finishing',
      duration: 3.4,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The case is one visit from debond: 0.019x0.025" stainless steel fully engaged, every space closed, arch form aligned. What is left are the stubborn residuals — the upper right lateral incisor 14° mesial-out, the upper right first premolar 9° distal-out, and the lower right lateral incisor 7° distal-out binding its distal contact against the canine.',
      mechanicsNote:
        '0.022" twin brackets · 0.019x0.025" SS upper & lower finishing wires · upper right lateral 14° mesial-out · upper right first premolar 9° distal-out · lower right lateral 7° distal-out · no auxiliaries yet.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'offset-bend-trap',
      name: 'The Offset-Bend Trap — Bending the Finishing Wire',
      timeframe: 'Month 14 · first attempt',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The tempting move is to cut first-order offset bends into the finishing wire. A bend in a continuous full-dimension steel wire is a blunt instrument: the target teeth surrender only a fraction of their rotation while the reaction couples run down the wire and twist the adjacent brackets. The lateral barely moves, the premolar barely moves — and the central incisor, canine and second premolar are now out of line with them.',
      mechanicsNote:
        'First-order offset bends bent into the continuous 0.019x0.025" SS · upper right lateral 14° -> 10° · premolar -9° -> -7.5° · reaction couples spill into 11/13/15 (+2°, +2.5°, -2°) · arch form zig-zags · every re-activation means pulling the wire and re-bending.',
      teeth: {
        '12': { rotation: 10 },
        '14': { rotation: -7.5 },
        '11': { rotation: 2 },
        '13': { rotation: 2.5 },
        '15': { rotation: -2 }
      },
      auxiliaries: []
    },
    {
      id: 'bend-verdict',
      name: 'Verdict — a Third of the Rotation, Twice the Bench Time',
      timeframe: 'Month 14 · verdict',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Held at the occlusal view, the failed attempt is unambiguous: a third of the lateral rotation corrected, the premolar nearly untouched, and the neighbors the bends dragged along are now the new problem. The wire must come out to re-bend, the arch form must be re-leveled — twice the bench time for a fraction of the correction.',
      mechanicsNote:
        'End of trap: lateral 10° residual, premolar 7.5° residual · 11/13/15 carried 2-2.5° of unwanted rotation · the bends acted on the whole wire, not on the bracket.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'wedge-couple',
      name: 'The Wedge Couple — Push Under the Wire, Pull on the Tie',
      timeframe: 'Month 15 · finishing',
      duration: 8.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The fix: rotation wedges. A compressible polyurethane cushion is seated between the archwire and the labially prominent tie-wing of each rotated bracket — the wire no longer seats in that slot but rides visibly labial over the cushion, deflected out of the channel, while the compressed cushion pushes the prominent wing lingualward. Each wedged bracket is then tied on the opposite, lingually displaced tie-wing pair with a rigid 0.010" stainless steel wing-pair tie, pulling those wings labialward toward the wire. Lingualward push paired with labialward pull is a pure first-order couple around the long axis, acting on that bracket alone — and the passive, unbent wire re-aligns the neighbors the bends had dragged.',
      mechanicsNote:
        'Rotation wedge between wire and prominent wing on 12 (mesial) and 14 (distal) — wire deflected labially over each cushion · rigid 0.010" SS tie on the opposite wing pair pulls those wings labialward · wedge push lingualward + opposite-wing tie pull labialward = first-order rotational couple (~60 g per wing) · 12 10° -> 3° · 14 -7.5° -> -3° · the unbent wire re-levels 11/13/15.',
      teeth: {
        '12': { rotation: 3 },
        '14': { rotation: -3 },
        '11': { rotation: 0.5 },
        '13': { rotation: 1 },
        '15': { rotation: -0.5 }
      },
      auxiliaries: WEDGE_SET,
      forceVectors: WEDGE_COUPLES
    },
    {
      id: 'overcorrection',
      name: 'Overcorrection — Driving the Rotations Past Ideal',
      timeframe: 'Month 16 · pre-debond',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Before debonding, fresh wedges stay engaged and drive each severe rotation PAST ideal — the lateral carried beyond mesial-in, the premolar beyond mesial-out. The overcorrection is deliberate: the supracrestal gingival fibers that were stretched around the rotated crown contract for months after the appliances come off, and without the overshoot they would drag the tooth most of the way back into its old rotation.',
      mechanicsNote:
        'Wedges left engaged past ideal · upper right lateral overcorrected to 6° mesial-in · premolar overcorrected to 5° mesial-out · the deliberate overshoot absorbs supracrestal gingival fiber relapse.',
      teeth: {
        '12': { rotation: -6 },
        '14': { rotation: 5 }
      },
      forceVectors: WEDGE_COUPLES
    },
    {
      id: 'contact-finetune',
      name: 'Contact Fine-Tune — a Distal-Wing Wedge on the Lower Lateral',
      timeframe: 'Month 16 · finishing',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The same wedge fine-tunes tight interproximal contacts during the finishing stage. On the lower right lateral incisor the distal-out rotation has been binding its distal contact against the canine; a light slip-on wedge under the wire seats on the DISTAL tie-wing — the labially prominent one — pushing that wing lingualward, while the rigid stainless steel tie on the mesial wings pulls them labialward until the contact seats evenly and the embrasure opens. No re-bonding, no interproximal reduction — a cushion and a rigid opposite-wing tie.',
      mechanicsNote:
        'Slip-on rotation wedge on the prominent distal wing of 42, wire deflected labially over the cushion · rigid 0.010" SS tie on the mesial wings pulls them labialward · wedge lingualward + mesial-wing tie labialward = light derotation couple (~40 g per wing) · rotation 7° -> 0° seats the tight distal contact with the canine · upper overcorrection holds.',
      teeth: {
        '42': { rotation: 0 }
      },
      auxiliaries: WEDGE_SET_42,
      forceVectors: COUPLE_42
    },
    {
      id: 'debond-settling',
      name: 'Debond Settling — the Fibers Spend the Overcorrection',
      timeframe: 'Month 18 · debond',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'At debond the wedges and ties come off, and the supracrestal gingival fibers begin to pull each overcorrected tooth back toward its old rotation. Because the arch was finished past ideal, the relapse spends the overcorrection and the teeth settle onto ideal — not back into the stubborn rotations the case started with.',
      mechanicsNote:
        'Wedges and steel ties removed at debond · supracrestal fiber relapse spends the overcorrection · lateral settles -6° -> -1° · premolar +5° -> +1° · lower contact holds · unbent 0.019x0.025" SS settle wire throughout.',
      teeth: {
        '12': { rotation: -1 },
        '14': { rotation: 1 }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
