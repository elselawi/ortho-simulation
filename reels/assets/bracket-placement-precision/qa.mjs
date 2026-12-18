#!/usr/bin/env node
/** Reproducible delivery gates for bracket-placement-precision (English and Arabic). */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegBinary } from '../../../video-tools/lib/ffmpeg.mjs';
import { wavDuration } from '../../../video-tools/lib/wav.mjs';
import { recordingDir } from './recording-paths.mjs';

const id = 'bracket-placement-precision';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const args = process.argv.slice(2);
let lang = 'en';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--lang') lang = args[++i];
  else if (args[i] === '--help' || args[i] === '-h') {
    console.log('Usage: node reels/assets/bracket-placement-precision/qa.mjs --lang en|ar');
    process.exit(0);
  } else throw new Error(`Unknown argument: ${args[i]}`);
}
assert(['en', 'ar'].includes(lang), '--lang must be en or ar');

const suffix = lang === 'ar' ? '-ar' : '';
const dir = recordingDir(root, id, suffix);
const voiceDir = resolve(dir, lang === 'ar' ? 'voice-ar' : 'voice');
const logPath = resolve(dir, lang === 'ar' ? 'render-ar.log' : 'render.log');
const video = resolve(dir, `${id}${suffix}-explained.mp4`);
const timelinePath = resolve(dir, `${id}${suffix}-reel.timeline.json`);
const planUrl =
  lang === 'ar'
    ? '../../variants/bracket-placement-precision.ar.reel.mjs'
    : '../../bracket-placement-precision.reel.mjs';
const plan = (await import(new URL(planUrl, import.meta.url))).default;
const qa = resolve(dir, `qa-${lang}`);
mkdirSync(qa, { recursive: true });

const timeline = JSON.parse(readFileSync(timelinePath, 'utf8'));
for (const file of [video, logPath]) {
  assert(existsSync(file), `Missing required file: ${file}`);
}
assert.equal(timeline.scenario, id);
assert.equal(timeline.variant, lang === 'ar' ? 'ar' : null);
assert.equal(timeline.width, 1080);
assert.equal(timeline.height, 1920);
assert.equal(timeline.fps, plan.fps);
assert.deepEqual(
  timeline.cues.map((cue) => cue.text),
  plan.shots.flatMap((shot) => shot.lines.map((line) => line.text)),
  'Timeline narration differs from the plan; re-render'
);
assert.deepEqual(
  timeline.shots.map((shot) => shot.id),
  plan.shots.map((shot) => shot.id),
  'Timeline shots differ from the plan'
);
assert.equal(
  timeline.totalFrames,
  timeline.shots.reduce((sum, shot) => sum + shot.frames, 0),
  'Timeline frame count is inconsistent'
);
assert(Math.abs(timeline.duration - timeline.shots.reduce((sum, shot) => sum + shot.duration, 0)) < 0.02,
  'Timeline duration is inconsistent');

const cues = timeline.cues.map((cue, index) => {
  const file = resolve(voiceDir, `cue-${String(index + 1).padStart(2, '0')}.wav`);
  assert(existsSync(file), `Missing voice take: ${file}`);
  const duration = wavDuration(file);
  const window = (timeline.cues[index + 1]?.start ?? timeline.duration) - cue.start;
  assert(duration <= window, `Cue ${index + 1} overrun: ${(duration - window).toFixed(2)} s`);
  const shot = timeline.shots.find((candidate) => candidate.id === cue.shotId);
  assert(shot, `Missing owner shot for cue ${index + 1}`);
  assert(
    cue.start + duration <= shot.videoStart + shot.duration,
    `Cue ${index + 1} crosses its scene boundary`
  );
  return {
    index: index + 1,
    start: cue.start,
    duration,
    window,
    headroom: window - duration,
    shotId: cue.shotId
  };
});

const log = readFileSync(logPath, 'utf8');
assert(
  !/voice gate gave up|speaks for .*only .*free|\d+ pacing warning/i.test(log),
  'Unresolved narration warning in the narrator log'
);
assert(/all \d+ takes within/.test(log), 'Voice gate did not report a pass');

