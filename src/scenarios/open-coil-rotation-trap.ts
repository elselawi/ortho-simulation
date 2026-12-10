/**
 * "The Rotation Trap" — an open coil that opens space but spins the teeth it touches.
 *
 * Teaching case:
 *  - A palatally blocked-out upper right lateral incisor needs ~6.35 mm of space but only ~4.1 mm
 *    is available between the central incisor and the canine: the central has drifted 0.8 mm
 *    distally (opening a midline diastema) and the canine has drifted 1.45 mm mesially into the
 *    lateral's site — 2.25 mm of space loss.
 *  - An open coil between the central and the canine is the obvious space-opening tool. On a light
 *    0.016" round NiTi wire ligated with elastomeric O-rings, the coil's 80 g force is delivered
 *    at the labial bracket while the O-ring stretches and the round wire flexes. The abutment
 *    crowns spin instead of translating: the central rotates disto-out and the canine mesio-out,
 *    and only 0.8 mm of extra space is gained.
 *  - Rigid 0.010" steel O-ties on the same 0.016" NiTi remove the O-ring slack but still leave
 *    residual rotation, because the light round wire — not the ligature — is the weak link.
 *    Something has to be replaced, and it is the wire.
 *  - The correct combination is to replace the base wire with 0.019x0.025" SS (stiff, rectangular,
 *    fills the slot) plus 0.010" steel O-ties on the coil abutments and the anchorage segment and a
 *    controlled 60 g coil reactivated ~1 mm every 4 weeks. No palatal appliance is needed: the
 *    rectangular wire and the ties splint the posterior segment on their own. That coil force now
 *    translates the central and the canine along the arch: rotations resolve to zero and the
 *    lateral's space opens to a full 6.35 mm with parallel walls.
 *
 * Treatment pathway:
 *  1. Initial presentation                  — 0.014" NiTi, lateral unbracketed, 0.8 mm midline diastema
 *  2. The open-coil trap                    — 0.016" NiTi + 80 g coil + elastomeric O-rings
 *  3. Steel O-ties on the light wire        — rigid 0.010" ties, but 0.016" round NiTi still flexes
 *  4. SS base wire + rigid ligation         — 0.019x0.025" SS + steel O-ties, space opened correctly
 *  5. Bond & align the lateral              — 0.014" NiTi, lateral labialized 2.45 mm and derotated
 *  6. Finishing & root torque               — 0.019x0.025" SS + Warren spring on the lateral
 *  7. Ideal Class I finish & retention      — passive SS + bonded canine-to-canine retainer
 */

