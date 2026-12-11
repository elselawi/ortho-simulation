/**
 * "The Straight-Wire Prescription" — how pre-adjusted edgewise eliminates routine bends.
 *
 * The teaching point:
 *  - Conventional (standard) edgewise placed identical, unangulated brackets on every tooth and
 *    re-created each tooth's ideal position with wire: first-order in-out and rotational bends,
 *    second-order tip bends, and third-order torque bends — three bends per tooth, per wire.
 *  - Modern pre-adjusted edgewise (the straight-wire appliance) moves every compensation into the
 *    bracket itself, keyed to each tooth's anatomy (Andrews' six keys):
 *      · First order — the faciolingual thickness of each bracket base varies tooth by tooth
 *        (thicker bases for recessed teeth such as the maxillary lateral incisors, thinner bases
 *        for prominent teeth such as the canines), and the molar tubes carry built-in distal
 *        offsets, so one flat, unbent wire aligns every facial surface.
 *      · Second order — the slot is pre-angulated relative to the facial axis of the clinical
 *        crown, so the wire generates an immediate mesiodistal tipping couple for crown
 *        angulation and root parallelism. No anti-tip or uprighting bends.
 *      · Third order — the slot walls are inclined (torque-in-base or torque-in-face), so a
 *        rectangular wire delivers the built-in labiolingual torsional couple for root
 *        inclination. No torque bends, no twisted wire.
 *  - The clinical payoff: drastically reduced chair time and wire-bending skill, leaving only
 *    minor detailing bends for finishing.
 *
 * The case that demonstrates it (Angle Class I, mild discrepancies chosen so every order shows):
 *  - First-order material: both upper lateral incisors sit 1.6 mm palatal (recessed) and rotated
 *    16° mesial-out, the classic teeth that once demanded in-out + rotation bends; the canines
 *    stand 0.9 mm buccal (prominent).
 *  - Second-order material: both upper and lower canines are tipped 8°/6° mesially.
 *  - Third-order material: both upper central incisors carry 9° of retroclination (torque −9°
 *    from ideal) — the Class II div 2-style inclination that once demanded torque bends.
 *
 * Course:
 *  1. Initial presentation   — 0.022" PEA bonded, 0.014" NiTi · all three orders visible
 *  2. First order            — 0.016" NiTi · base thickness + molar offsets level the arch,
 *                              derotations included; tip and torque untouched
 *  3. The round-wire trap    — 0.018" NiTi · alignment complete but the inclined slot walls
 *                              stay dormant; retroclination persists (red-flagged)
 *  4. Second order           — 0.016x0.022" NiTi rectangular · the angulated slot delivers the
 *                              tip couple; crowns upright, roots parallelise
 *  5. Third order            — 0.019x0.025" SS · the rectangular wire seats into the inclined
 *                              walls and expresses the built-in torque; retroclination resolves
 *  6. Finish                 — resetToIdeal · passive rectangular wire · minor detailing bends
 *                              only
 *
 * The trap is clinically real: torque is a slot-wall phenomenon. A round wire fills none of the
 * inclined slot walls, so the third-order prescription — however perfect — cannot express until
 * a full-dimension rectangular wire is seated. Lingering on flexible round wires is the classic
 * reason straight-wire cases finish with unexpressed torque.
 *
 * Clinical sources: Andrews LF. The six keys to normal occlusion. Am J Orthod. 1972;62:296–309 ·
 * Andrews LF. The straight-wire appliance, explained and compared. J Clin Orthod. 1976;10:174–195.
 */

import type { ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/**
 * First-order expression: the flat round wire pulls the recessed upper right lateral 1.6 mm
 * facially into the arch line. The force that does this is engineered into the bracket base —
 * the thicker lateral-incisor base carries the slot facially, so the unbent wire, not a bend,
 * generates the pull.
 */
const INOUT_VECTOR: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'buccal', vRatio: 0.5 },
    direction: 'labial',
    grams: 60,
    length: 6.5,
    color: '#22d3ee',
    showCR: true
  }
];

/**
 * Second-order couple, drawn on the upper right canine: the wire engages the slot pre-angulated
 * +8° to the facial axis, so the engagement itself loads a mesiodistal couple — distal at the
 * incisal wall, mesial at the gingival wall. The crown uprights around the apex; the root stays
 * in bone and parallels its neighbours.
 */
const TIP_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '13', site: 'buccal', vRatio: 0.85 },
    direction: 'distal',
    grams: 90,
    length: 6,
    color: '#22d3ee',
    showCR: true
  },
  { origin: { tooth: '13', site: 'buccal', vRatio: 0.15 }, direction: 'mesial', grams: 90, length: 6, color: '#f59e0b' },
  {
    origin: { tooth: '23', site: 'buccal', vRatio: 0.85 },
    direction: 'distal',
    grams: 90,
    length: 6,
    color: '#22d3ee'
  },
  { origin: { tooth: '23', site: 'buccal', vRatio: 0.15 }, direction: 'mesial', grams: 90, length: 6, color: '#f59e0b' }
];

