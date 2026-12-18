import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/**
 * A longitudinal Class I teaching case, not a patient-specific treatment prescription.
 * Poses are authored endpoints, not predictions of torque, stress, PDL strain or bone turnover.
 * First-, second- and third-order corrections overlap clinically; these stages separate their
 * emphasis for teaching. The 0.019 x 0.025 wire is deliberately NOT called full-size in 0.022 slots.
 * Force arrows are qualitative resultant load illustrations, not numerical clinical dosing.
 */
export default {
  meta: {
    id: 'straight-wire-root-control',
    title: 'Straight Crowns, Controlled Roots — How Straight-Wire Works',
    subtitle: 'Alignment → rectangular engagement → root control → finishing',
    classification: 'Angle Class I with mild anterior irregularity and residual root-inclination discrepancies',
    category: 'Straight-wire biomechanics',
    defaultCamera: 'upperOcclusal',
    summary:
      'A non-extraction Class I teaching sequence distinguishes crown alignment from root control. Tooth-specific bracket geometry incorporates in–out, tip and torque targets, but positioning, slot clearance, wire properties and the force–moment system determine their expression. Round NiTi aligns; rectangular NiTi develops working control; rectangular stainless steel and beta-titanium support root positioning and finishing. A 0.019 x 0.025-inch wire retains clearance in a 0.022-inch slot. Periodontal remodeling is explained conceptually in the companion reel, not computed by the engine.'
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: {
      '11': { torque: -8, centerOfRotation: 'crown' },
      '21': { torque: -8, centerOfRotation: 'crown' },
      '12': { palatal: 1.2, rotation: 14, centerOfRotation: 'cr' },
      '22': { palatal: 1.2, rotation: 14, centerOfRotation: 'cr' },
      '13': { buccal: 0.5, tip: 6, centerOfRotation: 'cr' },
      '23': { buccal: 0.5, tip: 6, centerOfRotation: 'cr' },
      '32': { rotation: 9, intrusion: 0.5, centerOfRotation: 'cr' },
      '42': { rotation: 9, intrusion: 0.5, centerOfRotation: 'cr' }
    },
    wires: {
      upper: { alloy: 'niti', size: '0.014"', profile: 'round' },
      lower: { alloy: 'niti', size: '0.014"', profile: 'round' }
    },
    auxiliaries: []
  },
  stages: [
    {
      id: 'presentation',
      name: 'The problem — crowns and roots need different checks',
      timeframe: 'Presentation',
      duration: 2.4,
      cameraHint: 'upperOcclusal',
      description:
        'Mild upper lateral-incisor displacement and rotation accompany canine angulation and retroclined central incisors. Lower anterior rotation and small vertical discrepancies complete the alignment problem. Class I posterior relationships are maintained without extraction or interarch auxiliaries.',
      mechanicsNote:
        '0.022-inch brackets; initial 0.014-inch round NiTi. Nominal slot height is occlusogingival. Bracket base thickness and offsets contribute first-order compensation, slot angulation second order, and slot–base inclination third order.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'flexible-alignment',
      name: 'Flexible alignment — improve position without promising torque',
      timeframe: 'Early alignment',
      duration: 6,
      easing: 'easeInOutSine',
      cameraHint: 'upperOcclusal',
      description:
        'Light round NiTi corrects most lateral-incisor rotation and displacement and levels the lower incisors. Canine angulation improves too: second-order bending moments are not exclusive to rectangular wires. Residual central-incisor torque is intentionally unchanged.',
      mechanicsNote:
        '0.016-inch round NiTi in both arches. The circular cross-section does not conventionally engage for third-order torsional control; it does not imply that every resulting movement is uncontrolled tipping.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round' },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round' }
      },
      teeth: {
        '12': { palatal: 0.6, rotation: 0 },
        '22': { palatal: 0.6, rotation: 0 },
        '13': { buccal: 0, tip: 3 },
        '23': { buccal: 0, tip: 3 },
        '32': { rotation: 0, intrusion: 0 },
        '42': { rotation: 0, intrusion: 0 }
      },
      auxiliaries: [],
      forceVectors: [
        { origin: { tooth: '12', site: 'slot' }, direction: 'labial', length: 4, color: '#22d3ee', showCR: true }
      ]
    },
    {
      id: 'rectangular-transition',
      name: 'Rectangular transition — increasing engagement',
      timeframe: 'After adequate alignment',
      duration: 5.4,
      easing: 'easeInOutSine',
      cameraHint: 'frontal',
      description:
        'A suitable rectangular NiTi wire improves remaining canine angulation and begins to improve incisor inclination. Rectangular cross-section permits third-order contact, but the undersized wire retains substantial play. This is one example of progression, not a compulsory wire sequence.',
      mechanicsNote:
        '0.016 x 0.022-inch NiTi in 0.022-inch slots is not slot-filling. Correct bracket placement and secure seating remain essential; contact, stiffness and activation govern the delivered moment. The small authored inclination change is a root-control target, not guaranteed expression from passive wire insertion; sufficient torsional activation beyond play or individualized torque detailing may be required.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular' },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular' }
      },
      teeth: {
        '13': { tip: 0.7 },
        '23': { tip: 0.7 },
        '11': { torque: -6, centerOfRotation: 'crown' },
        '21': { torque: -6, centerOfRotation: 'crown' }
      },
      auxiliaries: []
    },
    {
      id: 'working-root-control',
      name: 'Working control — roots follow the intended force–moment system',
      timeframe: 'Working phase',
      duration: 6.4,
      easing: 'easeInOutSine',
      cameraHint: 'overjet',
      description:
        'Central-incisor inclination is corrected with the crown as the chosen rotation reference, emphasizing palatal root movement rather than merely lining up incisal edges. The already derotated lateral incisors finish their small labial translation while retaining angulation. These are authored movement targets; a rectangular wire by itself does not guarantee either outcome.',
      mechanicsNote:
        '0.019 x 0.025-inch stainless steel in 0.022-inch slots still has clearance. Third-order engagement generates a couple after play is taken up; adequate torsional activation or individualized detailing may be needed to reach the authored target. Bodily translation additionally needs an appropriate force and counter-moment, or a force through the center of resistance. No universal moment-to-force ratio or force dose is implied.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }
      },
      teeth: {
        '11': { torque: 0, centerOfRotation: 'crown' },
        '21': { torque: 0, centerOfRotation: 'crown' },
        '12': { palatal: 0, centerOfRotation: 'cr' },
        '22': { palatal: 0, centerOfRotation: 'cr' }
      },
      auxiliaries: [],
      forceVectors: [
        { origin: { tooth: '12', site: 'centerOfResistance' }, direction: 'labial', length: 4, color: '#22d3ee', showCR: true }
      ]
    },
    {
      id: 'individualized-finishing',
      name: 'Finish — check placement, roots and periodontal limits',
      timeframe: 'Individualized finishing',
      duration: 5,
      easing: 'easeInOutSine',
      cameraHint: 'frontal',
      description:
        'A rectangular beta-titanium finishing wire supports small canine-angulation adjustments. Reassess bracket position, actual root relationships, occlusion and periodontal health; selective wire detailing or repositioning may still be required. Appliance prescription reduces routine bending but does not remove clinical judgment.',
      mechanicsNote:
        '0.019 x 0.025-inch TMA is an optional finishing choice, not an obligatory step. Loading changes the periodontal-ligament environment: compression tends to favor osteoclastic resorption and tension osteoblastic apposition. This conceptual explanation is not a biologic solver; excessive compression can impair perfusion.',
      wires: {
        upper: { alloy: 'tma', size: '0.019x0.025"', profile: 'rectangular' },
        lower: { alloy: 'tma', size: '0.019x0.025"', profile: 'rectangular' }
      },
      teeth: { '13': { tip: 0 }, '23': { tip: 0 } },
      auxiliaries: []
    },
    {
      id: 'final-review',
      name: 'Final review — aligned crowns and planned root inclination',
      timeframe: 'End of active correction',
      duration: 2.4,
      cameraHint: 'frontal',
      description:
        'Hold the completed target without a reset-to-ideal jump. Confirm crown position and root inclination together before choosing settling, debonding and retention. The working wire is held passively here; retention is a separate clinical decision.',
      mechanicsNote:
        'A rectangular wire unlocks a dimension of control, not an automatic finish. Respect the alveolar envelope and individual tissue response.',
      teeth: {},
      auxiliaries: []
    }
  ]
} satisfies Scenario;
