/**
 * "The Gold Chain Trick" — palatally impacted maxillary right canine (13).
 *
 * Presenting problem:
 *  - 13 lies ~6 mm above the occlusal plane and ~6 mm palatal to the arch, rotated 60° +
 *    and tipped palatally, with no bracket and ~1.9 mm of space loss between 12 and 14.
 *
 * Treatment pathway:
 *  1. Initial presentation           — 0.014" NiTi bypassing 13 · TPA molar anchorage
 *  2. Open the space                 — 0.016" NiTi + NiTi open coil between 12 and 14 (~7 mm)
 *  3. Surgical exposure              — palatal eyelet bonded to 13 + 18k gold chain to a palatal mini-implant
 *  4. Traction descent               — gold chain brings 13 down and buccally along an arc
 *  5. Buccal rescue                  — NiTi closed coil from a buccal mini-implant pulls 13 over the wire
 *  6. Bracket & engage               — 13 bonded, open coil out, 0.014" NiTi full engagement
 *  7. Finishing & detailing          — 0.019x0.025" SS + Warren torquing spring on 13
 *  8. Ideal Class I finish           — bonded 13–23 Twistflex retainer
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'impacted-canine-rescue',
    title: 'Impacted Canine Rescue — The Gold Chain Trick',
    subtitle: 'Palatal 13 · Surgical Eyelet + 18k Gold Chain · Open-Coil Space Creation · Mini-Implant Coil Traction',
    classification: 'Angle Class I with Palatally Impacted Maxillary Canine',
    category: 'Impaction & Eruption Mechanics',
    defaultCamera: 'upperOcclusal',
    summary:
      'A palatally impacted maxillary right canine sits ~6 mm high and ~6 mm palatal to the arch line, rotated 60° with the 12–14 space partially collapsed. The case is rescued with the classic gold-chain technique: an open coil regains ~7 mm of space, a surgically bonded palatal eyelet is tied to a palatal mini-implant with an 18k surgical gold chain, and the canine is walked down into the arch. Once it hangs just palatal to the archwire, a buccal button and a NiTi closed coil to a buccal mini-implant pull it bodily over the wire and derotate it, after which 13 is bonded, engaged on 0.014" NiTi, finished on 0.019x0.025" SS with a Warren torquing spring, and retained with a bonded 13–23 retainer.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Palatally impacted 13 — high, palatal, mesially rotated and palatally tipped.
      // No bracket: the tooth is completely unerupted until surgical exposure.
      '13': {
        palatal: 5.8,
        intrusion: 6.4,
        tip: 24,
        torque: -22,
        rotation: 62,
        bracket: false
      },
      // Space loss into the canine site: 12 drifted distally + labially, 14 drifted mesially
      '12': { distal: 1.0, buccal: 0.6, rotation: 10, tip: 3 },
      '14': { mesial: 0.9, rotation: -6 },
      '11': { distal: 0.2, rotation: 4 },
      '22': { buccal: 0.2, rotation: 5 },
      // Mild mandibular anterior irregularity so the lower arch reads as a real dentition
      '42': { rotation: -6, lingual: 0.2 },
      '32': { rotation: 5 },
      '33': { mesial: 0.25 },
      '43': { mesial: 0.2 }
    },

    wires: {
      upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
    },

    auxiliaries: [{ type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' }]
  },

  stages: [
    {
      id: 'initial',
      name: 'Initial Presentation',
      timeframe: 'Month 0',
      duration: 2.8,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Palatally impacted upper right canine: the crown lies 6.4 mm above the occlusal plane and 5.8 mm palatal to the arch, rotated 62° with the cusp tipped palatally. The 12–14 space has collapsed to ~7 mm minus the canine width, and the lateral incisor is displaced labially.',
      mechanicsNote:
        'Diagnosis & bonding: 0.022" pre-adjusted edgewise appliances 17–27 and 37–47, 13 deliberately unbracketed · 0.014" NiTi bypassing 13 · transpalatal arch for molar anchorage.',
      teeth: {},
      auxiliaries: [{ type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' }]
    },
    {
      id: 'open-space',
      name: 'Open the Space',
      timeframe: 'Months 1–6',
      duration: 4.4,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'A NiTi open-coil spring threaded over the archwire between 12 and 14 pushes the lateral incisor mesially and the first premolar distally, regaining the full 7.7 mm needed for the canine while the TPA holds the molars back.',
      mechanicsNote:
        '0.016" NiTi · 90 g NiTi open coil 12 ↔ 14 (≈7 mm activation) · TPA molar anchorage · reciprocal 90 g on 12 mesially / 14 distally.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { distal: -0.05, buccal: 0.15, rotation: 0, tip: 0 },
        '14': { mesial: -0.35, rotation: 0 }
      },
      auxiliaries: [
        { type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' },
        { type: 'openingCoil', between: ['12', '14'], alloy: 'niti', turns: 15, grams: 90, coilRadius: 0.66 }
      ],
      forceVectors: [
        { origin: { tooth: '12', site: 'slot' }, direction: 'mesial', grams: 90, color: '#38bdf8' },
        { origin: { tooth: '14', site: 'slot' }, direction: 'distal', grams: 90, color: '#f59e0b' }
      ]
    },
    {
      id: 'exposure',
      name: 'Surgical Exposure & Gold Chain',
      timeframe: 'Month 7',
      duration: 3.2,
      easing: 'easeOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The impacted canine is surgically exposed on the palatal aspect. A low-profile surgical eyelet is bonded to the palatal crown and an 18k surgical gold chain runs across the vault to a mini-implant placed palatally between 14 and 15 — the traction vector points distally, occlusally and into the arch.',
      mechanicsNote:
        'Palatal surgical eyelet on 13 · 18k gold chain tied to a palatal mini-implant between 14 and 15 (~60 g) · open coil maintains the regained space.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '13': { palatal: 5.7, intrusion: 6.3, tip: 23, torque: -21, rotation: 60 }
      },
      auxiliaries: [
        { type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' },
        { type: 'openingCoil', between: ['12', '14'], alloy: 'niti', turns: 15, grams: 90, coilRadius: 0.66 },
        { type: 'button', id: 'eyelet-13', tooth: '13', surface: 'palatal', style: 'eyelet', vRatio: 0.58 },
        {
          type: 'tad',
          id: 'tad-pal-rt',
          betweenTeeth: ['14', '15'],
          arch: 'upper',
          side: 'palatal',
          apicalOffset: 2.0,
          buccalOffset: 0.4,
          length: 7.0,
          diameter: 1.6
        },
        {
          type: 'tractionChain',
          from: { aux: 'eyelet-13' },
          to: { tad: 'tad-pal-rt' },
          alloy: 'gold',
          linkLength: 1.6
        }
      ],
      forceVectors: [
        { origin: { aux: 'eyelet-13' }, to: { tad: 'tad-pal-rt' }, grams: 60, showCR: true, color: '#22d3ee' }
      ]
    },
    {
      id: 'traction',
      name: 'Traction Descent',
      timeframe: 'Months 8–13',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The gold chain is shortened at each visit and the canine travels along an arc — 3.3 mm occlusally, 2.2 mm buccally and 22° of derotation. Keeping the pull occlusal to the tooth\'s center of resistance is what turns a crown-first tip into a controlled eruption path.',
      mechanicsNote:
        'Gold chain reactivated to ~60 g every 4 weeks and re-tied to the palatal mini-implant · open coil still protecting the 12–14 space.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '13': { palatal: 3.5, intrusion: 3.0, tip: 15, torque: -13, rotation: 38 }
      },
      auxiliaries: [
        { type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' },
        { type: 'openingCoil', between: ['12', '14'], alloy: 'niti', turns: 15, grams: 90, coilRadius: 0.66 },
        { type: 'button', id: 'eyelet-13', tooth: '13', surface: 'palatal', style: 'eyelet', vRatio: 0.58 },
        {
          type: 'tad',
          id: 'tad-pal-rt',
          betweenTeeth: ['14', '15'],
          arch: 'upper',
          side: 'palatal',
          apicalOffset: 2.0,
          buccalOffset: 0.4,
          length: 7.0,
          diameter: 1.6
        },
        {
          type: 'tractionChain',
          from: { aux: 'eyelet-13' },
          to: { tad: 'tad-pal-rt' },
          alloy: 'gold',
          linkLength: 1.6
        }
      ],
      forceVectors: [
        { origin: { aux: 'eyelet-13' }, to: { tad: 'tad-pal-rt' }, grams: 60, showCR: true, color: '#22d3ee' }
      ]
    },
    {
      id: 'buccal-traction',
      name: 'Buccal Rescue — Coil Traction',
      timeframe: 'Months 14–18',
      duration: 4.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The canine now hangs just palatal to the arch, still rotated 18° and tipped palatally — the hardest part. A button is bonded to its buccal face and a NiTi closed-coil spring is stretched to a buccal mini-implant between 14 and 15, pulling the crown straight over the archwire without loading the other teeth.',
      mechanicsNote:
        'Buccal button on 13 · interradicular mini-implant 14–15 (buccal, just apical to the archwire) · NiTi closed coil, ~80 g continuous buccal + occlusal vector · gold chain retired.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '13': { palatal: 1.6, intrusion: 1.25, tip: 7, torque: -5, rotation: 18 }
      },
      auxiliaries: [
        { type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' },
        { type: 'button', id: 'btn-13-buccal', tooth: '13', surface: 'buccal', style: 'button', vRatio: 0.6 },
        {
          type: 'tad',
          id: 'tad-buc-rt',
          betweenTeeth: ['14', '15'],
          arch: 'upper',
          side: 'buccal',
          apicalOffset: 1.2,
          buccalOffset: 1.7,
          length: 8.0,
          diameter: 1.6
        },
        {
          type: 'closingCoil',
          from: { tad: 'tad-buc-rt' },
          to: { aux: 'btn-13-buccal' },
          alloy: 'niti',
          turns: 13,
          grams: 80,
          coilRadius: 0.74,
          wireRadius: 0.16
        }
      ],
      forceVectors: [
        { origin: { aux: 'btn-13-buccal' }, to: { tad: 'tad-buc-rt' }, grams: 80, showCR: true, color: '#22d3ee' }
      ]
    },
    {
      id: 'engage',
      name: 'Bracket & Engage',
      timeframe: 'Months 19–22',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The canine is erupted to the occlusal plane, so the coil, button and eyelet all come off and a twin bracket is bonded. A fresh 0.014" NiTi seats 13 into the arch for the first time; the rotation wedge on the distal tie-wing unwinds the last 4° of mesial-out rotation.',
      mechanicsNote:
        '13 bonded · 0.014" NiTi full 7-to-7 engagement · elastomeric rotation wedge on the 13 distal wing · coil, button and eyelet removed.',
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '13': { palatal: 0.45, intrusion: 0.35, tip: 2, torque: -1.5, rotation: 4, bracket: true },
        '12': { distal: 0, buccal: 0.05, rotation: 2, tip: 0 },
        '14': { mesial: 0, rotation: 0 }
      },
      auxiliaries: [
        { type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' },
        { type: 'rotationWedge', tooth: '13', side: 'distal', thickness: 0.85, color: '#5da7d1' }
      ]
    },
    {
      id: 'finishing',
      name: 'Finishing & Detailing',
      timeframe: 'Months 23–26',
      duration: 3.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Working stainless steel wires and a Warren torquing spring deliver the final palatal root torque on the rescued canine, bringing its root into parallel with the premolars and settling the canine guidance.',
      mechanicsNote:
        '0.019x0.025" SS · Warren torquing spring on 13 (palatal root torque, CoR = crown) · TPA removed.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '13': { palatal: 0, intrusion: 0, tip: 0, torque: 0, rotation: 0, centerOfRotation: 'crown', bracket: true },
        '12': { buccal: 0, rotation: 0, tip: 0 },
        '14': { rotation: 0 },
        '11': { rotation: 0 },
        '22': { rotation: 0 }
      },
      auxiliaries: [{ type: 'torquingSpring', tooth: '13', style: 'warren', direction: 'palatalRoot' }]
    },
    {
      id: 'finish',
      name: 'Ideal Class I Finish & Retention',
      timeframe: 'Month 27',
      duration: 3.6,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Fully erupted canine with a parallel root, ideal canine guidance and Class I interdigitation. Appliances are removed and a bonded 13–23 braided Twistflex retainer secures the rescued canine for life.',
      mechanicsNote: 'Debond · 0.019x0.025" SS settle wire · bonded 13–23 Twistflex retainer.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '13': { bracket: true }
      },
      auxiliaries: [
        { type: 'fixedRetainer', arch: 'upper', teeth: ['13', '12', '11', '21', '22', '23'], style: 'braided', vRatio: 0.58 }
      ]
    }
  ]
} satisfies Scenario;