/**
 * Third-order couple, drawn on both upper central incisors: the inclined slot walls twist the
 * rectangular wire engagement into labial crown torque — labial at the cervical third, palatal
 * at the incisal third. The palatal arrows start 5 mm labial of the enamel so the inward heads
 * stay visible against the crowns instead of disappearing inside them. Around the centre of
 * resistance both crowns come labially and the roots swing palatally — the retroclination
 * resolves without a single torque bend.
 */
const TORQUE_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 110,
    length: 7,
    color: '#22d3ee',
    showCR: true
  },
  {
    // Start 5 mm labial of the incisal third so the palatal-pointing head lands on the crown.
    origin: { tooth: '11', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 110,
    length: 5.5,
    color: '#f59e0b'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 110,
    length: 7,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 110,
    length: 5.5,
    color: '#f59e0b'
  }
];

/** The 0.019x0.025" SS working wire shared by the torque and finish stages. */
const SS_WORKING_WIRE = {
  upper: { alloy: 'ss' as const, size: '0.019x0.025"', profile: 'rectangular' as const, visible: true },
  lower: { alloy: 'ss' as const, size: '0.019x0.025"', profile: 'rectangular' as const, visible: true }
};

export default {
  meta: {
    id: 'straight-wire-prescription',
    title: 'The Straight-Wire Prescription — Three Orders Built Into the Bracket',
    subtitle:
      '0.022" pre-adjusted edgewise · variable base thickness (first order) · angulated slot (second order) · torque in the slot walls (third order) · one unbent rectangular wire',
    classification: 'Angle Class I — Rotations, In-Out, Tip and Torque Discrepancies',
    category: 'Appliance Design & Bracket Prescription',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Standard edgewise re-created every tooth position with wire: first-order in-out and rotation bends, second-order tip bends, and third-order torque bends — three bends per tooth, per wire. The pre-adjusted (straight-wire) prescription moves all three into the bracket: base thickness varies tooth by tooth (thicker for recessed laterals, thinner for prominent canines) and molar tubes carry distal offsets, so a flat wire aligns every facial surface; the slot is pre-angulated to the facial axis so engagement delivers the tip couple for crown angulation and root parallelism; and the slot walls are inclined (torque-in-base or torque-in-face) so a rectangular wire expresses root inclination without a twist. This Class I case carries material for all three orders — recessed, rotated upper laterals, prominent mesially tipped canines, and 9°-retroclined centrals — and walks the full sequence: round NiTi leveling, the round-wire trap (torque stays dormant), then rectangular wires that let the prescription express. Only minor detailing bends remain for the finish.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Third-order material: both centrals retroclined 9° (Class II div 2-style inclination).
      '11': { torque: -9 },
      '21': { torque: -9 },

      // First-order material: both laterals recessed 1.6 mm palatal and rotated 16° mesial-out —
      // the teeth that once demanded in-out and rotation bends.
      '12': { palatal: 1.6, rotation: 16 },
      '22': { palatal: 1.6, rotation: 16 },

      // First-order material on the other end of the in-out range: prominent canines.
      '13': { buccal: 0.9, tip: 8 },
      '23': { buccal: 0.9, tip: 8 },

      // Second-order material: mesially tipped canines upper and lower.
      '33': { tip: 6 },
      '43': { tip: 6 },

      // Mild lower anterior irregularity so the leveling stage reads on both arches.
      '32': { rotation: 9 },
      '42': { rotation: 9 }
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
      name: 'Initial Presentation — In-Out, Tip, and Torque',
      timeframe: 'Month 0',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A Class I arch carrying material for all three classical bend orders. The upper lateral incisors sit 1.6 mm palatal to the arch line and are rotated 16° mesial-out; the canines stand 0.9 mm buccal and are tipped 8° mesially; the central incisors are retroclined 9°. Under standard edgewise this presentation meant hand-bending each archwire: first-order in-out and rotation bends for the laterals and canines, second-order tip bends for the canines, and third-order torque bends for the centrals — repeated on every wire of the sequence.',
      mechanicsNote:
        '0.022" pre-adjusted edgewise appliances bonded 7-to-7 · 0.014" NiTi initial wires · every compensation below comes from the bracket prescription, not from wire bends.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'first-order',
      name: 'First Order — Leveling by Base Thickness',
      timeframe: 'Months 1–2',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'A flat 0.016" NiTi wire engages every slot and the arch levels without one in-out bend. The compensation is inside the brackets: the lateral-incisor bases are thicker, so each recessed lateral carries its slot facially to meet the smooth wire and is pulled 1.6 mm out of its palatal position; the canine bases are thinner, so the prominent canines settle into the same arch line; and the molar tubes carry built-in distal offsets that align the buccal segment without molar offsets bent into the wire. The engagement also derotates both laterals and the lower incisors — rotational control without anti-rotation bends.',
      mechanicsNote:
        '0.016" NiTi upper & lower · first-order (in-out + rotational) corrections delivered by variable faciolingual base thickness, built-in molar offsets, and the straight wire itself · tip and torque untouched.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { palatal: 0, rotation: 0 },
        '22': { palatal: 0, rotation: 0 },
        '13': { buccal: 0 },
        '23': { buccal: 0 },
        '32': { rotation: 0 },
        '42': { rotation: 0 }
      },
      auxiliaries: [],
      forceVectors: INOUT_VECTOR
    },
    {
      id: 'round-wire-trap',
      name: 'The Round-Wire Trap — Torque Dormant',
      timeframe: 'Months 3–5',
      duration: 5.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The tempting move: alignment looks finished, so stay on the comfortable round wire and let the prescription do the rest. It will not. Third-order torque is a slot-wall phenomenon — a round wire contacts the slot at a single line, fills none of the inclined walls, and the built-in incisor torque stays dormant. The arch is aligned, the canines remain slightly tipped, and the centrals are exactly as retroclined as on day one.',
      mechanicsNote:
        '0.018" NiTi round · alignment complete but the inclined slot walls are unfilled · retroclination persists — this is the trap, not the technique.',
      wires: {
        upper: { alloy: 'niti', size: '0.018"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.018"', profile: 'round', visible: true }
      },
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'second-order',
      name: 'Second Order — Tip Couples From the Angulated Slot',
      timeframe: 'Months 6–8',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The hinge of the case: seat a rectangular wire. A 0.016x0.022" NiTi now fills the slot, and because the slot was pre-angulated against the facial axis of the clinical crown, the engagement itself loads a mesiodistal couple — distal at the incisal wall, mesial at the gingival wall. The canine crowns upright 8° around their apices, the roots stay in cancellous bone and parallel their neighbours, and the lower canines upright 6°. No anti-tip bends, no wire-bending appointments: the second-order prescription expresses as soon as the wire is rectangular enough to fill the slot.',
      mechanicsNote:
        '0.016x0.022" NiTi rectangular upper & lower · pre-angulated slot (second-order prescription) delivers the tipping couple · crowns upright around apical centres of rotation · root parallelism restored.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '13': { tip: 0, centerOfRotation: 'apex' },
        '23': { tip: 0, centerOfRotation: 'apex' },
        '33': { tip: 0, centerOfRotation: 'apex' },
        '43': { tip: 0, centerOfRotation: 'apex' }
      },
      auxiliaries: [],
      forceVectors: TIP_COUPLE
    },
    {
      id: 'third-order',
      name: 'Third Order — Torque From the Slot Walls',
      timeframe: 'Months 9–11',
      duration: 6.4,
      easing: 'easeInOutCubic',
      cameraHint: 'overjet',
      description:
        'The full-dimension working wire seats: 0.019x0.025" SS in the 0.022" slot. The slot walls are inclined — torque-in-base on brackets whose palatal base carries the angulation, torque-in-face on designs that build it into the slot floor — so the rectangular engagement twists into a labiolingual couple on each central incisor: labial at the cervical third, palatal at the incisal third. Around the centre of resistance the crowns come labially and the roots swing palatally, and the 9° of retroclination resolves to the ideal inclination. Every degree was prefabricated; the wire that delivered it was never bent.',
      mechanicsNote:
        '0.019x0.025" SS · inclined slot walls (torque-in-base / torque-in-face) deliver the third-order torsional couple · retroclination resolves to ideal incisor torque · no torque bends, no wire twist.',
      wires: SS_WORKING_WIRE,
      teeth: {
        '11': { torque: 0 },
        '21': { torque: 0 }
      },
      auxiliaries: [],
      forceVectors: TORQUE_COUPLE
    },
    {
      id: 'finish',
      name: 'Finish — Minor Detailing Bends Only',
      timeframe: 'Month 12',
      duration: 4.2,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'The finished occlusion: aligned facial surfaces, upright crowns with parallel roots, and ideal incisor torque — expressed by one unbent rectangular wire engaging prefabricated slots. What remains is the honest residue of the straight-wire philosophy: minor detailing bends for the last fractions of a millimetre and degree, settling, and debond. The hours once spent bending first-, second-, and third-order prescriptions into every wire now stay in the bracket.',
      mechanicsNote:
        'Passive 0.019x0.025" SS · minor detailing bends only · the prescription delivered first-, second-, and third-order correction without routine wire bends.',
      wires: SS_WORKING_WIRE,
      teeth: {},
      auxiliaries: []
    }
  ]
} satisfies Scenario;
