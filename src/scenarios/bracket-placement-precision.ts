/**
 * "Bracket Placement Precision — Bond It Right, Keep the Wire Straight."
 *
 * The teaching point:
 *  - A pre-adjusted edgewise bracket can only express its built-in tip, torque, height, and
 *    rotation when it is bonded at the position the prescription assumes. A bracket that is
 *    too high, tilted, off-center, or sitting on an uneven composite pad converts those
 *    carefully designed values into an error. The wire then has to be bent to compensate.
 *  - Placement is checked in three dimensions: vertically on the facial axis point or the
 *    patient's individual bracket-placement chart, mesiodistally centered on the clinical
 *    crown, and angularly square to the facial axis of the clinical crown (FACC).
 *  - The bonding field is part of the technique: isolate moisture, condition the enamel with
 *    phosphoric acid or a self-etching primer, seat the pad fully onto the contour, remove flash,
 *    and cure. An uneven adhesive layer tips and displaces the bracket before the first wire is
 *    tied in, adding first-order (in/out) and rotational error.
 *  - Precision can be improved with a digitally planned indirect transfer tray. The early check
 *    that matters most is clinical and radiographic: inspect root paralleling on the light wire
 *    and reset any malpositioned bracket before stepping up to a full-dimension rectangular wire.
 *
 * What the 3D case shows:
 *  - The setup is an ideal Angle Class I reference arch with 0.022" brackets and no wires, so
 *    the bracket positions themselves are the subject.
 *  - Stage 1 introduces three deliberate, visualizable placement errors: a high lateral-incisor
 *    bracket with a composite wedge and a slight FACC rotation, an angulated canine bracket, and
 *    a mesially displaced premolar bracket. These are geometric bracket offsets, not an adhesive
 *    or bond-failure simulation.
 *  - Stage 2 engages a 0.014" NiTi wire. The error endpoints are prescribed illustrations: the
 *    lateral intrudes and picks up torque, the canine tips, and the premolar rotates. The wire is
 *    visibly deflected through the malpositioned slots.
 *  - Stage 3 rebonds the three brackets correctly while the teeth remain at the stage-2 positions.
 *    Stage 4 resets to ideal and finishes on a passive 0.019x0.025" stainless wire: the endpoint
 *    the straight-wire prescription is meant to deliver.
 *  - Stage 5 is an independent comparison, not a continuation of treatment: it returns to the
 *    ideal tooth pose with the original bracket errors left in place. The 0.019x0.025" wire is
 *    bent through those slots. This is the "bend tax" that an early check and reset avoids.
 *
 * The prescribed tooth poses and force-free wire geometry illustrate the concept; the engine does
 * not solve bond strength, wire strain, torque expression or periodontal response.
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/** The same deliberate bracket errors are reused in the independent missed-bond comparison. */
const PLACEMENT_ERRORS = {
  '12': {
    bracket: {
      // Bonded more than 1 mm coronal to the FA point, with a thicker apical composite pad,
      // turned slightly about the FACC, and left a little proud of the arch line.
      placement: 0.67,
      resinPad: { raisedHalf: 'apical' as const, thicknessMm: 0.45, color: '#e3ae55' },
      placementError: { rotation: 12, buccalOffset: 0.3 }
    }
  },
  '13': {
    bracket: {
      // The mesial tie-wing sits occlusally: the slot is no longer square to the FACC.
      placementError: { angulation: 14 }
    }
  },
  '14': {
    bracket: {
      // Bonded 1.1 mm mesial to the center of the clinical crown.
      placementError: { mesialOffset: 1.1 }
    }
  }
};

