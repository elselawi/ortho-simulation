#!/usr/bin/env node
/**
 * OrthoSim 3D — vertical Reel renderer.
 *
 *   npm run reel -- deep-bite-tad-anterior-intrusion
 *   npm run reel -- reels/deep-bite-tad-anterior-intrusion.reel.mjs --check
 *
 * Renders `reels/<id>.reel.mjs` into:
 *   recordings/<id>/<id>-reel.mp4            1080x1920, 30 fps, H.264, watermark, silent
 *   recordings/<id>/<id>-reel.transcript.md  narration script with exact timecodes
 *   recordings/<id>/<id>-reel.srt            caption-ready subtitles
 *   recordings/<id>/<id>-reel.timeline.json  shots + cues
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { ffmpegBinary } from './lib/ffmpeg.mjs';
import { startEncoder } from './lib/ffmpeg.mjs';
import { REPO_DIR, RECORDINGS_DIR, WATERMARK_DIR } from './lib/paths.mjs';
import {
  compileTimeline,
  narrationCues,
  normalizePlan,
  PlanError,
  resolvePlanPath
} from './lib/plan.mjs';
import { openStudio } from './lib/studio.mjs';
import { buildSrt, buildTimelineJson, buildTranscript } from './lib/transcript.mjs';

const ANSI = {
  dim: '\u001b[2m',
  red: '\u001b[31m',
  yellow: '\u001b[33m',
  green: '\u001b[32m',
  cyan: '\u001b[36m',
  reset: '\u001b[0m'
};

function parseArgs(argv) {
  const opts = {
    target: null,
    check: false,
    watermark: true,
    out: null,
    baseUrl: process.env.REEL_BASE_URL || 'http://localhost:5173',
    quality: 0.98
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--check') opts.check = true;
    else if (arg === '--no-watermark') opts.watermark = false;
    else if (arg === '--out') opts.out = argv[++i];
    else if (arg === '--base-url') opts.baseUrl = argv[++i];
    else if (arg === '--quality') opts.quality = Number(argv[++i]);
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('-')) throw new PlanError(`Unknown option "${arg}"`);
    else if (!opts.target) opts.target = arg;
    else throw new PlanError(`Unexpected argument "${arg}"`);
  }
  return opts;
}

function usage() {
  return `Usage: npm run reel -- <scenario-id | path/to/plan.reel.mjs> [options]

Renders a vertical 9:16 Reel of an OrthoSim scenario from a reel plan in reels/.

Options:
  --check            validate the plan + narration pacing, render nothing
  --no-watermark     render without the baked-in watermark
  --out <path>       override the output mp4 path
  --base-url <url>   studio URL (default http://localhost:5173, auto-started if down)
  --quality <0..1>   intermediate frame JPEG quality (default 0.98)
`;
}

async function ping(url, timeoutMs = 1500) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Reuse a running studio, or start `npm run dev` and shut it down afterwards. */
async function ensureServer(baseUrl, log) {
  if (await ping(baseUrl)) {
    log(`${ANSI.dim}reusing studio at ${baseUrl}${ANSI.reset}`);
    return async () => {};
  }
  const url = new URL(baseUrl);
  const port = url.port || '5173';
  log(`starting studio on port ${port}…`);
  const child = spawn('npm', ['run', 'dev', '--', '--port', port, '--strictPort'], {
    cwd: REPO_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, FORCE_COLOR: '0' }
  });
  let output = '';
  const capture = (chunk) => {
    output = (output + chunk.toString()).slice(-4000);
  };
  child.stdout.on('data', capture);
  child.stderr.on('data', capture);
  const stop = () => {
    if (!child.killed) child.kill('SIGTERM');
  };
  process.once('exit', stop);
  process.once('SIGINT', () => {
    stop();
    process.exit(130);
  });

  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`studio failed to start:\n${output}`);
    }
    if (await ping(baseUrl)) {
      log(`${ANSI.dim}studio ready${ANSI.reset}`);
      return () => {
        stop();
        process.off('exit', stop);
      };
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  stop();
  throw new Error(`studio did not answer at ${baseUrl} within 60s:\n${output}`);
}

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const normalize3 = (v) => {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
};

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write(usage());
    return 0;
  }
  const log = (msg) => process.stdout.write(`${msg}\n`);

  const planPath = resolvePlanPath(opts.target);
  const mod = await import(pathToFileURL(planPath).href);
  const plan = normalizePlan(mod.default, planPath);
  log(`\n${ANSI.cyan}${plan.title}${ANSI.reset}  ${ANSI.dim}(${plan.scenario})${ANSI.reset}`);
  log(`${ANSI.dim}plan: ${planPath.replace(REPO_DIR + '/', '')}${ANSI.reset}`);

  ffmpegBinary();

  const stopServer = await ensureServer(opts.baseUrl, log);
  const studio = await openStudio({
    baseUrl: opts.baseUrl,
    scenarioId: plan.scenario,
    width: plan.width,
    height: plan.height,
    log
  });

  try {
    const [stages, meta] = await Promise.all([studio.stageTable(), studio.scenarioMeta()]);
    const timeline = compileTimeline(plan, stages);
    if (plan.title === plan.scenario && meta.title) timeline.title = meta.title;

    const cues = narrationCues(timeline);
    log(
      `${timeline.shots.length} shots · ${timeline.totalFrames} frames · ` +
        `${timeline.duration.toFixed(1)}s · ${plan.fps} fps · ${plan.width}×${plan.height}`
    );
    log(
      `${ANSI.dim}${cues.length} narration lines · ` +
        `${cues.reduce((n, c) => n + c.words, 0)} words` +
        `${timeline.tags.length ? ` · ${timeline.tags.length} verdict badges` : ''}${ANSI.reset}`
    );

    for (const warning of timeline.warnings) log(`${ANSI.yellow}pacing: ${warning}${ANSI.reset}`);

    if (opts.check) {
      log(
        timeline.warnings.length
          ? `\n${ANSI.yellow}${timeline.warnings.length} pacing warning(s) — fix before rendering.${ANSI.reset}`
          : `\n${ANSI.green}plan OK${ANSI.reset}`
      );
      return timeline.warnings.length ? 1 : 0;
    }

    const outDir = resolve(RECORDINGS_DIR, plan.scenario);
    mkdirSync(outDir, { recursive: true });
    const videoPath = opts.out ? resolve(process.cwd(), opts.out) : resolve(outDir, `${plan.scenario}-reel.mp4`);
    mkdirSync(dirname(videoPath), { recursive: true });

    const watermark = opts.watermark
      ? { tile: resolve(WATERMARK_DIR, 'wm-tile.png'), sign: resolve(WATERMARK_DIR, 'wm-sign.png') }
      : null;
    if (watermark && (!existsSync(watermark.tile) || !existsSync(watermark.sign))) {
      throw new Error(`watermark layers missing in ${WATERMARK_DIR} — run python3 video-tools/watermark/make-watermark.py`);
    }

    const encoder = startEncoder({
      output: videoPath,
      fps: plan.fps,
      frames: timeline.totalFrames,
      duration: timeline.duration,
      fadeIn: plan.fadeIn,
      fadeOut: plan.fadeOut,
      watermark,
      tags: timeline.tags,
      title: plan.title,
      author: plan.author
    });

    const started = Date.now();
    let written = 0;
    let lastReport = 0;

    for (const shot of timeline.shots) {
      await studio.setDisplay(shot.display);
      await studio.setPreset(shot.camera.preset);
      await studio.page.waitForTimeout(120);
      const framing = await studio.framing(shot.camera);

      for (let frame = 0; frame < shot.frames; frame++) {
        const s = shot.frames > 1 ? frame / (shot.frames - 1) : 0;
        const e = easeInOut(s);
        const target = lerp3(framing.from.target, framing.to.target, e);
        const dir = normalize3(lerp3(framing.from.dir, framing.to.dir, e));
        const dist =
          lerp(framing.from.dist, framing.to.dist, e) * lerp(shot.camera.zoom[0], shot.camera.zoom[1], e);
        const position = [
          target[0] + dir[0] * dist,
          target[1] + dir[1] * dist,
          target[2] + dir[2] * dist
        ];

        let time;
        if (shot.motion === 'morph') {
          const stage = stages[shot.stage];
          const stageEnd = stage.startTime + stage.duration - 0.001;
          time = Math.min(stageEnd, shot.scenarioStart + (frame / plan.fps) * shot.rate);
        } else {
          time = shot.scenarioStart;
        }

        const jpeg = await studio.capture(time, position, target, opts.quality);
        await encoder.write(jpeg);
        written++;

        const now = Date.now();
        if (now - lastReport > 1000) {
          lastReport = now;
          const pct = ((written / timeline.totalFrames) * 100).toFixed(0).padStart(3);
          const fps = written / ((now - started) / 1000);
          const eta = Math.round((timeline.totalFrames - written) / Math.max(fps, 0.1));
          process.stdout.write(
            `\r  ${pct}%  ${written}/${timeline.totalFrames} frames  ${fps.toFixed(1)} fps  eta ${Math.floor(eta / 60)}:${String(eta % 60).padStart(2, '0')}   `
          );
        }
      }
      process.stdout.write('\n');
    }

    process.stdout.write(`  encoding…\n`);
    await encoder.finish();
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);

    const transcriptPath = resolve(outDir, `${plan.scenario}-reel.transcript.md`);
    const srtPath = resolve(outDir, `${plan.scenario}-reel.srt`);
    const timelinePath = resolve(outDir, `${plan.scenario}-reel.timeline.json`);
    writeFileSync(transcriptPath, buildTranscript(timeline, cues, { videoFile: videoPath, srtFile: srtPath }));
    writeFileSync(srtPath, buildSrt(cues));
    writeFileSync(
      timelinePath,
      JSON.stringify(buildTimelineJson(timeline, cues, { video: videoPath, plan: planPath, title: timeline.title }), null, 2)
    );

    log(`\n${ANSI.green}done in ${elapsed}s${ANSI.reset}`);
    log(`  video       ${videoPath}`);
    log(`  transcript  ${transcriptPath}`);
    log(`  captions    ${srtPath}`);
    log(`  timeline    ${timelinePath}`);
    if (timeline.warnings.length) {
      log(`${ANSI.yellow}  ${timeline.warnings.length} pacing warning(s) — see above${ANSI.reset}`);
    }
    return 0;
  } finally {
    await studio.close();
    await stopServer();
  }
}

main()
  .then((code) => {
    process.exitCode = code ?? 0;
  })
  .catch((err) => {
    process.stderr.write(`\n${ANSI.red}${err instanceof PlanError ? err.message : err.stack || err}${ANSI.reset}\n\n`);
    process.exitCode = 1;
  });
