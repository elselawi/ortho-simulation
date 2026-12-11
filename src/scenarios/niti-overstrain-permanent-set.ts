import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/** Independent teaching comparisons, not a calculated strain or constitutive-material model. */
export default {
  meta: {
    id: 'niti-overstrain-permanent-set',
    title: 'NiTi: recovery, overload risk & permanent set',
    subtitle: 'Independent schematic comparisons — not a treatment sequence or strain calculation',
    classification: 'Class I teaching model with displaced upper right lateral incisor (12)',
    category: 'Archwire material behavior',
    defaultCamera: 'threeQuarterRight',
    summary: 'Six independent teaching panels compare light-wire alignment, an intentionally wrong oversized-wire engagement, a schematic unloaded bent specimen, an unsupported span and a safer replacement. Tooth displacement does not measure wire strain; actual alloy crystal phase is not simulated.',
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: { '12': { palatal: 1.5, rotation: 8, centerOfRotation: 'cr' } },
    wires: { upper: { alloy: 'niti', size: '0.014"', profile: 'round' }, lower: false },
    auxiliaries: [],
  },
  stages: [
    // Index 0: identical to setup, so this is a diagnostic hold rather than a movement.
    {
      id: 'moderate-displacement',
      name: '0 · Moderate displacement / light NiTi',
      timeframe: 'Comparison A — initial hold',
      duration: 3,
      cameraHint: 'upperOcclusal',
      teeth: { '12': { palatal: 1.5, rotation: 8, centerOfRotation: 'cr' } },
      wires: { upper: { alloy: 'niti', size: '0.014"', profile: 'round' }, lower: false },
      auxiliaries: [],
      forceVectors: [],
      description: 'Upper right lateral 12 is 1.5 mm palatal and rotated 8° on .014-inch NiTi. This is an illustrative modest engagement, not a patient-specific prescription.',
      mechanicsNote: 'Independent teaching comparisons follow. Visible tooth displacement is not wire strain and cannot establish a 6–8% strain value or a safe elastic limit. Actual alloy crystal phase is not simulated.',
    },
    // Index 1: the only alignment morph in this set of teaching comparisons.
    {
      id: 'light-wire-recovery',
      name: '1 · Light-wire alignment recovery',
      timeframe: 'Comparison A — illustrative alignment',
      duration: 5,
      easing: 'easeInOutSine',
      cameraHint: 'upperOcclusal',
      teeth: { '12': { palatal: 0, rotation: 0, centerOfRotation: 'cr' } },
      wires: { upper: { alloy: 'niti', size: '0.014"', profile: 'round' }, lower: false },
      auxiliaries: [],
      forceVectors: [
        { id: 'light-labial-force', origin: { tooth: '12', site: 'slot' }, direction: 'buccal', grams: 25, length: 4, color: '#61d9ad', showCR: true },
      ],
      description: 'The moderate displacement resolves in a five-second teaching morph with a light labial force arrow. Derotation and alignment are prescribed animation targets, not calculated biological response.',
      mechanicsNote: 'NiTi can recover within its material-dependent working range. The arrow is qualitative; neither forces, strain nor stress-induced phase transformation are computed.',
    },
    // Index 2 changes the comparison case, not a relapse of the aligned tooth.
    {
      id: 'wrong-oversized-comparison',
      name: '2 · Separate severe case / wrong oversized wire',
      timeframe: 'Comparison B — hypothetical unsafe engagement',
      duration: 5,
      resetToIdeal: true,
      cameraHint: 'upperOcclusal',
      teeth: { '12': { palatal: 4, rotation: 25, centerOfRotation: 'cr' } },
      wires: { upper: { alloy: 'niti', size: '0.019x0.025"', profile: 'rectangular' }, lower: false },
      auxiliaries: [],
      forceVectors: [],
      description: 'A DIFFERENT teaching comparison: the same anatomical lateral 12 is now 4 mm palatal and rotated 25°. An oversized .019 × .025-inch NiTi wire is intentionally shown as the wrong engagement choice, not actual treatment and not relapse.',
      mechanicsNote: 'The transition introduces a separate comparison panel, not clinical tooth movement over time or relapse. Severe engagement can risk excessive loading or damage; the displayed geometry does not prove permanent set or any numerical strain threshold.',
    },
    // Index 3: retain exactly the severe pose; remove the upper wire before showing the specimen.
    {
      id: 'unloaded-bent-specimen',
      name: '3 · Unloaded specimen / schematic persistent bend',
      timeframe: 'Comparison B — static specimen illustration',
      duration: 4,
      cameraHint: 'rightBuccal',
      teeth: { '12': { palatal: 4, rotation: 25, centerOfRotation: 'cr' } },
      wires: { upper: false, lower: false },
      auxiliaries: [
        // Cantilever factory adds an origin helix and outward/gingival bow. All three
        // anchors use one stable slot frame; 12–15 mm buccal clearance keeps both
        // arms and their origin helices outside crowns. The identical middle anchor
        // makes these two segments contiguous, without routing through the dentition.
        { type: 'cantilever', id: 'specimen-arm-a', from: { tooth: '14', site: 'slot', offset: [-9, 0, 12] }, to: { tooth: '14', site: 'slot', offset: [0, -4, 15] }, alloy: 'niti', bow: 0.5, wireRadius: 0.4, color: '#facc15' },
        { type: 'cantilever', id: 'specimen-arm-b', from: { tooth: '14', site: 'slot', offset: [0, -4, 15] }, to: { tooth: '14', site: 'slot', offset: [9, 0, 12] }, alloy: 'niti', bow: 0.5, wireRadius: 0.4, color: '#facc15' },
      ],
      forceVectors: [],
      description: 'The severe tooth stays still and the upper archwire is removed. Outside the buccal crowns, a detached unloaded specimen retains a schematic bend. There are no force arrows and no attachment of this specimen to teeth.',
      mechanicsNote: 'Two contiguous cantilever graphics depict a persistent bend only; their built-in helices are drawing artifacts, not an activated appliance. Slot-offset anchors merely locate the floating specimen. This is NOT an unloading calculation, actual permanent-set mechanics or an alloy crystal-phase simulation.',
    },
    {
      id: 'unsupported-posterior-span',
      name: '4 · Unsupported span / warning load',
      timeframe: 'Comparison C — static span-risk illustration',
      duration: 4,
      cameraHint: 'rightBuccal',
      teeth: { '12': { palatal: 4, rotation: 25, centerOfRotation: 'cr' }, '15': { bracket: false, missing: false } },
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', teeth: ['17', '16', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26', '27'] },
        lower: false,
      },
      auxiliaries: [],
      forceVectors: [
        { id: 'span-warning-load', origin: { wireBetween: ['14', '16'], arch: 'upper', t: 0.5 }, direction: [0, -1, 0], length: 6, color: '#ff804d', showCR: false },
      ],
      description: 'Separate span-risk panel: .016-inch NiTi bypasses the missing bracket on 15; the TOOTH remains present. A warning load arrow marks the unsupported wire between 14 and 16. No teeth move in this panel.',
      mechanicsNote: 'The arrow represents a possible external load, not a measured tooth force. Span deflection, strain and damage are not computed. The severe lateral pose is held unchanged; this is not a proposed working wire for that displacement.',
    },
    {
      id: 'replace-and-bypass',
      name: '5 · Replace wire / bypass severe lateral',
      timeframe: 'Comparison D — conservative corrective setup',
      duration: 4,
      cameraHint: 'upperOcclusal',
      teeth: { '12': { palatal: 4, rotation: 25, centerOfRotation: 'cr' }, '15': { bracket: true, missing: false } },
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round', teeth: ['17', '16', '15', '14', '13', '11', '21', '22', '23', '24', '25', '26', '27'] },
        lower: false,
      },
      auxiliaries: [],
      forceVectors: [],
      description: 'Replace a suspected damaged wire rather than trying to recover it intraorally. Fit a fresh .014-inch NiTi, restore the bracket on 15, and explicitly bypass severely displaced 12. The tooth remains present and displaced; alignment is not claimed.',
      mechanicsNote: 'Independent corrective teaching comparison, not a complete treatment prescription. Assess space, support and staged engagement clinically. The new explicit wire path excludes 12 and includes 15; no crystal phase, strain limit or permanent deformation is calculated.',
    },
  ],
} satisfies Scenario;
