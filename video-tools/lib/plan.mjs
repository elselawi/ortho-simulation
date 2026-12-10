/**
 * Reel plan loading, normalisation and timeline compilation.
 *
 * A "reel plan" is a plain JS module in `reels/<scenario-id>.reel.mjs` that describes a
 * vertical video as an ordered list of **shots**. Each shot pins a stage of the 3D scenario,
 * a camera framing and the narration lines spoken over it. The renderer turns the plan into
 * exact frames, so every timecode in the transcript is guaranteed to match the video.
 */
import { existsSync } from 'node:fs';
import { basename, dirname, isAbsolute, resolve } from 'node:path';
import { REELS_DIR } from './paths.mjs';

/** Keyboard digit 1-8 → `SceneManager.CAMERA_PRESETS` order (see KEYBOARD_SHORTCUTS.md). */
export const CAMERA_PRESETS = [
  'frontal',
  'threeQuarterRight',
  'threeQuarterLeft',
  'rightBuccal',
  'leftBuccal',
  'upperOcclusal',
  'lowerOcclusal',
  'overjet'
];

/** Pre-baked focus boxes. `arch` fits the whole model; the rest frame specific teeth. */
export const FOCUS_PRESETS = {
  arch: null,
  anterior: ['13', '12', '11', '21', '22', '23', '43', '42', '41', '31', '32', '33'],
  upperAnterior: ['13', '12', '11', '21', '22', '23'],
  lowerAnterior: ['43', '42', '41', '31', '32', '33'],
  upperLeft: ['21', '22', '23', '24', '25', '26'],
  upperRight: ['11', '12', '13', '14', '15', '16'],
  lowerLeft: ['31', '32', '33', '34', '35', '36'],
  lowerRight: ['41', '42', '43', '44', '45', '46']
};

export const DEFAULTS = {
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,
  display: {
    forces: false,
    roots: false,
    gingiva: 100,
    wisdom: false,
    brackets: true,
    wires: true,
    labels: false,
    theme: 'studio',
    /** Vertical arch separation in mm (0 = occluded); useful for tracing a lingual band. */
    separation: 0
  }
};

/** Average narration speed used for pacing checks (words per second, ~144 wpm). */
export const NARRATION_WPS = 2.4;

/** Verdict badge tones → the colour the encoder paints behind the text. */
export const TAG_TONES = ['warn', 'wrong', 'right'];

export class PlanError extends Error {}

function fail(msg) {
  throw new PlanError(msg);
}

/** Accepts a bare scenario id, a plan filename, or an absolute path. */
export function resolvePlanPath(target) {
  if (!target) fail('No reel specified. Usage: npm run reel -- <scenario-id>');
  const candidates = [];
  if (isAbsolute(target) || target.includes('/')) {
    candidates.push(isAbsolute(target) ? target : resolve(process.cwd(), target));
  } else {
    candidates.push(
      resolve(REELS_DIR, `${target}.reel.mjs`),
      resolve(REELS_DIR, `${target}.mjs`),
      resolve(REELS_DIR, `${target}.reel.js`),
      resolve(REELS_DIR, target)
    );
  }
  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    fail(
      `No reel plan for "${target}".\n` +
        `Expected one of:\n${candidates.map((p) => `  - ${p}`).join('\n')}\n` +
        `Create a plan in reels/ (copy reels/_template.reel.mjs).`
    );
  }
  return found;
}

function pair(value, fallback, label) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'number') return [value, value];
  if (!Array.isArray(value) || value.length !== 2 || value.some((n) => typeof n !== 'number')) {
    fail(`${label} must be a number or a [from, to] pair of numbers (got ${JSON.stringify(value)})`);
  }
  return [value[0], value[1]];
}

function normalizeCamera(cam = {}, shotId) {
  const preset = cam.preset ?? 'frontal';
  if (!CAMERA_PRESETS.includes(preset)) {
    fail(
      `shot "${shotId}": unknown camera preset "${preset}".\n` +
        `Available: ${CAMERA_PRESETS.map((p, i) => `${i + 1}=${p}`).join(', ')}`
    );
  }

  let focus = cam.fit ?? 'arch';
  if (typeof focus === 'string') {
    if (!(focus in FOCUS_PRESETS)) {
      fail(
        `shot "${shotId}": unknown fit "${focus}". ` +
          `Use one of ${Object.keys(FOCUS_PRESETS).join(', ')} or an array of FDI ids.`
      );
    }
    focus = FOCUS_PRESETS[focus];
  } else if (!Array.isArray(focus) || focus.length === 0) {
    fail(`shot "${shotId}": camera.fit must be a preset name or a non-empty FDI array`);
  }

  const margin = cam.margin ?? 0.92;
  if (typeof margin !== 'number' || margin <= 0.3 || margin > 1) {
    fail(`shot "${shotId}": camera.margin must be between 0.3 and 1 (got ${margin})`);
  }
  const centerY = cam.centerY ?? 0.46;
  if (typeof centerY !== 'number' || centerY < 0.1 || centerY > 0.9) {
    fail(`shot "${shotId}": camera.centerY must be between 0.1 and 0.9 (got ${centerY})`);
  }

  return {
    preset,
    focus,
    margin,
    centerY,
    orbit: pair(cam.orbit, [0, 0], `shot "${shotId}": camera.orbit`),
    zoom: pair(cam.zoom, [1, 1], `shot "${shotId}": camera.zoom`)
  };
}

