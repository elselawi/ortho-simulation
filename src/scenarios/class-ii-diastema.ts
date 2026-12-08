/**
 * Angle Class II Division 1 with a 2.5 mm maxillary midline diastema.
 *
 * Presenting problem:
 *  - Mandibular arch ~2.8 mm retruded (half- to three-quarter-cusp Class II)
 *  - Flared, spaced maxillary centrals (2.5 mm midline diastema) with increased overjet
 *
 * Treatment pathway:
 *  1. Initial presentation              — 0.014" NiTi bonded
 *  2. Leveling & alignment              — 0.014" NiTi (derotation / arch form)
 *  3. Archwire progression              — 0.016" NiTi (space begins to consolidate)
 *  4. Diastema closure + Class II       — 0.019x0.025" SS + U3–U3 power chain + bilateral Class II elastics
 *  5. Finishing & detailing             — 0.017x0.025" TMA (root parallelism) + settling triangles
 *  6. Ideal Class I finish              — passive 0.019x0.025" SS, all auxiliaries removed
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'class-ii-diastema',
    title: 'Angle Class II Division 1 — Midline Diastema',
    subtitle: '2.5 mm Diastema · 0.014" NiTi Leveling → SS Working Wire · Anterior Power Chain · Class II Elastics',
    classification: 'Angle Class II Division 1',
    category: 'Space Closure & AP Correction',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class II Division 1 with a 2.5 mm maxillary midline diastema and flared centrals. Treated with a full archwire sequence (0.014" → 0.016" NiTi, 0.019x0.025" SS, 0.017x0.025" TMA finishing), an anterior U3–U3 elastomeric power chain for diastema closure, and bilateral Class II elastics (U3 → L6) to correct the sagittal relationship.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Flared, spaced maxillary centrals — 1.25 mm distal each side = 2.5 mm midline diastema
      '11': { distal: 1.25, buccal: 1.9, torque: 12, tip: -6 },
      '21': { distal: 1.25, buccal: 1.6, torque: 10, tip: -5, rotation: 4 },
      // Rotated / labially displaced laterals crowding the diastema margins
      '12': { distal: 0.6, buccal: 1.3, torque: 8, rotation: 12 },
      '22': { distal: 0.5, buccal: 1.1, torque: 7, rotation: 14 },
      '13': { buccal: 0.7, tip: 5 },
      '23': { buccal: 0.6, tip: 6 },
      // Mild mandibular anterior irregularity
      '41': { mesial: 0.2, rotation: 6 },
      '31': { rotation: -5 }
    },

    // Mandibular arch retruded — half- to three-quarter-cusp Angle Class II
    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: -2.8, vertical: 0, transverse: 0 }
    },

    // Initial light round NiTi archwires
    wires: {
      upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'initial',
      name: 'Initial Malocclusion',
      timeframe: 'Month 0',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Class II Division 1 presentation: flared and spaced maxillary incisors with a 2.5 mm midline diastema, increased overjet, and a retruded mandibular arch.',
      mechanicsNote: 'Diagnosis & bonding: 0.022" pre-adjusted edgewise appliances with 0.014" NiTi initial archwires.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'leveling',
      name: 'Leveling & Alignment',
      timeframe: 'Months 1–4',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Superelastic 0.014" NiTi levels both arches, derotates the maxillary laterals, and coordinates arch form while the diastema margins begin to approximate.',
      mechanicsNote: '0.014" NiTi upper & lower · derotation of 12/22 and initial correction of incisor torque/tip.',
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
      },
      teeth: {
        '11': { distal: 1.2, buccal: 1.7, torque: 10, tip: -4, rotation: 0 },
        '21': { distal: 1.2, buccal: 1.5, torque: 8, tip: -3, rotation: 0 },
        '12': { distal: 0.55, buccal: 1.1, torque: 6, rotation: 4 },
        '22': { distal: 0.5, buccal: 1.0, torque: 5, rotation: 5 },
        '13': { buccal: 0.6, tip: 3 },
        '23': { buccal: 0.5, tip: 4 },
        '41': { mesial: 0.1, rotation: 2 },
        '31': { rotation: -2 }
      },
      archShifts: {
        lower: { sagittal: -2.6 }
      },
      auxiliaries: []
    },
    {
      id: 'wire-progression',
      name: 'Archwire Progression',
      timeframe: 'Months 5–8',
      duration: 3.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Step up to 0.016" NiTi continues expression of the arch form; the central diastema narrows as flaring is reduced and the proximal contacts re-establish.',
      mechanicsNote: 'Archwire sequence 0.014" → 0.016" NiTi · upper incisor torque and tip begin to upright.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '11': { distal: 1.05, buccal: 1.4, torque: 8, tip: -2, rotation: 0 },
        '21': { distal: 1.05, buccal: 1.3, torque: 7, tip: -2, rotation: 0 },
        '12': { distal: 0.45, buccal: 0.7, torque: 3, rotation: 0 },
        '22': { distal: 0.4, buccal: 0.6, torque: 3, rotation: 0 },
        '13': { buccal: 0.3, tip: 1 },
        '23': { buccal: 0.3, tip: 2 },
        '41': { mesial: 0, rotation: 0 },
        '31': { rotation: 0 }
      },
      archShifts: {
        upper: { sagittal: -0.2 },
        lower: { sagittal: -2.2 }
      },
      auxiliaries: []
    },
    {
      id: 'space-closure',
      name: 'Diastema Closure & Class II Correction',
      timeframe: 'Months 9–16',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Working stainless steel archwires carry an anterior power chain that closes the residual diastema with controlled lingual tipping, while bilateral Class II elastics retract the maxillary canines and protract the mandibular molars to a Class I relationship.',
      mechanicsNote:
        '0.019x0.025" SS · U3–U3 elastomeric power chain (~120 g segment force, CoR = apex = controlled tipping) · bilateral Class II elastics U3 → L6 (150 g).',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { distal: 0, buccal: 0, torque: 2, tip: 0, centerOfRotation: 'apex' },
        '21': { distal: 0, buccal: 0, torque: 2, tip: 0, centerOfRotation: 'apex' },
        '12': { distal: 0, buccal: 0.2, torque: 0, rotation: 0, centerOfRotation: 'apex' },
        '22': { distal: 0, buccal: 0.2, torque: 0, rotation: 0, centerOfRotation: 'apex' },
        '13': { buccal: 0, tip: 0 },
        '23': { buccal: 0, tip: 0 }
      },
      archShifts: {
        upper: { sagittal: -0.6 },
        lower: { sagittal: -0.8 }
      },
      auxiliaries: [
        {
          type: 'powerChain',
          anchors: ['13', '12', '11', '21', '22', '23'],
          color: '#6ba3be',
          grams: 120
        },
        {
          type: 'elastic',
          style: 'classII',
          anchors: [
            { tooth: '13', site: 'bracketHook' },
            { tooth: '46', site: 'bracketHook' }
          ],
          thickness: 0.36,
          color: '#e8d7ae'
        },
        {
          type: 'elastic',
          style: 'classII',
          anchors: [
            { tooth: '23', site: 'bracketHook' },
            { tooth: '36', site: 'bracketHook' }
          ],
          thickness: 0.36,
          color: '#e8d7ae'
        }
      ],
      forceVectors: [
        { origin: { tooth: '11', site: 'slot' }, direction: 'distal', grams: 120, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '21', site: 'slot' }, direction: 'distal', grams: 120, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '13', site: 'bracketHook' }, direction: 'distal', grams: 150, showCR: true, color: '#38bdf8' },
        { origin: { tooth: '23', site: 'bracketHook' }, direction: 'distal', grams: 150, showCR: true, color: '#38bdf8' },
        { origin: { tooth: '46', site: 'bracketHook' }, direction: 'mesial', grams: 150, showCR: true, color: '#f59e0b' },
        { origin: { tooth: '36', site: 'bracketHook' }, direction: 'mesial', grams: 150, showCR: true, color: '#f59e0b' }
      ]
    },
    {
      id: 'finishing',
      name: 'Finishing & Detailing',
      timeframe: 'Months 17–20',
      duration: 3.4,
      easing: 'easeInOutCubic',
      cameraHint: 'rightBuccal',
      description:
        'Beta-titanium finishing wire removes residual incisor torque, establishes parallel central roots, and vertical settling triangles seat the buccal interdigitation in Class I.',
      mechanicsNote:
        '0.017x0.025" TMA upper (CoR = crown for root-torque detailing) · bilateral Class II correction complete · settling triangle elastics U3 → L3 → L4.',
      wires: {
        upper: { alloy: 'tma', size: '0.017x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { distal: 0, buccal: 0, torque: 0, tip: 0, centerOfRotation: 'crown' },
        '21': { distal: 0, buccal: 0, torque: 0, tip: 0, centerOfRotation: 'crown' },
        '12': { distal: 0, buccal: 0, torque: 0, tip: 0, centerOfRotation: 'crown' },
        '22': { distal: 0, buccal: 0, torque: 0, tip: 0, centerOfRotation: 'crown' }
      },
      archShifts: {
        upper: { sagittal: -0.2 },
        lower: { sagittal: -0.2 }
      },
      auxiliaries: [
        {
          type: 'elastic',
          style: 'triangle',
          anchors: [
            { tooth: '13', site: 'bracketHook' },
            { tooth: '43', site: 'bracketHook' },
            { tooth: '44', site: 'bracketHook' }
          ],
          thickness: 0.3,
          color: '#cfe3b0'
        },
        {
          type: 'elastic',
          style: 'triangle',
          anchors: [
            { tooth: '23', site: 'bracketHook' },
            { tooth: '33', site: 'bracketHook' },
            { tooth: '34', site: 'bracketHook' }
          ],
          thickness: 0.3,
          color: '#cfe3b0'
        }
      ]
    },
    {
      id: 'final',
      name: 'Ideal Class I Finish',
      timeframe: 'Month 21',
      duration: 3.2,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Closed midline diastema, ideal overjet/overbite, Class I molar and canine relationship, and parallel roots with all active auxiliaries removed.',
      mechanicsNote: 'Debond-ready finish: passive 0.019x0.025" SS wires, no elastics or chains.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
