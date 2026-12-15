/**
 * "The Midline Wire Stop" — stopping unilateral wire travel on a round NiTi without paying for it
 * in incisor flaring.
 *
 * Teaching case:
 *  - Asymmetric maxillary crowding (worse on the right) bonded with 0.022" edgewise appliances and
 *    a 0.016" round superelastic NiTi archwire. A round wire inside a slot has almost no friction,
 *    so asymmetric crowding and unilateral chewing forces walk the wire circumferentially around
 *    the arch ("wire travelling"): one distal end pulls short out of its molar tube while the
 *    opposite end extrudes painfully into the cheek.
 *  - The tempting fix is to cinch both distal ends behind the molar tubes. That stops the slippage,
 *    but it also blocks ALL posterior wire sliding — exactly the sliding a crowded arch needs while
 *    it unravels. The surplus length trapped between the cinch bends reacts labially on the
 *    anterior segment: the incisors procline and flare. The crowding is "relieved" by paying for it
 *    in incisor position.
 *  - The correct fix anchors the wire at the MIDLINE: a small, smooth bead of light-cured flowable
 *    composite — or a low-profile crimpable stop — placed directly between the central incisor
 *    brackets. The stop butts against the mesial tie-wings of both centrals, establishing a central
 *    bilateral stop that resists circumferential creep in either direction while leaving both
 *    distal ends free to slide symmetrically through the molar tubes as the crowding unravels.
 *  - Result: the arch aligns on the same round wire with upright incisors — no flare, no short end,
 *    no cheek poke. Engine note: the cinch bends themselves are described in prose (the DSL has no
 *    cinch graphic); the visible trap signal is the rendered labial reaction on the incisors.
 *
 * Treatment pathway:
 *  1. Initial presentation        — asymmetric crowding, 0.016" round NiTi, no stops, free ends
 *  2. Unilateral wire creep       — right segment unravels, left end runs short, right end pokes
 *  3. The cinch trap              — both ends cinched: creep stops, incisors flare labially
 *  4. Midline crimpable stop      — stop between the centrals, both distal ends free, aligned
 *  5. Aligned without flaring     — round-wire phase complete, incisors upright, ends trimmed
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'midline-wire-stop-creep',
    title: 'Midline Wire Stop — Round NiTi Creep Without the Flare',
    subtitle:
      'Unilateral wire travelling · the cinch trap vs. a midline crimpable stop / flowable composite bead · free distal ends, upright incisors',
    classification: 'Angle Class I with Asymmetric Maxillary Crowding',
    category: 'Alignment & Wire Management',
    defaultCamera: 'upperOcclusal',
    summary:
      'Asymmetric maxillary crowding (worse on the right) on a 0.016" round superelastic NiTi archwire. Because a round wire sits with minimal friction inside the bracket slot, unilateral chewing forces and the unraveling crowded segment walk the wire circumferentially around the arch: the left distal end pulls short out of the left molar tube while the right end protrudes painfully into the cheek. Cinching both distal ends stops the slippage but blocks the posterior sliding that a crowded arch needs, so the trapped length reacts labially and proclines the anterior segment — the cinch trap. Anchoring the wire at the midline instead — a low-profile crimpable stop or a small bead of light-cured flowable composite placed directly between the central incisor brackets — establishes a central bilateral stop against the mesial tie-wings of both centrals: unilateral creep is blocked in either direction while both distal ends stay free to slide symmetrically through the molar tubes. The arch aligns on the same round wire with upright incisors and no flaring.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Right anterior segment — the crowded side that unravels first under unilateral chewing.
      '12': { mesial: 1.2, palatal: 0.6, rotation: -22, tip: 5 },
      '11': { rotation: -8, tip: 2 },
      '13': { mesial: 0.9, buccal: 0.5, rotation: 12, tip: 4 },
      '14': { mesial: 0.5, rotation: -4 },

      // Left side — mild irregularity only; this is the side that runs short when the wire creeps.
      '21': { mesial: 0.3, rotation: 4, tip: 1 },
      '22': { mesial: 0.4, rotation: 8 },
      '23': { mesial: 0.3, buccal: 0.2 },

      // Mild lower anterior irregularity so both arches carry round initial wires.
      '32': { rotation: 6 },
      '31': { rotation: -3 },
      '42': { rotation: -5 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
    },

    wires: {
      upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Initial Presentation — Asymmetric Crowding',
      timeframe: 'Month 0',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Angle Class I with asymmetric maxillary crowding: the upper right lateral incisor is 1.2 mm mesial, 0.6 mm palatal and rotated 22° disto-out, the upper right canine has drifted 0.9 mm mesially, and the left anterior segment shows only mild irregularity. Both arches are bonded 7-to-7 with 0.022" edgewise appliances and carry 0.016" round superelastic NiTi archwires with the distal ends left free distal to the molar tubes.',
      mechanicsNote:
        'Diagnosis & bonding · 0.016" NiTi upper & lower (round, superelastic) · no stops, no cinch — both distal ends free.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'wire-creep',
      name: 'Unilateral Wire Creep',
      timeframe: 'Weeks 1–6',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Six weeks of unilateral right-side chewing and asymmetric unraveling walk the wire circumferentially around the arch. The crowded right segment begins to align, but the whole wire slides with it: the left distal end pulls short out of the left second-molar tube (the left side loses its segment of active wire) while the right end extrudes painfully into the cheek. The engine draws the wire seated in every slot, so the migrated ends are carried by the narration and the paired migration arrows, not by a fake wire end.',
      mechanicsNote:
        '0.016" round NiTi · no stop, ends free · amber arrows show the circumferential migration: the right end slides distally out of its tube while the left end slides mesially (short). Round wire in a slot = near-zero friction, so unilateral forces pump the wire around the arch.',
      teeth: {
        // The crowded right side unravels under the migrating wire...
        '12': { mesial: 0.55, palatal: 0.25, rotation: -10, tip: 3 },
        '11': { rotation: -4, tip: 1 },
        '13': { mesial: 0.45, buccal: 0.35, rotation: 6, tip: 2 },
        '14': { mesial: 0.2, rotation: -2 }
        // ...while the left side, whose wire has run short, makes no progress.
      },
      auxiliaries: [],
      forceVectors: [
        {
          // Wire migrating toward the poking right end: points on the right side slide distally.
          origin: { wireBetween: ['13', '14'], t: 0.5, arch: 'upper' },
          direction: 'distal',
          grams: 45,
          color: '#f59e0b'
        },
        {
          // ...while points on the left side slide mesially, feeding the migration (left end shorts).
          origin: { wireBetween: ['23', '24'], t: 0.5, arch: 'upper' },
          direction: 'mesial',
          grams: 45,
          color: '#f59e0b'
        }
      ]
    },
    {
      id: 'cinch-trap',
      name: 'The Cinch Trap — Flared Anterior',
      timeframe: 'Months 2–4',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The wire is re-seated and both distal ends are cinched with bends distal to the molar tubes (described, not drawn). Slippage stops — but so does every other millimetre of posterior sliding. As the crowded right segment continues to unravel, the length it consumes can no longer be fed from either end, so the trapped wire reacts labially on the anterior segment: both central incisors flare symmetrically (≈0.85 mm labial with 13° of proclining torque each), the laterals follow, and the crowding is relieved by incisor proclination instead of by alignment — while the left side stays mesiodistally locked because no wire can slide toward it.',
      mechanicsNote:
        '0.016" round NiTi · both distal ends cinched behind the tubes (bends schematic, not rendered) · unraveling crowding now reacts labially: red vectors show the proclining force on the central incisors. Cinching trades unilateral creep for anterior flaring.',
      teeth: {
        // The crowded right side partially unravels; the trapped wire reacts labially on the
        // anterior segment (symmetric flare — the midline contact stays closed), while the left
        // side's mesiodistal irregularity stays locked in place.
        '11': { rotation: 0, tip: 0, buccal: 0.85, torque: 13 },
        '21': { buccal: 0.85, torque: 13 },
        '12': { mesial: 0.1, palatal: 0, buccal: 0.55, rotation: -3, tip: 1, torque: 8 },
        '22': { buccal: 0.45, torque: 6 },
        '13': { mesial: 0.15, buccal: 0.25, rotation: 2, tip: 1 },
        '14': { mesial: 0.05, rotation: -1 }
      },
      auxiliaries: [],
      forceVectors: [
        {
          origin: { tooth: '11', site: 'slot' },
          direction: 'labial',
          grams: 60,
          showCR: true,
          color: '#f87171'
        },
        {
          origin: { tooth: '21', site: 'slot' },
          direction: 'labial',
          grams: 60,
          showCR: true,
          color: '#f87171'
        }
      ]
    },
    {
      id: 'midline-stop',
      name: 'Midline Crimpable Stop — Ends Free',
      timeframe: 'Months 4–8',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The cinched wire is replaced with a fresh 0.016" round NiTi carrying a low-profile crimpable stop crimped at the midline, directly between the central incisor brackets (a small, smooth bead of light-cured flowable composite cured at the same spot is the equivalent). The stop butts against the mesial tie-wings of both centrals: it is a central bilateral stop that resists circumferential creep in either direction, while both distal ends are left free to slide symmetrically through the molar tubes. Each side now feeds only its own half of the arch, the crowded segment unravels without dragging the whole wire, and the incisors stay upright.',
      mechanicsNote:
        'Fresh 0.016" round NiTi upper · crimpable wire stop (≈2 mm) at wireBetween 11–21, t 0.5 — butts on the mesial tie-wings of the centrals · both distal ends free · cyan arrows show the free symmetric sliding at both tubes. Flowable composite bead at the same position = same stop.',
      teeth: {
        '12': { mesial: 0, palatal: 0, buccal: 0, rotation: 0, tip: 0, torque: 0 },
        '11': { rotation: 0, tip: 0, buccal: 0, torque: 0 },
        '21': { mesial: 0, rotation: 0, tip: 0, buccal: 0, torque: 0 },
        '22': { mesial: 0, rotation: 0, buccal: 0, torque: 0 },
        '13': { mesial: 0, buccal: 0, rotation: 0, tip: 0 },
        '14': { mesial: 0, rotation: 0 },
        '23': { mesial: 0, buccal: 0 }
      },
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      auxiliaries: [
        {
          type: 'wireStop',
          id: 'midline-stop',
          style: 'crimpable',
          arch: 'upper',
          wireBetween: ['11', '21'],
          t: 0.5,
          length: 1.9
        }
      ],
      forceVectors: [
        {
          // Each half now slides independently: small cyan arrows mark the free symmetric
          // sliding on both sides (distal ends free, no whole-arch circulation).
          origin: { wireBetween: ['13', '14'], t: 0.5, arch: 'upper' },
          direction: 'distal',
          grams: 20,
          color: '#22d3ee'
        },
        {
          origin: { wireBetween: ['23', '24'], t: 0.5, arch: 'upper' },
          direction: 'distal',
          grams: 20,
          color: '#22d3ee'
        }
      ]
    },
    {
      id: 'aligned',
      name: 'Aligned Without Flaring',
      timeframe: 'Month 9',
      duration: 4.5,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      description:
        'The round-wire phase completes with the midline stop still in place: the right lateral is fully aligned, both central incisors are upright with zero proclining torque, the left side progressed in step with the right, and the distal ends are simply trimmed flush at the tubes as the arch shortens. No incisor flare, no short end, no cheek poke — the midline stop delivered alignment without the cinch tax.',
      mechanicsNote:
        '0.016" round NiTi upper & lower with the midline stop retained · distal ends trimmed flush as alignment shortens the arch · ready for the 0.019x0.025" working wire.',
      teeth: {
        '32': { rotation: 0 },
        '31': { rotation: 0 },
        '42': { rotation: 0 }
      }
    }
  ]
} satisfies Scenario;
