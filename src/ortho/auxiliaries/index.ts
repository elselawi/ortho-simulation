/**
 * Modular Orthodontic Auxiliary Registry & Factory.
 *
 * Central catalog of all reusable 3D biomechanical auxiliaries available to scenarios
 * and AI models. None of these are active in the default Angle Class I baseline;
 * scenarios declare them by `type` inside `setup.auxiliaries` or `stages[i].auxiliaries`.
 */

import type * as THREE from 'three';
import { createHookAuxiliary } from './hook.ts';
import { createButtonAuxiliary } from './button.ts';
import { createTadAuxiliary } from './tad.ts';
import { createElasticAuxiliary } from './elastic.ts';
import { createPowerChainAuxiliary } from './powerChain.ts';
import { createClosingCoilAuxiliary } from './closingCoil.ts';
import { createOpeningCoilAuxiliary } from './openingCoil.ts';
import { createPalatalArchAuxiliary } from './palatalArch.ts';
import { createCantileverAuxiliary } from './cantilever.ts';
import { createForceVectorAuxiliary } from './forceVector.ts';
import { DynamicArchwire } from './archwire.ts';
import type {
  AuxSpec,
  AuxiliaryType,
  ButtonSpec,
  CantileverSpec,
  ClosingCoilSpec,
  ElasticSpec,
  ForceVectorSpec,
  HookSpec,
  OpeningCoilSpec,
  PalatalArchSpec,
  PowerChainSpec,
  TadSpec
} from '../core/scenarioTypes.ts';
import type { DentalModel } from '../core/dentalModel.ts';
import type { AnchorResolver } from '../core/anchorResolver.ts';
import type { createMaterials } from '../constants/materials.ts';

/** Services the factories need from the live scene. */
export interface AuxContext {
  anchorResolver: AnchorResolver;
  dentalModel: DentalModel;
  materials: ReturnType<typeof createMaterials>;
  showForceVectors: boolean;
}

/** Every auxiliary instance exposes a group, a frame update and a disposer. */
export interface AuxiliaryInstance {
  id?: string;
  type: string;
  group: THREE.Group;
  update: () => void;
  dispose: () => void;
}

/** Spec type produced for each auxiliary `type` key, mirroring `AuxSpec`. */
export interface AuxSpecByType {
  hook: HookSpec;
  button: ButtonSpec;
  biteTurbo: ButtonSpec;
  tad: TadSpec;
  elastic: ElasticSpec;
  powerChain: PowerChainSpec;
  closingCoil: ClosingCoilSpec;
  openingCoil: OpeningCoilSpec;
  palatalArch: PalatalArchSpec;
  cantilever: CantileverSpec;
  forceVector: ForceVectorSpec;
}

export type AuxiliaryFactoryMap = {
  [K in AuxiliaryType]: (spec: AuxSpecByType[K], context: AuxContext) => AuxiliaryInstance | null;
};

export const AUXILIARY_FACTORIES: AuxiliaryFactoryMap = {
  hook: createHookAuxiliary,
  button: createButtonAuxiliary,
  biteTurbo: (spec, ctx) => createButtonAuxiliary({ ...spec, type: 'biteTurbo', style: 'biteTurbo' }, ctx),
  tad: createTadAuxiliary,
  elastic: createElasticAuxiliary,
  powerChain: createPowerChainAuxiliary,
  closingCoil: createClosingCoilAuxiliary,
  openingCoil: createOpeningCoilAuxiliary,
  palatalArch: createPalatalArchAuxiliary,
  cantilever: createCantileverAuxiliary,
  forceVector: createForceVectorAuxiliary
};

/**
 * Rich metadata catalog powering the UI Auxiliary Library Inspector AND the CLI Scenario Validator.
 */
