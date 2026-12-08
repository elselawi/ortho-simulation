/**
 * Declarative Scenario DSL Types.
 *
 * These types *are* the authoring contract for `src/scenarios/*.ts`. They mirror the
 * structures consumed by `ScenarioEngine.loadScenario()` and the auxiliary factories,
 * so an editor (or an AI agent) gets autocomplete and errors before ever running the
 * validator or the 3D viewer.
 *
 * Usage in a scenario module:
 *
 *   import type { Scenario } from '../ortho/core/scenarioTypes.ts';
 *   const scenario = { meta: {...}, stages: [...] } satisfies Scenario;
 *   export default scenario;
 */

/* ------------------------------------------------------------------ */
/* Geometry & arch                                                     */
/* ------------------------------------------------------------------ */

export type ArchName = 'upper' | 'lower';

/** Face framing mode for the anatomical lips. */
export type LipsMode = 'retracted' | 'natural' | 'hidden';

/** Camera/view presets declared in `SceneManager.CAMERA_PRESETS`. */
export type CameraPresetId =
  | 'frontal'
  | 'fullFace'
  | 'threeQuarterRight'
  | 'threeQuarterLeft'
  | 'rightBuccal'
  | 'leftBuccal'
  | 'upperOcclusal'
  | 'lowerOcclusal'
  | 'overjet';

/** Scene lighting environments declared in `SceneManager.LIGHTING_THEMES`. */
export type LightingThemeId = 'studio' | 'light' | 'xray';

export interface ArchShift {
  /** Positive moves the whole arch forward (anterior). */
  sagittal: number;
  /** Positive raises the arch. */
  vertical: number;
  /** Positive widens the arch. */
  transverse: number;
}

export type ArchShifts = Record<ArchName, ArchShift>;

/** Per-arch partial overrides; omitted axes keep the previous stage's value. */
export type ArchShiftsPatch = Partial<Record<ArchName, Partial<ArchShift>>>;

/* ------------------------------------------------------------------ */
/* Tooth movement                                                      */
/* ------------------------------------------------------------------ */

/** Rotation center used to derive the crown/root moment arm. */
export type CenterOfRotation = 'cr' | 'apex' | 'crown' | 'bracket' | 'cej';

/**
 * Per-tooth movement deltas in millimetres / degrees.
 * Mirrors `POSE_KEYS` in `scenarioEngine.ts` — keep both lists in sync.
 */
export interface ToothPose {
  mesial: number;
  distal: number;
  buccal: number;
  lingual: number;
  palatal: number;
  occlusal: number;
  intrusion: number;
  extrusion: number;
  /** Crown mesial angulation (Andrews Key II), degrees. */
  tip: number;
  /** Crown labial/buccal inclination (Andrews Key III), degrees. */
  torque: number;
  /** Mesial-out rotation about the long axis, degrees. */
  rotation: number;
  centerOfRotation: CenterOfRotation;
}

export type ToothPosePatch = Partial<Omit<ToothPose, 'centerOfRotation'>> & {
  centerOfRotation?: CenterOfRotation;
};

/* ------------------------------------------------------------------ */
/* Brackets                                                            */
/* ------------------------------------------------------------------ */

export type BracketSlotSize = '0.018' | '0.022';

/** Vertical bracket height, either a clinical band or an explicit FA ratio. */
export type BracketPlacement = 'apical' | 'mid' | 'coronal' | number;

export interface BracketOption {
  /** Hidden bracket for this tooth (debonded / unbracketed). */
  visible?: boolean;
  placement?: BracketPlacement;
  slotSize?: BracketSlotSize | string;
  /** Replace the integral gingival hook. */
  hook?: boolean;
  ligatureColor?: string;
}

/** `bracket: false` debonds, `true` rebonds, an object re-mounts with options. */
export type ToothBracketOption = boolean | BracketOption;

export interface BracketConfig {
  slotSize?: BracketSlotSize | string;
  placement?: BracketPlacement;
  upperPlacement?: BracketPlacement;
  lowerPlacement?: BracketPlacement;
  ligatureColor?: string;
}

