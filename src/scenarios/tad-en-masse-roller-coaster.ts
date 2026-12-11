/**
 * "TADs + Power Arms vs the Roller-Coaster" — en masse space closure with vertical and
 * transverse arch control.
 *
 * Teaching case:
 *  - Angle Class I bimaxillary protrusion with both upper first premolars extracted. Leveling is
 *    complete and a rigid 0.019x0.025" stainless-steel working wire is engaged; the extraction
 *    sites sit distal to upright canines and the incisor segment stands flared and protrusive.
 *  - The conventional trap is to close the space with sliding mechanics alone: an elastomeric chain
 *    runs from each first-molar hook to the anterior segment, and the pull acts at BRACKET HEIGHT —
 *    occlusal to the anterior center of resistance. Three failures follow at once:
 *      1. The horizontal force passes occlusal to the center of resistance, generating a clockwise
 *         distal crown-tipping moment on the retracted segment. To resist it, the archwire must
 *         deliver a counter-moment, and it does so by DEFLECTING: the anteriors tip back and
 *         extrude while the premolar segment sinks, drawing the wire into an exaggerated Curve of
 *         Spee-like dip — the classic "roller-coaster" occlusal plane with a deepening overbite.
 *      2. The same pull applies its reciprocal mesially at bracket height to the posterior segment,
 *         so the molars and premolars tip mesially — anchorage is paid for by the posteriors.
 *      3. Because the reaction is carried by teeth rather than bone, the posterior crowns also roll
 *         palatally and the transverse arch form constricts.
 *  - The correct sequence re-bases the case in one motion (resetToIdeal re-applies the presenting
 *    protrusion over aligned teeth): the failed mechanics come off, the canine-lateral contacts
 *    close, the extraction sites stand fully open again, and the wire is straight — a clean base
 *    for the correct force system. No narration is spent on the reset; the cut carries it.
 *  - The correct setup then takes the force system off the teeth and hands it to bone:
 *      1. Two interradicular mini-implants (TADs) are placed buccally between the second premolar
 *         and first molar roots, about 6.5 mm apical to the CEJ midpoint. (Infrazygomatic-crest or
 *         buccal-shelf screws serve the same goal at ~9.5 / ~8.5 mm apical offsets when root
 *         proximity or bone quantity demands a higher or more posterior site.)
 *      2. A passive 0.010" steel FIGURE-EIGHT tie ligates the six anterior teeth over the
 *         brackets, so the segment can only move as ONE block — no tooth can slide past its
 *         neighbour and open a diastema while the space closes.
 *      3. EXTENDED CRIMPABLE POWER ARMS are crimped onto the base archwire just distal to each
 *         canine, pointing gingival. Their extra length carries the force line apically, close to
 *         the anterior center of resistance.
 *      4. NiTi closed-coil springs run from each screw head to its power arm. The retraction vector
 *         is now horizontal AND apical: the tipping moment arm to the CR shrinks to near zero, the
 *         wire no longer needs to deflect, and the residual vertical component is a subtle
 *         INTRUSIVE force on the anteriors that holds the occlusal plane flat.
 *      5. The reaction of every coil lands on the mini-implant — bone, not molars — so the
 *         posterior crowns stay upright and the transverse arch form is preserved.
 *  - With the vector redirected, the ligated anterior segment retracts BODILY: the stage
 *    translates 13-23 by one shared posterior world vector (expressed per tooth as its local
 *    distal + palatal components, computed from the engine's arch frames), so crown and root of
 *    every tooth travel together, every contact and the midline are held exactly, the overjet
 *    returns to its ideal value, and the extraction sites close without a single diastema. The
 *    residual site space continues to close through the same coils after the shown phase.
 *
 * Treatment pathway:
 *  1. Working wire engaged      — 0.019x0.025" SS, extraction spaces open, incisors flared
 *  2. The bracket-level trap    — chain molar hook -> anterior segment at bracket height
 *  3. Verdict hold              — wire bows, premolars sink, bite deepens, anchorage collapses
 *  4. Clean re-base             — failed mechanics removed, aligned protrusive base restored
 *  5. The TAD setup             — interradicular screws + figure-8 tie + power arms + NiTi coils
 *  6. Bodily closure            — the ligated segment slides back as one block, plane flat
 *  7. Result hold               — contacts intact, overjet ideal, posteriors unmoved
 */

