/**
 * "Crimpable Hook + Laceback" — controlled canine retraction with a sliding setup.
 *
 * Teaching case:
 *  - Angle Class II Division 1 with both upper first premolars extracted. Leveling is complete and
 *    a rigid 0.019x0.025" stainless-steel working wire is engaged; each upper canine sits end-on
 *    (a full canine width mesial of its Class I target) with the 7 mm extraction space distal to it.
 *  - The tempting shortcut is to run the elastomeric power chain straight from the first molar hook
 *    to the labial canine bracket. The 150 g pull is horizontal, at bracket height, and strictly
 *    buccal to the canine's center of resistance: it creates a strong distopalatal rotational moment
 *    around the long axis, and because the line of action is crownward of the CR it also creates a
 *    second-order distal crown-tipping moment. The canine spins disto-palatally and tips back — the
 *    space closes by rotation, not by bodily movement.
 *  - The correct sliding setup combines three simple parts on the same base wire:
 *      1. A brass/stainless-steel CRIMPABLE surgical hook swaged onto the 0.019x0.025" SS base
 *         archwire just distal to the canine bracket, pointing gingival. It carries the chain below
 *         bracket height — closer to the center of resistance — so the vertical (second-order) moment
 *         arm shrinks and distal crown tipping is minimized.
 *      2. A passive 0.010" dead-soft stainless-steel FIGURE-EIGHT LACEBACK tied from the molar hook
 *         to the canine bracket. Steel is rigid in bending but buckles under compression, so the tie
 *         does not resist the distal slide — yet the moment the crown tries to rotate disto-palatally
 *         the tie goes into tension against the molar and acts as a rigid physical stop on the distal
 *         bracket wing, generating an equal and opposite rotational counter-moment.
 *      3. The ACTIVE element — here an elastomeric power chain (an elastic thread or a NiTi
 *         closed-coil spring delivers the same pull) — runs from the molar hook, over the second
 *         premolar, to the crimpable hook.
 *  - With the hook dropping the force line and the laceback bracing the wing, the same chain force
 *    retracts the canine bodily: the crown and root move together, the distopalatal rotation resolves,
 *    and the extraction space closes with parallel walls.
 *
 * Treatment pathway:
 *  1. Working wire engaged            — 0.019x0.025" SS, canines end-on, extraction spaces open
 *  2. The bracket-level chain trap    — chain molar hook -> labial canine bracket, no laceback
 *  3. Verdict hold                    — distopalatal rotation + distal crown tip at the occlusal view
 *  4. The laceback setup              — crimpable hooks + steel lacebacks + chain re-routed to the hooks
 *  5. Controlled retraction           — bodily distal movement, rotation resolves, tipping stays flat
 *  6. Result hold                     — upright, unrotated canine, crown and root moving together
 */

import type {
  AuxSpec,
  ForceVectorSpec,
  HookSpec,
  LigatureWireSpec,
  PowerChainSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* Auxiliary sets                                                       */
/* ------------------------------------------------------------------ */

/**
 * Crimpable surgical hook swaged onto the base archwire immediately distal to the canine bracket
 * (t = 0.34 along the 13->15 span that crosses the extraction space). It points gingival so the
 * chain's line of action drops toward the center of resistance.
 */
const CRIMP_HOOK_R: HookSpec = {
  type: 'hook',
  id: 'hook-13',
  arch: 'upper',
  wireBetween: ['13', '15'],
  t: 0.34,
  style: 'crimpable',
  length: 5.4,
  direction: 'gingival',
  bend: 'distal'
};

const CRIMP_HOOK_L: HookSpec = { ...CRIMP_HOOK_R, id: 'hook-23', wireBetween: ['23', '25'] };

/**
 * Passive 0.010" dead-soft stainless-steel laceback: molar hook -> canine bracket, double-helical
 * figure-eight span with anchor loops at both ends. Passive in length (it buckles rather than
 * blocking the distal slide) but rigid enough to tension the instant the crown rotates.
 */
const LACEBACK_R: LigatureWireSpec = {
  type: 'ligatureWire',
  style: 'laceback',
  anchors: [{ tooth: '16', site: 'bracketHook' }, '13'],
  alloy: 'ss'
};

const LACEBACK_L: LigatureWireSpec = {
  type: 'ligatureWire',
  style: 'laceback',
  anchors: [{ tooth: '26', site: 'bracketHook' }, '23'],
  alloy: 'ss'
};

/** The trap: chain engaged straight onto the labial canine bracket at slot height. */
const CHAIN_TRAP_R: PowerChainSpec = {
  type: 'powerChain',
  anchors: [{ tooth: '16', site: 'bracketHook' }, '15', '13'],
  color: '#6ba3be'
};

const CHAIN_TRAP_L: PowerChainSpec = {
  type: 'powerChain',
  anchors: [{ tooth: '26', site: 'bracketHook' }, '25', '23'],
  color: '#6ba3be'
};

/** The fix: the same chain re-routed over the second premolar onto the crimpable hook. */
const CHAIN_FIX_R: PowerChainSpec = {
  type: 'powerChain',
  anchors: [{ tooth: '16', site: 'bracketHook' }, '15', { aux: 'hook-13' }],
  color: '#6ba3be'
};

const CHAIN_FIX_L: PowerChainSpec = {
  type: 'powerChain',
  anchors: [{ tooth: '26', site: 'bracketHook' }, '25', { aux: 'hook-23' }],
  color: '#6ba3be'
};

/** Full sliding setup: hook + laceback + chain, both sides. */
const SLIDING_SETUP: AuxSpec[] = [
  CRIMP_HOOK_R,
  CRIMP_HOOK_L,
  LACEBACK_R,
  LACEBACK_L,
  CHAIN_FIX_R,
  CHAIN_FIX_L
];

/* ------------------------------------------------------------------ */
/* Force-vector overlays                                                */
/* ------------------------------------------------------------------ */

/** Trap: distal force applied at the labial bracket slot, crownward and buccal to the CR. */
const TRAP_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '13', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '23', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' }
];