/** A single tooth's delta: movement plus lifecycle flags handled by the model. */
export interface ToothDelta extends ToothPosePatch {
  /** Extraction / congenital absence — hides the tooth and heals the ridge. */
  missing?: boolean;
  bracket?: ToothBracketOption;
}

/** Keys may be FDI (`'14'`), Universal (`'#5'` / `'U5'`) or clinical (`'UR4'`). */
export type ToothDeltaMap = Record<string, ToothDelta>;

/* ------------------------------------------------------------------ */
/* Archwires                                                           */
/* ------------------------------------------------------------------ */

export type WireAlloy = 'ss' | 'niti' | 'cu-niti' | 'tma' | 'beta-ti';
export type WireProfile = 'round' | 'rectangular';

export interface WireLoopSpec {
  /** The two teeth the loop spans, e.g. `['12', '13']`. */
  between: [string, string];
  style?: 't-loop' | 'teardrop' | string;
  height?: number;
  width?: number;
  /** Reverse Curve of Spee bend depth (mm). */
  depth?: number;
  buccalClearance?: number;
}

export interface WireSpec {
  /** Required for `wires.extra` overlays; defaults to `upper` for the main pair. */
  arch?: ArchName;
  /** Label used when naming the generated mesh. */
  id?: string;
  alloy?: WireAlloy | string;
  /** Gauge string, e.g. `'0.014"'`, `'0.019x0.025"'`. */
  size?: string;
  profile?: WireProfile;
  visible?: boolean;
  /** Explicit tooth sequence; `null`/omitted defaults to the 7-to-7 bracketed arch order. */
  teeth?: string[] | null;
  loops?: WireLoopSpec[];
  reverseCurveOfSpee?: boolean | number;
  /** Segmented-wire overlays, each with its own tooth span. */
  segments?: WireSpec[];
}

/**
 * Wire configuration. `false` removes that arch's wire for the stage; `extra` adds
 * segmented/overlay wires on top of the main upper/lower pair.
 */
export interface WiresSpec {
  upper?: WireSpec | false | null;
  lower?: WireSpec | false | null;
  extra?: WireSpec[];
}

/* ------------------------------------------------------------------ */
/* Anchors                                                             */
/* ------------------------------------------------------------------ */

export type AnchorSite =
  | 'slot'
  | 'bracket'
  | 'bracketHook'
  | 'gingivalHook'
  | 'auxTube'
  | 'gingival'
  | 'occlusal'
  | 'occlusalSurface'
  | 'cusp'
  | 'incisal'
  | 'buccal'
  | 'labial'
  | 'lingual'
  | 'palatal'
  | 'cr'
  | 'centerOfResistance'
  | 'apex';

export interface ToothAnchor {
  tooth: string;
  site?: AnchorSite;
  offset?: [number, number, number];
  /** Explicit bracket-height ratio (0.24–0.76) instead of a named site band. */
  vRatio?: number;
}

export interface WireAnchor {
  wireBetween: [string, string];
  /** Position along the wire, 0 = first tooth, 1 = second tooth. */
  t?: number;
  arch?: ArchName;
}

export interface BoneAnchor {
  /** Interradicular site between two adjacent teeth. */
  betweenTeeth?: [string, string];
  arch?: ArchName;
  apicalOffset?: number;
  buccalOffset?: number;
  side?: 'buccal' | 'palatal' | 'lingual';
}

export interface NamedAnchor {
  /** Id of a TAD / hook / button declared in the same stage. */
  tad?: string;
  aux?: string;
}

export interface WorldAnchor {
  world: [number, number, number];
}

/**
 * Anything the `AnchorResolver` can turn into a live world frame.
 * A bare string is shorthand for `{ tooth, site: 'slot' }` (or a named anchor id).
 */
export type AnchorRef = string | ToothAnchor | WireAnchor | BoneAnchor | NamedAnchor | WorldAnchor;

/**
 * Structural (all-optional) view of an anchor, used where the resolver sniffs which
 * form was supplied at runtime rather than narrowing a discriminated union.
 */
export type AnchorRefShape = Partial<ToothAnchor & WireAnchor & BoneAnchor & NamedAnchor & WorldAnchor> & {
  /** Only meaningful on the anchor forms that name a tooth surface. */
  surface?: string;
};