import type {
  ClosingCoilSpec,
  ForceVectorSpec,
  HookSpec,
  LigatureWireSpec,
  PowerChainSpec,
  Scenario,
  TadSpec
} from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* Auxiliary sets                                                       */
/* ------------------------------------------------------------------ */

/**
 * The trap: an elastomeric chain from each first-molar hook, over the second premolar, to the
 * canine bracket. The pull is horizontal at bracket level — occlusal to the anterior center of
 * resistance — and its reciprocal loads the posterior teeth.
 */
const CHAIN_TRAP_R: PowerChainSpec = {
  type: 'powerChain',
  anchors: [{ tooth: '16', site: 'bracketHook' }, '15', '13'],
  color: '#6ba3be'
};

const CHAIN_TRAP_L: PowerChainSpec = {
  ...CHAIN_TRAP_R,
  anchors: [{ tooth: '26', site: 'bracketHook' }, '25', '23']
};

/**
 * The presenting protrusion, reused by the re-base stage so the reset restores the clinical
 * case (flared segment, open sites) rather than a generic ideal arch.
 */
const PROTRUSION = {
  '11': { buccal: 2.0, torque: 8 },
  '21': { buccal: 2.0, torque: 8 },
  '12': { buccal: 1.6, torque: 6 },
  '22': { buccal: 1.6, torque: 6 },
  '13': { buccal: 1.0, tip: 4 },
  '23': { buccal: 1.0, tip: 4 }
};

/**
 * The fix, part 1: interradicular mini-implants between the second premolar and first molar roots,
 * ~6.5 mm apical to the CEJ midpoint on the buccal cortical plate. Infrazygomatic-crest or
 * buccal-shelf screws (apicalOffset ~9.5 / ~8.5) are the same solution at higher sites.
 */
const TAD_R: TadSpec = {
  type: 'tad',
  id: 'tad-ur56',
  betweenTeeth: ['15', '16'],
  side: 'buccal',
  apicalOffset: 6.5,
  buccalOffset: 1.0,
  length: 10,
  diameter: 1.6,
  insertionAngle: 25,
  style: 'interradicular'
};

const TAD_L: TadSpec = { ...TAD_R, id: 'tad-ul56', betweenTeeth: ['25', '26'] };

/**
 * The fix, part 2: a passive 0.010" stainless-steel figure-eight tie over the six anterior
 * brackets. The segment is now one rigid block — retraction moves every tooth together and no
 * diastema can open while the extraction sites close.
 */
const CONSOLIDATION: LigatureWireSpec = {
  type: 'ligatureWire',
  style: 'figure8',
  teeth: ['13', '12', '11', '21', '22', '23'],
  placement: 'over'
};

/**
 * The fix, part 3: extended crimpable power arms crimped onto the base archwire just distal to
 * each canine (t = 0.30 along the 13->15 span that crosses the extraction site) and pointing
 * gingival. Their length carries the force line apically toward the anterior center of resistance.
 */
const POWER_ARM_R: HookSpec = {
  type: 'hook',
  id: 'arm-ur13',
  arch: 'upper',
  wireBetween: ['13', '15'],
  t: 0.3,
  style: 'powerArm',
  length: 7.5,
  direction: 'gingival',
  bend: 'distal'
};

const POWER_ARM_L: HookSpec = { ...POWER_ARM_R, id: 'arm-ul23', wireBetween: ['23', '25'] };

/**
 * The fix, part 4: NiTi closed-coil springs from each screw head to its power arm. The coil line
 * runs distal AND apical — the retraction vector now passes close to the center of resistance and
 * carries a subtle intrusive component. The reaction lands on the screw, in bone.
 */
const COIL_R: ClosingCoilSpec = {
  type: 'closingCoil',
  from: { tad: 'tad-ur56' },
  to: { aux: 'arm-ur13' },
  alloy: 'niti',
  turns: 14
};

const COIL_L: ClosingCoilSpec = { ...COIL_R, from: { tad: 'tad-ul56' }, to: { aux: 'arm-ul23' } };

/** Full TAD setup: screws + figure-eight tie + power arms + coils, both sides. */
const TAD_SETUP = [TAD_R, TAD_L, CONSOLIDATION, POWER_ARM_R, POWER_ARM_L, COIL_R, COIL_L];