export default {
  meta: {
    id: 'bracket-placement-precision',
    title: 'Bracket Placement Precision — Bond It Right, Keep the Wire Straight',
    subtitle:
      '0.022" pre-adjusted edgewise · three-axis bracket placement · sealed pad · early root-paralleling check · no compensating bends',
    classification: 'Angle Class I — Bonding accuracy teaching comparison',
    category: 'Direct Bonding & Bracket Placement',
    defaultCamera: 'upperOcclusal',
    summary:
      'The pre-adjusted appliance can only express its built-in tip, torque, height, and rotation when each bracket is bonded where the prescription assumes. This teaching case starts from an ideal Class I arch with no wires so bracket position is the whole subject. A lateral-incisor bracket is bonded too coronally, tilted on an uneven amber pad, and rotated around the facial axis; a canine bracket is angulated; a first-premolar bracket is bonded mesially off-center. The errors are deliberately large enough to read in 3D and are not patient-specific coordinates. The light 0.014-inch NiTi wire bends through the misplaced slots, and the prescribed endpoint shows the resulting intrusion, torque, tip, and rotation. The brackets are then reset before any rectangular wire, and the arch finishes ideally on a flat 0.019x0.025-inch stainless wire. An independent comparison leaves the errors in place and shows the curved wire needed to reach the same ideal tooth positions. The case covers strict moisture isolation, 37% phosphoric acid or self-etching primer, vertical height on the facial axis point or an individualized chart with a positioning gauge (marginal ridges posteriorly; incisal edges or Smile Arc Protection principles anteriorly), mesiodistal centering verified in the occlusal mirror, tie wings square to the facial axis, firm even pad seating against the enamel, flash removal, light curing, digital indirect transfer, the half-millimetre chairside tolerance, and early clinical and radiographic root-paralleling review before rectangular wire.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },
    teeth: {},
    wires: {
      upper: false,
      lower: false
    },
    auxiliaries: []
  },

  stages: [
    {
      id: 'reference-bond',
      name: 'Reference Bond — Every Bracket on its Own Facial Axis',
      timeframe: 'Bonding reference',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The reference arch: every bracket is centered on the clinical crown, sits at the planned vertical height, and has its slot square to the facial axis. Vertically, the anterior brackets follow the incisal edges and the smile arc, while the posterior brackets reference the marginal ridges. Mesiodistally, the bracket body is centered on the crown so the occlusal mirror shows it over the buccal cusp tip on the premolars and the buccal groove on the molars. Angularly, the tie-wing axis follows the facial axis of the clinical crown. There is no archwire to hide the bracket positions.',
      mechanicsNote:
        '0.022" pre-adjusted edgewise appliances, 7-to-7, no wires · a bonding reference rather than an active treatment stage · the placement chart individualizes the height where the stock FA point is not appropriate.'
    },
    {
      id: 'placement-errors',
      name: 'The Bonding Error — Height, Angulation, Centering, and a Proud Pad',
      timeframe: 'Bonding comparison',
      duration: 3.4,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The same ideal dentition, but three brackets are deliberately placed incorrectly. The upper right lateral incisor bracket is bonded more than a millimetre coronal to its FA point, with extra composite under the apical half of the pad, a rotation about the FACC, and a buccal offset. The upper right canine bracket is angulated so the mesial tie-wing sits occlusally; its slot is no longer square to the crown axis. The upper right first premolar bracket is displaced 1.1 mm mesially from the center of the clinical crown. In the occlusal view, that off-center relationship is exactly what the mirror check is meant to catch.',
      mechanicsNote:
        'Geometric placement errors only · no wire yet · the amber pad wedge and proud metal bracket mark uneven composite that was not seated fully against the enamel contour · these offsets do not compute bond stress or tooth movement.',
      teeth: PLACEMENT_ERRORS
    },
    {
      id: 'light-wire',
      name: 'Light Wire — The Errors Become Height, Torque, Tip, and Rotation',
      timeframe: 'Initial alignment',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A 0.014" NiTi wire now engages every slot. Because the bracket positions are wrong, the wire is deflected as it enters the upper right lateral, canine, and premolar. The endpoint illustrates the direction of each error: the high lateral-incisor slot draws the tooth occlusally into intrusion while the composite wedge adds labial crown torque, a small palatal shift and rotation; the angulated canine bracket tips the crown; the off-center premolar bracket rotates the crown. The lower arch remains the ideal control. A wire can be bent to compensate for these errors, but every later wire will have to carry the same bends.',
      mechanicsNote:
        '0.014" round NiTi upper and lower · prescribed illustrative endpoints: 12 intrudes 0.9 mm with 6° labial torque, 0.35 mm palatal movement and 8° rotation; 13 tips 10°; 14 rotates 10° · the upper wire visibly bows through the three malpositioned slots.',
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { intrusion: 0.9, torque: 6, palatal: 0.35, rotation: 8 },
        '13': { tip: 10 },
        '14': { rotation: 10 }
      },
      auxiliaries: []
    },
    {
      id: 'early-rebond',
      name: 'Early Check and Rebond — Reset the Bracket Before Rectangular Wire',
      timeframe: 'Light-wire review',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The clinical and radiographic check happens while the arch is still on a light round wire. Root paralleling, marginal-ridge height, bracket centering and slot angulation are reviewed; the light wire is then removed, and the three malpositioned brackets are debonded and rebonded on their planned positions. The teeth remain at their stage-2 positions for the moment: correcting the hardware comes before asking a rectangular wire to express the final tooth positions. Moisture isolation and enamel conditioning are repeated before the new pads are seated.',
      mechanicsNote:
        'Bracket reset only — tooth poses unchanged · light wire removed for the rebond · 12 restored to the mid/FA placement with the wedge removed and the FACC rotation and buccal offset cleared; 13 and 14 returned to centered, unangulated positions · no rectangular wire engaged yet.',
      wires: {
        upper: false,
        lower: false
      },
      teeth: {
        '12': { bracket: { placement: 'mid', resinPad: false, placementError: {} } },
        '13': { bracket: { placementError: {} } },
        '14': { bracket: { placementError: {} } }
      }
    },
    {
      id: 'rectangular-finish',
      name: 'Rectangular Finish — Flat Wire, Ideal Positions, Parallel Roots',
      timeframe: 'Finishing review',
      duration: 4.2,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'The tooth positions are now ideal and the correctly placed brackets carry a flat 0.019x0.025" stainless wire. No compensating bend is visible in the upper or lower arch. The final clinical check is the same one that should happen early: the crown relationships are ideal and, with the roots visible, the roots are parallel. A digital indirect transfer tray can bring these planned bracket positions to the mouth in one step; the verification behind it is still the same three-dimensional check.',
      mechanicsNote:
        '0.019x0.025" stainless upper and lower · brackets reset and ideal tooth positions · passive flat wire · no auxiliaries · the early root-paralleling check should occur before this rectangular wire, not only after it.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      }
    },
    {
      id: 'missed-bond-comparison',
      name: 'Independent Comparison — What the Early Reset Avoids',
      timeframe: 'Separate endpoint comparison',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      resetToIdeal: true,
      description:
        'This is a separate comparison, not a relapse or a continuation of the corrected case. The ideal tooth positions are paired with the original misplaced brackets and a 0.019x0.025" stainless wire. The same ideal flush arch can be reached, but the wire now has to bend through the high lateral slot, the angulated canine slot, and the mesially displaced premolar slot. That bend is the cost of a bond that was not corrected on the light wire.',
      mechanicsNote:
        'Independent teaching comparison · ideal tooth endpoint with the original bracket errors re-applied · 0.019x0.025" stainless wire visibly deflected · not a proposal to finish on compensating bends when an early bracket reset is possible.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: PLACEMENT_ERRORS
    }
  ]
} satisfies Scenario;
