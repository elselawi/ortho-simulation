/**
 * "Canine Hook, Class II Elastic — O-Ring Spin vs. Steel Tie" — first-order rotational
 * control during maxillary canine distalization.
 *
 * Teaching case:
 *  - The upper right canine stands 2 mm mesial, 0.8 mm labial, and 12° mesial-out: a
 *    right-side Class II canine relationship in an otherwise aligned arch. The arches carry
 *    0.022-inch twin brackets on 0.019x0.025-inch stainless-steel working wires.
 *  - A Class II elastic from the canine bracket hook to the lower right first-molar hook runs
 *    distal and gingival along the labial surface. That line of action is labial to the canine
 *    center of resistance, so the distal component turns the crown around its long axis. The
 *    mesial surface rotates labially and the distal surface rotates palatally: a strong
 *    distopalatal first-order rotational moment, not a pure distal translation.
 *  - With a conventional elastomeric O-ring, moisture and the material's own elasticity let the
 *    ring relax and the wire lose full slot engagement. The mesial tie-wing flares labially while
 *    the distal surface swings palatally, and the canine spins instead of sliding.
 *  - The fix is a rigid 0.010-inch stainless-steel ligature. Tied around both the mesial and distal
 *    tie-wing undercuts and the archwire, it seats the wire firmly against the base of both slot
 *    ends. The metal-to-metal tie immediately supplies a first-order anti-rotation couple: the
 *    labially flared mesial wing is pulled lingually, the palatally displaced distal wing is pulled
 *    labially. The same elastic pull now translates the canine distally along the arch form.
 *  - The steel-tie trial resets to the starting malocclusion. The 24° O-ring spin is discarded,
 *    and the tie holds the starting 12° rotation while the canine translates; it is not shown
 *    reversing the spin. The final Class I relationship is therefore sagittal, with the starting
 *    first-order rotation still present.
 *
 * Treatment pathway:
 *  1. Presentation            — Class II canine on an O-ring-ligated working wire
 *  2. Elastic engaged         — the Class II line of action and the labial-to-CR offset
 *  3. O-ring failure          — the prescribed distopalatal spin and mesial-wing flare
 *  4. Steel ligature          — reset to the starting malocclusion; rigid tie plus anti-rotation couple
 *  5. Controlled translation  — the canine translates distally with its starting 12° rotation held
 *  6. Final                   — elastic off; the tie holds the starting rotation through finishing
 *
 * Limits: tooth poses and force arrows are prescribed teaching geometry. The viewer does not
 * solve elastomer force decay, slot play, wire-slot friction, tie tension, or biological
 * response. The archwire is always drawn through the bracket slot centreline, so the O-ring
 * failure is represented by the prescribed crown rotation and visible wing flare rather than a
 * simulated wire escaping the slot.
 */

