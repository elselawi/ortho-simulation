/**
 * "Flip, Don't Switch" — an upside-down canine bracket for palatal root torque.
 *
 * Clinical problem:
 *  - A unilateral canine substitution: the upper right lateral incisor (12) is congenitally
 *    missing, and the upper right canine (13) has been closed into the lateral's site. The
 *    canine's crown is in the arch, but its root apex stands ~3 mm buccal to the alveolus and
 *    the crown is 11° lingual. The contralateral canine (23) is the normal-position control.
 *  - The bracket on 13 is a standard pre-adjusted canine bracket: −7° torque, +8°-class tip,
 *    0.022" slot. On a 0.016" round NiTi wire, third-order torque is not expressed: the root
 *    stays buccal.
 *  - A 0.019x0.025" SS wire is full-dimension enough to engage the slot, but it can only express
 *    the bracket's existing −7° prescription. The crown uprights 4° and the apex comes in 1.5 mm;
 *    a canine torque target still leaves a buccal root prominence.
 *
 * The trick — and the trap:
 *  - "Switch" to the contralateral canine bracket: torque is symmetric (−7° on both sides), so
 *    the torque does not invert. Only the tip reverses — 10° the wrong way — while the root stays
 *    buccal. This is the red-flagged failure.
 *  - "Flip" the same-side canine bracket 180° in the coronal plane: the slot's third-order angle
 *    reverses (−7° → +7°) while the tip is preserved. This is the JCO rule "flip, don't switch."
 *    The integral gingival hook stays bonded: inversion carries it to the coronal-mesial wing,
 *    where it points occlusally and is simply left unused.
 *  - With the 0.019x0.025" SS wire fully seated, the +7° slot loads an immediate third-order
 *    couple: labial at the incisal wall of the slot, palatal at the gingival wall. The crown tips
 *    labially and the root apex travels palatally, from 1.5 mm buccal to ~1 mm palatal of the arch,
 *    into cancellous bone. No torquing spring and no wire-twist bend are needed.
 *
 * Why a substitution case: the flipped maxillary canine bracket becomes +7° torque / 8° tip, which
 * is a lateral-incisor-like target. On a canine left in its normal position (−3° ideal torque),
 * +7° would be over-torque. This is why the literature uses the flip in canine substitution, and
 * why the case here is a missing upper right lateral.
 *
 * Course:
 *  1. Initial presentation            — 0.016" round NiTi · 13 at −11° torque · root 3 mm buccal
 *  2. The full-dimension wire alone    — 0.019x0.025" SS · bracket still −7° · apex 1.5 mm buccal
 *  3. The contralateral switch trap     — tip −10° · torque unchanged · root still buccal
 *  4. Flip the same bracket 180°        — tip restored · slot +7° · couple loaded
 *  5. Third-order torque expression     — CoR = crown · apex 2.6 mm palatally into bone
 *  6. Result & finish                   — crown upright · apex centered · passive rectangular wire
 *
 * Clinical rule source: Kravitz ND, Miller S. The rules of bracket flipping and switching.
 * J Clin Orthod. 2019;53:518–520. ("Flipping reverses the torque, but does not alter the tip.")
 */

import type { ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/**
 * The third-order couple, drawn at the crown edges: 120 g labial at the incisal third and
 * 120 g palatal at the gingival third. The wire applies the couple at the slot walls; placing
 * the overlay at the crown margins matches the clinical description and makes both vectors
 * legible. The palatal arrow starts 5 mm labial of the enamel and is kept short, so its inward
 * head stays visible against the crown instead of disappearing inside the tooth.
 */
const TORQUE_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '13', site: 'buccal', vRatio: 0.9 },
    direction: 'labial',
    grams: 120,
    length: 7.5,
    color: '#22d3ee',
    showCR: true
  },
  {
    // The palatal force is applied at the gingival wall of the slot and points into the palate.
    // Start it 5 mm labial of the enamel and end it at the surface, so the inward head is visible
    // against the crown rather than buried inside it.
    origin: { tooth: '13', site: 'buccal', vRatio: 0.15, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 120,
    length: 5.8,
    color: '#f59e0b'
  }
];

/** The 0.019x0.025" SS working wire that is shared by every active stage. */
const SS_WORKING_WIRE = {
  upper: { alloy: 'ss' as const, size: '0.019x0.025"', profile: 'rectangular' as const, visible: true },
  lower: { alloy: 'ss' as const, size: '0.019x0.025"', profile: 'rectangular' as const, visible: true }
};

