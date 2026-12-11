/**
 * "The Archwire Ladder" — the complete eight-step archwire sequence, demonstrated on one case.
 *
 * The scenario walks the canonical clinical sequence in the 0.022" slot system (the bonded slot
 * size of this case), one stage per wire, with each stage showing the movement that wire delivers
 * and the vectors that do it. The 0.018"×0.025" slot system runs the same ladder one size down.
 *
 * Complete step-by-step comparison (0.018" vs 0.022" slot):
 *
 * | Stage                                   | 0.018×0.025 slot                          | 0.022×0.028 slot (THIS CASE)          | Primary function |
 * |-----------------------------------------|-------------------------------------------|----------------------------------------|------------------|
 * | 1. Initial unraveling (severe crowding) | 0.012" NiTi (thermal/CuNiTi) or 0.0155" coaxial SS | 0.012" or 0.014" NiTi (thermal/CuNiTi) | Ultra-light continuous ~50–100 g force resolves severe rotations, labiolingual displacements and blocked-out teeth without root resorption or debonding |
 * | 2. Primary alignment & leveling         | 0.014" NiTi                               | 0.016" NiTi                            | Continues derotation, initiates marginal-ridge leveling, begins symmetric arch form |
 * | 3. Secondary alignment & arch form      | 0.016" NiTi                               | 0.018" NiTi                            | Eliminates residual first/second-order discrepancies so slots line up passively |
 * | 4. Transition / early torque control    | 0.016×0.016" or 0.016×0.022" NiTi         | 0.016×0.022" or 0.020×0.020" NiTi      | Bridges round-to-rectangular stiffness; introduces gentle third-order torque |
 * | 5. Pre-working torque & bite leveling   | 0.017×0.025" NiTi (or reverse curve)      | 0.018×0.025" → 0.019×0.025" NiTi       | Expresses the bulk of prescription torque and flattens deep Curves of Spee before steel |
 * | 6. Working / sliding space closure      | 0.016×0.022" SS                           | 0.019×0.025" SS                        | 0.002–0.003" slot slop minimizes friction during sliding mechanics |
 * | 7. Major torque & coordination          | 0.017×0.025" SS or TMA                    | 0.021×0.025" TMA (or 0.019×0.025" TMA) | Maximum slot engagement for full torque and artistic bends without excessive force |
 * | 8. Final detailing & occlusal settling  | 0.016" SS                                 | 0.016"–0.018" SS (round)               | Drops rigidity (with vertical settling elastics) so posterior teeth erupt into tight intercuspation |
 *
 * Clinical variations woven into the stage notes:
 *  - Two-step vs en-masse retraction: round SS (0.016" in a 0.018 slot; 0.018"/0.020" in a 0.022
 *    slot) for low-friction canine retraction before rectangular steel incisor retraction.
 *  - Piggyback / overlay: a heavy base wire stabilizes the arch while a flexible 0.012"/0.014"
 *    NiTi overlay brings a far-displaced tooth into line.
 *  - Self-ligating systems linger in thermal CuNiTi (0.014" CuNiTi → 0.014×0.025" CuNiTi →
 *    0.018×0.025" CuNiTi) to exploit low-friction expansion before the working wire.
 *
 * The case: Angle Class I with severe anterior crowding and a deep bite. The upper right lateral
 * is blocked out 3.2 mm palatal and rotated 35°, the upper left lateral is rotated 18° disto-out,
 * the canines have drifted mesially, the centrals are retroclined and over-erupted, and the lower
 * anteriors are rotated and extruded along a deep curve of Spee. Unraveling leaves small residual
 * spaces mesial to the canines, which the working stage consolidates with sliding mechanics —
 * so every rung of the ladder has real work to show.
 *
 * Stage map (one array stage per wire):
 *  0. 0.012" Cu-NiTi (thermal)   — initial unraveling
 *  1. 0.016" NiTi                — primary alignment & leveling
 *  2. 0.018" NiTi                — secondary alignment; slots line up passively
 *  3. 0.016×0.022" NiTi          — transition; earliest third-order torque
 *  4. 0.018×0.025" NiTi          — pre-working torque; curve of Spee flattened
 *  5. 0.019×0.025" SS + chain    — working/sliding; residual spaces consolidated
 *  6. 0.021×0.025" TMA           — major torque; slot nearly filled
 *  7. 0.018" SS (round)          — detailing & settling with vertical elastics
 */