/* ------------------------------------------------------------------ */
/* Force-vector overlays                                                */
/* ------------------------------------------------------------------ */

/**
 * Trap: distal pull applied at the bracket slot — occlusal to the CR (amber, with CR marker) — and
 * the mesial reaction the molars receive (red). Nothing carries the reaction but teeth.
 */
const TRAP_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { tooth: '13', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '23', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '16', site: 'bracketHook' }, direction: 'mesial', grams: 150, color: '#ef4444' },
  { origin: { tooth: '26', site: 'bracketHook' }, direction: 'mesial', grams: 150, color: '#ef4444' }
];

/**
 * Fix: the real coil force at each power arm aimed at the screw head (cyan), the amber bracket-level
 * reference lines with CR markers showing how much lower the arms sit, and the gray reaction the
 * bone absorbs at each screw.
 */
const FIX_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { aux: 'arm-ur13' }, to: { tad: 'tad-ur56' }, grams: 150, color: '#22d3ee' },
  { origin: { aux: 'arm-ul23' }, to: { tad: 'tad-ul56' }, grams: 150, color: '#22d3ee' },
  { origin: { tooth: '13', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' },
  { origin: { tooth: '23', site: 'slot' }, direction: 'distal', grams: 150, showCR: true, color: '#f59e0b' },
  { origin: { tad: 'tad-ur56' }, direction: 'mesial', grams: 150, color: '#94a3b8' },
  { origin: { tad: 'tad-ul56' }, direction: 'mesial', grams: 150, color: '#94a3b8' }
];

/**
 * Bodily closure: the ligated 13-23 segment translates as ONE rigid block ~4 mm posteriorly in
 * world space. Each tooth's share is expressed in its own local axes (distal along the arch
 * tangent + palatal along the arch normal, from the engine's baseline frames), so every contact
 * and the midline are held exactly while the extraction sites close. Verified against
 * computeToothWorldTransform: max deviation from the shared world vector < 0.01 mm.
 */
const BODILY_RETRACTION = {
  '13': { distal: 2.94, palatal: 2.71 },
  '23': { distal: 2.94, palatal: 2.71 },
  '12': { distal: 1.94, palatal: 3.5 },
  '22': { distal: 1.94, palatal: 3.5 },
  '11': { distal: 0.63, palatal: 3.95 },
  '21': { distal: 0.63, palatal: 3.95 }
};

/* ------------------------------------------------------------------ */
/* Scenario                                                             */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'tad-en-masse-roller-coaster',
    title: 'TADs + Power Arms — En Masse Closure Without the Roller-Coaster',
    subtitle:
      'A bracket-level chain bows the wire, deepens the bite and tips the posteriors · interradicular mini-implants with a figure-eight tie and extended power arms drop the pull to the center of resistance and retract the segment as one block',
    classification: 'Angle Class I — Bimaxillary Protrusion',
    category: 'TAD-Anchored En Masse Space Closure',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Angle Class I bimaxillary protrusion with both upper first premolars extracted and a rigid 0.019x0.025" SS working wire engaged. Conventional sliding mechanics close the space with chains running at bracket height — occlusal to the anterior center of resistance — so the retraction force generates a clockwise tipping moment the archwire can only resist by deflecting: the anteriors tip back and extrude, the premolar segment sinks, the wire bows into an exaggerated Curve of Spee-like dip, the overbite deepens, the molars tip mesially under the reciprocal, and the posterior crowns roll palatally — the classic roller-coaster collapse. The correct sequence re-bases the case to an aligned protrusive setup, then replaces the reaction-bearing teeth with bone: two interradicular mini-implants between the second premolar and first molar roots, a passive figure-eight steel tie that ligates the six anterior teeth into one block, extended crimpable power arms crimped just distal to the canines, and NiTi closed-coil springs from each screw head to each arm. The retraction vector drops apically to the center of resistance, neutralizing wire deflection and the tipping moment while adding a subtle intrusive component that keeps the occlusal plane flat — and every gram of reaction is absorbed by the screws, so the ligated segment slides back bodily as one block, contacts and midline held exactly, with the posterior segment and the transverse arch form untouched.'
  },

  // t = 0: leveling complete, working wires engaged, protrusive anterior segment, spaces open.
  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Upper first premolars extracted; the sites sit distal to upright canines.
      '14': { missing: true },
      '24': { missing: true },
      // Bimaxillary protrusion presentation: flared, protrusive incisor segment.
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
      name: 'Working Wire Engaged — Space Closure Ready',
      timeframe: 'Month 7 · post-leveling',
      duration: 3.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Leveling is complete. Rigid 0.019x0.025" stainless-steel working wires are engaged in 0.022" slots, both upper first premolars have been extracted, and the flared protrusive incisor segment faces the extraction sites on each side. Everything now has to close by anterior retraction.',
      mechanicsNote:
        '0.022" appliances · 0.019x0.025" SS upper & lower working wires · extraction spaces open distal to upright canines · no auxiliaries engaged yet.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'bracket-level-trap',
      name: 'The Bracket-Level Chain Trap',
      timeframe: 'Months 8–9',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The conventional attempt: an elastomeric chain runs from each first-molar hook to the anterior segment, and nothing else is added. The pull is horizontal at bracket height — occlusal to the anterior center of resistance — so it generates a clockwise distal crown-tipping moment on the retracted segment. The archwire resists only by deflecting: the anteriors tip back and extrude while the premolar segment sinks, drawing the wire into an exaggerated Curve of Spee-like dip, and the overbite deepens. Meanwhile the reciprocal loads the posterior segment at bracket height, so the molars and premolars tip mesially and their crowns roll palatally, constricting the transverse arch form — the roller-coaster collapse.',
      mechanicsNote:
        'Elastomeric chain molar hook -> second premolar -> anterior segment at ~150 g · force line occlusal to the CR = clockwise tipping moment · wire deflects: anterior extrusion + premolar intrusion = exaggerated Curve of Spee-like bow and a deepened overbite · reciprocal mesializes and palatally rolls the posteriors (anchorage + transverse loss).',
      teeth: {
        '13': { distal: 1.4, tip: -6, extrusion: 0.7 },
        '23': { distal: 1.4, tip: -6, extrusion: 0.7 },
        '12': { distal: 1.1, buccal: 1.2, torque: 4, tip: -4, extrusion: 0.8 },
        '22': { distal: 1.1, buccal: 1.2, torque: 4, tip: -4, extrusion: 0.8 },
        '11': { distal: 0.8, buccal: 1.4, torque: 5, tip: -3, extrusion: 0.9 },
        '21': { distal: 0.8, buccal: 1.4, torque: 5, tip: -3, extrusion: 0.9 },
        '15': { mesial: 1.0, tip: 3, palatal: 0.5, torque: -4, intrusion: 1.5 },
        '25': { mesial: 1.0, tip: 3, palatal: 0.5, torque: -4, intrusion: 1.5 },
        '16': { mesial: 1.2, tip: 3.5, palatal: 0.6, torque: -5, intrusion: 0.9 },
        '26': { mesial: 1.2, tip: 3.5, palatal: 0.6, torque: -5, intrusion: 0.9 }
      },
      auxiliaries: [CHAIN_TRAP_R, CHAIN_TRAP_L],
      forceVectors: TRAP_VECTORS
    },
    {
      id: 'trap-verdict',
      name: 'Verdict — The Roller-Coaster Takes Shape',
      timeframe: 'Month 9',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Held at the frontal view with the roots visible, the failed attempt is unambiguous: the incisor segment has tipped back and extruded so the overbite is deeper than it started, the premolars have sunk below their neighbours, and the archwire visibly bows into an exaggerated Curve of Spee-like dip between the dragged anteriors and the mesially tipped posteriors. The chain closed space, but it spent anchorage, vertical and transverse form to do it.',
      mechanicsNote:
        'End of trap: premolar intrusion with the wire bowing into an exaggerated Curve of Spee-like dip · deepened anterior overbite · mesial crown tipping and palatal crown roll on the posterior segment · space closing by rotation and anchorage loss, not by bodily movement.',
      teeth: {},
      forceVectors: TRAP_VECTORS
    },
    {
      id: 'clean-rebase',
      name: 'Clean Re-base — Failed Mechanics Removed',
      timeframe: 'Month 10 · set-up',
      duration: 1.6,
      easing: 'easeOutCubic',
      cameraHint: 'threeQuarterRight',
      resetToIdeal: true,
      description:
        'The failed force system comes off and the case is re-based in one motion: the teeth return to their aligned positions with the presenting protrusion re-applied, the canine-lateral contacts close, the exaggerated wire curve and the deepened overbite resolve, and the extraction sites stand fully open again distal to upright canines — a clean base for the correct mechanics.',
      mechanicsNote:
        'Display-level re-base for the teaching sequence: the failed trap mechanics are removed, the arch returns to its aligned presenting state, and the extraction spaces are re-established distal to the canines before the TAD setup is placed.',
      teeth: {
        '14': { missing: true },
        '24': { missing: true },
        ...PROTRUSION
      },
      auxiliaries: []
    },
    {
      id: 'tad-setup',
      name: 'The TAD Setup — Screws, Figure-Eight Tie, Power Arms, Coils',
      timeframe: 'Months 10–11',
      duration: 4.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The force system is moved off the teeth and into bone. Two interradicular mini-implants are placed buccally between the second premolar and first molar roots, about 6.5 mm apical to the CEJ midpoint (infrazygomatic-crest or buccal-shelf screws serve the same goal at higher sites when root proximity demands it). A passive figure-eight steel tie ligates the six anterior teeth over their brackets so the segment can only move as one block, extended crimpable power arms are crimped onto the base wire just distal to each canine and point gingival, and NiTi closed-coil springs run from each screw head to each arm. The retraction vector now sits close to the anterior center of resistance, and the reaction of every coil is waiting to land on bone instead of molars.',
      mechanicsNote:
        'Interradicular TADs between 15/16 and 25/26 (apicalOffset 6.5 mm, buccal) · passive 0.010" SS figure-eight tie over 13-23 (the segment retracts as one block — no diastemas) · extended power arms crimped distal to the canines (length 7.5 mm, gingival) · NiTi closing coils screw head -> power arm.',
      teeth: {},
      auxiliaries: TAD_SETUP,
      forceVectors: FIX_VECTORS
    },
    {
      id: 'bodily-closure',
      name: 'Bodily En Masse Retraction',
      timeframe: 'Months 11–14',
      duration: 6.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The same closing force now retracts the whole ligated segment bodily. The figure-eight tie makes 13-23 one rigid block, and the block translates ~4 mm posteriorly as a unit — every interproximal contact and the midline are held exactly, so the extraction sites close without a single diastema. With the pull running close to the center of resistance, the tipping moment arm shrinks to near zero, the wire never has to deflect, and the coil\u2019s subtle intrusive component holds the occlusal plane flat. Because each coil\u2019s reaction lands on its mini-implant, the molars and premolars simply never move. The residual site space continues to close through the same coils after this phase.',
      mechanicsNote:
        'One shared posterior world translation for 13-23, expressed per tooth as its local distal + palatal components (max deviation < 0.01 mm) · figure-eight tie holds every contact · coil force line at the power arm ≈ anterior CR (tipping moment neutralized, wire straight) · subtle intrusive vector flattens the occlusal plane · reaction absorbed by bone (posteriors untouched) · overjet returns to its ideal value.',
      teeth: BODILY_RETRACTION,
      auxiliaries: TAD_SETUP,
      forceVectors: FIX_VECTORS
    },
    {
      id: 'result-hold',
      name: 'Result — Flat Plane, Intact Contacts, Anchored Posteriors',
      timeframe: 'Month 14',
      duration: 4.2,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The closure lands where the setup aims: the anterior segment sits retracted as one intact block with every contact and the midline exactly where they started, the overjet is back at its ideal value, the occlusal plane is flat, and the posterior segment is upright and unmoved in all three planes because bone, not molars, paid the reaction. The roller-coaster never ran, and the residual site space keeps closing through the same coils.',
      mechanicsNote:
        'Segment retracted bodily with contacts and midline held · overjet ideal, occlusal plane flat · molars and premolars upright with transverse arch form intact · residual site space continues closing through the same coils — the same arms accept elastics or chains for any finishing detailing.',
      teeth: {},
      auxiliaries: TAD_SETUP,
      forceVectors: FIX_VECTORS
    }
  ]
} satisfies Scenario;
