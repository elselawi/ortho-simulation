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

/** Camera/view presets declared in `SceneManager.CAMERA_PRESETS`. */
export type CameraPresetId =
  | 'frontal'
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

/** Differential added adhesive thickness beneath a bracket/tube bonding pad. */
export interface ResinPadSpec {
  /** Anatomical half, independent of arch or bracket inversion. */
  raisedHalf: 'apical' | 'coronal';
  /** Added separation at the raised pad edge in mm; 0..1.5 (visual geometry, not a clinical dose). */
  thicknessMm: number;
  /** Optional composite color; default warm ivory. */
  color?: string;
}

/**
 * Deliberate bracket-placement error for teaching and comparison panels. These offsets move
 * the rigid bracket on the crown; they are not a force, bond-strength or wire-expression solver.
 * Positive directions follow the clinical crown's own axes, so the same values mean the same
 * thing on either side of the arch.
 */
export interface BracketPlacementError {
  /** Mesiodistal displacement from the centered crown, in mm. Positive moves the bracket mesially. */
  mesialOffset?: number;
  /** Additional outward displacement along the buccal normal, in mm. Positive is buccal/labial. */
  buccalOffset?: number;
  /**
   * Coronal-plane tilt about the buccolingual axis, in degrees. Positive moves the bracket's
   * mesial tie-wing occlusally (toward the biting plane) on both sides of the arch.
   */
  angulation?: number;
  /**
   * Rotation about the facial axis of the clinical crown (FACC), in degrees. Positive turns
   * the mesial tie-wing labially/buccally on both sides of the arch.
   */
  rotation?: number;
}

