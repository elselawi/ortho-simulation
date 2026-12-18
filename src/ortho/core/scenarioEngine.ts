/**
 * Multi-Stage Orthodontic Biomechanics Scenario Engine.
 *
 * Loads declarative scenario modules (`src/scenarios/*.js`), computes cumulative
 * stage-by-stage keyframes, smoothly interpolates all 32 teeth + arch shifts +
 * jaw openings, and automatically swaps stage-specific wires & auxiliaries!
 */

import { ALL_TEETH } from '../constants/dentalData.ts';
import { normalizeToothMap } from './toothIds.ts';
import type { DentalModel } from './dentalModel.ts';
import type {
  ArchShift,
  ArchShifts,
  ToothBracketOption,
  BracketOption,
  ArchShiftsPatch,
  AuxSpec,
  EasingName,
  Scenario,
  StageSpec,
  ToothDelta,
  ToothPose,
  ToothPosePatch,
  WiresSpec
} from './scenarioTypes.ts';

/** Hardware patches inherit options; debond/rebond toggles visibility without losing the prescription. */
function mergeBracketOption(base: ToothBracketOption | undefined, patch: ToothBracketOption | undefined): BracketOption {
  const previous = base && typeof base === 'object' ? base : { visible: base !== false };
  if (patch === undefined) return { ...previous };
  if (typeof patch === 'boolean') return { ...previous, visible: patch };
  return { ...previous, ...patch, visible: patch.visible !== false };
}

/** Easing functions available to stages via `spec.easing`. */
const EASINGS: Record<EasingName, (t: number) => number> = {
  linear: (t) => t,
  easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeOutQuint: (t) => 1 - Math.pow(1 - t, 5)
};

/** Every numeric axis of `ToothPose`, interpolated per frame. */
const POSE_KEYS = [
  'mesial',
  'distal',
  'buccal',
  'lingual',
  'palatal',
  'occlusal',
  'intrusion',
  'extrusion',
  'tip',
  'torque',
  'rotation'
] as const;

function emptyPose(): ToothPose {
  return {
    mesial: 0,
    distal: 0,
    buccal: 0,
    lingual: 0,
    palatal: 0,
    occlusal: 0,
    intrusion: 0,
    extrusion: 0,
    tip: 0,
    torque: 0,
    rotation: 0,
    centerOfRotation: 'cr'
  };
}

function mergePose(prev: ToothPose, patch?: ToothPosePatch | null): ToothPose {
  const out = { ...prev };
  if (!patch) return out;
  for (const k of POSE_KEYS) {
    if (patch[k] !== undefined) out[k] = patch[k];
  }
  if (patch.centerOfRotation !== undefined) {
    out.centerOfRotation = patch.centerOfRotation;
  }
  return out;
}

function lerpPose(a: ToothPose, b: ToothPose, t: number): ToothPose {
  const out = {} as ToothPose;
  for (const k of POSE_KEYS) {
    out[k] = a[k] + (b[k] - a[k]) * t;
  }
  out.centerOfRotation = b.centerOfRotation || a.centerOfRotation || 'cr';
  return out;
}

function mergeArchShifts(prev: ArchShifts, patch?: ArchShiftsPatch | null): ArchShifts {
  return {
    upper: {
      sagittal: prev.upper.sagittal,
      vertical: prev.upper.vertical,
      transverse: prev.upper.transverse,
      ...(patch?.upper || {})
    },
    lower: {
      sagittal: prev.lower.sagittal,
      vertical: prev.lower.vertical,
      transverse: prev.lower.transverse,
      ...(patch?.lower || {})
    }
  };
}

/** Numeric axis bag for arch shifts (sagittal/vertical/transverse). */
type ShapeAxis = ArchShift;

function lerpArchShifts(a: ArchShifts, b: ArchShifts, t: number): ArchShifts {
  const lerpObj = (oA: ShapeAxis, oB: ShapeAxis) => ({
    sagittal: oA.sagittal + (oB.sagittal - oA.sagittal) * t,
    vertical: oA.vertical + (oB.vertical - oA.vertical) * t,
    transverse: oA.transverse + (oB.transverse - oA.transverse) * t
  });
  return {
    upper: lerpObj(a.upper, b.upper),
    lower: lerpObj(a.lower, b.lower)
  };
}

