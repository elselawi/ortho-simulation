/**
 * Drop-In Scenario Template for OrthoSim 3D.
 *
 * Copy to `src/scenarios/<your-kebab-slug>.ts`, customize the clinical case, then verify with:
 *   npm run typecheck          # DSL contract (src/ortho/core/scenarioTypes.ts)
 *   npm run validate:scenarios # tooth IDs, anchors, structural warnings
 * Vite auto-discovers the copied file — no imports or registry edits needed!
 *
 * The `satisfies Scenario` annotation is what turns the prose docs into compiler errors:
 * a mistyped pose axis, unknown auxiliary type, or wrong field type fails `typecheck`.
 */

// This template lives inside .agents/, so its import climbs back to the repo root.
// Once copied into src/scenarios/, change it to:
//   import type { Scenario } from '../ortho/core/scenarioTypes.ts';
import type { Scenario } from '../../../../src/ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'your-scenario-slug',
    title: 'Clinical Case Title (e.g. Class II Div 1 — Central Diastema)',
    subtitle: 'Short clinical tagline shown in HUD',
    classification: 'Angle Class II Division 1',
    category: 'Space Closure & AP Correction',
    defaultCamera: 'threeQuarterRight', // 'frontal'|'threeQuarterRight'|'threeQuarterLeft'|'rightBuccal'|'leftBuccal'|'upperOcclusal'|'lowerOcclusal'|'overjet'
    summary: 'Concise clinical summary of the presenting malocclusion and treatment mechanics.'
  },

  // Initial malocclusion & starting appliance state (t = 0)
  setup: {
    // Optional bracket slot size ('0.018' | '0.022') & vertical placement ('apical' | 'mid' | 'coronal')
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },
    teeth: {
      // Deltas from ideal Class I (mm & degrees). Unlisted teeth start at ideal Class I.
      // Per-tooth bracket override example: bracket: { placement: 'coronal', ligatureColor: '#38bdf8' }
      '11': { distal: 1.2, buccal: 2.2, torque: 12, tip: -5 },
      '21': { distal: 1.2, buccal: 2.2, torque: 12, tip: -5 }
    },
    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: -3.2, vertical: 0, transverse: 0 }
    },
    wires: {
      upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
    },
    auxiliaries: []
  },

  // Sequential clinical treatment pathway
  stages: [
    {
      id: 'initial',
      name: 'Initial Malocclusion',
      timeframe: 'Month 0',
      duration: 2.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description: 'Presenting malocclusion prior to active mechanics.',
      mechanicsNote: 'Diagnosis: initial wire bonding (0.014" NiTi).',
      teeth: {}, // holds setup pose
      auxiliaries: []
    },
    {
      id: 'leveling',
      name: 'Leveling & Alignment',
      timeframe: 'Months 1–4',
      duration: 4.0,
      easing: 'easeInOutCubic',
      description: 'Superelastic NiTi archwires begin initial alignment and arch form coordination.',
      mechanicsNote: '0.016" NiTi upper & lower leveling.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '11': { distal: 1.0, buccal: 1.8, torque: 9, tip: -2 },
        '21': { distal: 1.0, buccal: 1.8, torque: 9, tip: -2 }
      },
      auxiliaries: []
    },
    {
      id: 'active-mechanics',
      name: 'Space Closure & Class II Mechanics',
      timeframe: 'Months 5–12',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description: 'Anterior power chain closes central diastema while bilateral Class II elastics correct sagittal relationship.',
      mechanicsNote: '0.019x0.025" SS working wires · U3–U3 power chain · Bilateral Class II elastics (U3 → L6).',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '11': { distal: 0, buccal: 0, torque: 0, tip: 0, centerOfRotation: 'apex' },
        '21': { distal: 0, buccal: 0, torque: 0, tip: 0, centerOfRotation: 'apex' }
      },
      archShifts: {
        lower: { sagittal: 0 }
      },
      auxiliaries: [
        { type: 'powerChain', anchors: ['13', '12', '11', '21', '22', '23'], color: '#5899c4' },
        { type: 'elastic', anchors: [{ tooth: '13', site: 'bracketHook' }, { tooth: '46', site: 'bracketHook' }] },
        { type: 'elastic', anchors: [{ tooth: '23', site: 'bracketHook' }, { tooth: '36', site: 'bracketHook' }] }
      ],
      forceVectors: [
        { origin: { tooth: '11', site: 'slot' }, direction: 'mesial', grams: 100, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '13', site: 'bracketHook' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' }
      ]
    },
    {
      id: 'finishing',
      name: 'Ideal Class I Finish',
      timeframe: 'Months 13–16',
      duration: 3.0,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description: 'Balanced Angle Class I occlusion with closed diastema, ideal overjet/overbite, and parallel roots.',
      mechanicsNote: 'Finishing & detailing complete; active auxiliaries removed.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