import type { ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/** First-order unraveling: light continuous pulls on the two most displaced teeth. */
const UNRAVEL_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'labial', vRatio: 0.5 },
    direction: 'labial',
    grams: 60,
    length: 6.5,
    color: '#22d3ee',
    showCR: true
  },
  { origin: { tooth: '32', site: 'labial', vRatio: 0.5 }, direction: 'labial', grams: 45, length: 5, color: '#22d3ee' }
];

/** Primary alignment: the displaced lateral pull plus the intrusive leg of leveling. */
const ALIGN_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'labial', vRatio: 0.5 },
    direction: 'labial',
    grams: 55,
    length: 6,
    color: '#22d3ee',
    showCR: true
  },
  { origin: { tooth: '31', site: 'labial', vRatio: 0.4 }, direction: 'intrusive', grams: 40, length: 5, color: '#22d3ee' }
];

/** Secondary alignment: the last second-order couples upright the canines while rotation finishes. */
const FINAL_TIP_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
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
  { origin: { tooth: '23', site: 'buccal', vRatio: 0.15 }, direction: 'mesial', grams: 80, length: 5, color: '#f59e0b' },
  {
    origin: { tooth: '12', site: 'labial', vRatio: 0.5 },
    direction: 'labial',
    grams: 30,
    length: 4.5,
    color: '#22d3ee'
  }
];

/** Transition: the smallest rectangle touches the inclined walls with the gentlest torque couple. */
const EARLY_TORQUE_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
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

/** Pre-working wire: the bulk of the prescription torque, still resilient and light. */
const BULK_TORQUE_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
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

/** Sliding mechanics: the chain drags the laterals mesially along a low-friction working wire. */
const SLIDING_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '12', site: 'labial', vRatio: 0.5 },
    direction: 'mesial',
    grams: 60,
    length: 6,
    color: '#22d3ee',
    showCR: true
  },
  {
    origin: { tooth: '22', site: 'labial', vRatio: 0.5 },
    direction: 'mesial',
    grams: 60,
    length: 6,
    color: '#22d3ee'
  }
];

/** Major torque: a near-full slot turns the engagement into the complete torsional couple. */
const FULL_TORQUE_COUPLE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 130,
    length: 7,
    color: '#22d3ee',
    showCR: true
  },
  {
    origin: { tooth: '11', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 130,
    length: 5.5,
    color: '#f59e0b'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.15 },
    direction: 'labial',
    grams: 130,
    length: 7,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '21', site: 'buccal', vRatio: 0.85, offset: [0, 0, 5] },
    direction: 'palatal',
    grams: 130,
    length: 5.5,
    color: '#f59e0b'
  }
];