/** A stage compiled into absolute times plus interpolatable keyframes. */
export interface CompiledStage {
  index: number;
  id: string;
  name: string;
  timeframe: string;
  description: string;
  mechanicsNote: string;
  startTime: number;
  endTime: number;
  duration: number;
  easing: (t: number) => number;
  startPoses: Record<string, ToothPose>;
  endPoses: Record<string, ToothPose>;
  startArchShifts: ArchShifts;
  endArchShifts: ArchShifts;
  wires: WiresSpec;
  auxiliaries: AuxSpec[];
  toothMetaOptions: Record<string, { missing?: boolean; bracket?: ToothBracketOption }>;
  cameraHint: string | null;
}

export type ScenarioStatusCallback = (status: ReturnType<ScenarioEngine['getStatus']>) => void;

export class ScenarioEngine {
  onUpdate: ScenarioStatusCallback | null;
  model: DentalModel;
  scenario: Scenario | null;
  compiledStages: CompiledStage[];
  totalDuration: number;
  currentTime: number;
  activeStageIndex: number;
  isPlaying: boolean;
  speed: number;
  loop: boolean;
  _lastGingivaRebuildTime: number;
  constructor(dentalModel: DentalModel, onUpdate: ScenarioStatusCallback | null = null) {
    this.model = dentalModel;
    this.onUpdate = onUpdate;

    this.scenario = null;
    this.compiledStages = [];
    this.totalDuration = 0;

    this.currentTime = 0;
    this.activeStageIndex = -1;
    this.isPlaying = false;
    this.speed = 1.0;
    this.loop = true;

    this._lastGingivaRebuildTime = -1;
  }

