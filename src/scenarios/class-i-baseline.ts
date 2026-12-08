/**
 * Default Baseline Scenario: Angle Class I Ideal Permanent Dentition.
 *
 * Pure baseline orthodontic setup:
 *  - All 32 permanent teeth (18–28 upper, 38–48 lower) with anatomical crowns & multi-roots
 *  - Scalloped maxillary & mandibular gingiva + palatal vault & rugae + retracted anatomical lips
 *  - Fixed MBT/Edgewise twin brackets (5-to-5) & molar buccal tubes (6s & 7s) — spanning 7-to-7
 *  - Regular continuous stainless steel archwires (upper & lower)
 *  - ZERO auxiliaries active (all reusable auxiliary modules stay dormant in src/ortho/auxiliaries/)
 *
 * Typed against the scenario DSL, so any drift from the engine contract is a compile error.
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'class-i-baseline',
    title: 'Angle Class I — Ideal Baseline',
    subtitle: '32 Permanent Teeth · 7-to-7 Edgewise Brackets · Standard Continuous Archwires',
    classification: 'Angle Class I',
    category: 'Baseline',
    defaultCamera: 'frontal',
    summary:
      'Ideal Angle Class I molar and canine intercuspation with ~2.2 mm overjet, ~2.2 mm overbite, Andrews Six Keys angulations, 7-to-7 fixed edgewise brackets, and continuous archwires. No active auxiliaries.'
  },

  setup: {
    // All 32 teeth sit at their ideal Angle Class I positions (no malocclusion deltas)
    teeth: {},

    // Standard balanced Class I jaw relationship
    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
    },

    // Regular continuous stainless steel archwires spanning 7-to-7
    wires: {
      upper: {
        alloy: 'ss',
        size: '0.019x0.025"',
        profile: 'rectangular',
        visible: true
      },
      lower: {
        alloy: 'ss',
        size: '0.019x0.025"',
        profile: 'rectangular',
        visible: true
      }
    },

    // Intentionally empty — reusable auxiliaries are ready in src/ortho/auxiliaries/ for future scenarios
    auxiliaries: []
  },

  // Static baseline (no animation stages)
  stages: []
} satisfies Scenario;