export default {
  meta: {
    id: 'upside-down-canine-bracket',
    title: 'Flip, Don’t Switch — Upside-Down Canine Bracket for Palatal Root Torque',
    subtitle:
      'Unilateral canine substitution · 0.019x0.025" SS · −7° canine bracket flipped 180° to +7° · third-order couple',
    classification: 'Angle Class I Finishing — Unilateral Canine Substitution (missing upper right lateral)',
    category: 'Finishing & Root Torque',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Congenitally missing maxillary lateral incisors are common, and opening the space for an implant can flare and protrude the incisors; canine substitution avoids that trade-off. In this unilateral substitution the upper right canine stands in for the missing lateral, but its root apex is 3 mm buccal and the crown is 11° lingual. A lateral incisor bracket cannot seat accurately on the canine’s rounded labial surface, so the standard canine bracket is retained. A 0.019x0.025" SS wire alone can only express its −7° prescription, leaving 1.5 mm of buccal root prominence. Switching to the contralateral bracket is the trap: it reverses the tip, not the torque. Flipping the same bracket 180° preserves the tip while reversing the torque to +7°; the rectangular wire then delivers a third-order couple — labial at the incisal wall, palatal at the gingival wall — that moves the root apex 2.6 mm palatally into cancellous bone. The bracket’s integral hook now sits at the coronal-mesial wing and points occlusally. No torquing spring or wire-twist bend is needed.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid',
      ligatureColor: '#38bdf8'
    },

    teeth: {
      // Unilateral substitution: 12 is missing, and the right buccal segment has been walked one
      // tooth mesially onto the arch. The translations and rotations are solved from the target
      // tooth's baseline frame (13→12, 14→13, 15→14, 16→15, 17→16) so the segment follows the
      // arch curve instead of being translated along each source tooth's original tangent.
      // The canine is 1.1 mm wider than the lateral, so the extra width is distributed: 0.55 mm
      // distal on 13 and an extra 1.1 mm distal translation on 14–17.
      '12': { missing: true },
      '13': {
        mesial: 6.15,
        palatal: 2.32,
        intrusion: 0.13,
        rotation: -18.25,
        // The canine's crown is 11° lingual (delta −8 from the −3° baseline) and its root apex
        // is ~3 mm buccal. CoR at the crown keeps the crown in the arch while the apex shows.
        torque: -8.0,
        centerOfRotation: 'crown'
      },
      '14': { mesial: 5.83, palatal: 0.82, intrusion: 0.23, rotation: -13.96 },
      '15': { mesial: 5.72, palatal: 0.48, intrusion: 0.14, rotation: -8.74 },
      '16': { mesial: 7.41, palatal: 0.86, intrusion: 0.13, rotation: -7.18 },
      '17': { mesial: 8.59, palatal: 0.32, intrusion: 0.15, rotation: -5.30 },

      // Third molars are absent in this finishing case; they are unbracketed anyway.
      '18': { missing: true },
      '28': { missing: true },

      // The left side is the normal-position control: 22 present, 23 with an ideal root.
      // Mild lower anterior irregularity keeps the case from looking machine-made.
      '41': { rotation: 3 },
      '42': { rotation: -5 },
      '31': { rotation: -2 },
      '32': { rotation: 4 }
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
      name: 'Initial Presentation — Buccal Canine Root',
      timeframe: 'Finishing visit 1',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The upper right lateral incisor is congenitally missing. Opening the space for an implant would flare and protrude the incisors, so the canine has been substituted into the lateral’s site. A lateral incisor bracket is not a drop-in substitute: its base is designed for the flatter lateral surface, while the canine’s labial surface is strongly convex. The canine crown is lingually inclined by eleven degrees and the root apex stands three millimetres buccal to the arch, against the buccal cortical plate. The arch is aligned on a 0.016" round NiTi wire, which cannot express third-order torque.',
      mechanicsNote:
        '0.022" pre-adjusted edgewise appliances · 0.016" round NiTi · standard canine bracket (−7° torque) · the lateral bracket cannot seat accurately on the canine’s rounded labial surface · the round wire leaves the root apex buccal.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'rectangular-wire-alone',
      name: 'Full-Dimension Wire Alone',
      timeframe: 'Finishing visit 2',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The upper arch is stepped up to 0.019x0.025" SS. The rectangular wire now engages the slot and expresses the bracket’s −7° torque: the crown uprights four degrees and the root apex moves 1.5 mm palatally. It is still a canine torque, not a lateral torque, so 1.5 mm of buccal root prominence remains.',
      mechanicsNote:
        '0.019x0.025" SS · standard canine bracket (−7°) unchanged · the wire expresses the existing prescription only · residual buccal root prominence.',
      wires: SS_WORKING_WIRE,
      teeth: {
        '13': { torque: -4.0 }
      },
      auxiliaries: []
    },
    {
      id: 'switch-trap',
      name: 'The Contralateral Switch Trap',
      timeframe: 'Finishing visit 3',
      duration: 4.8,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The contralateral canine bracket is substituted on 13 to invert the torque. Switching reverses the tip but leaves the torque unchanged: the crown tips ten degrees the wrong way, the root apex stays 1.5 mm buccal, and the rectangular wire has no new third-order activation. The red ligature marks the switched bracket.',
      mechanicsNote:
        'Contralateral canine bracket · torque unchanged at −7° · tip reversed by 10° · root position unchanged · this is the trap, not the trick.',
      wires: SS_WORKING_WIRE,
      teeth: {
        '13': {
          tip: -10,
          bracket: { ligatureColor: '#ef4444' }
        }
      },
      auxiliaries: []
    },
    {
      id: 'flip-bracket',
      name: 'Flip the Same Bracket 180°',
      timeframe: 'Finishing visit 3',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The original canine bracket is rotated 180° in the coronal plane. Its integral apical-distal ball hook moves to the coronal-mesial wing; the slot is symmetric, so the wire still seats. The green ligature marks the flipped bracket. Rotating the bracket reverses the torque but preserves the tip: the crown’s ten-degree tip error resolves, the slot now presents +7° instead of −7°, and the 0.019x0.025" SS wire is fully engaged.',
      mechanicsNote:
        'Same-side canine bracket rotated 180° · integral hook now coronal-mesial · +7° torque with the 8° tip preserved · 0.019x0.025" SS · third-order couple loaded · the JCO rule is "flip, don’t switch."',
      wires: SS_WORKING_WIRE,
      teeth: {
        '13': {
          tip: 0,
          // The bracket itself is rotated 180° in the coronal plane: the slot is symmetric and
          // the integral apical-distal hook becomes a coronal-mesial hook. No overlay is used.
          bracket: { inverted: true, ligatureColor: '#22c55e' }
        }
      },
      auxiliaries: [],
      forceVectors: TORQUE_COUPLE
    },
    {
      id: 'torque-expression',
      name: 'Third-Order Torque Expression',
      timeframe: 'Weeks 2–12',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The loaded couple acts: labial at the incisal wall of the slot, palatal at the gingival wall. The crown tips labially seven degrees and the root apex travels 2.6 mm palatally, from 1.5 mm buccal to about 1 mm palatal of the arch. The apex crosses the centre of the alveolus into cancellous bone; the alveolus limits further expression, leaving residual torque in the bracket.',
      mechanicsNote:
        '0.019x0.025" SS · flipped +7° canine bracket · CoR = crown · third-order couple, ≈120 g at each slot wall across the ≈0.7 mm slot depth (≈85 g·mm); the drawn couple arrows are spread wider across the crown for legibility · root apex palatal, no torquing spring and no wire twist.',
      wires: SS_WORKING_WIRE,
      teeth: {
        '13': { torque: 3.0 }
      },
      auxiliaries: [],
      forceVectors: TORQUE_COUPLE
    },
    {
      id: 'result',
      name: 'Result — Root Centred, No Wire Twist',
      timeframe: 'Week 16',
      duration: 3.0,
      easing: 'easeOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The root apex sits centred in the cancellous bone, the crown is upright at 0°, and the substituted canine occupies the lateral’s site. The arch is passive on 0.019x0.025" SS; no torquing spring and no wire-twist bend were used. The flipped bracket remains in place, its integral hook now coronal-mesial and occlusal.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025" SS · flipped canine bracket and coronal-mesial hook in place · root apex centred · the contralateral canine remains the normal-position control.',
      wires: SS_WORKING_WIRE,
      teeth: {},
      auxiliaries: []
    }
  ]
} satisfies Scenario;