  /**
   * Load & compile a declarative scenario module.
   */
  loadScenario(scenario: Scenario) {
    this.scenario = scenario;
    this.isPlaying = false;
    this.currentTime = 0;
    this.activeStageIndex = -1;

    this.model.resetTeethToBaseline();

    const setup = scenario.setup || {};
    if (setup.brackets && typeof setup.brackets === 'object') {
      this.model.setBracketConfig(setup.brackets);
    }
    const setupTeeth = normalizeToothMap<ToothDelta>(setup.teeth);
    const toothMetaOptions: Record<string, { missing?: boolean; bracket?: ToothBracketOption }> = {};

    // Build initial baseline pose map for all 32 teeth
    const initPoses: Record<string, ToothPose> = {};
    for (const spec of ALL_TEETH) {
      const patch = setupTeeth[spec.fdi];
      initPoses[spec.fdi] = mergePose(emptyPose(), patch);
      // Complete snapshots make forward/backward/random seeks independent of live hardware.
      const brackets = setup.brackets;
      const defaultBracket: BracketOption = {
        visible: spec.bracketed,
        placement: (spec.arch === 'upper' ? brackets?.upperPlacement : brackets?.lowerPlacement) ?? brackets?.placement ?? 'mid',
        slotSize: brackets?.slotSize ?? '0.022',
        hook: spec.hasIntegralHook,
        inverted: false,
        resinPad: false,
        placementError: {},
        ligatureColor: brackets?.ligatureColor,
      };
      toothMetaOptions[spec.fdi] = {
        missing: patch?.missing ?? false,
        bracket: mergeBracketOption(defaultBracket, patch?.bracket),
      };
    }

    const initArchShifts = mergeArchShifts(
      {
        upper: { sagittal: 0, vertical: 0, transverse: 0 },
        lower: { sagittal: 0, vertical: 0, transverse: 0 }
      },
      setup.archShifts
    );

    const defaultWires = setup.wires || {
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
    };
    const defaultAux = Array.isArray(setup.auxiliaries) ? setup.auxiliaries : [];

    // Compile stage timeline
    const rawStages: StageSpec[] = Array.isArray(scenario.stages) ? scenario.stages : [];
    this.compiledStages = [];

    if (rawStages.length === 0) {
      // Single static baseline stage (e.g. Angle Class I Ideal Baseline)
      this.compiledStages.push({
        index: 0,
        id: 'baseline',
        name: scenario.meta?.title || 'Baseline',
        timeframe: 'Baseline',
        description: scenario.meta?.summary || '',
        mechanicsNote: '',
        startTime: 0,
        endTime: 0,
        duration: 0,
        easing: EASINGS.easeInOutCubic,
        startPoses: initPoses,
        endPoses: initPoses,
        startArchShifts: initArchShifts,
        endArchShifts: initArchShifts,
        wires: defaultWires,
        auxiliaries: defaultAux,
        toothMetaOptions,
        cameraHint: scenario.meta?.defaultCamera || null
      });
      this.totalDuration = 0;
    } else {
      let prevPoses = initPoses;
      let prevArchShifts = initArchShifts;
      let prevWires = defaultWires;
      let prevAux = defaultAux;
      let prevMetaOpts = toothMetaOptions;
      let cursor = 0;

      for (let i = 0; i < rawStages.length; i++) {
        const st = rawStages[i];
        const dur = st.duration !== undefined ? Math.max(0.1, st.duration) : 4.0;
        const normalizedPatch = normalizeToothMap<ToothDelta>(st.teeth);

        // Build target poses for this stage
        const nextPoses: Record<string, ToothPose> = {};
        for (const spec of ALL_TEETH) {
          const baseForStage = st.resetToIdeal ? emptyPose() : prevPoses[spec.fdi];
          nextPoses[spec.fdi] = mergePose(baseForStage, normalizedPatch[spec.fdi]);
        }

        const nextArchShifts = st.resetToIdeal
          ? mergeArchShifts(
              {
                upper: { sagittal: 0, vertical: 0, transverse: 0 },
                lower: { sagittal: 0, vertical: 0, transverse: 0 }
              },
              st.archShifts
            )
          : mergeArchShifts(prevArchShifts, st.archShifts);

        const stageWires = st.wires !== undefined ? st.wires : prevWires;
        // Stage auxiliaries override previous stage auxiliaries when specified
        const stageAux = st.auxiliaries !== undefined ? st.auxiliaries : prevAux;
        const combinedAux = [
          ...(Array.isArray(stageAux) ? stageAux : []),
          ...(Array.isArray(st.forceVectors)
            ? st.forceVectors.map((fv) => ({ ...fv, type: 'forceVector' as const }))
            : [])
        ];

        const stageMetaOpts = { ...prevMetaOpts };
        for (const [fdi, patch] of Object.entries(normalizedPatch)) {
          if (patch.missing !== undefined || patch.bracket !== undefined) {
            stageMetaOpts[fdi] = {
              ...(stageMetaOpts[fdi] || {}),
              ...(patch.missing !== undefined ? { missing: patch.missing } : {}),
              ...(patch.bracket !== undefined ? { bracket: mergeBracketOption(stageMetaOpts[fdi]?.bracket, patch.bracket) } : {})
            };
          }
        }

        this.compiledStages.push({
          index: i,
          id: st.id || `stage-${i}`,
          name: st.name || `Stage ${i + 1}`,
          timeframe: st.timeframe || `Step ${i + 1}`,
          description: st.description || '',
          mechanicsNote: st.mechanicsNote || '',
          startTime: cursor,
          endTime: cursor + dur,
          duration: dur,
          easing: EASINGS[st.easing as EasingName] || EASINGS.easeInOutCubic,
          startPoses: prevPoses,
          endPoses: nextPoses,
          startArchShifts: prevArchShifts,
          endArchShifts: nextArchShifts,
          wires: stageWires,
          auxiliaries: combinedAux,
          toothMetaOptions: stageMetaOpts,
          cameraHint: st.cameraHint || null
        });

        prevPoses = nextPoses;
        prevArchShifts = nextArchShifts;
        prevWires = stageWires;
        prevAux = stageAux;
        prevMetaOpts = stageMetaOpts;
        cursor += dur;
      }
      this.totalDuration = cursor;
    }

    // Apply initial frame (t = 0) and rebuild gingiva to conform cleanly to initial malocclusion/extractions
    this.seekTime(0, true);
    this.model.rebuildGingiva();
    this.model.updateAll();
  }

  hasTimeline() {
    return this.totalDuration > 0 && this.compiledStages.length > 0;
  }

  play() {
    if (!this.hasTimeline()) return;
    if (this.currentTime >= this.totalDuration - 0.001) {
      this.currentTime = 0;
    }
    this.isPlaying = true;
    this._emitUpdate();
  }

  pause() {
    this.isPlaying = false;
    this._emitUpdate();
  }

  togglePlay() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  setSpeed(mult: number) {
    this.speed = Math.max(0.25, Math.min(4.0, mult));
    this._emitUpdate();
  }

  setLoop(loop: boolean) {
    this.loop = Boolean(loop);
    this._emitUpdate();
  }

  seekNormalized(normT: number) {
    const t = Math.max(0, Math.min(1, normT)) * this.totalDuration;
    this.seekTime(t, false);
  }

