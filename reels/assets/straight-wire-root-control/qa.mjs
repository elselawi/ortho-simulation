#!/usr/bin/env node
/** Reproducible delivery gates for this case; run after compose.mjs. */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegBinary } from '../../../video-tools/lib/ffmpeg.mjs';
import { wavDuration } from '../../../video-tools/lib/wav.mjs';
import plan from '../../straight-wire-root-control.reel.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const dir = resolve(root, 'recordings', plan.scenario);
const qa = resolve(dir, 'qa');
mkdirSync(qa, { recursive: true });
const timeline = JSON.parse(readFileSync(resolve(dir, `${plan.scenario}-reel.timeline.json`), 'utf8'));
assert.equal(timeline.scenario, plan.scenario);
assert.equal(timeline.duration, plan.shots.reduce((sum, shot) => sum + shot.duration, 0));
assert.equal(timeline.totalFrames, timeline.duration * plan.fps);
assert.deepEqual(timeline.cues.map(c => c.text), plan.shots.flatMap(s => s.lines.map(l => l.text)));
assert.deepEqual(timeline.shots.map(s => s.id), plan.shots.map(s => s.id));
const cues = timeline.cues.map((cue, index) => {
  const duration = wavDuration(resolve(dir, 'voice', `cue-${String(index + 1).padStart(2, '0')}.wav`));
  const window = (timeline.cues[index + 1]?.start ?? timeline.duration) - cue.start;
  assert(duration <= window, `Cue ${index + 1} overrun: ${duration - window}s`);
  const shot = timeline.shots.find(s => s.id === cue.shotId);
  assert(shot, `Missing owner shot for cue ${index + 1}`);
  assert(cue.start + duration <= shot.videoStart + shot.duration,
    `Cue ${index + 1} crosses its scene boundary`);
  return { index: index + 1, start: cue.start, duration, window, headroom: window - duration };
});
const log = readFileSync(resolve(dir, 'render.log'), 'utf8');
assert(!/voice gate gave up|speaks for .*only .*free|\d+ pacing warning/i.test(log), 'Unresolved narration warning');
assert(/all 14 takes within/.test(log), 'Voice gate did not pass');
const ffmpeg = ffmpegBinary();
const video = resolve(dir, `${plan.scenario}-explained.mp4`);
function ff(args) {
  const result = spawnSync(ffmpeg, args, { encoding: 'utf8', maxBuffer: 12 * 1024 * 1024 });
  assert.equal(result.status, 0, result.stderr);
  return result;
}
for (const [index, shot] of timeline.shots.entries()) {
  ff(['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(shot.videoStart + 2),
    '-i', video, '-frames:v', '1', resolve(qa, `${String(index + 1).padStart(2, '0')}-${shot.id}.jpg`)]);
}
// Add morph endpoint frames; the shot's last frame must retain a stable, visible subject.
for (const shot of timeline.shots.filter(s => s.motion === 'morph')) {
  ff(['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(shot.videoStart + shot.duration - .1),
    '-i', video, '-frames:v', '1', resolve(qa, `${shot.id}-endpoint.jpg`)]);
}
const meter = ff(['-hide_banner', '-i', video, '-af', 'ebur128=peak=true', '-progress', 'pipe:1', '-nostats', '-f', 'null', '-']);
writeFileSync(resolve(qa, 'audio-metering.log'), meter.stderr);
const summary = meter.stderr.slice(meter.stderr.lastIndexOf('Summary:'));
const loudness = Number(summary.match(/I:\s*([\d.-]+) LUFS/)?.[1]);
const peak = Number(summary.match(/Peak:\s*([\d.-]+) dBFS/)?.[1]);
assert(Number.isFinite(loudness) && loudness >= -17 && loudness <= -15, `Loudness ${loudness}`);
assert(Number.isFinite(peak) && peak <= -1, `True peak ${peak}`);
assert(meter.stderr.includes('1080x1920'));
const decodedFrames = Number([...meter.stdout.matchAll(/^frame=(\d+)$/gm)].at(-1)?.[1]);
assert.equal(decodedFrames, timeline.totalFrames, 'Decoded video frame count differs from timeline');
const report = {
  scenario: plan.scenario, duration: timeline.duration, frames: decodedFrames,
  width: 1080, height: 1920,
  words: timeline.cues.reduce((sum, cue) => sum + cue.text.split(/\s+/).length, 0),
  cues, minimumCueHeadroom: Math.min(...cues.map(c => c.headroom)),
  narrationOverruns: 0, unresolvedVoiceWarnings: 0, loudnessLUFS: loudness, truePeakDBFS: peak,
  visualReview: 'Inspect the generated contact sheet and full-resolution panel/morph frames separately.'
};
writeFileSync(resolve(qa, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