export default {
  meta: {
    id: 'archwire-sequence-eight-steps',
    title: 'The Archwire Ladder — Eight Steps from Chaos to Settling (0.022" Slot)',
    subtitle:
      '0.012" Cu-NiTi → 0.016" → 0.018" NiTi → 0.016x0.022" → 0.018x0.025" NiTi → 0.019x0.025" SS → 0.021x0.025" TMA → 0.018" SS round settling · the 0.018" slot runs the same ladder one size down',
    classification: 'Angle Class I with Severe Anterior Crowding and Deep Bite',
    category: 'Archwire Sequence & Biomechanics',
    defaultCamera: 'upperOcclusal',
    summary:
      'Angle Class I severe crowding: the upper right lateral is blocked out 3.2 mm palatal and rotated 35°, the upper left lateral is rotated 18° disto-out, the canines drifted mesially into the crowding, the centrals are retroclined and over-erupted behind a deep bite, and the lower anteriors wind along a deep curve of Spee. The case climbs the canonical eight-rung ladder of the 0.022" slot system, one stage per wire, each rung doing its own biomechanical job: 0.012" thermal Cu-NiTi unravels the severe rotations at ultra-light continuous force; 0.016" NiTi derotates further and levels the marginal ridges toward a symmetric arch; 0.018" NiTi clears the residual first- and second-order discrepancies until the slots line up passively; 0.016x0.022" NiTi bridges into rectangle and introduces the gentlest third-order torque; 0.018x0.025" NiTi expresses the bulk of the prescription torque while the reverse curve flattens the deep bite; 0.019x0.025" SS slides with 0.002–0.003" of slot slop while a power chain consolidates the residual spaces; 0.021x0.025" TMA nearly fills the slot and finishes the torque without crushing force; and a light round 0.018" SS finishing wire with vertical settling elastics lets the posterior teeth erupt into tight intercuspation. In a 0.018" slot the same ladder runs one size down (0.014" → 0.016" → 0.018" NiTi, 0.016x0.022" SS working).'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // The flagship problem: a blocked-out, severely rotated upper right lateral.
      '12': { palatal: 3.2, rotation: 35, tip: 5, torque: -6 },
      '11': { distal: 0.5, torque: -7, extrusion: 1.4 },
      '21': { torque: -8, extrusion: 1.4 },
      '22': { rotation: -18, buccal: 0.6, torque: -4 },

      // Canines drifted mesially into the crowding, slightly buccal, mesially tipped.
      '13': { mesial: 1.2, tip: 5, buccal: 0.4 },
      '23': { mesial: 0.8, tip: 4 },

      // Posterior space loss and rotations from the collapsed arches.
      '14': { mesial: 1.0, rotation: -4 },
      '24': { mesial: 0.6, rotation: 3 },
      '15': { mesial: 0.3 },

      // Lower anterior winding along a deep curve of Spee.
      '31': { rotation: 8, lingual: 0.4, extrusion: 0.9 },
      '32': { rotation: -12, tip: 4, lingual: 0.3, extrusion: 0.9 },
      '33': { tip: 4, mesial: 0.5 },
      '41': { rotation: -7, extrusion: 0.9 },
      '42': { rotation: -12, tip: 4, lingual: 0.3, extrusion: 0.9 },
      '43': { tip: 4, mesial: 0.4 },
      '34': { rotation: 4 },
      '44': { mesial: 0.5, rotation: -3 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
    },

    // Bonding day: the lowest rung, a thermal (heat-activated) Cu-NiTi round wire, is engaged.
    wires: {
      upper: { alloy: 'cu-niti', size: '0.012"', profile: 'round', visible: true },
      lower: { alloy: 'cu-niti', size: '0.012"', profile: 'round', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'step1-unraveling',
      name: 'Step 1 — 0.012" Cu-NiTi Initial Unraveling',
      timeframe: 'Months 0–1',
      duration: 4.8,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Rung one of the ladder. A 0.012" thermal Cu-NiTi round wire deflects up to 3.2 mm to reach the blocked-out lateral and still delivers only 50–100 g, so the severe rotations, labiolingual displacements and crowded lower incisors begin to unwind without root resorption or debonded brackets. In the 0.018" slot this same rung is the 0.012" wire as well (or 0.0155" coaxial SS in extreme cases); self-ligating systems linger here in thermal CuNiTi to exploit low-friction unravelling. For a tooth too far out for even this wire, the variation is a piggyback: a stiff base wire for the arch plus a 0.012"/0.014" NiTi overlay tied over it for the displaced tooth alone.',
      mechanicsNote:
        '0.012" Cu-NiTi (thermal) round upper & lower · ultra-light continuous force ≈60 g on the blocked-out lateral, ≈45 g on the crowded lower incisors · deflection-driven unraveling of severe rotations and displacements · piggyback/overlay variation for teeth too far displaced to engage directly.',
      wires: {
        upper: { alloy: 'cu-niti', size: '0.012"', profile: 'round', visible: true },
        lower: { alloy: 'cu-niti', size: '0.012"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { palatal: 2.2, rotation: 22, tip: 4, distal: 0.3 },
        '22': { rotation: -11, buccal: 0.4, distal: 0.3 },
        '11': { distal: 0.35, extrusion: 1.1 },
        '21': { extrusion: 1.1 },
        '13': { mesial: 0.9, tip: 4 },
        '23': { mesial: 0.55, tip: 3 },
        '14': { mesial: 0.75, rotation: -3 },
        '24': { mesial: 0.45, rotation: 2 },
        '15': { mesial: 0.2 },
        '31': { rotation: 5, lingual: 0.25, extrusion: 0.7 },
        '32': { rotation: -8, tip: 3, lingual: 0.2, extrusion: 0.7 },
        '33': { tip: 3, mesial: 0.35 },
        '41': { rotation: -4, extrusion: 0.7 },
        '42': { rotation: -8, tip: 3, lingual: 0.2, extrusion: 0.7 },
        '43': { tip: 3, mesial: 0.3 },
        '34': { rotation: 3 },
        '44': { mesial: 0.35, rotation: -2 }
      },
      auxiliaries: [],
      forceVectors: UNRAVEL_VECTORS
    },
    {
      id: 'step2-primary-alignment',
      name: 'Step 2 — 0.016" NiTi Primary Alignment & Leveling',
      timeframe: 'Months 1–3',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Rung two. One gauge up, the 0.016" NiTi (0.014" in a 0.018" slot) keeps derotating the laterals and lower incisors, initiates vertical leveling of the marginal ridges with a reverse Curve of Spee in the lower wire, and begins carrying the crowded segments toward a symmetric arch form. The intrusive leg of leveling shows as a light apical force on the extruded lower incisors while the blocked-out lateral continues its labial journey.',
      mechanicsNote:
        '0.016" NiTi round upper & lower (0.014" NiTi in a 0.018" slot) · reverse Curve of Spee ≈1.8 mm for vertical leveling of marginal ridges · derotation continues · symmetric arch form begins.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', reverseCurveOfSpee: 1.8, visible: true }
      },
      teeth: {
        '12': { palatal: 1.0, rotation: 13, tip: 2.5, distal: 0.35 },
        '22': { rotation: -6, buccal: 0.2, distal: 0.35 },
        '11': { distal: 0.15, extrusion: 0.7 },
        '21': { extrusion: 0.7 },
        '13': { mesial: 0.5, tip: 2.5, buccal: 0.2 },
        '23': { mesial: 0.3, tip: 2 },
        '14': { mesial: 0.4, rotation: -2 },
        '24': { mesial: 0.25, rotation: 1 },
        '15': { mesial: 0.1 },
        '31': { rotation: 3, lingual: 0.1, extrusion: 0.5 },
        '32': { rotation: -5, tip: 2, lingual: 0.1, extrusion: 0.5 },
        '33': { tip: 2, mesial: 0.2 },
        '41': { rotation: -2, extrusion: 0.5 },
        '42': { rotation: -5, tip: 2, lingual: 0.1, extrusion: 0.5 },
        '43': { tip: 2, mesial: 0.15 },
        '34': { rotation: 2 },
        '44': { mesial: 0.2, rotation: -1 }
      },
      auxiliaries: [],
      forceVectors: ALIGN_VECTORS
    },
    {
      id: 'step3-secondary-alignment',
      name: 'Step 3 — 0.018" NiTi Secondary Alignment, Slots Passive',
      timeframe: 'Months 3–4',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Rung three. The 0.018" NiTi (0.016" in a 0.018" slot) is the last round wire: its job is to eliminate the residual first-order (in/out) and second-order (tip) discrepancies. The final mesiodistal couples upright the canine crowns while the last displacements close, and the bracket slots now line up passively with one another — the precondition that makes every rectangular wire that follows an expression of prescription rather than a fight with malalignment.',
      mechanicsNote:
        '0.018" NiTi round upper & lower (0.016" NiTi in a 0.018" slot) · residual first/second-order discrepancies eliminated · mesiodistal couples finish canine uprighting · slots line up passively for rigid wires · reverse Curve of Spee ≈1.4 mm continues leveling.',
      wires: {
        upper: { alloy: 'niti', size: '0.018"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.018"', profile: 'round', reverseCurveOfSpee: 1.4, visible: true }
      },
      teeth: {
        '12': { palatal: 0, rotation: 3, tip: 1, distal: 0.4 },
        '22': { rotation: -1.5, buccal: 0, distal: 0.4 },
        '11': { distal: 0, extrusion: 0.3 },
        '21': { extrusion: 0.3 },
        '13': { mesial: 0.1, tip: 1, buccal: 0 },
        '23': { mesial: 0, tip: 0.5 },
        '14': { mesial: 0.1, rotation: -0.5 },
        '24': { mesial: 0.1, rotation: 0 },
        '15': { mesial: 0 },
        '31': { rotation: 1, lingual: 0, extrusion: 0.25 },
        '32': { rotation: -2, tip: 0.5, lingual: 0, extrusion: 0.25 },
        '33': { tip: 0.5, mesial: 0.05 },
        '41': { rotation: -1, extrusion: 0.25 },
        '42': { rotation: -2, tip: 0.5, lingual: 0, extrusion: 0.25 },
        '43': { tip: 0.5, mesial: 0 },
        '34': { rotation: 0.5 },
        '44': { mesial: 0, rotation: 0 }
      },
      auxiliaries: [],
      forceVectors: FINAL_TIP_COUPLE
    },
    {
      id: 'step4-transition-torque',
      name: 'Step 4 — 0.016x0.022" NiTi Transition, Early Torque',
      timeframe: 'Months 4–6',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'overjet',
      description:
        'Rung four changes the shape of the wire. A 0.016x0.022" NiTi (0.016x0.016" square or 0.016x0.022" in a 0.018" slot) bridges round-to-rectangular stiffness: it still flexes into the passively aligned slots, but for the first time its edge engages the inclined slot walls and introduces gentle third-order labiolingual root torque — the centrals recover a third of their retroclination while square-wire rotational control holds everything else still. This rung must not be skipped: jumping from a round wire straight to full-size steel spikes stiffness by orders of magnitude, hyalinizes the ligament and stalls the case.',
      mechanicsNote:
        '0.016x0.022" NiTi rectangular upper & lower (0.016x0.016" square or 0.016x0.022" in a 0.018" slot) · bridges round-to-rectangular stiffness · earliest third-order torque ≈90 g through the inclined slot walls · residual rotations finish under square-wire control.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', reverseCurveOfSpee: 1.0, visible: true }
      },
      teeth: {
        '12': { rotation: 0, tip: 0, torque: -3 },
        '22': { rotation: 0, torque: -2 },
        '11': { torque: -4, extrusion: 0.15 },
        '21': { torque: -4.5, extrusion: 0.15 },
        '13': { tip: 0, mesial: 0 },
        '23': { tip: 0 },
        '14': { rotation: 0, mesial: 0 },
        '24': { mesial: 0 },
        '31': { rotation: 0, extrusion: 0.15 },
        '32': { rotation: 0, tip: 0, extrusion: 0.15 },
        '33': { tip: 0, mesial: 0 },
        '41': { rotation: 0, extrusion: 0.15 },
        '42': { rotation: 0, tip: 0, extrusion: 0.15 },
        '43': { tip: 0 },
        '34': { rotation: 0 }
      },
      auxiliaries: [],
      forceVectors: EARLY_TORQUE_COUPLE
    },
    {
      id: 'step5-preworking-torque',
      name: 'Step 5 — 0.018x0.025" NiTi Pre-Working Torque & Bite Leveling',
      timeframe: 'Months 6–8',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'overjet',
      description:
        'Rung five expresses the bulk of the prescription. A 0.018x0.025" NiTi — moving toward the 0.019x0.025" NiTi that completes the rung, or 0.017x0.025" reverse-curve NiTi in a 0.018" slot — engages enough slot depth to deliver most of the built-in torque gently: the incisor roots swing toward their ideal inclinations while the deep reverse Curve of Spee flattens the extruded lower incisors out of the deep bite. The arch is now ready for rigid steel; everything the steel wire will meet is already in position.',
      mechanicsNote:
        '0.018x0.025" NiTi upper & lower → 0.019x0.025" NiTi completes the rung (0.017x0.025" NiTi or reverse-curve in a 0.018" slot) · bulk of prescription torque expressed ≈110 g · deep Curve of Spee flattened before rigid steel · residual torque leaves ≈2° for the working stage.',
      wires: {
        upper: { alloy: 'niti', size: '0.018x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.018x0.025"', profile: 'rectangular', reverseCurveOfSpee: 2.2, visible: true }
      },
      teeth: {
        '11': { torque: -2, extrusion: 0.05 },
        '21': { torque: -2, extrusion: 0.05 },
        '12': { torque: -1.5 },
        '22': { torque: -1 },
        '31': { extrusion: 0.05 },
        '32': { extrusion: 0.05 },
        '41': { extrusion: 0.05 },
        '42': { extrusion: 0.05 }
      },
      auxiliaries: [],
      forceVectors: BULK_TORQUE_COUPLE
    },
    {
      id: 'step6-working-sliding',
      name: 'Step 6 — 0.019x0.025" SS Working Wire, Sliding Consolidation',
      timeframe: 'Months 8–10',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Rung six is the working wire of sliding mechanics. The 0.019x0.025" SS (0.016x0.022" SS in a 0.018" slot) deliberately leaves 0.002–0.003" of vertical slot clearance — "slop" — so teeth slide along it with minimal binding friction: the power chain spanning canine to canine consolidates the small residual spaces the unraveling opened, dragging the laterals mesially into contact. This is the same wire on which Class II/III elastics, canine retraction and en-masse closure run; in two-step extraction mechanics a round SS wire (0.018"/0.020" in this slot) would first carry low-friction canine retraction before rectangular incisor retraction.',
      mechanicsNote:
        '0.019x0.025" SS upper & lower (0.016x0.022" SS in a 0.018" slot) · 0.002–0.003" slot slop minimizes friction · canine-to-canine power chain consolidates residual spaces ≈60 g per lateral · vertical control maintained · two-step retraction variation uses round SS first.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '12': { distal: 0 },
        '22': { distal: 0 }
      },
      auxiliaries: [
        { type: 'powerChain', anchors: ['13', '12', '11', '21', '22', '23'], color: '#5899c4' }
      ],
      forceVectors: SLIDING_VECTORS
    },
    {
      id: 'step7-major-torque',
      name: 'Step 7 — 0.021x0.025" TMA Major Torque & Coordination',
      timeframe: 'Months 10–12',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'overjet',
      description:
        'Rung seven maximizes engagement. A 0.021x0.025" TMA (0.017x0.025" SS or TMA in a 0.018" slot) leaves only ~0.001" of slop, so the slot walls grip nearly the full cross-section and the complete third-order torsional couple is expressed: the last degrees of incisor torque resolve to the prescription and every root lands parallel. TMA sits between NiTi and steel in stiffness, which is exactly why it can deliver this near-full engagement without the crushing force steel would generate — and why it also accepts the first-, second- and third-order artistic detailing bends of loop mechanics.',
      mechanicsNote:
        '0.021x0.025" TMA upper & lower (0.017x0.025" SS or TMA in a 0.018" slot) · ~0.001" slop = maximum slot engagement · complete third-order torsional couple ≈130 g · full torque and root parallelism · accepts artistic detailing bends without excessive force.',
      wires: {
        upper: { alloy: 'tma', size: '0.021x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'tma', size: '0.021x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { torque: 0 },
        '21': { torque: 0 },
        '12': { torque: 0 },
        '22': { torque: 0 }
      },
      auxiliaries: [],
      forceVectors: FULL_TORQUE_COUPLE
    },
    {
      id: 'step8-detailing-settling',
      name: 'Step 8 — 0.018" SS Round Detailing & Occlusal Settling',
      timeframe: 'Months 12–14',
      duration: 4.6,
      easing: 'easeOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The last rung drops the rigidity on purpose. A round 0.018" SS finishing wire (0.016" SS in a 0.018" slot) carries only detailing adjustments while bilateral vertical settling elastics from the upper to the lower canines let the posterior teeth erupt into tight intercuspation before debond. The ladder ends where it began — with a light wire in the sequence — because the final occlusion is settled into place, not forced.',
      mechanicsNote:
        '0.018" SS round upper & lower (0.016" SS in a 0.018" slot) · bilateral vertical settling elastics upper canine ↔ lower canine · posterior eruption into tight intercuspation · last torque/extrusion fractions resolve under a deliberately flexible round wire.',
      wires: {
        upper: { alloy: 'ss', size: '0.018"', profile: 'round', visible: true },
        lower: { alloy: 'ss', size: '0.018"', profile: 'round', visible: true }
      },
      teeth: {
        '11': { extrusion: 0 },
        '21': { extrusion: 0 },
        '31': { extrusion: 0 },
        '32': { extrusion: 0 },
        '41': { extrusion: 0 },
        '42': { extrusion: 0 },
        '16': { extrusion: 0.15 },
        '26': { extrusion: 0.15 },
        '36': { occlusal: 0.15 },
        '46': { occlusal: 0.15 }
      },
      auxiliaries: [
        {
          type: 'elastic',
          anchors: [
            { tooth: '13', site: 'bracketHook' },
            { tooth: '33', site: 'bracketHook' }
          ]
        },
        {
          type: 'elastic',
          anchors: [
            { tooth: '23', site: 'bracketHook' },
            { tooth: '43', site: 'bracketHook' }
          ]
        }
      ],
      forceVectors: []
    }
  ]
} satisfies Scenario;