  seekStage(stageIndex: number, localT = 0) {
    if (!this.compiledStages.length) return;
    const idx = Math.max(0, Math.min(this.compiledStages.length - 1, stageIndex));
    const st = this.compiledStages[idx];
    const t = st.startTime + Math.max(0, Math.min(1, localT)) * st.duration;
    this.seekTime(t, true, idx);
  }

  stepStage(delta: number) {
    if (!this.compiledStages.length) return;
    const cur = Math.max(0, this.activeStageIndex);
    const next = Math.max(0, Math.min(this.compiledStages.length - 1, cur + delta));
    this.seekStage(next, 0);
  }

  /**
   * Index of the stage owning `time`. Stages are half-open `[start, end)` so a playhead
   * resting exactly on a boundary belongs to the *incoming* stage — without this the
   * first stage always wins the boundary tie and Next/Prev appear dead.
   */
  private _stageIndexAt(time: number): number {
    const last = this.compiledStages.length - 1;
    for (let i = 0; i < last; i++) {
      if (time < this.compiledStages[i].endTime - 1e-6) return i;
    }
    return last;
  }

  /**
   * Advance simulation clock on animation frame.
   */
  tick(dtSeconds: number) {
    if (!this.isPlaying || !this.hasTimeline()) return;
    let nextTime = this.currentTime + dtSeconds * this.speed;
    if (nextTime >= this.totalDuration) {
      if (this.loop) {
        nextTime = nextTime % this.totalDuration;
      } else {
        nextTime = this.totalDuration;
        this.isPlaying = false;
      }
    }
    this.seekTime(nextTime, false);
  }

  seekTime(timeSec: number, forceStageSwap = false, stageIndexHint: number | null = null) {
    if (!this.compiledStages.length) return;
    this.currentTime = Math.max(0, Math.min(this.totalDuration, timeSec));

    // Locate stage covering currentTime (an explicit hint always wins, e.g. direct stage seeks)
    const stage = this.compiledStages[
      stageIndexHint !== null
        ? Math.max(0, Math.min(this.compiledStages.length - 1, stageIndexHint))
        : this._stageIndexAt(this.currentTime)
    ];

    const stageChanged = forceStageSwap || stage.index !== this.activeStageIndex;
    this.activeStageIndex = stage.index;

    const rawLocalT = stage.duration > 0 ? (this.currentTime - stage.startTime) / stage.duration : 1.0;
    const easedT = stage.easing(Math.max(0, Math.min(1, rawLocalT)));

    // Interpolate all 32 teeth
    for (const spec of ALL_TEETH) {
      const fdi = spec.fdi;
      const pose = lerpPose(stage.startPoses[fdi], stage.endPoses[fdi], easedT);
      const metaOpt = stageChanged ? stage.toothMetaOptions[fdi] || {} : {};
      this.model.applyToothPose(fdi, pose, metaOpt);
    }

    // Interpolate arch shifts
    const shifts = lerpArchShifts(stage.startArchShifts, stage.endArchShifts, easedT);
    this.model.setArchShifts(shifts);

    // Swap stage wires & auxiliaries cleanly on stage entry
    if (stageChanged) {
      this.model.setWires(stage.wires);
      this.model.setAuxiliaries(stage.auxiliaries);
      if (this.totalDuration > 0) {
        // Conform gingiva gently at stage boundaries
        this.model.rebuildGingiva();
      }
    }

    this.model.updateAll();
    this._emitUpdate();
  }

  getActiveStage() {
    if (this.activeStageIndex < 0 || !this.compiledStages.length) return null;
    return this.compiledStages[this.activeStageIndex];
  }

  getStatus() {
    const stage = this.getActiveStage();
    const normProgress = this.totalDuration > 0 ? this.currentTime / this.totalDuration : 0;
    return {
      scenario: this.scenario,
      hasTimeline: this.hasTimeline(),
      isPlaying: this.isPlaying,
      speed: this.speed,
      loop: this.loop,
      currentTime: this.currentTime,
      totalDuration: this.totalDuration,
      progress: normProgress,
      stageIndex: this.activeStageIndex,
      stageCount: this.compiledStages.length,
      stage,
      stages: this.compiledStages
    };
  }

  _emitUpdate() {
    if (typeof this.onUpdate === 'function') {
      this.onUpdate(this.getStatus());
    }
  }
}
