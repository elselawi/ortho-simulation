/**
 * "Crimpable Hook + Steel Ligature" — controlled canine retraction with a sliding setup.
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
 *    force is spent in rotation and tipping, so the crown does not translate down the archwire.
 *  - The correct sliding setup combines three parts on the same base wire:
 *      1. A stainless-steel CRIMPABLE surgical hook swaged onto the 0.019x0.025" SS base archwire
 *         just distal to the canine bracket, pointing gingival. It carries the chain below bracket
 *         height — closer to the center of resistance — so the second-order moment arm shrinks and
 *         distal crown tipping is minimized.
 *      2. A 0.010" stainless-steel FIGURE-EIGHT LIGATURE WIRE tying the canine bracket to the base
 *         archwire. The metal-to-metal tie holds the crown against the wire, so the canine is forced
 *         to move with the wire and slides along the archwire like a track instead of spinning or
 *         tipping.
 *      3. The ACTIVE element — here an elastomeric power chain (an elastic thread or a NiTi
 *         closed-coil spring delivers the same pull) — runs from the molar hook, over the second
 *         premolar, to the crimpable hook.
 *  - A strong stainless-steel base wire with a 0.025" cross-section (0.018x0.025" or 0.019x0.025")
 *    together with the steel ligature tie limits tipping and rotation. Stainless steel also has
 *    lower friction than NiTi or TMA, so the tooth can slide more freely.
 *  - The trial resets to the starting condition. The rotated, tipped trap pose is discarded before
 *    the sliding setup is shown, so the canine is seen sliding from the same starting position used
 *    at the beginning of the case.
 *
 * Treatment pathway:
 *  1. Working wire engaged            — 0.019x0.025" SS, canines end-on, extraction spaces open
 *  2. The bracket-level chain trap    — chain molar hook -> labial canine bracket, no ligature
 *  3. Verdict hold                    — distopalatal rotation + distal crown tip at the occlusal view
 *  4. Reset                           — discard the trial; canines return to the starting end-on pose
 *  5. The ligature setup              — crimpable hooks + steel ligature ties + chain re-routed
 *  6. Controlled retraction           — bodily distal movement, rotation and tipping held flat
 *  7. Result hold                     — upright, unrotated canine, crown and root moving together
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
 * 0.010" stainless-steel figure-eight ligature wire tying the canine bracket to the base archwire.
 * The rigid metal-to-metal tie holds the crown against the wire, so the canine must slide along
 * the archwire rather than rotate or tip independently.
 */
const LIGATURE_TIE_R: LigatureWireSpec = {
  type: 'ligatureWire',
  id: 'ss-tie-13',
  tooth: '13',
  style: 'shortFigure8',
  placement: 'over',
  replaceElastomeric: true,
  pigtailCorner: 'mesioocclusal',
  wireRadius: 0.127,
  twists: 4,
  alloy: 'ss'
};

const LIGATURE_TIE_L: LigatureWireSpec = { ...LIGATURE_TIE_R, id: 'ss-tie-23', tooth: '23' };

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