/* ------------------------------------------------------------------ */
/* Auxiliaries                                                         */
/* ------------------------------------------------------------------ */

export type AuxiliaryType =
  | 'hook'
  | 'button'
  | 'biteTurbo'
  | 'tad'
  | 'elastic'
  | 'powerChain'
  | 'closingCoil'
  | 'openingCoil'
  | 'palatalArch'
  | 'cantilever'
  | 'forceVector';

interface AuxBase {
  type: AuxiliaryType;
  /** Stable id so other auxiliaries can anchor to this one via `{ aux: id }`. */
  id?: string;
  visible?: boolean;
  opacity?: number;
  color?: string;
}

export interface HookSpec extends AuxBase {
  type: 'hook';
  anchor?: AnchorRef;
  wireBetween?: [string, string];
  tooth?: string;
  /** Wire position of a crimpable hook. */
  t?: number;
  style?: 'crimpable' | 'powerArm' | 'kobayashi';
  length?: number;
  height?: number;
  direction?: 'gingival' | 'occlusal' | 'mesial' | 'distal' | 'straight' | number;
  arch?: ArchName;
  bend?: number;
  buccalClearance?: number;
}

/**
 * Bonded attachment. `button` covers lingual/buccal buttons, surgical eyelets, and
 * (via the `biteTurbo` style + `type`) composite bite ramps/blocks — one factory builds
 * all of them, which is why the fields are shared.
 */
export interface ButtonSpec extends AuxBase {
  type: 'button' | 'biteTurbo';
  tooth?: string;
  anchor?: AnchorRef;
  site?: AnchorSite;
  surface?: 'buccal' | 'lingual' | 'palatal' | 'labial' | 'occlusal';
  style?: 'button' | 'eyelet' | 'biteTurbo' | 'ramp' | 'block';
  diameter?: number;
  offset?: [number, number, number];
  vRatio?: number;
  thickness?: number;
  width?: number;
  height?: number;
  depth?: number;
  length?: number;
}

export interface TadSpec extends AuxBase {
  type: 'tad';
  tooth?: string;
  anchor?: AnchorRef;
  betweenTeeth?: [string, string];
  arch?: ArchName;
  apicalOffset?: number;
  buccalOffset?: number;
  side?: 'buccal' | 'palatal';
  /** Screw shaft length (mm) and body diameter (mm). */
  length?: number;
  diameter?: number;
  insertionAngle?: number;
  style?: 'interradicular' | 'izc' | 'buccalShelf' | 'palatal' | string;
}

export interface ElasticSpec extends AuxBase {
  type: 'elastic';
  anchors?: AnchorRef[];
  from?: AnchorRef;
  to?: AnchorRef;
  /** Additional span for triangle/box patterns. */
  between?: AnchorRef[];
  force?: number;
  grams?: number;
  diameter?: number;
  thickness?: number;
  style?: 'classII' | 'classIII' | 'box' | 'triangle' | 'crossbite' | 'midline' | string;
  /** Route the band palatally/lingually for crossbite correction. */
  crossbite?: boolean;
  /** Extra buccal lift to clear brackets. */
  lift?: number;
}

export interface PowerChainSpec extends AuxBase {
  type: 'powerChain';
  anchors: AnchorRef[];
  force?: number;
  grams?: number;
  spacing?: number;
  style?: 'continuous' | 'short' | string;
}

export interface ClosingCoilSpec extends AuxBase {
  type: 'closingCoil';
  from: AnchorRef;
  to: AnchorRef;
  force?: number;
  grams?: number;
  coilRadius?: number;
  length?: number;
  turns?: number;
  wireRadius?: number;
  alloy?: WireAlloy | string;
}

export interface OpeningCoilSpec extends AuxBase {
  type: 'openingCoil';
  between?: AnchorRef[];
  from?: AnchorRef;
  to?: AnchorRef;
  force?: number;
  grams?: number;
  coilRadius?: number;
  length?: number;
  turns?: number;
  wireRadius?: number;
  alloy?: WireAlloy | string;
  arch?: ArchName;
}

