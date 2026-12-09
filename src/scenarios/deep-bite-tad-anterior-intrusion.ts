/**
 * Angle Class I Deep Overbite with Protruded Maxillary Incisors — Bilateral TAD Anterior
 * Intrusion + 6-to-6 Retraction Chain.
 *
 * Presenting problem (4.3 mm deep overbite):
 *  - Maxillary incisors protruded ~1.5 mm and proclined (+10°) — not overerupted, so the
 *    brackets sit at their normal mid-crown height instead of erupting out of the gingiva
 *  - Mandibular incisors overerupted 1.3 mm on a retruded Curve of Spee
 *    (premolars 0.9 mm, first molars 0.5 mm below the plane)
 *  - Mild lateral incisor rotations
 *
 * Clinic mechanics (the described protocol):
 *  1. Two titanium mini-implants placed INTERRADICULARLY between the lateral and canine roots
 *     (UR2/UR3 and UL2/UL3), ~7.5 mm apical to the CEJ on the buccal aspect.
 *  2. A power chain runs from each TAD head to the ARCHWIRE (not the bracket) at the midpoint
 *     of the central-lateral incisor span (U1/U2 embrasure). The resultant pull has:
 *       A. an upward (intrusive) component   — ≈62 g of the 80 g chain tension
 *       B. a backward (distal) component     — ≈44 g, because the TAD sits one lateral-tooth
 *          width distally to the wire attachment point (≈39° off vertical in this geometry),
 *          plus a ≈25 g palatal component that pulls the protruded crowns into the arch.
 *  3. A continuous 6-to-6 elastomeric power chain threaded over every bracket takes the place
 *     of the figure-8 ligature: it consolidates the arch, resists labial flaring from the
 *     intrusive pull, and adds a light continuous retractive force that reduces the incisor
 *     protrusion as the segment intrudes.
 *  4. Archwire progression 0.014" NiTi → 0.016" NiTi → 0.016x0.022" NiTi → 0.019x0.025" SS,
 *     with a 0.017x0.025" TMA reverse Curve-of-Spee lower wire, then passive finishing.
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/** First molar to first molar — the 6-to-6 retraction / consolidation power chain. */
const UPPER_ARCH_6_TO_6 = ['16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26'];

