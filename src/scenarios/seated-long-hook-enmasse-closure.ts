/**
 * "Seated Long Hook + Figure-Eight Laceback" — en masse space closure with the hook
 * seated against the canine bracket and anterior torque protected.
 *
 * Teaching case:
 *  - Angle Class II Division 1 with both upper first premolars extracted. Leveling is complete
 *    and a rigid 0.019x0.025" stainless-steel working wire is engaged; the extraction sites sit
 *    distal to upright canines and the incisor segment stands flared and protrusive. Everything
 *    now has to close by en masse anterior retraction.
 *  - The common setup fails twice. A short crimpable hook placed in the MIDDLE of the
 *    interbracket span (here, mid-extraction-site) carries a heavy NiTi closing coil, and under
 *    that load the crimp lets go: the hook slides DISTALLY along the wire toward the anchorage,
 *    the coil loses activation, the force decays, and the migrated tip crowds the soft tissue of
 *    the healing ridge. The classic rescue — crushing the sleeve harder with the plier — only
 *    raises the risk of nicking or bending the stainless-steel working archwire.
 *  - On top of the migration, the short hook keeps the pull at bracket height, occlusal to the
 *    anterior center of resistance: the residual lingual crown-tipping moment retroclines the
 *    incisors, deepens the overbite, and drags the wire into a posterior bow behind the segment.
 *  - The correct setup uses the anatomy as the hardware:
 *      1. A passive 0.010" stainless-steel FIGURE-EIGHT LACEBACK ligates the six anterior teeth
 *         over their brackets — 13-12-11-21-22-23 become one consolidated block that can only
 *         move together.
 *      2. A LONG (6–8 mm) crimpable hook is crimped on the archwire MESIAL to each canine and
 *         seated FLUSH against the mesial tie-wing of the canine bracket. Under the distal pull
 *         the hook immediately seats against the bracket, so the bracket itself is the absolute
 *         mechanical stop against distal sliding — minimal plier pressure is enough and the
 *         stainless wire is never nicked or bent by over-crimping.
 *      3. The hook points gingival and its extra length carries the force line apically, close to
 *         the anterior segment's center of resistance — the lingual crown-tipping moment is
 *         neutralized, so the incisors cannot retrocline, the overbite cannot deepen, and the
 *         archwire has no reason to bow posteriorly.
 *      4. Heavy NiTi closing coils run from each first-molar auxiliary tube to the long hook.
 *         The reciprocal is a modest, controlled share of mesial anchorage loss on the
 *         posterior segment.
 *  - With the hook seated and the segment consolidated, the six anterior teeth retract as ONE
 *    block: crowns and roots travel together, the presenting torque is protected instead of
 *    collapsing into retroclination, and the extraction sites close through the same coils.
 *
 * Treatment pathway:
 *  1. Working wire engaged         — 0.019x0.025" SS, extraction sites open, incisors flared
 *  2. The mid-span hook trap       — short hook crimped mid-site, loaded with heavy NiTi coils
 *  3. Slip verdict                 — hook migrated distally, coil slack, tip crowding the ridge
 *  4. Tipping verdict              — bracket-height pull retroclined incisors, bite deepened
 *  5. Clean re-base                — failed mechanics removed, presenting case restored
 *  6. The seated setup             — figure-eight laceback + long hooks seated on the canine
 *                                    mesial tie-wings + coils re-engaged
 *  7. En masse closure             — the consolidated block retracts bodily, torque protected
 *  8. Result hold                  — upright incisors, stable overbite, spaces closing
 */