export interface PalatalArchSpec extends AuxBase {
  type: 'palatalArch';
  teeth?: string[];
  style?: 'tpa' | 'nance' | 'lingualArch' | string;
  /** Omega-loop drops / vertical offset. */
  offset?: number;
  depth?: number;
  /** Midline omega or anterior loop direction. */
  omegaDirection?: 'anterior' | 'posterior';
  arch?: ArchName;
  vaultLift?: number;
  bow?: number;
  mesiodistal?: number;
}

export interface CantileverSpec extends AuxBase {
  type: 'cantilever';
  from: AnchorRef;
  to: AnchorRef;
  force?: number;
  grams?: number;
  bend?: number;
  lift?: number;
  length?: number;
  wireRadius?: number;
  direction?: string;
  alloy?: WireAlloy | string;
  bow?: number;
}

export interface ForceVectorSpec extends AuxBase {
  type: 'forceVector';
  origin?: AnchorRef;
  from?: AnchorRef;
  to?: AnchorRef;
  target?: AnchorRef;
  direction?:
    | 'mesial'
    | 'distal'
    | 'buccal'
    | 'labial'
    | 'lingual'
    | 'palatal'
    | 'occlusal'
    | 'intrusive'
    | 'extrusive'
    | 'apical'
    | string
    | [number, number, number];
  /** Magnitude in grams; drives arrow length once clamped. */
  grams?: number;
  magnitude?: number;
  length?: number;
  showCR?: boolean;
}

/** Every auxiliary a scenario may declare. Discriminated on `type`. */
export type AuxSpec =
  | HookSpec
  | ButtonSpec
  | TadSpec
  | ElasticSpec
  | PowerChainSpec
  | ClosingCoilSpec
  | OpeningCoilSpec
  | PalatalArchSpec
  | CantileverSpec
  | ForceVectorSpec;

/* ------------------------------------------------------------------ */
/* Stages & scenario                                                   */
/* ------------------------------------------------------------------ */

export type EasingName =
  | 'linear'
  | 'easeInOutCubic'
  | 'easeOutCubic'
  | 'easeInOutSine'
  | 'easeOutQuint';

export interface StageSpec {
  id?: string;
  /** Human-readable phase, e.g. "Leveling & Alignment". */
  name?: string;
  /** Clinical timeframe label, e.g. "Months 0–6". */
  timeframe?: string;
  description?: string;
  mechanicsNote?: string;
  /** Animation length in seconds (clamped to >= 0.1). */
  duration?: number;
  easing?: EasingName;
  cameraHint?: CameraPresetId;
  /** Deltas applied on top of the previous stage. */
  teeth?: ToothDeltaMap;
  archShifts?: ArchShiftsPatch;
  /** Discard inherited tooth/arch state and restart from the ideal baseline. */
  resetToIdeal?: boolean;
  /** Omit to inherit the previous stage's wires. */
  wires?: WiresSpec;
  /** Omit to inherit the previous stage's auxiliaries. */
  auxiliaries?: AuxSpec[];
  /** Convenience shortcut for `{ type: 'forceVector' }` entries. */
  forceVectors?: Omit<ForceVectorSpec, 'type'>[];
}

export interface ScenarioSetup {
  teeth?: ToothDeltaMap;
  archShifts?: ArchShiftsPatch;
  wires?: WiresSpec;
  auxiliaries?: AuxSpec[];
  brackets?: BracketConfig;
}

export interface ScenarioMeta {
  /** Unique kebab-case id; used in `?scenario=` deep links. */
  id: string;
  title: string;
  subtitle?: string;
  /** Angle classification, e.g. "Angle Class II Division 1". */
  classification?: string;
  category?: string;
  defaultCamera?: CameraPresetId;
  summary?: string;
}

export interface Scenario {
  meta: ScenarioMeta;
  setup?: ScenarioSetup;
  /** Omit entirely for a static baseline scene. */
  stages?: StageSpec[];
}

/**
 * Identity helper so a scenario can be type-checked at its definition site with zero
 * runtime cost. TypeScript modules can just use `satisfies Scenario` instead.
 */
export function defineScenario<T extends Scenario>(scenario: T): T {
  return scenario;
}
