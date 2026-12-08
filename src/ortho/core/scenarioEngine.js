/**
 * Multi-Stage Orthodontic Biomechanics Scenario Engine.
 *
 * Loads declarative scenario modules (`src/scenarios/*.js`), computes cumulative
 * stage-by-stage keyframes, smoothly interpolates all 32 teeth + arch shifts +
 * jaw openings, and automatically swaps stage-specific wires & auxiliaries!
 */

import { ALL_TEETH } from '../constants/dentalData.js';
import { normalizeToothMap } from './toothIds.js';

const EASINGS = {
  linear: (t) => t,
  easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeOutQuint: (t) => 1 - Math.pow(1 - t, 5)
};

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
];

function emptyPose() {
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

function mergePose(prev, patch) {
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

function lerpPose(a, b, t) {
  const out = {};
  for (const k of POSE_KEYS) {
    out[k] = a[k] + (b[k] - a[k]) * t;
  }
  out.centerOfRotation = b.centerOfRotation || a.centerOfRotation || 'cr';
  return out;
}

function mergeArchShifts(prev, patch) {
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

function lerpArchShifts(a, b, t) {
  const lerpObj = (oA, oB) => ({
    sagittal: oA.sagittal + (oB.sagittal - oA.sagittal) * t,
    vertical: oA.vertical + (oB.vertical - oA.vertical) * t,
    transverse: oA.transverse + (oB.transverse - oA.transverse) * t
  });
  return {
    upper: lerpObj(a.upper, b.upper),
    lower: lerpObj(a.lower, b.lower)
  };
}

export class ScenarioEngine {
  constructor(dentalModel, onUpdate = null) {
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
  loadScenario(scenario) {
    this.scenario = scenario;
    this.isPlaying = false;
    this.currentTime = 0;
    this.activeStageIndex = -1;

    this.model.resetTeethToBaseline();

    const setup = scenario.setup || {};
    if (setup.brackets && typeof setup.brackets === 'object') {
      this.model.setBracketConfig(setup.brackets);
    }
    const setupTeeth = normalizeToothMap(setup.teeth || {});
    const toothMetaOptions = {};

    // Build initial baseline pose map for all 32 teeth
    const initPoses = {};
    for (const spec of ALL_TEETH) {
      const patch = setupTeeth[spec.fdi];
      initPoses[spec.fdi] = mergePose(emptyPose(), patch);
      if (patch) {
        toothMetaOptions[spec.fdi] = {
          missing: patch.missing,
          bracket: patch.bracket
        };
      }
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
    const rawStages = Array.isArray(scenario.stages) ? scenario.stages : [];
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
      let cursor = 0;

      for (let i = 0; i < rawStages.length; i++) {
        const st = rawStages[i];
        const dur = st.duration !== undefined ? Math.max(0.1, st.duration) : 4.0;
        const normalizedPatch = normalizeToothMap(st.teeth || {});

        // Build target poses for this stage
        const nextPoses = {};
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
            ? st.forceVectors.map((fv) => ({ ...fv, type: 'forceVector' }))
            : [])
        ];

        const stageMetaOpts = { ...toothMetaOptions };
        for (const [fdi, patch] of Object.entries(normalizedPatch)) {
          if (patch.missing !== undefined || patch.bracket !== undefined) {
            stageMetaOpts[fdi] = {
              ...(stageMetaOpts[fdi] || {}),
              ...(patch.missing !== undefined ? { missing: patch.missing } : {}),
              ...(patch.bracket !== undefined ? { bracket: patch.bracket } : {})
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
          easing: EASINGS[st.easing] || EASINGS.easeInOutCubic,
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

  setSpeed(mult) {
    this.speed = Math.max(0.25, Math.min(4.0, mult));
    this._emitUpdate();
  }

  setLoop(loop) {
    this.loop = Boolean(loop);
    this._emitUpdate();
  }

  seekNormalized(normT) {
    const t = Math.max(0, Math.min(1, normT)) * this.totalDuration;
    this.seekTime(t, false);
  }

  seekStage(stageIndex, localT = 0) {
    if (!this.compiledStages.length) return;
    const idx = Math.max(0, Math.min(this.compiledStages.length - 1, stageIndex));
    const st = this.compiledStages[idx];
    const t = st.startTime + Math.max(0, Math.min(1, localT)) * st.duration;
    this.seekTime(t, true);
  }

  stepStage(delta) {
    const cur = Math.max(0, this.activeStageIndex);
    const next = Math.max(0, Math.min(this.compiledStages.length - 1, cur + delta));
    this.seekStage(next, 0);
  }

  /**
   * Advance simulation clock on animation frame.
   */
  tick(dtSeconds) {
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

  seekTime(timeSec, forceStageSwap = false) {
    if (!this.compiledStages.length) return;
    this.currentTime = Math.max(0, Math.min(this.totalDuration, timeSec));

    // Locate stage covering currentTime
    let stage = this.compiledStages[this.compiledStages.length - 1];
    for (const st of this.compiledStages) {
      if (this.currentTime <= st.endTime + 1e-6) {
        stage = st;
        break;
      }
    }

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