/**
 * Fix: the real force at the crimpable hook (cyan, right side — the hero side). The hook anchor
 * rides the archwire's live tangent, whose global direction flips per quadrant, so the cyan arrow
 * targets the molar hook explicitly instead of using a named direction. The amber bracket-level
 * reference lines with the CR markers show how much lower the hook sits.
 */
const FIX_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { aux: 'hook-13' }, to: { tooth: '16', site: 'bracketHook' }, grams: 150, color: '#22d3ee' },
  { origin: { tooth: '13', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '23', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' }
];

/* ------------------------------------------------------------------ */
/* Scenario                                                             */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'crimpable-hook-laceback-retraction',
    title: 'Crimpable Hook + Laceback — Controlled Canine Retraction',
    subtitle:
      'Chain at bracket level spins the canine disto-palatally · a crimpable hook drops the force line toward the CR and a steel laceback braces the distal wing',
    classification: 'Angle Class II Division 1',
    category: 'Canine Retraction & Laceback Mechanics',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class II Division 1 with both upper first premolars extracted and a rigid 0.019x0.025" SS working wire engaged. A power chain run straight from the first molar hook to the labial canine bracket applies a horizontal distalizing force at bracket height — buccal and crownward of the canine center of resistance — producing a strong distopalatal rotational moment around the long axis plus second-order distal crown tipping. The sliding setup fixes both: a brass/steel crimpable hook swaged onto the base archwire just distal to the canine carries the chain gingivally, closer to the center of resistance, trimming the second-order moment arm, while a passive 0.010" dead-soft stainless-steel figure-eight laceback from the molar hook to the canine bracket acts as a rigid physical stop on the distal bracket wing, generating an equal and opposite rotational counter-moment. The same chain force — replaceable by elastic thread or a NiTi closed-coil spring — then retracts the canine bodily: upright, unrotated, crown and root moving together.'
  },

  // t = 0: leveling complete, working wires engaged, retraction about to start.
  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    // Dental Class II split between the arches: the upper dentition sits 2.3 mm forward and the
    // lower 2.3 mm back, so every upper tooth (canines included) starts end-on while the arch
    // itself stays internally consistent through the extraction sites.
    archShifts: {
      upper: { sagittal: 2.3, vertical: 0, transverse: 0 },
      lower: { sagittal: -2.3, vertical: 0, transverse: 0 }
    },

    teeth: {
      // Upper first premolars extracted; the 7 mm sites sit just distal to the end-on canines.
      '14': { missing: true },
      '24': { missing: true }
    },

    wires: {
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Working Wire Engaged — Retraction Phase',
      timeframe: 'Month 8 · post-leveling',
      duration: 3.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Leveling is complete. Rigid 0.019x0.025" stainless-steel working wires are engaged in 0.022" slots, both upper first premolars have been extracted, and each upper canine sits end-on a full canine width mesial of its Class I target with the extraction space waiting distal to it.',
      mechanicsNote:
        '0.022" appliances · 0.019x0.025" SS upper & lower working wires · extraction spaces open distal to the canines · no auxiliaries engaged yet.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'bracket-trap',
      name: 'The Bracket-Level Chain Trap',
      timeframe: 'Months 9–10',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The tempting shortcut: an elastomeric power chain runs straight from the first molar hook to the labial canine bracket, with nothing else added. The 150 g pull is horizontal at bracket height — buccal to the canine center of resistance and well crownward of it — so it delivers a strong distopalatal rotational moment around the long axis and a second-order distal crown-tipping moment. The canine spins disto-palatally, tips distally, and the space closes by rotation rather than by bodily movement.',
      mechanicsNote:
        'Power chain molar hook -> second premolar -> labial canine bracket at ~150 g · no laceback · no crimpable hook · force line buccal and crownward of the CR = distopalatal rotation + distal crown tip.',
      teeth: {
        '13': { distal: 2.4, rotation: 14, tip: -6 },
        '23': { distal: 2.3, rotation: 13, tip: -5.5 },
        '16': { mesial: 0.7, tip: 2 },
        '26': { mesial: 0.7, tip: 2 }
      },
      auxiliaries: [CHAIN_TRAP_R, CHAIN_TRAP_L],
      forceVectors: TRAP_VECTORS
    },
    {
      id: 'trap-verdict',
      name: 'Verdict — Rotation, Not Retraction',
      timeframe: 'Month 10',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Held at the occlusal view, the failed attempt is unambiguous: both canines have rotated mesio-out (the distal crowns swung palatally) and tipped distally around their centers of resistance. The chain spent its force spinning and tipping the crowns instead of translating them down the archwire.',
      mechanicsNote:
        'End of trap: ~14° distopalatal crown rotation and marked distal crown tip on the canines · rotation and tipping consumed the force; bodily movement did not happen.',
      teeth: {},
      forceVectors: TRAP_VECTORS
    },
    {
      id: 'laceback-setup',
      name: 'The Laceback Setup — Hook + Steel Laceback + Chain',
      timeframe: 'Months 11–12',
      duration: 4.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The sliding setup is assembled on the same base wire. A brass/steel crimpable hook is swaged onto the 0.019x0.025" archwire just distal to each canine and points gingival; a passive 0.010" dead-soft stainless-steel figure-eight laceback ties each molar hook to its canine bracket; and the same power chain is re-routed from the molar hook over the second premolar onto the crimpable hook. The chain line drops below bracket height toward the center of resistance, and the steel laceback now stands ready to brace the distal bracket wing.',
      mechanicsNote:
        'Crimpable hook on the SS base wire distal to each canine (force line gingival to the bracket) · passive 0.010" SS laceback molar hook -> canine bracket · chain re-routed to the hook · no new wire, no new bracket.',
      teeth: {},
      auxiliaries: SLIDING_SETUP,
      forceVectors: FIX_VECTORS
    },
    {
      id: 'controlled-retraction',
      name: 'Controlled Bodily Retraction',
      timeframe: 'Months 12–14',
      duration: 5.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The same chain force now retracts the canine bodily into the extraction space. The laceback\u2019s counter-moment at the distal wing balances the distopalatal rotation as it appears, so the crown derotates while it slides; the hook\u2019s lower force line trims the second-order moment, so the crown stops tipping and the root follows. The canine travels distally, upright and unrotated, and the space closes with parallel walls.',
      mechanicsNote:
        'Crimpable hook carries the chain gingival to the bracket (shorter second-order arm to the CR) · passive steel laceback = rigid stop on the distal wing, equal and opposite counter-moment · bodily distal retraction with rotation resolving and tipping held flat.',
      teeth: {
        '13': { distal: 4.3, rotation: 0.5, tip: 1 },
        '23': { distal: 4.2, rotation: 0.5, tip: 1 },
        '16': { mesial: 0.9, tip: 2.2 },
        '26': { mesial: 0.9, tip: 2.2 },
        '12': { distal: 0.4 },
        '22': { distal: 0.4 },
        '11': { distal: 0.3 },
        '21': { distal: 0.3 }
      },
      auxiliaries: SLIDING_SETUP,
      forceVectors: FIX_VECTORS
    },
    {
      id: 'result-hold',
      name: 'Result — Upright, Unrotated, Bodily',
      timeframe: 'Month 14',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The retraction phase lands where the setup aims: each canine is upright and unrotated with the crown and root having moved together, a small residual space remains for en masse incisor retraction through the same hooks, and the mechanics never needed anything more than a hook, a laceback and a chain on a rigid rectangular base wire.',
      mechanicsNote:
        'Canines upright and unrotated at their Class I targets · crown and root translated together · residual space reserved for incisor retraction · the same hook accepts elastic thread or a NiTi closed coil in place of the chain.',
      teeth: {},
      auxiliaries: SLIDING_SETUP,
      forceVectors: FIX_VECTORS
    }
  ]
} satisfies Scenario;
