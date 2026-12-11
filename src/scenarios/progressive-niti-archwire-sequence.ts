/**
 * "The Progressive NiTi Sequence" — why the wire gauge ladder is the treatment.
 *
 * Teaching case:
 *  - An Angle Class I arch is malaligned in all three planes at once: the upper right lateral
 *    incisor sits 1.8 mm palatal and rotated 28° mesio-out, the upper left lateral is rotated
 *    14° disto-out, the upper central incisors are retroclined and over-erupted (a mild deep
 *    bite), the canines are mesially tipped, and the lower anteriors are crowded, rotated and
 *    extruded along a deep curve of Spee.
 *  - The correction is delivered by the ARCHWIRE SEQUENCE itself, not by any single wire:
 *    small round NiTi wires (0.012" → 0.014" → 0.016") have a low load-deflection rate, so they
 *    deflect into every displaced bracket and still deliver a light, continuous force. Round
 *    wires execute first- and second-order alignment — crown tipping, vertical leveling, and
 *    two-point rotational couples acting across the bracket tie-wings — but they contact the
 *    slot at a single point and cannot express third-order torque.
 *  - Once the slots align, rectangular wires engage the slot walls: 0.016x0.022" NiTi starts
 *    the third-order expression, and the full 0.019x0.025" working wire twists the engagement
 *    into labiolingual torsional couples for root torque and root parallelism.
 *  - THE TRAP: advancing one wire at a time is critical because bending stiffness rises roughly
 *    with the fourth power of the cross-section and stainless steel is far stiffer than NiTi.
 *    Jumping straight from 0.016" round NiTi to 0.019x0.025" SS multiplies stiffness by orders
 *    of magnitude. The overloaded periodontal ligament hyalinizes, tooth movement STALLS while
 *    pain increases, and the apices pay with root resorption. The stage below holds the teeth
 *    frozen under heavy force vectors to show exactly that: full engagement, zero movement.
 *  - The fix is to climb the same ladder the trap skipped: back to 0.016x0.022" NiTi, let the
 *    ligament recover and the movement resume, then the 0.019x0.025" working wire finishes the
 *    torque in slots that are finally ready for it.
 *
 * Treatment pathway:
 *  1. Initial presentation    — crowding in three planes, bonded 0.022" slots, 0.012" NiTi engaged
 *  2. 0.012" NiTi             — first engagement, ~45 g light continuous force
 *  3. 0.014" NiTi             — second-order tipping and vertical leveling
 *  4. 0.016" NiTi             — two-point tie-wing couples finish derotation; slots align
 *  5. The size-skip trap      — 0.019x0.025" SS on a half-ready arch: hyalinization, stall, resorption
 *  6. Recovery                — 0.016x0.022" NiTi, movement resumes, first gentle torque
 *  7. 0.019x0.025" Cu-NiTi    — full third-order torsional couples, roots parallel
 *  8. Finish                  — sequence complete, ideal occlusion, passive rectangular wire
 */

import type { ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/** First-order: light continuous force on the two most displaced teeth. */
const FIRST_ORDER_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'labial', vRatio: 0.5 },
    direction: 'labial',
    grams: 45,
    length: 6,
    color: '#22d3ee',
    showCR: true
  },
  { origin: { tooth: '31', site: 'labial', vRatio: 0.5 }, direction: 'labial', grams: 30, length: 5, color: '#22d3ee' }
];

/**
 * Second-order couple on both upper canines: the round wire engages each angulated bracket and
 * the ligature seats it, loading a mesiodistal couple — distal at the incisal third, mesial at
 * the cervical third. The crown uprights around its apex; the root stays in bone.
 */
const TIP_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '13', site: 'buccal', vRatio: 0.85 },
    direction: 'distal',
    grams: 80,
    length: 6,
    color: '#22d3ee',
    showCR: true
  },
  { origin: { tooth: '13', site: 'buccal', vRatio: 0.15 }, direction: 'mesial', grams: 80, length: 5, color: '#f59e0b' },
  {
    origin: { tooth: '23', site: 'buccal', vRatio: 0.85 },
    direction: 'distal',
    grams: 80,
    length: 6,
    color: '#22d3ee'
  },
  { origin: { tooth: '23', site: 'buccal', vRatio: 0.15 }, direction: 'mesial', grams: 80, length: 5, color: '#f59e0b' }
];