function normalizeDisplay(display = {}, base) {
  return { ...base, ...display };
}

/**
 * An optional on-screen verdict badge, burned into the picture for the length of the shot.
 * `tone` decides the colour and which stinger the narrator layer mixes underneath:
 *   'warn'  amber — "this is the tempting move"      (not yet judged)
 *   'wrong' red   — "this is not how to do it"       (failed attempt)
 *   'right' green — "this is the correction"         (accepted approach)
 * The text is short, uppercase and plain ASCII on purpose: it is drawn with ffmpeg drawtext.
 */
function normalizeTag(tag, shotId) {
  if (tag === undefined || tag === null) return null;
  if (typeof tag !== 'object' || Array.isArray(tag)) {
    fail(`shot "${shotId}": "tag" must be an object like { text: 'NOT THE FIX', tone: 'wrong' }`);
  }
  if (typeof tag.text !== 'string' || !tag.text.trim()) {
    fail(`shot "${shotId}": tag.text is required`);
  }
  const tone = tag.tone ?? 'warn';
  if (!TAG_TONES.includes(tone)) {
    fail(`shot "${shotId}": tag.tone must be one of ${TAG_TONES.join(', ')} (got "${tone}")`);
  }
  return { text: tag.text.trim(), tone };
}

/** Words-per-second estimate for a narration line. */
export function speechSeconds(text) {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  return words / NARRATION_WPS + 0.35;
}

/** Static validation + defaults. Stage-dependent numbers are resolved later. */
export function normalizePlan(raw, planPath) {
  if (!raw || typeof raw !== 'object') fail(`Plan ${planPath} must export a default object`);
  const scenario = raw.scenario;
  if (!scenario || typeof scenario !== 'string') {
    fail(`${planPath}: "scenario" (the scenario module id) is required`);
  }
  // Outputs live in `recordings/<scenario>/`, so a plan must be named after its own scenario.
  // A plan copied from another case and left pointing at the old id would render that case and
  // overwrite its video/voice/timeline — the classic "segments from another video" failure.
  if (dirname(planPath) === REELS_DIR) {
    const stem = basename(planPath).replace(/\.reel\.mjs$|\.reel\.js$|\.mjs$|\.js$/, '');
    if (stem !== scenario) {
      fail(
        `${planPath}: "scenario" is "${scenario}" but the plan file is "${stem}.reel.mjs".\n` +
          `A reel plan must be named after the scenario it renders (reels/<scenario-id>.reel.mjs) ` +
          `and may only target that scenario. Rename the file or fix "scenario" — otherwise two ` +
          `reels share recordings/${scenario}/ and overwrite each other.`
      );
    }
  }
  if (!Array.isArray(raw.shots) || raw.shots.length === 0) {
    fail(`${planPath}: "shots" must be a non-empty array`);
  }

  const width = raw.width ?? DEFAULTS.width;
  const height = raw.height ?? DEFAULTS.height;
  if (width !== 1080 || height !== 1920) {
    fail(
      `${planPath}: this pipeline renders vertical 9:16 Reels only — width/height must be 1080/1920 ` +
        `(got ${width}x${height}).`
    );
  }
  const fps = raw.fps ?? DEFAULTS.fps;
  if (![24, 25, 30, 60].includes(fps)) fail(`${planPath}: fps must be one of 24, 25, 30, 60`);

  const display = normalizeDisplay(raw.display, DEFAULTS.display);

  const seen = new Set();
  const shots = raw.shots.map((shot, i) => {
    if (!shot || typeof shot !== 'object') fail(`${planPath}: shots[${i}] must be an object`);
    const id = shot.id ?? `shot-${i + 1}`;
    if (seen.has(id)) fail(`${planPath}: duplicate shot id "${id}"`);
    seen.add(id);

    if (!Number.isInteger(shot.stage)) {
      fail(`shot "${id}": "stage" is required (0-based stage index of the scenario)`);
    }
    const at = shot.at ?? 0;
    if (typeof at !== 'number' || at < 0) fail(`shot "${id}": "at" must be a non-negative number`);

    const motion = shot.motion ?? 'still';
    if (!['still', 'morph'].includes(motion)) {
      fail(`shot "${id}": motion must be "still" or "morph" (got "${motion}")`);
    }

    const lines = (shot.lines ?? []).map((line, li) => {
      if (!line || typeof line.text !== 'string' || !line.text.trim()) {
        fail(`shot "${id}": lines[${li}].text is required`);
      }
      const lineAt = line.at ?? 0;
      if (typeof lineAt !== 'number' || lineAt < 0) {
        fail(`shot "${id}": lines[${li}].at must be a non-negative number`);
      }
      return { at: lineAt, text: line.text.trim() };
    });
    for (let li = 1; li < lines.length; li++) {
      if (lines[li].at <= lines[li - 1].at) {
        fail(`shot "${id}": narration lines must have strictly increasing "at" values`);
      }
    }

    let duration = shot.duration;
    if (duration !== undefined && (typeof duration !== 'number' || duration <= 0.5)) {
      fail(`shot "${id}": "duration" must be a number of seconds greater than 0.5`);
    }

    return {
      id,
      label: shot.label ?? id,
      stage: shot.stage,
      at,
      duration,
      motion,
      camera: normalizeCamera(shot.camera, id),
      display: normalizeDisplay(shot.display, display),
      lines,
      tag: normalizeTag(shot.tag, id)
    };
  });

  return {
    scenario,
    title: raw.title ?? scenario,
    author: raw.author ?? 'Ali A. Saleem',
    planPath,
    fps,
    width,
    height,
    fadeIn: raw.fadeIn ?? DEFAULTS.fadeIn,
    fadeOut: raw.fadeOut ?? DEFAULTS.fadeOut,
    shots
  };
}

