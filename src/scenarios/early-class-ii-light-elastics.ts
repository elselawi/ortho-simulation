import type { AuxSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

// Declarative attachment sets are local to this case; no engine extensions.
const turbos = [
  { type: 'biteTurbo', id: 'turbo-11', tooth: '11', surface: 'palatal', style: 'biteTurbo', width: 3.2, height: 2.4, depth: 1.8, color: '#eee5cf' },
  { type: 'biteTurbo', id: 'turbo-21', tooth: '21', surface: 'palatal', style: 'biteTurbo', width: 3.2, height: 2.4, depth: 1.8, color: '#eee5cf' },
] satisfies AuxSpec[];

// Loose individual steel X-ties, not a continuous consolidating figure-eight.
// The DSL draws the tie geometry, not its tension or friction.
const looseTies = [
  { type: 'ligatureWire', tooth: '13', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '12', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '11', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '21', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '22', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '23', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '43', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '42', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '41', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '31', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '32', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
  { type: 'ligatureWire', tooth: '33', style: 'shortFigure8', alloy: 'ss', replaceElastomeric: true },
] satisfies AuxSpec[];

const lightElastics = [
  { type: 'elastic', id: 'class-ii-right', from: { tooth: '13', site: 'bracketHook' }, to: { tooth: '46', site: 'bracketHook' }, style: 'classII', grams: 75 },
  { type: 'elastic', id: 'class-ii-left', from: { tooth: '23', site: 'bracketHook' }, to: { tooth: '36', site: 'bracketHook' }, style: 'classII', grams: 75 },
] satisfies AuxSpec[];

export default {
  meta: {
    id: 'early-class-ii-light-elastics',
    title: 'Early Class II correction — light elastics with alignment',
    classification: 'Angle Class II with mild crowding',
    category: 'Concurrent alignment and sagittal correction',
    defaultCamera: 'rightBuccal',
    summary: 'Schematic dentoalveolar correction, not skeletal mandibular growth. Prescribed tooth poses and force arrows are animation, not physical or biological prediction.',
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    wires: { upper: false, lower: false },
    archShifts: { lower: { sagittal: -3 } },
    teeth: {
      '12': { palatal: 0.6, rotation: 5 },
      '22': { palatal: 0.5, rotation: -4 },
      '41': { lingual: 0.6, rotation: 5, torque: 2, centerOfRotation: 'cr' },
      '31': { buccal: 0.4, rotation: -4, torque: 2, centerOfRotation: 'cr' },
      '42': { buccal: 0.3, rotation: -3 },
      '32': { lingual: 0.4, rotation: 4 },
    },
    auxiliaries: [],
  },
  stages: [
    {
      id: 'initial', name: '0 · Initial Class II / mild crowding', duration: 2.2,
      cameraHint: 'rightBuccal',
      description: 'Static initial presentation: mild anterior crowding and lower arch sagittal offset −3 mm.',
      mechanicsNote: 'The whole-arch offset is an explicit schematic dentoalveolar arch shift, not skeletal growth or mandibular advancement. Animation is not a physical prediction.',
      auxiliaries: [], forceVectors: [],
    },
    {
      id: 'turbo-setup', name: '1 · Anterior palatal composite turbos only', duration: 2.2,
      cameraHint: 'upperOcclusal',
      description: 'Bond composite bite turbos on the palatal surfaces of the upper central incisors. Setup only: no tooth movement or AP change.',
      mechanicsNote: 'Upper occlusal view exposes the anterior palatal ramps. No wires or elastics yet; disclusion is schematic, not a contact simulation.',
      auxiliaries: [...turbos], forceVectors: [],
    },
    {
      id: 'early-correction', name: '2 · Early light correction + partial alignment', duration: 6,
      cameraHint: 'rightBuccal',
      description: 'Round .014-inch NiTi in both arches; bilateral U3–L6 Class II elastics at an illustrative 75 g per side. Gentle partial alignment proceeds concurrently with AP improvement.',
      mechanicsNote: 'Use loose individual shortFigure8 steel ties in place of anterior elastomeric rings, without tightly cinching the wire. 55–100 g is not a universal safe biological threshold. A nominal 3/16-inch elastic diameter is not measured working force; check actual extension and force clinically.',
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round' },
        lower: { alloy: 'niti', size: '0.014"', profile: 'round' },
      },
      archShifts: { lower: { sagittal: -1.8 } },
      teeth: {
        '12': { palatal: 0.4, rotation: 3.5 }, '22': { palatal: 0.35, rotation: -3 },
        '41': { lingual: 0.4, rotation: 3.5 }, '31': { buccal: 0.3, rotation: -3 },
        '42': { buccal: 0.2, rotation: -2 }, '32': { lingual: 0.3, rotation: 3 },
      },
      auxiliaries: [...turbos, ...looseTies, ...lightElastics],
      forceVectors: [
        { from: { tooth: '13', site: 'bracketHook' }, to: { tooth: '46', site: 'bracketHook' }, grams: 75, showCR: true },
        { from: { tooth: '23', site: 'bracketHook' }, to: { tooth: '36', site: 'bracketHook' }, grams: 75, showCR: true },
        { from: { tooth: '46', site: 'bracketHook' }, to: { tooth: '13', site: 'bracketHook' }, grams: 75, showCR: true },
        { from: { tooth: '36', site: 'bracketHook' }, to: { tooth: '23', site: 'bracketHook' }, grams: 75, showCR: true },
      ],
    },
    {
      id: 'concurrent-alignment', name: '3 · Continue concurrent alignment / round .016 NiTi', duration: 6,
      cameraHint: 'threeQuarterRight',
      description: 'Progress both arches to round .016-inch NiTi while retaining bilateral 75 g U3–L6 elastics and palatal turbos. Lower schematic offset improves to −0.8 mm.',
      mechanicsNote: 'Monitor vertical effects, posterior extrusion, occlusal-plane changes and incisor tipping; light elastics do not eliminate these risks. Steel ties are intended loose; tie tension and friction are not simulated.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round' },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round' },
      },
      archShifts: { lower: { sagittal: -0.8 } },
      teeth: {
        '12': { palatal: 0.15, rotation: 1.5 }, '22': { palatal: 0.15, rotation: -1 },
        '41': { lingual: 0.15, rotation: 1.5 }, '31': { buccal: 0.1, rotation: -1 },
        '42': { buccal: 0.1, rotation: -1 }, '32': { lingual: 0.1, rotation: 1 },
      },
      auxiliaries: [...turbos, ...looseTies, ...lightElastics],
      forceVectors: [
        { from: '13', to: '46', grams: 75, showCR: true }, { from: '23', to: '36', grams: 75, showCR: true },
        { from: '46', to: '13', grams: 75, showCR: true }, { from: '36', to: '23', grams: 75, showCR: true },
      ],
    },
    {
      id: 'rectangular-transition', name: '4 · Rectangular NiTi transition — AP hold', duration: 4,
      cameraHint: 'threeQuarterRight',
      description: 'Transition to .016 × .022-inch NiTi in both arches with light 75 g elastics. Maintain the lower offset at −0.8 mm: no additional AP correction in this stage.',
      mechanicsNote: 'Complete gentle alignment before rigid working wires. Monitor vertical effects and incisor inclination; a rectangular section does not guarantee full torque expression in a .022-inch slot.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular' },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular' },
      },
      archShifts: { lower: { sagittal: -0.8 } },
      teeth: {
        '12': { palatal: 0, rotation: 0 }, '22': { palatal: 0, rotation: 0 },
        '41': { lingual: 0, rotation: 0 }, '31': { buccal: 0, rotation: 0 },
        '42': { buccal: 0, rotation: 0 }, '32': { lingual: 0, rotation: 0 },
      },
      auxiliaries: [...turbos, ...looseTies, ...lightElastics],
      forceVectors: [
        { from: '13', to: '46', grams: 75, showCR: true }, { from: '23', to: '36', grams: 75, showCR: true },
        { from: '46', to: '13', grams: 75, showCR: true }, { from: '36', to: '23', grams: 75, showCR: true },
      ],
    },
    {
      id: 'rigid-working', name: '5 · Rigid working / AP and torque finish', duration: 6,
      cameraHint: 'rightBuccal',
      description: 'Seat .019 × .025-inch stainless steel in both arches. Remove palatal turbos; use illustrative 150 g bilateral U3–L6 elastics to complete the remaining schematic AP correction to zero and finish incisor torque.',
      mechanicsNote: 'Higher force is not an automatic prescription: reassess periodontal support, wire engagement, vertical effects and incisor tipping. Crown-centered torque finishing is a prescribed pose, not computed root response.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
      },
      archShifts: { lower: { sagittal: 0 } },
      teeth: {
        '41': { torque: 0, centerOfRotation: 'crown' },
        '31': { torque: 0, centerOfRotation: 'crown' },
      },
      auxiliaries: [
        ...looseTies,
        { type: 'elastic', from: { tooth: '13', site: 'bracketHook' }, to: { tooth: '46', site: 'bracketHook' }, style: 'classII', grams: 150 },
        { type: 'elastic', from: { tooth: '23', site: 'bracketHook' }, to: { tooth: '36', site: 'bracketHook' }, style: 'classII', grams: 150 },
      ],
      forceVectors: [
        { from: '13', to: '46', grams: 150, showCR: true }, { from: '23', to: '36', grams: 150, showCR: true },
        { from: '46', to: '13', grams: 150, showCR: true }, { from: '36', to: '23', grams: 150, showCR: true },
      ],
    },
    {
      id: 'final-hold', name: '6 · Final hold — elastics off', duration: 2.2,
      cameraHint: 'threeQuarterRight',
      description: 'Hold the achieved alignment, torque and zero schematic arch offset on the same passive working wires. No elastics and no bite turbos.',
      mechanicsNote: 'No reset or ideal-result jump: the final pose is inherited unchanged from rigid working. This educational animation does not predict treatment duration, growth, contact forces or biological response.',
      auxiliaries: [...looseTies], forceVectors: [],
    },
  ],
} satisfies Scenario;