export const AUXILIARY_CATALOG = [
  {
    type: 'archwire',
    name: 'Archwires (NiTi / SS / TMA)',
    category: 'Primary Wire Mechanics',
    description: 'Continuous or segmented round/rectangular wires with optional T-loops, teardrop closing loops, and Reverse Curve of Spee.',
    requiredFields: ['arch'],
    example: `{ upper: { alloy: 'ss', size: '0.019x0.025"', loops: [{ between: ['12','13'], style: 't-loop' }] } }`
  },
  {
    type: 'hook',
    name: 'Crimpable Hooks & Power Arms',
    category: 'Wire Attachments',
    description: 'Crimpable ball hooks, extended CR power arms, or Kobayashi hooks mounted directly onto live archwire segments.',
    requiredFields: ['anchor|wireBetween'],
    example: `{ type: 'hook', id: 'hook-ur23', wireBetween: ['12','13'], t: 0.5, style: 'powerArm', length: 6.5 }`
  },
  {
    type: 'button',
    name: 'Lingual / Buccal Buttons & Eyelets',
    category: 'Bonded Attachments',
    description: 'Bondable stainless steel buttons or surgical eyelets on lingual, palatal, or buccal enamel surfaces.',
    requiredFields: ['tooth|anchor'],
    example: `{ type: 'button', id: 'btn-16', tooth: '16', surface: 'palatal', style: 'button' }`
  },
  {
    type: 'biteTurbo',
    name: 'Anterior & Posterior Bite Turbos',
    category: 'Vertical Disclusion',
    description: 'Translucent blue composite palatal bite ramps (deep bite) or occlusal bite blocks (crossbite clearance).',
    requiredFields: ['tooth|anchor'],
    example: `{ type: 'biteTurbo', tooth: '11', surface: 'palatal' }`
  },
  {
    type: 'tad',
    name: 'Mini-Implants (TADs)',
    category: 'Skeletal Anchorage',
    description: 'Grade-5 titanium threaded orthodontic mini-screws for interradicular, IZC, buccal shelf, or palatal anchorage.',
    requiredFields: ['betweenTeeth|anchor'],
    example: `{ type: 'tad', id: 'tad-ur56', betweenTeeth: ['15','16'], apicalOffset: 6.5, length: 8.0 }`
  },
  {
    type: 'elastic',
    name: 'Intermaxillary & Vertical Elastics',
    category: 'Elastomeric Force',
    description: 'Dynamic stretching latex/non-latex elastics (Class II, Class III, Vertical Triangle, Box, Crossbite, Midline).',
    requiredFields: ['anchors|from+to'],
    example: `{ type: 'elastic', anchors: [{ tooth: '13', site: 'bracketHook' }, { tooth: '46', site: 'bracketHook' }] }`
  },
  {
    type: 'powerChain',
    name: 'Elastomeric Power Chains',
    category: 'Space Closure',
    description: 'Continuous O-ring elastomeric chains spanning any sequence of brackets, buttons, hooks, or TADs.',
    requiredFields: ['anchors'],
    example: `{ type: 'powerChain', anchors: ['13','12','11','21','22','23'], color: '#6ba3be' }`
  },
  {
    type: 'closingCoil',
    name: 'NiTi Closed-Coil Springs',
    category: 'Space Closure',
    description: 'Superelastic NiTi helical retraction springs with dual eyelets dynamically stretching between any two anchors.',
    requiredFields: ['from', 'to'],
    example: `{ type: 'closingCoil', from: { tad: 'tad-ur56' }, to: { aux: 'hook-ur23' } }`
  },
  {
    type: 'openingCoil',
    name: 'NiTi Open-Coil Springs',
    category: 'Space Creation',
    description: 'Compressed helical NiTi springs threaded directly over the live archwire between two brackets.',
    requiredFields: ['between|from+to'],
    example: `{ type: 'openingCoil', between: ['11', '13'] }`
  },
  {
    type: 'palatalArch',
    name: 'TPA / Nance / Lingual Arch',
    category: 'Anchorage Reinforcement',
    description: 'Heavy .036" stainless steel Transpalatal Arch (omega loop), Nance palatal button, or Lower Lingual Holding Arch.',
    requiredFields: [],
    example: `{ type: 'palatalArch', style: 'tpa', teeth: ['16', '26'] }`
  },
  {
    type: 'cantilever',
    name: 'TMA Cantilever / Intrusion Spring',
    category: 'Segmented Mechanics',
    description: 'Auxiliary Beta-Titanium cantilever spring from molar auxiliary tube or TAD with activation helix loop.',
    requiredFields: ['from', 'to'],
    example: `{ type: 'cantilever', from: { tooth: '16', site: 'auxTube' }, to: { aux: 'btn-13' } }`
  },
  {
    type: 'forceVector',
    name: '3D Force Vectors & CR Markers',
    category: 'Biomechanics Visualization',
    description: 'Toggleable 3D glowing force arrows (grams/cN) and Center of Resistance (CR) indicators.',
    requiredFields: ['origin|from'],
    example: `{ type: 'forceVector', origin: { tooth: '13', site: 'bracketHook' }, direction: 'distal', grams: 150, showCR: true }`
  }
];

export const AUXILIARY_TYPE_SET = new Set(Object.keys(AUXILIARY_FACTORIES));

/**
 * Instantiate an auxiliary from a declarative spec object.
 * Note: TADs, hooks, and buttons should be created before elastics/coils/chains
 * that reference their named IDs!
 */
export function createAuxiliary(spec: AuxSpec, context: AuxContext): AuxiliaryInstance | null {
  if (!spec || !spec.type) return null;
  const factory = AUXILIARY_FACTORIES[spec.type] as
    | ((s: AuxSpec, c: AuxContext) => AuxiliaryInstance | null)
    | undefined;
  if (!factory) {
    console.warn(`[OrthoSim] Unknown auxiliary type "${spec.type}". Available: ${[...AUXILIARY_TYPE_SET].join(', ')}`);
    return null;
  }
  return factory(spec, context);
}

/**
 * Sorting priority so anchor-providing auxiliaries (TADs, hooks, buttons) always update
 * BEFORE force-delivering auxiliaries (elastics, coils, power chains, cantilevers, force vectors)!
 */
export function auxiliaryUpdatePriority(type: string): number {
  if (type === 'tad' || type === 'button' || type === 'biteTurbo' || type === 'hook') return 0;
  if (type === 'palatalArch') return 1;
  if (type === 'closingCoil' || type === 'openingCoil' || type === 'cantilever' || type === 'powerChain' || type === 'elastic') return 2;
  return 3; // forceVector
}

export { DynamicArchwire };