/** Full sliding setup: hook + steel ligature tie + chain, both sides. */
const SLIDING_SETUP: AuxSpec[] = [
  CRIMP_HOOK_R,
  CRIMP_HOOK_L,
  LIGATURE_TIE_R,
  LIGATURE_TIE_L,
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
    title: 'Crimpable Hook + Steel Ligature — Controlled Canine Retraction',
    subtitle:
      'Chain at bracket level spins and tips the canine · a steel ligature ties it to the archwire and a crimpable hook lowers the force line toward the CR',
    classification: 'Angle Class II Division 1',
    category: 'Canine Retraction & Ligature Mechanics',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class II Division 1 with both upper first premolars extracted and a rigid 0.019x0.025" stainless-steel working wire engaged. A power chain run straight from the first molar hook to the labial canine bracket applies a horizontal distalizing force at bracket height — buccal and crownward of the canine center of resistance — producing a strong distopalatal rotational moment around the long axis plus second-order distal crown tipping. The sliding setup fixes both: a crimpable hook swaged onto the base archwire just distal to the canine carries the chain gingivally, closer to the center of resistance, trimming the second-order moment arm, while a 0.010" stainless-steel figure-eight ligature wire ties the canine bracket to the archwire and holds the crown against the wire so the tooth must slide along it. A strong stainless-steel base wire (0.018x0.025" or 0.019x0.025") helps limit tipping, and stainless steel has lower friction than NiTi or TMA. The demonstration resets to the starting canine position before the sliding setup is shown, so retraction is seen from a clean baseline rather than from the failed trap. The same chain force — replaceable by elastic thread or a NiTi closed-coil spring — then retracts the canine bodily: upright, unrotated, crown and root moving together.'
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
        'The tempting shortcut: an elastomeric power chain runs straight from the first molar hook to the labial canine bracket, with nothing else added. The 150 g pull is horizontal at bracket height — buccal to the canine center of resistance and well crownward of it — so it delivers a strong distopalatal rotational moment around the long axis and a second-order distal crown-tipping moment. The canine spins disto-palatally and tips distally in place: the force is spent in rotation and tipping, and the crown does not translate down the archwire.',
      mechanicsNote:
        'Power chain molar hook -> second premolar -> labial canine bracket at ~150 g · no steel ligature tie · no crimpable hook · force line buccal and crownward of the CR = distopalatal rotation + distal crown tip.',
      teeth: {
        '13': { distal: 0, rotation: 25, tip: -12 },
        '23': { distal: 0, rotation: 24, tip: -11 },
        '16': { mesial: 0, tip: 2 },
        '26': { mesial: 0, tip: 2 }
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
        'End of trap: ~25° distopalatal crown rotation and 12° distal crown tip on the canines · the crown did not translate down the archwire; rotation and tipping consumed the force.',
      teeth: {},
      forceVectors: TRAP_VECTORS
    },
    {
      id: 'reset',
      name: 'Reset — Discard the Trial',
      timeframe: 'Same visit · reset to the starting condition',
      duration: 2.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The failed chain trial is discarded: both canines return to the starting end-on position with the extraction spaces open and no auxiliary engaged. This is the same starting condition as the beginning of the case, so the sliding setup is tested on the original problem rather than on the rotation and tipping left by the trap.',
      mechanicsNote:
        'Reset discards the trial rotation (25°/24° mesial-out) and distal crown tip (12°/11°); the trial produced no translation. The canines return to the starting end-on position, the 0.019x0.025" SS base wires remain engaged, and the extraction spaces are open.',
      teeth: {
        '13': { distal: 0, rotation: 0, tip: 0 },
        '23': { distal: 0, rotation: 0, tip: 0 },
        '16': { mesial: 0, tip: 0 },
        '26': { mesial: 0, tip: 0 }
      },
      auxiliaries: []
    },
    {
      id: 'ligature-setup',
      name: 'The Ligature Setup — Hook + Steel Ligature + Chain',
      timeframe: 'Months 11–12',
      duration: 4.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The sliding setup is assembled on the same base wire. A stainless-steel crimpable hook is swaged onto the 0.019x0.025" archwire just distal to each canine and points gingival; a 0.010" stainless-steel figure-eight ligature wire ties each canine bracket to the archwire; and the same power chain is re-routed from the molar hook over the second premolar onto the crimpable hook. The chain line drops below bracket height toward the center of resistance, and the steel ligature now locks the crown to the wire so the canine can only slide along the archwire as it retracts.',
      mechanicsNote:
        'Crimpable hook on the SS base wire distal to each canine (force line gingival to the bracket) · 0.010" SS figure-eight ligature wire tying each canine bracket to the archwire · chain re-routed to the hook · no new wire, no new bracket.',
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
        'The same chain force now retracts the canine bodily into the extraction space. The 0.010" stainless-steel ligature wire keeps the canine bracket locked to the archwire, so the crown cannot rotate or tip independently; the hook\u2019s lower force line trims the second-order moment and the strong 0.019x0.025" stainless-steel base wire resists tipping. The canine travels distally, upright and unrotated, and the space closes with parallel walls.',
      mechanicsNote:
        'Steel ligature ties the crown to the wire (no spin or independent tip) · crimpable hook carries the chain gingival to the bracket (shorter second-order arm to the CR) · 0.019x0.025" SS base wire and lower-friction stainless steel encourage sliding · bodily distal retraction.',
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
        'The retraction phase lands where the setup aims: each canine is upright and unrotated with the crown and root having moved together, a small residual space remains for en masse incisor retraction through the same hooks, and the mechanics never needed anything more than a ligature wire, a hook and a chain on a rigid rectangular stainless-steel base wire.',
      mechanicsNote:
        'Canines upright and unrotated at their Class I targets · crown and root translated together · residual space reserved for incisor retraction · the same hook accepts elastic thread or a NiTi closed coil in place of the chain.',
      teeth: {},
      auxiliaries: SLIDING_SETUP,
      forceVectors: FIX_VECTORS
    }
  ]
} satisfies Scenario;