/**
 * Fill in shot durations once the scenario's compiled stage table is known, then lay every
 * shot and every narration line on an absolute video timeline.
 *
 * `stages` comes from `scenarioEngine.getStatus().stages` (index, id, name, startTime, duration).
 */
export function compileTimeline(plan, stages) {
  const warnings = [];
  let cursor = 0;
  const shots = [];

  for (const shot of plan.shots) {
    const stage = stages[shot.stage];
    if (!stage) {
      fail(
        `shot "${shot.id}": stage ${shot.stage} does not exist — scenario "${plan.scenario}" ` +
          `has ${stages.length} stages (0-${stages.length - 1}).`
      );
    }
    if (shot.at >= stage.duration - 0.01) {
      fail(
        `shot "${shot.id}": "at" ${shot.at}s is outside stage ${shot.stage} ` +
          `("${stage.name}", ${stage.duration.toFixed(2)}s long).`
      );
    }

    const remaining = stage.duration - shot.at;
    let duration = shot.duration;
    if (duration === undefined) {
      if (shot.motion === 'morph') {
        duration = remaining;
      } else {
        const last = shot.lines[shot.lines.length - 1];
        duration = last ? Math.max(3, last.at + speechSeconds(last.text) + 1.0) : 3;
      }
    }
    // A morph shot always spans the whole remaining stage, whatever its video length.
    const rate = shot.motion === 'morph' ? remaining / duration : 0;
    if (shot.motion === 'morph' && (rate < 0.2 || rate > 3)) {
      warnings.push(
        `shot "${shot.id}": morph would play at ${(rate * 100).toFixed(0)}% speed — ` +
          `aim for ${Math.round(remaining / duration)}x-ish (${remaining.toFixed(1)}s of stage in ` +
          `${duration.toFixed(1)}s of video).`
      );
    }

    for (let li = 0; li < shot.lines.length; li++) {
      const line = shot.lines[li];
      if (line.at >= duration - 0.05) {
        fail(`shot "${shot.id}": line ${li + 1} starts at ${line.at}s but the shot is only ${duration.toFixed(2)}s long`);
      }
      const nextAt = li + 1 < shot.lines.length ? shot.lines[li + 1].at : duration;
      const window = nextAt - line.at;
      const need = speechSeconds(line.text);
      if (need > window) {
        warnings.push(
          `shot "${shot.id}" line ${li + 1}: needs ~${need.toFixed(1)}s of narration but only ` +
            `${window.toFixed(1)}s is available — shorten the line or lengthen the shot.`
        );
      }
    }

    const frames = Math.round(duration * plan.fps);
    const endVideo = cursor + frames / plan.fps;
    shots.push({
      ...shot,
      stageId: stage.id,
      stageName: stage.name,
      duration,
      frames,
      rate,
      startVideo: cursor,
      endVideo,
      scenarioStart: stage.startTime + shot.at,
      // A badge covers its shot exactly; both passes need the same absolute window.
      tag: shot.tag ? { ...shot.tag, start: cursor, end: endVideo } : null
    });
    cursor += frames / plan.fps;
  };

  const tags = shots.filter((s) => s.tag).map((s) => s.tag);

  return {
    ...plan,
    shots,
    tags,
    duration: cursor,
    totalFrames: shots.reduce((n, s) => n + s.frames, 0),
    warnings
  };
}

/** Absolute narration cues, one per line, with the window each line owns. */
export function narrationCues(timeline) {
  const cues = [];
  for (const shot of timeline.shots) {
    shot.lines.forEach((line, i) => {
      const start = shot.startVideo + line.at;
      const end =
        i + 1 < shot.lines.length
          ? shot.startVideo + shot.lines[i + 1].at
          : shot.startVideo + shot.duration;
      cues.push({
        index: cues.length + 1,
        shotId: shot.id,
        shotLabel: shot.label,
        start,
        end,
        text: line.text,
        words: line.text.split(/\s+/).filter(Boolean).length
      });
    });
  }
  return cues;
}