import type {
  ClosingCoilSpec,
  ForceVectorSpec,
  HookSpec,
  LigatureWireSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* Auxiliary sets                                                       */
/* ------------------------------------------------------------------ */

/**
 * The trap: a SHORT crimpable hook crimped in the middle of the interbracket span (t = 0.5 along
 * the 13->15 span that crosses the extraction site). Its 3.4 mm stem keeps the force line at
 * bracket height, and a crimp that loose will migrate under a heavy coil.
 */
const TRAP_HOOK_R: HookSpec = {
  type: 'hook',
  id: 'hook-trap-13',
  arch: 'upper',
  wireBetween: ['13', '15'],
  t: 0.5,
  style: 'crimpable',
  length: 3.4,
  direction: 'gingival',
  bend: 'distal'
};

const TRAP_HOOK_L: HookSpec = { ...TRAP_HOOK_R, id: 'hook-trap-23', wireBetween: ['23', '25'] };

/**
 * The same trap hook AFTER the load wins: the crimp has slid distally along the wire (t = 0.78,
 * across the extraction site toward the second premolar), the coil span has shortened, and the
 * activation is gone.
 */
const SLIPPED_HOOK_R: HookSpec = { ...TRAP_HOOK_R, t: 0.78 };
const SLIPPED_HOOK_L: HookSpec = { ...SLIPPED_HOOK_R, id: 'hook-trap-23', wireBetween: ['23', '25'] };

/** Heavy NiTi closing coil from the first-molar auxiliary tube to the trap hook. */
const TRAP_COIL_R: ClosingCoilSpec = {
  type: 'closingCoil',
  from: { tooth: '16', site: 'auxTube' },
  to: { aux: 'hook-trap-13' },
  alloy: 'niti',
  turns: 14
};

const TRAP_COIL_L: ClosingCoilSpec = { ...TRAP_COIL_R, from: { tooth: '26', site: 'auxTube' }, to: { aux: 'hook-trap-23' } };

/** Full trap set: mid-span short hooks + heavy coils, both sides. No consolidation tie. */
const TRAP_SET = [TRAP_HOOK_R, TRAP_HOOK_L, TRAP_COIL_R, TRAP_COIL_L];

/** The slipped set: the same hardware after the crimp migrated distally. */
const SLIPPED_SET = [SLIPPED_HOOK_R, SLIPPED_HOOK_L, TRAP_COIL_R, TRAP_COIL_L];

/**
 * The fix, part 1: a passive 0.010" stainless-steel figure-eight laceback tied over the six
 * anterior brackets. The segment is one rigid block — no tooth can slide past its neighbour and
 * open a diastema while the sites close.
 */
const CONSOLIDATION: LigatureWireSpec = {
  type: 'ligatureWire',
  style: 'figure8',
  teeth: ['13', '12', '11', '21', '22', '23'],
  placement: 'over',
  alloy: 'ss'
};

/**
 * The fix, part 2: a LONG (7 mm) crimpable hook crimped on the archwire mesial to each canine
 * (t = 0.82 along the 12->13 span) and seated flush against the mesial tie-wing of the canine
 * bracket. The bracket is the absolute stop against distal sliding, so light crimp pressure
 * protects the stainless wire, and the gingival length drops the force line toward the anterior
 * center of resistance.
 */
const SEATED_HOOK_R: HookSpec = {
  type: 'hook',
  id: 'hook-13',
  arch: 'upper',
  wireBetween: ['12', '13'],
  t: 0.82,
  style: 'crimpable',
  length: 7,
  direction: 'gingival',
  bend: 'distal'
};

const SEATED_HOOK_L: HookSpec = { ...SEATED_HOOK_R, id: 'hook-23', wireBetween: ['22', '23'] };

/** The fix, part 3: heavy NiTi closing coils from each first-molar auxiliary tube to the hook. */
const COIL_R: ClosingCoilSpec = {
  type: 'closingCoil',
  from: { tooth: '16', site: 'auxTube' },
  to: { aux: 'hook-13' },
  alloy: 'niti',
  turns: 16
};

const COIL_L: ClosingCoilSpec = { ...COIL_R, from: { tooth: '26', site: 'auxTube' }, to: { aux: 'hook-23' } };

/** Full seated setup: consolidation tie + long seated hooks + heavy coils, both sides. */
const SEATED_SETUP = [CONSOLIDATION, SEATED_HOOK_R, SEATED_HOOK_L, COIL_R, COIL_L];

/* ------------------------------------------------------------------ */
/* Force-vector overlays                                                */
/* ------------------------------------------------------------------ */

/**
 * Trap: the coil force at the mid-span hook (cyan), the amber bracket-level reference lines with
 * CR markers showing how crownward the short hook's force line really sits, and the mesial
 * reaction the molars absorb.
 */
const TRAP_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { aux: 'hook-trap-13' }, to: { tooth: '16', site: 'auxTube' }, grams: 250, color: '#22d3ee' },
  { origin: { aux: 'hook-trap-23' }, to: { tooth: '26', site: 'auxTube' }, grams: 250, color: '#22d3ee' },
  { origin: { tooth: '13', site: 'slot' }, direction: 'distal', grams: 250, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '23', site: 'slot' }, direction: 'distal', grams: 250, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '16', site: 'bracketHook' }, direction: 'mesial', grams: 250, color: '#ef4444' },
  { origin: { tooth: '26', site: 'bracketHook' }, direction: 'mesial', grams: 250, color: '#ef4444' }
];