export default {
  meta: {
    id: 'deep-bite-tad-anterior-intrusion',
    title: 'Deep Bite — TAD Intrusion + 6-to-6 Retraction',
    subtitle: 'Protruded U1s · 2 × U2/U3 Mini-Implants · Chain to the Wire at U1/U2 · 6-to-6 Chain',
    classification: 'Angle Class I — Protruded Incisors & Deep Overbite (4.3 mm)',
    category: 'Deep Bite & Vertical Control',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class I deep bite (4.3 mm overbite) with ~1.5 mm protruded, proclined maxillary incisors and a retruded lower Curve of Spee. Treated with two interradicular mini-implants between the upper lateral and canine roots whose chains hook onto the archwire at the central–lateral embrasure (~62 g up + ~44 g back + ~25 g palatal per side), while a continuous 6-to-6 power chain over every bracket consolidates the arch, resists flaring and retracts the protruded incisors.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Protruded, proclined maxillary incisors — normal vertical height, so the brackets
      // sit at the mid-crown FA point instead of riding up onto the gingiva
      '11': { extrusion: 0.8, buccal: 1.5, torque: 10 },
      '21': { extrusion: 0.8, buccal: 1.5, torque: 9 },
      '12': { extrusion: 0.6, buccal: 1.0, torque: 7, rotation: 6 },
      '22': { extrusion: 0.6, buccal: 1.0, torque: 7, rotation: 6 },
      '13': { extrusion: 0.2, buccal: 0.3, torque: 2 },
      '23': { extrusion: 0.2, buccal: 0.3, torque: 2 },

      // Overerupted mandibular incisors sitting on a retruded Curve of Spee
      '41': { extrusion: 1.3, torque: -3 },
      '31': { extrusion: 1.3, torque: -2 },
      '42': { extrusion: 1.2, rotation: 5 },
      '32': { extrusion: 1.2, rotation: 5 },
      '44': { intrusion: 0.9 },
      '45': { intrusion: 0.9 },
      '34': { intrusion: 0.9 },
      '35': { intrusion: 0.9 },
      '46': { intrusion: 0.5 },
      '36': { intrusion: 0.5 }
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
      id: 'presenting',
      name: 'Initial Deep Bite',
      timeframe: 'Month 0',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Presenting Angle Class I malocclusion with a 4.3 mm deep overbite: the maxillary incisors are protruded ~1.5 mm and proclined +10° rather than overerupted, while the mandibular incisors are overerupted 1.3 mm on a retruded Curve of Spee. The overlap hides most of the lower incisor crowns, but the upper brackets still sit at their normal mid-crown height.',
      mechanicsNote:
        'Diagnosis only — 0.022" edgewise appliances with 0.014" NiTi initial archwires; no active auxiliaries.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'leveling',
      name: 'Leveling & Initial Alignment',
      timeframe: 'Months 1–4',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Superelastic NiTi levels both arches and derotates the laterals; the overbite and the ~1.5 mm incisor protrusion are essentially unchanged because leveling alone neither intrudes a segment nor retracts protruded incisors.',
      mechanicsNote:
        '0.016" NiTi upper & lower · derotation of 12/22 and 32/42 · no vertical or retraction mechanics yet.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '11': { extrusion: 0.75, buccal: 1.4, torque: 9 },
        '21': { extrusion: 0.75, buccal: 1.4, torque: 8 },
        '12': { extrusion: 0.55, buccal: 0.9, torque: 6, rotation: 2 },
        '22': { extrusion: 0.55, buccal: 0.9, torque: 6, rotation: 2 },
        '41': { extrusion: 1.25, torque: -3 },
        '31': { extrusion: 1.25, torque: -2 },
        '42': { extrusion: 1.15, rotation: 1 },
        '32': { extrusion: 1.15, rotation: 1 },
        '44': { intrusion: 0.8 },
        '45': { intrusion: 0.8 },
        '34': { intrusion: 0.8 },
        '35': { intrusion: 0.8 },
        '46': { intrusion: 0.45 },
        '36': { intrusion: 0.45 }
      },
      auxiliaries: []
    },
    {
      id: 'tad-intrusion-1',
      name: 'TAD Intrusion + Retraction — Phase 1',
      timeframe: 'Months 4–8',
      duration: 5.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Bilateral mini-implants are loaded. Each chain runs from the TAD head to the archwire at the central–lateral embrasure, so the pull is up (intrusive) and back (distal) — rose arrow = net 80 g along the chain, cyan = ≈62 g upward component (with the U1 center of resistance), violet = ≈44 g backward component; each TAD chain also draws the crowns ~25 g palatally, so the protruded segment retracts as it intrudes. The 6-to-6 power chain over every bracket replaces the figure-8 ligature: it consolidates the arch, resists the labial flaring moment and adds continuous retraction, with the torque uprighting from +10° to +5°.',
      mechanicsNote:
        '0.016x0.022" NiTi · 2 × interradicular TAD (U2/U3, 7.5 mm apical, 25° insertion) · 80 g power chain per side to the wire at U1/U2 · 6-to-6 retraction chain · ~0.45 mm incisor intrusion, ~0.75 mm retraction.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { extrusion: 0.35, buccal: 0.75, torque: 5, distal: 0.1 },
        '21': { extrusion: 0.35, buccal: 0.75, torque: 5, distal: 0.1 },
        '12': { extrusion: 0.3, buccal: 0.5, torque: 4, rotation: 0, distal: 0.05 },
        '22': { extrusion: 0.3, buccal: 0.5, torque: 4, rotation: 0, distal: 0.05 },
        '13': { extrusion: 0.2, buccal: 0.2, torque: 1, distal: 0.05 },
        '23': { extrusion: 0.2, buccal: 0.2, torque: 1, distal: 0.05 },
        '14': { mesial: 0.1 },
        '15': { mesial: 0.1 },
        '16': { mesial: 0.1 },
        '24': { mesial: 0.1 },
        '25': { mesial: 0.1 },
        '26': { mesial: 0.1 },
        '41': { extrusion: 1.1 },
        '31': { extrusion: 1.1 },
        '42': { extrusion: 1.05, rotation: 0 },
        '32': { extrusion: 1.05, rotation: 0 },
        '44': { intrusion: 0.6 },
        '45': { intrusion: 0.6 },
        '34': { intrusion: 0.6 },
        '35': { intrusion: 0.6 },
        '46': { intrusion: 0.35 },
        '36': { intrusion: 0.35 }
      },
      auxiliaries: [
        {
          type: 'tad',
          id: 'tad-ur12-13',
          betweenTeeth: ['12', '13'],
          side: 'buccal',
          apicalOffset: 7.5,
          buccalOffset: 1.2,
          length: 8.0,
          diameter: 1.6,
          insertionAngle: 25
        },
        {
          type: 'tad',
          id: 'tad-ul22-23',
          betweenTeeth: ['22', '23'],
          side: 'buccal',
          apicalOffset: 7.5,
          buccalOffset: 1.2,
          length: 8.0,
          diameter: 1.6,
          insertionAngle: 25
        },
        {
          type: 'powerChain',
          anchors: [
            { tad: 'tad-ur12-13' },
            { wireBetween: ['11', '12'], t: 0.5, arch: 'upper' }
          ],
          color: '#6ba3be'
        },
        {
          type: 'powerChain',
          anchors: [
            { tad: 'tad-ul22-23' },
            { wireBetween: ['21', '22'], t: 0.5, arch: 'upper' }
          ],
          color: '#6ba3be'
        },
        {
          type: 'powerChain',
          anchors: UPPER_ARCH_6_TO_6,
          color: '#c3d3e0'
        }
      ],
      forceVectors: [
        {
          origin: { wireBetween: ['11', '12'], t: 0.5, arch: 'upper' },
          to: { tad: 'tad-ur12-13' },
          grams: 80,
          color: '#f43f5e'
        },
        {
          origin: { wireBetween: ['21', '22'], t: 0.5, arch: 'upper' },
          to: { tad: 'tad-ul22-23' },
          grams: 80,
          color: '#f43f5e'
        },
        {
          origin: { tooth: '11', site: 'slot' },
          direction: 'intrusion',
          grams: 62,
          showCR: true,
          color: '#22d3ee'
        },
        {
          origin: { tooth: '11', site: 'slot' },
          direction: 'distal',
          grams: 44,
          color: '#a78bfa'
        }
      ]
    },
    {
      id: 'tad-intrusion-2',
      name: 'Intrusion + Torque Control — Phase 2',
      timeframe: 'Months 8–12',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'rightBuccal',
      description:
        'The working archwires go rectangular and the remaining intrusion plus retraction are completed. The 6-to-6 chain keeps the segment consolidated while the incisor torque uprights from +5° to +1°, so the "upward + backward" pull finishes as true intrusion with controlled retraction, not flaring. The lower arch levels on a reverse Curve-of-Spee TMA wire.',
      mechanicsNote:
        '0.019x0.025" SS upper · 0.017x0.025" TMA lower with 1.6 mm reverse Curve of Spee · TADs and 80 g chains retained · 6-to-6 retraction chain retained · ~0.25 mm additional intrusion, ~0.5 mm retraction.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: {
          alloy: 'tma',
          size: '0.017x0.025"',
          profile: 'rectangular',
          reverseCurveOfSpee: 1.6,
          visible: true
        }
      },
      teeth: {
        '11': { extrusion: 0.1, buccal: 0.25, torque: 1, distal: 0.2 },
        '21': { extrusion: 0.1, buccal: 0.25, torque: 1, distal: 0.2 },
        '12': { extrusion: 0.05, buccal: 0.2, torque: 1, distal: 0.15 },
        '22': { extrusion: 0.05, buccal: 0.2, torque: 1, distal: 0.15 },
        '13': { extrusion: 0.1, buccal: 0.1, torque: 0, distal: 0.1 },
        '23': { extrusion: 0.1, buccal: 0.1, torque: 0, distal: 0.1 },
        '14': { mesial: 0.2 },
        '15': { mesial: 0.2 },
        '16': { mesial: 0.2 },
        '24': { mesial: 0.2 },
        '25': { mesial: 0.2 },
        '26': { mesial: 0.2 },
        '41': { extrusion: 0.4, torque: -1 },
        '31': { extrusion: 0.4, torque: -1 },
        '42': { extrusion: 0.35, torque: -1 },
        '32': { extrusion: 0.35, torque: -1 },
        '44': { intrusion: 0.25 },
        '45': { intrusion: 0.25 },
        '34': { intrusion: 0.25 },
        '35': { intrusion: 0.25 },
        '46': { intrusion: 0.15 },
        '36': { intrusion: 0.15 }
      },
      auxiliaries: [
        {
          type: 'tad',
          id: 'tad-ur12-13',
          betweenTeeth: ['12', '13'],
          side: 'buccal',
          apicalOffset: 7.5,
          buccalOffset: 1.2,
          length: 8.0,
          diameter: 1.6,
          insertionAngle: 25
        },
        {
          type: 'tad',
          id: 'tad-ul22-23',
          betweenTeeth: ['22', '23'],
          side: 'buccal',
          apicalOffset: 7.5,
          buccalOffset: 1.2,
          length: 8.0,
          diameter: 1.6,
          insertionAngle: 25
        },
        {
          type: 'powerChain',
          anchors: [
            { tad: 'tad-ur12-13' },
            { wireBetween: ['11', '12'], t: 0.5, arch: 'upper' }
          ],
          color: '#6ba3be'
        },
        {
          type: 'powerChain',
          anchors: [
            { tad: 'tad-ul22-23' },
            { wireBetween: ['21', '22'], t: 0.5, arch: 'upper' }
          ],
          color: '#6ba3be'
        },
        {
          type: 'powerChain',
          anchors: UPPER_ARCH_6_TO_6,
          color: '#c3d3e0'
        }
      ],
      forceVectors: [
        {
          origin: { wireBetween: ['11', '12'], t: 0.5, arch: 'upper' },
          to: { tad: 'tad-ur12-13' },
          grams: 80,
          color: '#f43f5e'
        },
        {
          origin: { wireBetween: ['21', '22'], t: 0.5, arch: 'upper' },
          to: { tad: 'tad-ul22-23' },
          grams: 80,
          color: '#f43f5e'
        }
      ]
    },
    {
      id: 'finishing',
      name: 'TAD Removal & Finishing',
      timeframe: 'Months 12–15',
      duration: 3.8,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      description:
        'Overbite is now ~2.3 mm and the incisor protrusion is resolved. The mini-implants and both chain sets are removed; a passive rectangular wire lets the segment settle with ideal incisor inclination and coincident midlines.',
      mechanicsNote:
        '0.019x0.025" SS upper & lower passive finishing wires · all TADs and auxiliaries removed · final overbite 2.3 mm, ideal torque.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { extrusion: 0, buccal: 0.05, torque: 0, distal: 0.3 },
        '21': { extrusion: 0, buccal: 0.05, torque: 0, distal: 0.3 },
        '12': { extrusion: 0, buccal: 0.05, torque: 0, distal: 0.25 },
        '22': { extrusion: 0, buccal: 0.05, torque: 0, distal: 0.25 },
        '13': { extrusion: 0.1, buccal: 0, torque: 0, distal: 0.15 },
        '23': { extrusion: 0.1, buccal: 0, torque: 0, distal: 0.15 },
        '14': { mesial: 0.25 },
        '15': { mesial: 0.25 },
        '16': { mesial: 0.25 },
        '24': { mesial: 0.25 },
        '25': { mesial: 0.25 },
        '26': { mesial: 0.25 },
        '41': { extrusion: 0.1, torque: 0 },
        '31': { extrusion: 0.1, torque: 0 },
        '42': { extrusion: 0.05, torque: 0 },
        '32': { extrusion: 0.05, torque: 0 },
        '44': { intrusion: 0.05 },
        '45': { intrusion: 0.05 },
        '34': { intrusion: 0.05 },
        '35': { intrusion: 0.05 },
        '46': { intrusion: 0.05 },
        '36': { intrusion: 0.05 }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