export interface BracketOption {
  /** Hidden bracket for this tooth (debonded / unbracketed). */
  visible?: boolean;
  placement?: BracketPlacement;
  slotSize?: BracketSlotSize | string;
  /** Replace the integral gingival hook. */
  hook?: boolean;
  /**
   * Rotate the bracket 180° in the coronal plane (about the labiolingual axis). The slot is
   * symmetric, so the wire still seats; the integral hook moves from its apical-distal wing to
   * the coronal-mesial wing. This is the physical "flip" of the flip-don't-switch technique.
   */
  inverted?: boolean;
  /** Added resin wedge; the opposite pad edge stays seated. `false` removes it. */
  resinPad?: ResinPadSpec | false;
  /** Explicit placement error; `{}` clears it. */
  placementError?: BracketPlacementError;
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

/** Rounded, occlusally directed clearance step across consecutive wire nodes (a bypass span is allowed). */
export interface WireClearanceBendSpec {
  between: [string, string];
  /** Positive plateau depth in mm: world -Y in the upper arch, +Y in the lower. */
  depth: number;
  /** Additional outward displacement at the plateau, in mm (default 0). */
  buccalClearance?: number;
  /** Fraction of the free span at each stepped transition, 0.05..0.4 (default 0.15). */
  transitionFraction?: number;
}

export interface WireEngagementSpec {
  /** Interior tooth whose bracket engagement is being prescribed; it needs seated neighbours. */
  tooth: string;
  /**
   * 0 = a passive straight bridge between the named neighbouring slots; 1 = follow this
   * bracket's slot. Intermediate values blend the two geometric states for a seating morph.
   */
  seat?: number;
  /**
   * Optional seated anchors defining the straight bridge chord. Defaults to the nearest fully
   * seated neighbours. Use adjacent teeth around the unseated bracket, e.g. `['21', '23']`.
   */
  between?: [string, string];
  /** Labial/buccal clearance of the bridge in mm; fades to zero as `seat` approaches 1. */
  buccalOffset?: number;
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
  /** Clearance step-downs; mutually exclusive with a closing loop on the same span. */
  clearanceBends?: WireClearanceBendSpec[];
  reverseCurveOfSpee?: boolean | number;
  /** Segmented-wire overlays, each with its own tooth span. */
  segments?: WireSpec[];
  /** Optional per-tooth slot engagement / straight-bridge geometry. */
  engagement?: WireEngagementSpec[];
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
  | 'mesialWing'
  | 'distalWing'
  | 'bothWings'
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
 * A point interpolated between two other anchors, optionally offset labially/buccally or
 * occlusally. Useful for shaping a wire bow or a spring arm around a rotated tooth without
 * hard-coding world coordinates.
 */
export interface SpanAnchor {
  /** Two anchors whose resolved positions define the span. */
  between: [AnchorRef, AnchorRef];
  /** Position along the straight chord, 0 = first, 1 = second (default 0.5). */
  t?: number;
  /** Offset in mm along the averaged labial/buccal normal (positive = labial). */
  buccalOffset?: number;
  /** Offset in mm along the averaged occlusal up vector (positive = occlusal). */
  occlusalOffset?: number;
}

/**
 * Anything the `AnchorResolver` can turn into a live world frame.
 * A bare string is shorthand for `{ tooth, site: 'slot' }` (or a named anchor id).
 */
export type AnchorRef = string | ToothAnchor | WireAnchor | BoneAnchor | NamedAnchor | WorldAnchor | SpanAnchor;

/**
 * Structural (all-optional) view of an anchor, used where the resolver sniffs which
 * form was supplied at runtime rather than narrowing a discriminated union.
 */
export type AnchorRefShape = Partial<ToothAnchor & WireAnchor & BoneAnchor & NamedAnchor & WorldAnchor & SpanAnchor> & {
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
  | 'forceVector'
  | 'ligatureWire'
  | 'rotationWedge'
  | 'wireStop'
  | 'torquingSpring'
  | 'tractionChain'
  | 'expander'
  | 'classIICorrector'
  | 'fixedRetainer'
  | 'wireTie';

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
  bend?: 'distal' | 'mesial' | 'straight' | number;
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

export interface LigatureWireSpec extends AuxBase {
  type: 'ligatureWire';
  /** Single tooth shorthand for a short steel ligature tie (e.g. '11', 'UR3'). */
  tooth?: string;
  /** Ordered teeth for multi-tooth continuous figure-8 or laceback ligature ties. */
  teeth?: string[];
  /**
   * Explicit anchor list (supports tooth IDs or a tooth site such as `{ tooth, site: 'bracketHook' }`).
   * A single-tooth `short` tie whose anchor is a wing site (`mesialWing` / `distalWing`) wraps only
   * that tie-wing pair instead of all four wings — used to tie the wing pair opposite a rotation wedge.
   */
  anchors?: AnchorRef[];
  /**
   * 'short'        — single-tooth steel ligature loop around all 4 tie-wings + twisted tucked pigtail
   * 'shortFigure8' — single-tooth diagonal X-cross steel tie over the bracket slot + twisted pigtail
   * 'figure8'      — continuous multi-tooth figure-8 ligature crossing in X-twists between brackets
   * 'laceback'     — passive double-helical steel laceback (e.g. molar hook -> canine bracket)
   * 'kobayashi'    — single-tooth steel ligature terminating in a gingival elastic hook (registers named anchor!)
   */
  style?: 'short' | 'shortFigure8' | 'figure8' | 'laceback' | 'kobayashi';
  /** Tie over the archwire ('over', default) or underneath the archwire ('under', consolidation under-tie). */
  placement?: 'over' | 'under';
  /** Hide default elastomeric O-ring on ligated teeth while active (auto-restored on dispose). */
  replaceElastomeric?: boolean;
  /** Bracket corner where the twisted pigtail exits and tucks behind the wire. */
  pigtailCorner?: 'distogingival' | 'mesiogingival' | 'distoocclusal' | 'mesioocclusal';
  /** Visual wire radius in mm (default 0.135 for .010" SS). */
  wireRadius?: number;
  /** Number of helical twists in the pigtail (default 4). */
  twists?: number;
  alloy?: WireAlloy | string;
}

export interface RotationWedgeSpec extends AuxBase {
  type: 'rotationWedge';
  /** Target rotated tooth (e.g. '12', '22', '35'). */
  tooth: string;
  /** Tie-wing pair carrying the thick elastomeric derotation cushion ('mesial' | 'distal'). The opposite pair stays free for the steel tie, and the archwire is lifted only on this cushion side. */
  side?: 'mesial' | 'distal';
  /** Cushion labial protrusion thickness in mm (default 0.95). */
  thickness?: number;
  /** Hide default elastomeric O-ring on this bracket while the wedge is seated (default true). */
  replaceElastomeric?: boolean;
}

export interface WireStopSpec extends AuxBase {
  type: 'wireStop';
  /** Point on active archwire for 'crimpable' stop or 'gurin' lock. */
  wireBetween?: [string, string];
  /** Position along the wire between the two teeth (0..1, default 0.5). */
  t?: number;
  /** Tooth span for 'sleeve' protective silicone bumper tubing over an extraction/open span. */
  between?: [string, string];
  anchor?: AnchorRef;
  arch?: ArchName;
  /**
   * 'crimpable' — compact stainless steel split crimp stop on the archwire
   * 'gurin'     — adjustable screw-lock Gurin lock with hex nut + optional elastic post (registers named anchor!)
   * 'sleeve'    — translucent protective silicone/Teflon bumper tubing over a long archwire span
   */
  style?: 'crimpable' | 'gurin' | 'sleeve';
  /** Stop cylinder length in mm. */
  length?: number;
  /** Include gingival elastic hook post on a Gurin lock (default true). */
  hook?: boolean;
}

export interface TorquingSpringSpec extends AuxBase {
  type: 'torquingSpring';
  /** Target tooth receiving individual root torque or uprighting. */
  tooth: string;
  /**
   * 'warren'     — twin-helix Warren torquing spring with labial U-paddle pressing cervical/incisal crown
   * 'uprighting' — single-coil root uprighting spring hooked to the archwire mesially or distally
   */
  style?: 'warren' | 'uprighting';
  /**
   * For 'warren': 'palatalRoot' (gingival paddle -> root palatal/lingual, default) or 'labialRoot' (incisal paddle).
   * For 'uprighting': 'mesialRoot' or 'distalRoot'.
   */
  direction?: 'palatalRoot' | 'labialRoot' | 'mesialRoot' | 'distalRoot';
  /** Warren lateral tails brace these two neighboring bracket slots. */
  adjacentTeeth?: [string, string];
  /** Illustrative archwire terminal cinch-backs at these molar tubes (Warren only). */
  cinchBack?: [string, string];
  alloy?: WireAlloy | string;
  wireRadius?: number;
}

export interface TractionChainSpec extends AuxBase {
  type: 'tractionChain';
  /** Origin anchor (typically a surgical eyelet on an impacted tooth). */
  from: AnchorRef;
  /** Destination anchor (archwire point, cantilever, TAD, or adjacent bracket). */
  to: AnchorRef;
  /** 'gold' (18k surgical gold chain, default) or 'ss' (stainless steel). */
  alloy?: 'gold' | 'ss' | WireAlloy | string;
  /** Link pitch in mm (default 1.65). */
  linkLength?: number;
}

export interface ExpanderSpec extends AuxBase {
  type: 'expander';
  /**
   * 'hyrax'     — tooth-borne Rapid Palatal Expander with central machined jackscrew & 4 arms
   * 'marpe'     — Miniscrew-Assisted RPE with central jackscrew + 4 palatal titanium mini-implants
   * 'quadHelix' — classic 4-helix stainless steel palatal expansion spring
   */
  style?: 'hyrax' | 'marpe' | 'quadHelix';
  /** Anchor teeth (defaults to ['14','16','24','26'] for hyrax, ['16','26'] for marpe/quadHelix). */
  teeth?: string[];
  /** Vertical palatal vault clearance lift in mm. */
  vaultLift?: number;
  /** Optional explicit jackscrew opening width in mm (defaults to live inter-molar adaptation). */
  activationMm?: number;
  alloy?: WireAlloy | string;
}

export interface ClassIICorrectorSpec extends AuxBase {
  type: 'classIICorrector';
  /** Upper molar anchor (defaults to `{ tooth: '16'|'26', site: 'auxTube' }` based on `side`). */
  from?: AnchorRef;
  /** Lower archwire/bracket anchor (defaults to `{ wireBetween: ['43','44'] | ['33','34'], t: 0.5 }`). */
  to?: AnchorRef;
  /** Side shorthand ('right' | 'left') when `from`/`to` are omitted. */
  side?: 'right' | 'left';
  /** 'forsus' (telescopic push-rod + coaxial open-coil spring, default) | 'herbst' (rigid telescopic tube/plunger). */
  style?: 'forsus' | 'herbst';
  /** Number of coaxial compression spring coils for 'forsus' (default 14). */
  turns?: number;
}

/**
 * Short active wire segment tied from a bonded eyelet/button or tooth site to an archwire point
 * (for example a 0.012" NiTi piggyback tie from a rotated incisor eyelet to the base wire).
 * With `through`, it represents a wire threaded from one bracket through one or more
 * intermediate attachments (for example a bonded eyelet) and on to other brackets; supplying
 * every bracket slot yields a continuous archwire. Span anchors in `through` can shape bows.
 */
export interface WireTieSpec extends AuxBase {
  type: 'wireTie';
  /** Anchor the wire starts from (for example the previous adjacent bracket slot). */
  from: AnchorRef;
  /** Optional intermediate points the wire passes through, in order (for example an eyelet). */
  through?: AnchorRef[];
  /** Anchor the wire ends on (for example the next adjacent bracket slot). */
  to: AnchorRef;
  alloy?: WireAlloy | string;
  /** Visual wire radius in mm; 0.012" is about 0.152 mm. */
  wireRadius?: number;
  /** Outward bow for a simple two-anchor tie; ignored when `through` is supplied. */
  bow?: number;
  /** Inset along the local normal at each `through` anchor (mm), e.g. 0.37 for the eyelet ring center. */
  threadInset?: number;
}

export interface FixedRetainerSpec extends AuxBase {
  type: 'fixedRetainer';
  /** Ordered anterior teeth bonded lingually/palatally (defaults to lower 43–33 or upper 12–22). */
  teeth?: string[];
  arch?: ArchName;
  /** 'braided' (coaxial twisted multi-strand SS, default) | 'solid' (round SS) | 'chain' (flat ribbon). */
  style?: 'braided' | 'solid' | 'chain';
  /** Lingual crown vertical height ratio (0=CEJ, 1=incisal; default 0.56). */
  vRatio?: number;
  /** Composite resin bonding pad color (default natural enamel composite '#eef2f5'). */
  padColor?: string;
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
  | ForceVectorSpec
  | LigatureWireSpec
  | RotationWedgeSpec
  | WireStopSpec
  | TorquingSpringSpec
  | TractionChainSpec
  | ExpanderSpec
  | ClassIICorrectorSpec
  | FixedRetainerSpec
  | WireTieSpec;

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