/**
 * Slip verdict: the crimp let go. The hook sits further distal, the coil span shortened, and the
 * decaying force reads as a shrunken cyan arrow — a fraction of the activation it started with.
 */
const SLIPPED_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { aux: 'hook-trap-13' }, to: { tooth: '16', site: 'auxTube' }, grams: 60, color: '#22d3ee' },
  { origin: { aux: 'hook-trap-23' }, to: { tooth: '26', site: 'auxTube' }, grams: 60, color: '#22d3ee' }
];

/**
 * Tipping verdict: the bracket-height reference lines with CR markers and the mesial molar
 * reaction, viewed from the front where the retroclination and deepened overbite are legible.
 */
const TIPPING_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '13', site: 'slot' }, direction: 'distal', grams: 250, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '23', site: 'slot' }, direction: 'distal', grams: 250, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '16', site: 'bracketHook' }, direction: 'mesial', grams: 250, color: '#ef4444' },
  { origin: { tooth: '26', site: 'bracketHook' }, direction: 'mesial', grams: 250, color: '#ef4444' }
];

/**
 * Fix: the real coil force at each seated hook (cyan) aimed at the molar tube, the amber
 * bracket-level references with CR markers showing how much lower the hooks sit, and the gray
 * mesial reaction the posterior segment absorbs.
 */
const FIX_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { aux: 'hook-13' }, to: { tooth: '16', site: 'auxTube' }, grams: 250, color: '#22d3ee' },
  { origin: { aux: 'hook-23' }, to: { tooth: '26', site: 'auxTube' }, grams: 250, color: '#22d3ee' },
  { origin: { tooth: '13', site: 'slot' }, direction: 'distal', grams: 250, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '23', site: 'slot' }, direction: 'distal', grams: 250, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '16', site: 'auxTube' }, direction: 'mesial', grams: 250, color: '#94a3b8' },
  { origin: { tooth: '26', site: 'auxTube' }, direction: 'mesial', grams: 250, color: '#94a3b8' }
];

/* ------------------------------------------------------------------ */
/* Pose sets                                                            */
/* ------------------------------------------------------------------ */

/**
 * The presenting protrusion, reused by the re-base stage so the reset restores the clinical case
 * (proclined segment, open sites) rather than a generic ideal arch. The flare is carried entirely
 * by third-order inclination (torque), with zero positional offsets, so every anterior contact
 * stays closed — the figure-eight tie can then hold those contacts through the whole closure.
 */
const PROTRUSION = {
  '11': { torque: 12 },
  '21': { torque: 12 },
  '12': { torque: 10 },
  '22': { torque: 10 },
  '13': { tip: 4 },
  '23': { tip: 4 }
};