import type { OpeningCoilSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/** The 80 g coil force used in the two failed/partial attempts. */
const TRAP_COIL: OpeningCoilSpec = {
  type: 'openingCoil',
  between: ['11', '13'],
  alloy: 'niti',
  turns: 18,
  grams: 80,
  coilRadius: 0.62,
  wireRadius: 0.14
};

/** The controlled 60 g coil used once the base wire and ligation are rigid. */
const CONTROLLED_COIL: OpeningCoilSpec = {
  ...TRAP_COIL,
  grams: 60
};

export default {
  meta: {
    id: 'open-coil-rotation-trap',
    title: 'Open-Coil Rotation Trap — Blocked-Out Lateral Incisor',
    subtitle:
      'Coil-induced rotation of the central and canine · steel O-ties vs. elastomeric O-rings · 0.016" NiTi vs. 0.019x0.025" SS base wire',
    classification: 'Angle Class I with Maxillary Crowding & Palatally Blocked-Out Lateral Incisor',
    category: 'Crowding & Space Opening',
    defaultCamera: 'upperOcclusal',
    summary:
      'Angle Class I with a palatally blocked-out upper right lateral incisor. Only ~4.1 mm of the 6.35 mm it needs is available between the central incisor and the canine: the central has drifted 0.8 mm distally into a midline diastema and the canine has drifted 1.45 mm mesially, a combined 2.25 mm space loss. A NiTi open coil between the central and the canine on a light 0.016" round NiTi wire with elastomeric O-rings gains only 0.8 mm and spins both teeth it touches — the central disto-out, the canine mesio-out — because the O-ring is a compliant link and the round wire flexes. Steel O-ties on the same light wire remove the O-ring slack but leave residual rotation, proving the ligature was never the weak link: the 0.016" NiTi itself has to be replaced. Swapping in a 0.019x0.025" SS base wire with 0.010" steel O-ties and a controlled 60 g coil — no palatal appliance required — turns the same coil force into translation: rotations resolve to zero and the space opens to a full 6.35 mm with parallel walls, after which the lateral is bonded, aligned, finished and retained.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid',
      // Colored elastomeric O-rings make the 'before' visually obvious: in the two steel-tie
      // stages the O-rings on 11/13 disappear under 0.010" SS steel O-ties.
      ligatureColor: '#2563eb'
    },

    teeth: {
      // Palatally blocked-out 12 — 2.6 mm palatal, 30° rotated, slightly intruded and tucked
      // behind the arch with no bracket (it cannot be bonded until the space is opened).
      '12': { palatal: 2.6, intrusion: 0.8, rotation: -30, tip: 6, torque: -8, bracket: false },

      // Right anterior space loss: 11 has drifted distally (0.8 mm midline diastema) and 13 has
      // drifted mesially into the 12 site; both start with only mild rotation.
      '11': { distal: 0.8, buccal: 0.2, rotation: -8, tip: 2 },
      '13': { mesial: 1.45, buccal: 0.9, rotation: 10, tip: 4 },
      '14': { mesial: 1.0, buccal: 0.15, rotation: -4 },
      '15': { mesial: 0.6, rotation: -2 },
      '16': { mesial: 0.2 },
      '17': { mesial: 0.1 },

      // Mild left-side irregularity and lower anterior crowding so the case reads as real.
      '21': { buccal: 0.1, rotation: 4, tip: 1 },
      '22': { buccal: 0.2, rotation: 6 },
      '23': { mesial: 0.2, buccal: 0.15, tip: 3 },
      '24': { rotation: -3 },
      '25': { mesial: 0.1 },
      '41': { rotation: 4 },
      '42': { lingual: 0.15, rotation: -6 },
      '31': { rotation: -3 },
      '32': { rotation: 5 },
      '33': { mesial: 0.2 },
      '43': { mesial: 0.2 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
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
      name: 'Initial Presentation',
      timeframe: 'Month 0',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Angle Class I crowding with a palatally blocked-out upper right lateral incisor: the lateral sits 2.6 mm palatal to the arch, rotated 30°, and only ~4.1 mm of the 6.35 mm it needs is available between the central incisor and the canine. The centrals show a 0.8 mm midline diastema left by the collapsed right anterior segment, and the canine has drifted 1.45 mm mesially into the lateral site.',
      mechanicsNote:
        'Diagnosis & bonding: 0.022" edgewise appliances, the lateral deliberately unbracketed · 0.014" NiTi initial archwires · no active coil yet.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'coil-trap',
      name: 'The Open-Coil Trap',
      timeframe: 'Months 1–4',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A NiTi open coil is squeezed between the central and the canine brackets on a light 0.016" round NiTi wire and secured with elastomeric O-rings only. The coil gains just 0.8 mm of extra space, but both teeth it touches spin: the central incisor rotates to 23° disto-out and the canine to 27° mesio-out (15° and 17° of new rotation) as the 80 g force is delivered at the labial bracket. The crowns rotate and tip rather than translate along the arch.',
      mechanicsNote:
        '0.016" NiTi · 80 g NiTi open coil central ↔ canine · elastomeric O-rings only · no rigid base wire. The O-ring is a compliant link and the round NiTi wire flexes, so the coil\u2019s eccentric bracket load spins both abutment teeth.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        // The coil pushes 11 mesially (crown tips mesially) and 13 distally (crown tips distally)
        // while the O-ring lets both brackets rotate around the round wire.
        '11': { distal: 0.45, buccal: 0.35, rotation: -23, tip: 5 },
        '13': { mesial: 1.0, buccal: 1.05, rotation: 27, tip: 0 },
        '14': { mesial: 0.9 },
        '15': { mesial: 0.55 },
        '16': { mesial: 0.18 },
        '12': { palatal: 2.75, intrusion: 0.8, rotation: -33, tip: 6, torque: -9 }
      },
      auxiliaries: [TRAP_COIL],
      forceVectors: [
        {
          origin: { tooth: '11', site: 'slot' },
          direction: 'mesial',
          grams: 80,
          showCR: true,
          color: '#f97316'
        },
        {
          origin: { tooth: '13', site: 'slot' },
          direction: 'distal',
          grams: 80,
          showCR: true,
          color: '#f97316'
        }
      ]
    },
    {
      id: 'steel-ties-light-wire',
      name: 'Steel O-Ties on the Light Wire — Half a Fix',
      timeframe: 'Months 4–6',
      duration: 3.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The O-rings are replaced with 0.010" steel O-ties on the central and the canine and the coil is reactivated. Rigid ligation removes the O-ring slack, so the crowns derotate to 14° and 16° and both shift slightly, but the 0.016" round NiTi still flexes under the coil couple: only 0.3 mm of new space is gained. The ligature is rigid now — the base wire is still too light and round to control rotation, so the next move is not another tie. The wire itself has to be replaced with stainless steel.',
      mechanicsNote:
        '0.016" NiTi · 0.010" steel O-ties on the central and the canine · 80 g open coil reactivated. The bracket–wire interface is rigid now, but 0.016" round NiTi has little stiffness and no rectangular slot engagement, so the wire — not the ligature — remains the weak link.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '11': { distal: 0.3, buccal: 0.3, rotation: -14, tip: 3.5 },
        '13': { mesial: 0.85, buccal: 1.0, rotation: 16, tip: 1.5 },
        '14': { mesial: 0.85 },
        '15': { mesial: 0.5 },
        '16': { mesial: 0.15 },
        '12': { palatal: 2.7, intrusion: 0.8, rotation: -32, tip: 6, torque: -8.5 }
      },
      auxiliaries: [
        TRAP_COIL,
        {
          type: 'ligatureWire',
          teeth: ['11', '13'],
          style: 'short',
          replaceElastomeric: true
        }
      ],
      forceVectors: [
        {
          origin: { tooth: '11', site: 'slot' },
          direction: 'mesial',
          grams: 80,
          showCR: true,
          color: '#f97316'
        },
        {
          origin: { tooth: '13', site: 'slot' },
          direction: 'distal',
          grams: 80,
          showCR: true,
          color: '#f97316'
        }
      ]
    },
    {
      id: 'rigid-space-opening',
      name: 'SS Base Wire + Rigid Ligation — Open It Correctly',
      timeframe: 'Months 6–9',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The base wire is replaced with 0.019x0.025" SS and the central, canine and both premolars are tied with 0.010" steel O-ties. The rectangular steel wire fills the slot and is far stiffer than 0.016" NiTi, so a controlled 60 g coil translates instead of spins: the central moves 0.3 mm mesially, the canine moves 0.85 mm distally, both rotations resolve to zero, and the lateral space opens to a full 6.35 mm with parallel walls. No palatal appliance is needed — the rectangular wire and the tied posterior segment provide the anchorage.',
      mechanicsNote:
        '0.019x0.025" SS base wire · 0.010" steel O-ties on the central, canine and first and second premolars · 60 g open coil central ↔ canine · reactivate ≈1 mm every 4 weeks. Heavy rectangular SS + rigid steel ties turn the coil\u2019s force into translation, not rotation.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { distal: 0, buccal: 0.2, rotation: 0, tip: 0 },
        '13': { mesial: 0, buccal: 0.85, rotation: 0, tip: 0 },
        '14': { mesial: 0.25, rotation: 0 },
        '15': { mesial: 0.2, rotation: 0 },
        '16': { mesial: 0.1 },
        '12': { palatal: 2.6, intrusion: 0.8, rotation: -30, tip: 6, torque: -8 }
      },
      auxiliaries: [
        CONTROLLED_COIL,
        {
          type: 'ligatureWire',
          teeth: ['11', '13', '14', '15'],
          style: 'short',
          replaceElastomeric: true
        }
      ],
      forceVectors: [
        {
          origin: { tooth: '11', site: 'slot' },
          direction: 'mesial',
          grams: 60,
          showCR: true,
          color: '#22d3ee'
        },
        {
          origin: { tooth: '13', site: 'slot' },
          direction: 'distal',
          grams: 60,
          showCR: true,
          color: '#22d3ee'
        }
      ]
    },
    {
      id: 'bond-align-12',
      name: 'Bond & Align the Lateral',
      timeframe: 'Months 9–13',
      duration: 4.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'With the space open and the abutment teeth derotated, the coil comes out, a twin bracket is bonded to the lateral incisor, and a 0.014" NiTi wire brings it 2.45 mm labially and derotates it 25° into the arch. Light continuous force is enough now: the space it needs is waiting for it.',
      mechanicsNote:
        'Coil removed · lateral bonded · 0.014" NiTi upper · light continuous labial/derotating wire force ≈40 g.',
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '12': {
          palatal: 0.15,
          intrusion: 0,
          rotation: -5,
          tip: 0,
          torque: 2,
          bracket: true
        }
      },
      auxiliaries: [],
      forceVectors: [
        {
          origin: { tooth: '12', site: 'slot' },
          direction: 'labial',
          grams: 40,
          showCR: true,
          color: '#22d3ee'
        }
      ]
    },
    {
      id: 'finishing',
      name: 'Finishing & Root Torque',
      timeframe: 'Months 13–16',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Working 0.019x0.025" SS wires and a Warren torquing spring on the lateral deliver the final root position and settle the contacts. The central and the canine remain derotated, and the opened space is fully occupied by the lateral.',
      mechanicsNote:
        '0.019x0.025" SS upper & lower · Warren torquing spring on the lateral incisor (palatal root torque, CoR = crown).',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '12': {
          palatal: 0,
          intrusion: 0,
          rotation: 0,
          tip: 0,
          torque: 0,
          centerOfRotation: 'crown',
          // Stage metadata is compiled per stage from the setup, so restate the bond in every
          // post-bond stage or the engine will unbond 12 (and hide its torquing spring).
          bracket: true
        },
        '11': { rotation: 0, tip: 0 },
        '13': { rotation: 0, tip: 0 },
        '14': { mesial: 0.2 },
        '15': { mesial: 0.2 },
        '16': { mesial: 0.1 }
      },
      auxiliaries: [
        { type: 'torquingSpring', tooth: '12', style: 'warren', direction: 'palatalRoot' }
      ]
    },
    {
      id: 'finish-retention',
      name: 'Ideal Class I Finish & Retention',
      timeframe: 'Month 17',
      duration: 3.4,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Full Angle Class I finish: the lateral seated in a 6.35 mm space with parallel contacts, the central and the canine upright and derotated, ideal overjet and overbite, and no residual coil-induced rotation. A bonded canine-to-canine braided retainer protects the derotated lateral against relapse.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025" SS · bonded braided Twistflex retainer from canine to canine.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '12': { bracket: true }
      },
      auxiliaries: [
        {
          type: 'fixedRetainer',
          arch: 'upper',
          teeth: ['13', '12', '11', '21', '22', '23'],
          style: 'braided',
          vRatio: 0.58
        }
      ]
    }
  ]
} satisfies Scenario;