/** Last touch of first-order: the residual two-point couple finishing the derotation of 12. */
const DEROTATION_VECTOR: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'labial', vRatio: 0.5 },
    direction: 'labial',
    grams: 40,
    length: 5,
    color: '#22d3ee',
    showCR: true
  }
];

/**
 * THE TRAP: a 0.019x0.025" SS wire forced into slots that still carry residual torque demands.
 * The same torsional couple that moved 90 g of NiTi now fires at several times the force with a
 * wire orders of magnitude stiffer — and the hyalinized ligament delivers none of it as motion.
 */
const TRAP_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 380,
    length: 8,
    color: '#dc2626',
    showCR: true
  },
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 380,
    length: 6.5,
    color: '#dc2626'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 380,
    length: 8,
    color: '#dc2626'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 380,
    length: 6.5,
    color: '#dc2626'
  }
];

/** Recovery: the same torsional couple through a small rectangular NiTi wire — light again. */
const GENTLE_TORQUE_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 90,
    length: 6.5,
    color: '#22d3ee',
    showCR: true
  },
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 90,
    length: 5,
    color: '#f59e0b'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 90,
    length: 6.5,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 90,
    length: 5,
    color: '#f59e0b'
  }
];

/** Full third-order expression on the 0.019x0.025" working wire. */
const FULL_TORQUE_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 110,
    length: 7,
    color: '#22d3ee',
    showCR: true
  },
  {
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

export default {
  meta: {
    id: 'progressive-niti-archwire-sequence',
    title: 'Progressive NiTi Sequence — Round to Rectangular, One Size at a Time',
    subtitle:
      '0.012–0.016" round NiTi for first and second order · 0.016x0.022" to 0.019x0.025" rectangular for third-order torque · the exponential stiffness trap',
    classification: 'Angle Class I with Moderate Anterior Crowding and Deep Bite',
    category: 'Archwire Sequence & Biomechanics',
    defaultCamera: 'upperOcclusal',
    summary:
      'Angle Class I crowding in all three planes: the upper right lateral incisor is 1.8 mm palatal and rotated 28° mesio-out, the upper left lateral is rotated 14° disto-out, the central incisors are retroclined and over-erupted behind a mild deep bite, the canines are mesially tipped, and the lower anteriors are crowded along a deep curve of Spee. The treatment IS the archwire sequence: 0.012"–0.016" round NiTi wires deflect into every displaced bracket at a low load-deflection rate and deliver light continuous forces for first- and second-order alignment — crown tipping, vertical leveling, and two-point rotational couples across the tie-wings. Once the slots align, rectangular wires engage the slot walls: 0.016x0.022" NiTi starts the third-order expression and the 0.019x0.025" working wire delivers full torsional couples for root torque and parallelism. A trap stage shows why one wire at a time is non-negotiable: bending stiffness rises roughly with the fourth power of the cross-section, so skipping from 0.016" round to 0.019x0.025" SS hyalinizes the periodontal ligament, stalls tooth movement, increases pain, and drives apical root resorption. The recovery climbs the same ladder — movement resumes, and the finish is an ideal occlusion with parallel roots.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Upper anterior crowding: the rotated, palatal right lateral is the flagship problem;
      // the centrals are retroclined and over-erupted (deep bite contribution).
      '12': { palatal: 1.8, rotation: 28, tip: 4, torque: -5 },
      '11': { torque: -6, extrusion: 1.2 },
      '21': { torque: -7, extrusion: 1.2 },
      '22': { rotation: -14, buccal: 0.4, torque: -3 },

      // Mesially tipped canines (second-order) with slight mesial drift into the crowding.
      '13': { mesial: 0.4, tip: 4 },
      '23': { mesial: 0.3, tip: 3 },

      // Mild posterior irregularity and lower anterior crowding along a deep curve of Spee.
      '14': { rotation: -3 },
      '24': { rotation: 2 },
      '31': { rotation: 6, extrusion: 0.7, lingual: 0.2 },
      '32': { tip: 3, extrusion: 0.7 },
      '33': { tip: 3, mesial: 0.2 },
      '41': { rotation: -5, extrusion: 0.7 },
      '42': { rotation: -9, extrusion: 0.7, lingual: 0.2, tip: 3 },
      '43': { tip: 3, mesial: 0.2 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
    },

    // Bonding day: the smallest round NiTi wire is already engaged.
    wires: {
      upper: { alloy: 'niti', size: '0.012"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.012"', profile: 'round', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Initial Presentation — Crowding in Three Planes',
      timeframe: 'Month 0',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Angle Class I crowding expressed in all three planes: the upper right lateral incisor sits 1.8 mm palatal and rotated 28° mesio-out, the upper left lateral is rotated 14° disto-out, the central incisors are retroclined and over-erupted behind a mild deep bite, the canines are mesially tipped, and the lower anteriors are rotated and extruded along a deep curve of Spee. The 0.022" slots are bonded and the smallest wire of the sequence, a 0.012" round NiTi, is engaged.',
      mechanicsNote:
        'Diagnosis & bonding: 0.022" edgewise slots, mid height · 0.012" round NiTi initial archwires upper & lower · no auxiliaries — the sequence itself is the mechanics.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'niti-012',
      name: '0.012" NiTi — First Engagement, Light Continuous Force',
      timeframe: 'Months 0–1',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The 0.012" round NiTi deflects 1.8 mm out of its resting shape to reach the palatal lateral, yet its low load-deflection rate holds the force near 45 g — light enough to keep the periodontal ligament viable, continuous enough to keep it working between appointments. First-order alignment begins: the right lateral comes 0.7 mm out of its palatal displacement and unwinds 9°, the lower rotations ease, and the over-erupted incisors start to settle.',
      mechanicsNote:
        '0.012" round NiTi upper & lower · low load-deflection rate ≈45 g on the displaced lateral, ≈30 g on the crowded lower incisors · light, continuous, deflection-driven force.',
      wires: {
        upper: { alloy: 'niti', size: '0.012"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.012"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { palatal: 1.1, rotation: 19, tip: 3 },
        '22': { rotation: -9, buccal: 0.3 },
        '11': { torque: -5, extrusion: 0.9 },
        '21': { torque: -6, extrusion: 0.9 },
        '13': { mesial: 0.3, tip: 3 },
        '23': { mesial: 0.2, tip: 2.5 },
        '14': { rotation: -2 },
        '24': { rotation: 1.5 },
        '31': { rotation: 4, extrusion: 0.6, lingual: 0.15 },
        '32': { tip: 2.5, extrusion: 0.6 },
        '33': { tip: 2.5, mesial: 0.15 },
        '41': { rotation: -3, extrusion: 0.6 },
        '42': { rotation: -6, extrusion: 0.6, lingual: 0.15 },
        '43': { tip: 2.5, mesial: 0.15 }
      },
      auxiliaries: [],
      forceVectors: FIRST_ORDER_VECTORS
    },
    {
      id: 'niti-014',
      name: '0.014" NiTi — Second-Order Tipping and Vertical Leveling',
      timeframe: 'Months 1–3',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'One gauge up, the 0.014" round NiTi is stiffer but still deflection-driven and still light. Its engagement through the ligated brackets delivers second-order correction: the mesially tipped canine crowns upright around their apices under a mesiodistal couple, and with the reverse Curve of Spee in the lower wire the extruded lower incisors settle and the deep bite levels vertically. The laterals keep unwinding toward the arch line.',
      mechanicsNote:
        '0.014" round NiTi upper & lower · lower wire carries reverse Curve of Spee ≈1.6 mm for vertical leveling · second-order crown tipping via mesiodistal couples · rotations continue (first order).',
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.014"', profile: 'round', reverseCurveOfSpee: 1.6, visible: true }
      },
      teeth: {
        '12': { palatal: 0.5, rotation: 10, tip: 1.5 },
        '22': { rotation: -5, buccal: 0.15 },
        '11': { torque: -5, extrusion: 0.5 },
        '21': { torque: -5, extrusion: 0.5 },
        '13': { mesial: 0.15, tip: 1.5 },
        '23': { mesial: 0.1, tip: 1 },
        '14': { rotation: -1 },
        '24': { rotation: 1 },
        '31': { rotation: 2, extrusion: 0.35, lingual: 0.05 },
        '32': { tip: 1.5, extrusion: 0.35 },
        '33': { tip: 1.5, mesial: 0.1 },
        '41': { rotation: -1.5, extrusion: 0.35 },
        '42': { rotation: -3, extrusion: 0.35, lingual: 0.05, tip: 1.5 },
        '43': { tip: 1.5, mesial: 0.1 }
      },
      auxiliaries: [],
      forceVectors: TIP_COUPLE
    },
    {
      id: 'niti-016',
      name: '0.016" NiTi — Derotation Completes, Slots Align',
      timeframe: 'Months 3–5',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The largest round wire of the sequence, 0.016" NiTi, finishes the first and second orders. On the right lateral, the ligated wire contacts the mesial and distal tie-wings at two points, generating a rotational couple that unwinds the last 10° of mesio-out rotation while the labial force closes the final half-millimetre of palatal displacement. The canines upright, the lower incisors level out of the curve of Spee, and the crowns of every tooth now sit where the slots line up with one another — the precondition for any rectangular wire.',
      mechanicsNote:
        '0.016" round NiTi upper & lower · two-point rotational couple across the tie-wings completes derotation · reverse Curve of Spee ≈1.2 mm finishes leveling · slots align — round wires cannot express third-order torque, so the sequence must now change shape.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', reverseCurveOfSpee: 1.2, visible: true }
      },
      teeth: {
        '12': { palatal: 0, rotation: 2, tip: 0.5 },
        '22': { rotation: -1, buccal: 0 },
        '11': { extrusion: 0.2 },
        '21': { extrusion: 0.2 },
        '13': { mesial: 0, tip: 0.5 },
        '23': { mesial: 0, tip: 0.5 },
        '14': { rotation: -0.5 },
        '24': { rotation: 0.5 },
        '31': { rotation: 0.5, extrusion: 0.15, lingual: 0 },
        '32': { tip: 0.5, extrusion: 0.15 },
        '33': { tip: 0.5, mesial: 0 },
        '41': { rotation: -0.5, extrusion: 0.15 },
        '42': { rotation: -1, extrusion: 0.15, lingual: 0, tip: 0.5 },
        '43': { tip: 0.5, mesial: 0 }
      },
      auxiliaries: [],
      forceVectors: DEROTATION_VECTOR
    },
    {
      id: 'size-skip-trap',
      name: 'The Size-Skip Trap — 0.019x0.025" SS Stalls the Case',
      timeframe: 'Months 5–7',
      duration: 4.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The trap: the arch LOOKS aligned, so the operator jumps straight from the 0.016" round NiTi to the full 0.019x0.025" stainless steel working wire, skipping every transitional rectangular size. Bending stiffness rises roughly with the fourth power of the cross-section, and steel is several times stiffer than NiTi — the jump multiplies wire stiffness by orders of magnitude at the very slots that still owe torque and leveling. The overloaded periodontal ligament hyalinizes: blood flow collapses, the cells that remodel bone go quiescent, and tooth movement STOPS even though the force is enormous. What the patient gets instead of progress is pain, and what the roots get is apical resorption. Note the frozen teeth: full engagement, heavy force, zero movement.',
      mechanicsNote:
        '0.019x0.025" SS engaged over residual demands (≈5° incisor torque, 0.2 mm leveling) · stiffness jumps orders of magnitude in one step · PDL hyalinization — movement stalled, pain increased, apical root resorption risk · this is the trap, not the technique.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {},
      auxiliaries: [],
      forceVectors: TRAP_VECTORS
    },
    {
      id: 'niti-016x022',
      name: 'Recovery — 0.016x0.022" NiTi, the First Rectangular Step',
      timeframe: 'Months 7–9',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The fix is to climb the ladder the trap skipped. The steel wire comes out, the ligament recovers, and a 0.016x0.022" NiTi rectangular wire seats into the now-aligned slots. It is still flexible enough to load lightly, and for the first time its cross-section engages the inclined slot walls: a gentle third-order torsional couple reaches the central incisors, moving the roots while the crowns hold, and the residual 5° of retroclination halves. Movement that was stalled for two months resumes within weeks.',
      mechanicsNote:
        '0.016x0.022" NiTi rectangular upper & lower — transitional step between round and full-size · PDL recovers and movement resumes · first third-order torsional couples ≈90 g through the engaged slot walls · partial torque expression in the 0.022" slot.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '12': { rotation: 0, tip: 0 },
        '22': { rotation: 0 },
        '11': { torque: -2.5, extrusion: 0.05 },
        '21': { torque: -2.5, extrusion: 0.05 },
        '13': { tip: 0 },
        '23': { tip: 0 },
        '14': { rotation: 0 },
        '24': { rotation: 0 },
        '31': { rotation: 0, extrusion: 0.05, lingual: 0 },
        '32': { tip: 0, extrusion: 0.05 },
        '33': { tip: 0, mesial: 0 },
        '41': { rotation: 0, extrusion: 0.05 },
        '42': { rotation: 0, extrusion: 0.05, lingual: 0, tip: 0 },
        '43': { tip: 0, mesial: 0 }
      },
      auxiliaries: [],
      forceVectors: GENTLE_TORQUE_COUPLE
    },
    {
      id: 'niti-019x025',
      name: '0.019x0.025" Cu-NiTi — Third-Order Torque, Roots Parallel',
      timeframe: 'Months 9–12',
      duration: 5.8,
      easing: 'easeInOutCubic',
      cameraHint: 'overjet',
      description:
        'The full-dimension working wire seats — the same 0.019x0.025" cross-section the trap tried to impose, but now in resilient heat-activated Cu-NiTi and into slots that are ready for it. The rectangular engagement twists against the inclined slot walls and delivers the complete third-order torsional couple on every anterior bracket: labial at the cervical third, palatal at the incisal third. Around the centres of resistance the incisor roots swing to their ideal inclinations, the laterals torque with the centrals, and the roots emerge parallel to one another. Nothing was bent; the sequence expressed the torque.',
      mechanicsNote:
        '0.019x0.025" Cu-NiTi upper & lower · full third-order torsional couples ≈110 g through the inclined slot walls · root torque and root parallelism delivered by the wire sequence itself · heat-activated alloy keeps the force light and continuous.',
      wires: {
        upper: { alloy: 'cu-niti', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'cu-niti', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { torque: 0, extrusion: 0 },
        '21': { torque: 0, extrusion: 0 },
        '12': { torque: 0 },
        '22': { torque: 0 },
        '31': { extrusion: 0 },
        '32': { extrusion: 0 },
        '41': { extrusion: 0 },
        '42': { extrusion: 0 }
      },
      auxiliaries: [],
      forceVectors: FULL_TORQUE_COUPLE
    },
    {
      id: 'finish',
      name: 'Finish — Sequence Complete, Ideal Occlusion',
      timeframe: 'Month 12',
      duration: 3.6,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'The finished occlusion: the right lateral seated in the arch and derotated, the centrals upright with ideal torque, the canines upright, the deep bite leveled, the lower anteriors aligned out of the curve of Spee, and every root parallel. Three round wires built the first two orders, two rectangular wires finished the third, and each step rose one size at a time — which is exactly why nothing had to be repeated.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025" SS finishing wire · the progressive sequence delivered first-, second- and third-order correction without skipped sizes.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {},
      auxiliaries: []
    }
  ]
} satisfies Scenario;
