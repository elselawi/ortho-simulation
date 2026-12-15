/**
 * Classic Roth canine sliding mechanics — power arm + passive steel figure-eight.
 *
 * Teaching focus:
 * - Classic Roth maxillary canine tip is described as 11–13° versus 8° in MBT. The
 *   DSL has no bracket-prescription geometry, so the +12° crown-mesial canine pose
 *   below is an explicit visual stand-in for the root-distal angulation—not a Roth
 *   bracket model or a simulated prescription comparison.
 * - The user-supplied study finding is reported in the reel: Roth maxillary canines
 *   retracted about 0.16 mm/month slower than MBT. This simulation does not calculate
 *   contact-angle binding, friction, a biological rate, or force from tooth motion.
 * - A short gingival power arm carries the NiTi closing-coil line closer to the canine
 *   center of resistance. Loose 0.010-inch stainless-steel short figure-eight ties
 *   replace the elastomeric canine rings and are intended to resist first-order rotation
 *   without being cinched down on the working wire. Their tension and friction are not
 *   numerically modeled by the DSL.
 *
 * The retraction endpoint is a prescribed, illustrative bodily translation for viewing,
 * not a longitudinal treatment prediction. Both upper first-premolar spaces remain open.
 */

import type {
  ClosingCoilSpec,
  ForceVectorSpec,
  HookSpec,
  LigatureWireSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

const POWER_ARM_R: HookSpec = {
  type: 'hook',
  id: 'powerarm-ur13',
  arch: 'upper',
  anchor: { tooth: '13', site: 'slot' },
  style: 'powerArm',
  length: 4.8,
  direction: 'gingival',
  bend: 'distal'
};

const POWER_ARM_L: HookSpec = {
  ...POWER_ARM_R,
  id: 'powerarm-ul23',
  anchor: { tooth: '23', site: 'slot' }
};

const TIE_R: LigatureWireSpec = {
  type: 'ligatureWire',
  tooth: '13',
  style: 'shortFigure8',
  alloy: 'ss',
  wireRadius: 0.127,
  replaceElastomeric: true
};

const TIE_L: LigatureWireSpec = { ...TIE_R, tooth: '23' };

const COIL_R: ClosingCoilSpec = {
  type: 'closingCoil',
  from: { tooth: '16', site: 'auxTube' },
  to: { aux: 'powerarm-ur13' },
  alloy: 'niti',
  turns: 12
};

const COIL_L: ClosingCoilSpec = {
  ...COIL_R,
  from: { tooth: '26', site: 'auxTube' },
  to: { aux: 'powerarm-ul23' }
};

const SLIDING_SETUP = [POWER_ARM_R, POWER_ARM_L, TIE_R, TIE_L, COIL_R, COIL_L];

/** Cyan arrows show the spring line; amber arrows mark the bracket-height comparison and CR. */
const SLIDING_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { aux: 'powerarm-ur13' },
    to: { tooth: '16', site: 'auxTube' },
    length: 5,
    color: '#22d3ee'
  },
  {
    origin: { aux: 'powerarm-ul23' },
    to: { tooth: '26', site: 'auxTube' },
    length: 5,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '13', site: 'slot' },
    direction: 'distal',
    length: 3.2,
    showCR: true,
    color: '#f59e0b'
  },
  {
    origin: { tooth: '23', site: 'slot' },
    direction: 'distal',
    length: 3.2,
    showCR: true,
    color: '#f59e0b'
  }
];

export default {
  meta: {
    id: 'roth-canine-sliding-mechanics',
    title: 'Classic Roth Canine Sliding — Power Arm + Steel Tie',
    subtitle: 'A gingival force line and loose 0.010-inch steel figure-eight address canine tipping, rotation, and ligation drag',
    classification: 'Maxillary canine extraction-space closure · classic Roth mechanics',
    category: 'Canine Retraction & Sliding Mechanics',
    defaultCamera: 'threeQuarterRight',
    summary:
      'A teaching setup for bilateral maxillary canine sliding on a 0.017x0.025-inch stainless-steel working wire in 0.022-inch twin-bracket slots. The narrative compares classic Roth canine tip (11–13 degrees) with MBT (8 degrees) and reports the supplied study finding of about 0.16 mm/month slower Roth retraction. A short gingival power arm and NiTi closed-coil spring bring the horizontal retraction component closer to the canine center of resistance; a loose 0.010-inch stainless-steel figure-eight tie replaces the elastomeric ring and is intended to resist distopalatal rotation. Bracket prescription, friction, contact-angle binding, tie tension, force, and biological rate are explained clinically but are not computed by the visual engine.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },
    teeth: {
      // Bilateral first-premolar extraction spaces are the sliding/retraction sites.
      '14': { missing: true },
      '24': { missing: true },
      // +12° crown-mesial tip illustrates the reported Roth range and distal root position.
      '13': { tip: 12, centerOfRotation: 'cr' },
      '23': { tip: 12, centerOfRotation: 'cr' }
    },
    wires: {
      upper: { alloy: 'ss', size: '0.017x0.025"', profile: 'rectangular', visible: true },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
    },
    auxiliaries: []
  },

  stages: [
    {
      id: 'working-wire-presentation',
      name: 'Presentation — Roth Canine Tip & Sliding Space',
      timeframe: 'Post-leveling · before coil activation',
      duration: 2.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The post-leveling presentation has bilateral maxillary first-premolar spaces, 0.022-inch twin-bracket slots, and a 0.017x0.025-inch upper stainless-steel working wire. The canine crown-mesial tip visually represents the root-distal angulation associated with the steeper classic Roth prescription.',
      mechanicsNote:
        'Prescription figures and the 0.16 mm/month study difference are narrated findings, not bracket geometry or a rate calculated by this scene. No active closing springs or steel ties are present yet.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'power-arm-steel-tie-setup',
      name: 'Setup — Gingival Power Arms, NiTi Coils & Steel Ties',
      timeframe: 'Sliding-mechanics setup',
      duration: 3.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Short gingival power arms are anchored at the canine slots. NiTi closed-coil springs connect each arm to the ipsilateral first-molar auxiliary tube. Loose 0.010-inch stainless-steel short figure-eight ties replace the canine elastomeric rings.',
      mechanicsNote:
        'The spring line and bracket-height reference arrows are qualitative. The steel ties are intended to remain passive enough for sliding; tie tension, ligation friction, slot binding, and force magnitude are not solved.',
      teeth: {},
      auxiliaries: SLIDING_SETUP,
      forceVectors: SLIDING_VECTORS
    },
    {
      id: 'controlled-canine-retraction',
      name: 'Controlled Canine Sliding — Bodily Retraction',
      timeframe: 'Illustrative movement endpoint',
      duration: 5.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The canines are prescribed to translate distally into the extraction spaces with their initial crown-root angulation held. The lower force line is intended to reduce the distal crown-tipping moment, while the passive steel figure-eight ties resist first-order distopalatal rotation.',
      mechanicsNote:
        'Endpoint translation is an explanatory pose only. The engine does not predict movement rate, biological response, contact-angle binding, friction, or the clinical force delivered by a NiTi coil.',
      teeth: {
        '13': { distal: 2.8, centerOfRotation: 'cr' },
        '23': { distal: 2.8, centerOfRotation: 'cr' }
      },
      auxiliaries: SLIDING_SETUP,
      forceVectors: SLIDING_VECTORS
    }
  ]
} satisfies Scenario;