const panels = [
  { name: 'positioning gauge', needle: 'positioning gauge' },
  { name: 'indirect bonding tray', needle: 'bonding tray' }
].map((panel) => {
  const cue = timeline.cues.find((candidate) =>
    candidate.text.toLowerCase().includes(panel.needle)
  );
  assert(cue, `No timeline cue contains "${panel.needle}"`);
  return { ...panel, start: cue.start, end: cue.end };
});

const ffmpeg = ffmpegBinary();
function ff(extra) {
  const result = spawnSync(ffmpeg, extra, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  assert.equal(result.status, 0, result.stderr);
  return result;
}
for (const [index, shot] of timeline.shots.entries()) {
  ff([
    '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(shot.videoStart + Math.min(2, shot.duration / 2)),
    '-i', video, '-frames:v', '1', resolve(qa, `${String(index + 1).padStart(2, '0')}-${shot.id}.jpg`)
  ]);
}
for (const [index, cue] of timeline.cues.entries()) {
  ff([
    '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(cue.start + Math.min(1, (cue.end - cue.start) / 2)),
    '-i', video, '-frames:v', '1', resolve(qa, `cue-${String(index + 1).padStart(2, '0')}.jpg`)
  ]);
}
for (const panel of panels) {
  const slug = panel.needle.replace(/\s+/g, '-');
  ff([
    '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(panel.start + Math.min(1, (panel.end - panel.start) / 2)),
    '-i', video, '-frames:v', '1', resolve(qa, `panel-${slug}.jpg`)
  ]);
  ff([
    '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(Math.max(panel.start - 0.15, 0)),
    '-i', video, '-frames:v', '1', resolve(qa, `panel-${slug}-before.jpg`)
  ]);
  ff([
    '-hide_banner', '-loglevel', 'error', '-y', '-ss',
    String(Math.min(panel.end + 0.15, timeline.duration - 0.05)),
    '-i', video, '-frames:v', '1', resolve(qa, `panel-${slug}-after.jpg`)
  ]);
}

const meter = ff([
  '-hide_banner', '-i', video, '-af', 'ebur128=peak=true', '-progress', 'pipe:1', '-nostats',
  '-f', 'null', '-'
]);
writeFileSync(resolve(qa, 'audio-metering.log'), meter.stderr);
const summary = meter.stderr.slice(meter.stderr.lastIndexOf('Summary:'));
const loudness = Number(summary.match(/I:\s*([\d.-]+) LUFS/)?.[1]);
const peak = Number(summary.match(/Peak:\s*([\d.-]+) dBFS/)?.[1]);
assert(Number.isFinite(loudness) && loudness >= -17 && loudness <= -15, `Loudness ${loudness}`);
assert(Number.isFinite(peak) && peak <= -1, `True peak ${peak}`);
assert(meter.stderr.includes('1080x1920'), 'Video is not 1080 × 1920');
const decodedFrames = Number([...meter.stdout.matchAll(/^frame=(\d+)$/gm)].at(-1)?.[1]);
assert.equal(decodedFrames, timeline.totalFrames, 'Decoded video frame count differs from timeline');

const report = {
  scenario: id,
  language: lang,
  duration: timeline.duration,
  frames: decodedFrames,
  width: 1080,
  height: 1920,
  words: timeline.cues.reduce((sum, cue) => sum + cue.text.split(/\s+/).filter(Boolean).length, 0),
  cues,
  minimumCueHeadroom: Math.min(...cues.map((cue) => cue.headroom)),
  narrationOverruns: 0,
  unresolvedVoiceWarnings: 0,
  panels,
  loudnessLUFS: loudness,
  truePeakDBFS: peak,
  voiceGate: 'passed',
  visualReview:
    `Inspect ${qa}/cue-*.jpg for every caption, the two panel-*.jpg frames, and ` +
    'the shot frames; verify no panel covers the caption band.'
};
writeFileSync(resolve(qa, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