import type {
  AuxSpec,
  ElasticSpec,
  ForceVectorSpec,
  LigatureWireSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* The active hardware                                                 */
/* ------------------------------------------------------------------ */

const CANINE = '13';
const MOLAR = '46';

/** 120 g Class II latex, long enough to reach from the upper canine to the lower molar. */
const CLASS_TWO_ELASTIC: ElasticSpec = {
  type: 'elastic',
  id: 'class-ii-canine-elastic',
  from: { tooth: CANINE, site: 'bracketHook' },
  to: { tooth: MOLAR, site: 'bracketHook' },
  style: 'classII',
  grams: 120,
  thickness: 0.42,
  color: '#f0c97a',
  // Keep the band labial to the canine and premolar crowns as it crosses the buccal corridor.
  lift: 1.1
};

/**
 * The elastic's distal component drawn at the labial hook. The arrow starts 1.6 mm labial of
 * the hook so it sits outside the latex band instead of inside it; the band itself shows the
 * gingival component of the pull. `showCR` places the center-of-resistance marker at the canine
 * root; its labial origin is the geometric offset that produces the rotational moment.
 */
const ELASTIC_VECTOR: ForceVectorSpec = {
  type: 'forceVector',
  id: 'fv-class-ii-line',
  origin: { tooth: CANINE, site: 'bracketHook', offset: [0, 0, 1.6] },
  direction: 'distal',
  grams: 120,
  length: 5.4,
  showCR: true,
  // Violet, so the force arrow reads separately from the amber latex band and the silver wire.
  color: '#a855f7'
};

/**
 * The first-order anti-rotation couple supplied by the rigid steel tie. The labially flared
 * mesial wing is pulled lingually; the palatally displaced distal wing is pulled labially.
 * Two opposite forces on opposite sides of the same bracket = a pure rotational couple around
 * the long axis. The offsets sit on the two wing sides of the slot.
 */
const ANTI_ROTATION_COUPLE: ForceVectorSpec[] = [
  {
    type: 'forceVector',
    id: 'fv-mesial-wing-lingual',
    origin: { tooth: CANINE, site: 'slot', offset: [1.7, 0, 1.4] },
    direction: 'lingual',
    grams: 60,
    length: 3.2,
    color: '#22d3ee'
  },
  {
    type: 'forceVector',
    id: 'fv-distal-wing-labial',
    origin: { tooth: CANINE, site: 'slot', offset: [-1.7, 0, 0.8] },
    direction: 'buccal',
    grams: 60,
    length: 3.2,
    color: '#22d3ee'
  }
];

/** Rigid 0.010-inch stainless-steel ligature: single-tooth figure-eight over the slot and all four undercuts. */
const STEEL_TIE: LigatureWireSpec = {
  type: 'ligatureWire',
  id: 'ss-figure8-tie-ur3',
  tooth: CANINE,
  style: 'shortFigure8',
  placement: 'over',
  replaceElastomeric: true,
  pigtailCorner: 'mesioocclusal',
  wireRadius: 0.127,
  twists: 4,
  alloy: 'ss'
};

const ELASTIC_SET: AuxSpec[] = [CLASS_TWO_ELASTIC, ELASTIC_VECTOR];
const TIE_AND_ELASTIC_SET: AuxSpec[] = [STEEL_TIE, CLASS_TWO_ELASTIC, ELASTIC_VECTOR, ...ANTI_ROTATION_COUPLE];
const FINISH_SET: AuxSpec[] = [STEEL_TIE];

/* ------------------------------------------------------------------ */
/* Scenario                                                            */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'canine-hook-elastic-rotation-tie',
    title: 'Canine Hook, Class II Elastic — O-Ring Spin vs. Steel Tie',
    subtitle:
      'A labial elastic line turns the canine around its long axis; a rigid 0.010-inch steel ligature gives it an anti-rotation couple',
    classification: 'Angle Class II subdivision, right — maxillary canine distalization mechanics',
    category: 'Canine distalization & first-order rotational control',
    defaultCamera: 'threeQuarterRight',
    summary:
      'A right-side Class II canine sits mesial, labial, and mesially rotated on a 0.019x0.025-inch stainless-steel working wire in 0.022-inch slots. A Class II elastic from the canine hook to the lower first-molar hook runs distal and gingival along the labial surface, labial to the center of resistance, so its distal component produces a strong distopalatal first-order rotation around the canine long axis. With an elastomeric O-ring, the prescribed teaching sequence shows the ring failing to hold full slot engagement, the mesial tie-wing flaring labially and the distal surface rotating palatally. The steel-tie trial resets to the starting malocclusion: a rigid 0.010-inch stainless-steel ligature seats the wire against the base of both the mesial and distal slot ends and supplies an immediate anti-rotation couple, so the same elastic pull translates the canine distally along the arch form. The 24° O-ring spin is discarded; the tie holds the starting 12° rotation rather than reversing it, leaving a Class I sagittal relationship with the starting first-order rotation still present. Poses and force arrows are illustrative; the engine does not solve elastomer force decay, slot play, friction, tie tension, or biological response.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid',
      // Pale pink O-rings across the arch make the elastomeric canine tie easy to follow.
      ligatureColor: '#fbcfe8'
    },
    teeth: {
      // Class II canine: mesial, labially displaced, and mesially rotated. The labial offset
      // keeps the mesial contact with the lateral incisor from interpenetrating in the close-up.
      [CANINE]: {
        mesial: 2.0,
        buccal: 0.8,
        rotation: 12,
        centerOfRotation: 'cr',
        bracket: { ligatureColor: '#ec4899' }
      }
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
      name: 'Presentation — Right Class II Canine, O-Ring Ligation',
      timeframe: 'Pre-treatment',
      duration: 2.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The upper right canine stands mesial, labial, and 12° mesial-out relative to a Class I arch. The 0.019x0.025-inch stainless-steel working wire is seated in 0.022-inch slots; every bracket carries an elastomeric O-ring, and no elastic is active yet.',
      mechanicsNote:
        'The malocclusion is a prescribed starting pose. The band and force overlays are qualitative teaching geometry, not a solved force system.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'elastic-engaged',
      name: 'Elastic Engaged — The Line of Action',
      timeframe: 'Elastic activation',
      duration: 3.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A Class II elastic runs from the upper right canine hook to the lower right first-molar hook. The band pulls distal and gingival along the labial surface; its line passes labial to the canine center of resistance, the geometric reason the crown wants to rotate rather than simply translate.',
      mechanicsNote:
        'The violet arrow is the distal component of the elastic pull at the labial hook; the amber latex band carries the gingival component. Elastic force depends on extension, material, and time, none of which the viewer computes.',
      teeth: {},
      auxiliaries: ELASTIC_SET
    },
    {
      id: 'oring-failure',
      name: 'O-Ring Failure — The Canine Spins',
      timeframe: 'Early elastic wear',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The elastomeric O-ring relaxes in moisture and loses its grip on the archwire. The distal pull on the labial hook is labial to the center of resistance, so the crown rotates distopalatally: the mesial tie-wing flares labially, the distal surface swings palatally, and the wire loses full slot engagement.',
      mechanicsNote:
        'The prescribed first-order rotation runs from 12° to 24°. The viewer keeps the archwire on the slot centreline by design; the O-ring failure is shown by the crown and bracket rotation (the labial wing flare and palatal distal surface), not by a simulated wire escaping the slot. Force decay, slot play, and friction are not solved.',
      teeth: {
        [CANINE]: { rotation: 24 }
      }
    },
    {
      id: 'steel-tie',
      name: 'The Fix — Reset to Start, Rigid 0.010-inch Stainless Steel Ligature',
      timeframe: 'Same visit — reset to the starting malocclusion',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The demonstration resets to the starting malocclusion (2 mm mesial, 0.8 mm labial, 12° mesial-out) so the steel tie is tested on the original condition rather than on the O-ring failure. The O-ring is cut away and replaced with a 0.010-inch stainless-steel ligature. The figure-eight tie crosses the archwire and wraps all four tie-wing undercuts, seating the wire firmly against the slot floor at both ends of the bracket. A twisted pigtail is tucked clear of the gingiva and the elastic.',
      mechanicsNote:
        'The tie is drawn, not tensioned. The cyan arrows are the qualitative anti-rotation couple: the rigid metal-to-metal tie pulls the labially flared mesial wing lingually and the palatally displaced distal wing labially. The reset discards the 24° O-ring failure pose; this trial shows the tie holding the starting 12° rotation while the elastic translates the tooth, not reversing the spin.',
      teeth: {
        [CANINE]: { mesial: 2.0, buccal: 0.8, rotation: 12 }
      },
      auxiliaries: TIE_AND_ELASTIC_SET
    },
    {
      id: 'controlled-translation',
      name: 'Translation Without Spin — Rotation Held',
      timeframe: 'Illustrative movement endpoint',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'With the starting 12° rotation locked by the seated wire, the same elastic pull can no longer add spin. The canine translates distally along the arch form, the mesial wing does not flare further, and the crown arrives in a Class I sagittal position without an additional rotational change.',
      mechanicsNote:
        'The endpoint (2 mm distal, 0.8 mm lingual, with the starting 12° rotation held) is a prescribed explanatory pose. Movement rate, friction, binding, bone response, and treatment time are not modelled. The tie is not a de-rotation appliance for the discarded O-ring failure.',
      teeth: {
        [CANINE]: { mesial: 0, buccal: 0, rotation: 12 }
      }
    },
    {
      id: 'final',
      name: 'Final — Class I Sagittal Position, Starting Rotation Held',
      timeframe: 'Finishing',
      duration: 3.0,
      easing: 'easeOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The upper right canine sits in a Class I sagittal relationship with the lower canine and first premolar on the same 0.019x0.025-inch stainless-steel wire. The starting 12° mesial-out first-order rotation is still present and held by the rigid tie; it is not a correction produced by the O-ring failure trial. The Class II elastic is removed; the tie remains until finishing.',
      mechanicsNote:
        'The final pose is inherited from the controlled-translation endpoint. The first-order rotation is intentionally unchanged; the demonstration isolates pure distal translation without adding rotation. Retention and finishing details are outside the scope of this mechanics demonstration.',
      teeth: {},
      auxiliaries: FINISH_SET
    }
  ]
} satisfies Scenario;