/**
 * Bodily en-masse retraction of the consolidated 13-23 block: one shared 4.4 mm world posterior
 * translation (along -Z), expressed per tooth as its local distal + palatal components computed
 * from the engine's baseline frames (eMesial / eBuccal dot products), so every contact and the
 * midline are held exactly while the extraction sites close. Angular deltas are deliberately NOT
 * named — torque and tip inherit, which keeps the block rigid and the anterior torque protected.
 */
const BODILY_RETRACTION = {
  '13': { distal: 3.23, palatal: 2.99, centerOfRotation: 'cr' },
  '23': { distal: 3.23, palatal: 2.99, centerOfRotation: 'cr' },
  '12': { distal: 2.13, palatal: 3.85, centerOfRotation: 'cr' },
  '22': { distal: 2.13, palatal: 3.85, centerOfRotation: 'cr' },
  '11': { distal: 0.7, palatal: 4.34, centerOfRotation: 'cr' },
  '21': { distal: 0.7, palatal: 4.34, centerOfRotation: 'cr' }
} as const;

/* ------------------------------------------------------------------ */
/* Scenario                                                             */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'seated-long-hook-enmasse-closure',
    title: 'Seated Long Hook + Figure-Eight Laceback — En Masse Closure, Protected Torque',
    subtitle:
      'A mid-span hook migrates and over-crimping scars the wire · seating a long hook flush against the canine mesial tie-wing makes the bracket the stop and drops the force to the anterior CR',
    classification: 'Angle Class II Division 1',
    category: 'Hook Seating & Anterior Consolidation',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class II Division 1 with both upper first premolars extracted and a rigid 0.019x0.025" SS working wire engaged. The common en-masse setup crimps a short hook in the middle of the interbracket span and loads it with a heavy NiTi closing coil: under that load the crimp lets go, the hook slides distally along the wire toward the anchorage, the coil loses activation, the force decays, and the migrated tip crowds the healing ridge — while crushing the sleeve harder to stop the migration risks nicking or bending the stainless-steel archwire. The short hook also keeps the pull at bracket height, occlusal to the anterior center of resistance, so the lingual crown-tipping moment retroclines the incisors, deepens the overbite, and bows the wire posteriorly. The correct setup turns the anatomy into the hardware: a passive 0.010" stainless-steel figure-eight laceback consolidates the six anterior teeth into one block, and a long (6–8 mm) crimpable hook is seated flush against the mesial tie-wing of each canine bracket — the bracket itself is the absolute mechanical stop against distal sliding, so minimal plier pressure is enough and the wire is never nicked. The gingival length carries the force line down to the anterior segment\'s center of resistance, neutralizing the tipping moment, and heavy NiTi coils from the first-molar auxiliary tubes retract the consolidated segment bodily with the anterior torque protected.'
  },

  // t = 0: leveling complete, working wires engaged, protrusive segment, sites open.
  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Upper first premolars extracted; the sites sit distal to upright canines.
      '14': { missing: true },
      '24': { missing: true },
      // Protrusive presentation: flared incisor segment ready for en-masse retraction.
      ...PROTRUSION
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
      name: 'Working Wire Engaged — En Masse Closure Ready',
      timeframe: 'Month 7 · post-leveling',
      duration: 3.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Leveling is complete. Rigid 0.019x0.025" stainless-steel working wires are engaged in 0.022" slots, both upper first premolars have been extracted, and the flared protrusive anterior segment faces the extraction sites on each side. Everything now has to close by en-masse retraction.',
      mechanicsNote:
        '0.022" appliances · 0.019x0.025" SS upper & lower working wires · extraction sites open distal to upright canines · no auxiliaries engaged yet.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'midspan-hook-trap',
      name: 'The Mid-Span Hook Trap',
      timeframe: 'Months 8–9',
      duration: 5.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The common setup: a short crimpable hook is crimped in the middle of the interbracket span — here, mid-extraction-site — and a heavy NiTi closing coil pulls from each first-molar auxiliary tube. The force line sits at bracket height, crownward of the anterior center of resistance, so the segment drifts back with the crowns tipping lingually while the wire starts to bow behind it. And under that heavy load the loose crimp is already creeping distally along the wire.',
      mechanicsNote:
        'Short (3.4 mm) crimpable hook at mid-span of the extraction site · heavy NiTi closing coil molar aux tube -> hook · force line at bracket height, crownward of the CR = lingual crown tipping · no consolidation tie · crimp migration beginning under load.',
      teeth: {
        '13': { distal: 1.4, tip: -5, extrusion: 0.5 },
        '23': { distal: 1.4, tip: -5, extrusion: 0.5 },
        '12': { distal: 1.0, torque: -4, extrusion: 0.6 },
        '22': { distal: 1.0, torque: -4, extrusion: 0.6 },
        '11': { distal: 0.7, torque: -6, extrusion: 0.7 },
        '21': { distal: 0.7, torque: -6, extrusion: 0.7 },
        '15': { mesial: 0.9, tip: 2, intrusion: 0.7 },
        '25': { mesial: 0.9, tip: 2, intrusion: 0.7 },
        '16': { mesial: 1.0, tip: 2 },
        '26': { mesial: 1.0, tip: 2 }
      },
      auxiliaries: TRAP_SET,
      forceVectors: TRAP_VECTORS
    },
    {
      id: 'slip-verdict',
      name: 'Verdict — The Hook Slid Distally',
      timeframe: 'Month 9',
      duration: 5.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Held at the buccal view, the failure is unambiguous: the crimp let go under the heavy coil and the hook has migrated distally across the extraction site toward the second premolar. The coil span shortened, the activation is gone, the force has decayed to a fraction of what was prescribed, and the migrated tip now crowds the soft tissue of the healing ridge. Crushing the sleeve harder to stop the migration would only raise the risk of nicking or bending the stainless-steel working wire.',
      mechanicsNote:
        'End of the migration: hook slid distally along the wire (mid-site -> distal third of the site) · coil span shortened = activation lost, force decayed · tip crowding the healing ridge soft tissue · over-crimping is not the rescue: it risks nicking or bending the 0.019x0.025" SS wire.',
      teeth: {},
      auxiliaries: SLIPPED_SET,
      forceVectors: SLIPPED_VECTORS
    },
    {
      id: 'tipping-verdict',
      name: 'Verdict — Torque Lost, Bite Deepened',
      timeframe: 'Month 9',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The same attempt, held from the front with the roots visible: because the short hook kept the pull at bracket height — occlusal to the anterior center of resistance — the lingual crown-tipping moment was never neutralized. The incisors have retroclined, the overbite is deeper than it started, and the wire bows posteriorly behind the segment while the premolars sink. The mechanics moved crowns, not the segment.',
      mechanicsNote:
        'Bracket-height force line crownward of the anterior CR = uncompensated lingual crown-tipping moment · incisor retroclination with torque lost · deepened overbite · posterior bowing of the archwire behind the retracted segment.',
      teeth: {},
      forceVectors: TIPPING_VECTORS
    },
    {
      id: 'clean-rebase',
      name: 'Clean Re-base — Failed Mechanics Removed',
      timeframe: 'Month 10 · set-up',
      duration: 1.8,
      easing: 'easeOutCubic',
      cameraHint: 'threeQuarterRight',
      resetToIdeal: true,
      description:
        'The failed force system comes off and the case is re-based in one motion: the teeth return to their aligned positions with the presenting protrusion re-applied, the retroclination and the deepened overbite resolve, the wire is straight again, and the extraction sites stand fully open distal to upright canines — a clean base for the correct mechanics.',
      mechanicsNote:
        'Display-level re-base for the teaching sequence: the failed trap mechanics are removed, the arch returns to its aligned presenting state, and the extraction sites are re-established distal to the canines before the seated-hook setup is placed.',
      teeth: {
        '14': { missing: true },
        '24': { missing: true },
        ...PROTRUSION
      },
      auxiliaries: []
    },
    {
      id: 'seated-hook-setup',
      name: 'The Seated Setup — Figure-Eight Laceback + Long Hooks on the Canine Tie-Wings',
      timeframe: 'Months 10–11',
      duration: 5.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The anatomy becomes the hardware. A passive 0.010" stainless-steel figure-eight laceback ligates the six anterior teeth over their brackets so the segment can only move as one block. A long 7 mm crimpable hook is crimped on the archwire mesial to each canine and seated flush against the mesial tie-wing of the canine bracket: under the distal pull the hook immediately seats against the bracket, so the bracket itself is the absolute mechanical stop against migration — minimal plier pressure is enough, and the stainless wire is never nicked by over-crimping. Heavy NiTi closing coils run from each first-molar auxiliary tube to the hooks.',
      mechanicsNote:
        'Passive 0.010" SS figure-eight laceback over 13-23 (one consolidated block) · long (7 mm) gingivally oriented crimpable hooks seated flush against the mesial tie-wing of each canine bracket = bracket as absolute stop, no over-crimping · heavy NiTi closing coils molar aux tube -> hook.',
      teeth: {},
      auxiliaries: SEATED_SETUP,
      forceVectors: FIX_VECTORS
    },
    {
      id: 'enmasse-closure',
      name: 'En Masse Closure — Consolidated Block, Torque Protected',
      timeframe: 'Months 11–14',
      duration: 6.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The consolidated segment now retracts as one block. The figure-eight tie holds every contact and the midline, the seated hooks cannot migrate because the canine brackets take the load, and the gingival length of the hooks keeps the force line near the anterior center of resistance — so the incisors hold their torque instead of retroclining, the overbite stays level, and the wire has no reason to bow. Crowns and roots travel together while the extraction sites close; the posterior segment takes a modest, controlled share of the reaction.',
      mechanicsNote:
        'One shared 4.4 mm world posterior translation for 13-23, expressed per tooth as its local distal + palatal components (rigid block: contacts and midline held, torque/tip inherited = anterior torque protected) · figure-eight laceback holds every contact · hook seated on the canine mesial tie-wing = bracket stop (zero migration) · force line at the long hook ≈ anterior CR (tipping moment neutralized — no retroclination, no deepened overbite, no posterior bowing) · heavy NiTi coils molar aux tube -> hook · controlled mesial anchorage share on the posteriors.',
      teeth: {
        ...BODILY_RETRACTION,
        // The reciprocal: the posterior segment takes a modest, controlled mesial share.
        '15': { mesial: 2.0, tip: 2 },
        '25': { mesial: 2.0, tip: 2 },
        '16': { mesial: 1.6, tip: 1.5 },
        '26': { mesial: 1.6, tip: 1.5 }
      },
      auxiliaries: SEATED_SETUP,
      forceVectors: FIX_VECTORS
    },
    {
      id: 'result-hold',
      name: 'Result — Upright Segment, Stable Overbite, Spaces Closing',
      timeframe: 'Month 14',
      duration: 4.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The closure lands where the setup aims: the anterior segment sits retracted as one intact block with the incisors upright and their presenting torque protected instead of collapsing into retroclination, the overbite is stable, and the extraction sites are closing through the same coils. Nothing more than a laceback, two long hooks seated against the canine tie-wings, and two coils — with the brackets doing the work the plier used to.',
      mechanicsNote:
        'Consolidated segment retracted bodily with contacts and midline held · anterior torque protected (no retroclination), overbite stable · hook zero-migration at the canine mesial tie-wing · residual sites keep closing through the same coils · posterior segment took a controlled anchorage share.',
      teeth: {},
      auxiliaries: SEATED_SETUP,
      forceVectors: FIX_VECTORS
    }
  ]
} satisfies Scenario;
