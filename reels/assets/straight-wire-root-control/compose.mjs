#!/usr/bin/env node
/** Overlay conceptual teaching panels after narration/captions, never during capture. */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegBinary } from '../../../video-tools/lib/ffmpeg.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const id = 'straight-wire-root-control';
const recording = resolve(root, 'recordings', id);
const input = resolve(recording, `${id}-final.mp4`);
const output = resolve(recording, `${id}-explained.mp4`);
const timelinePath = resolve(recording, `${id}-reel.timeline.json`);
const mappings = [
  ['slot-geometry', 'geometry.png'],
  ['slot-play', 'play.png'],
  ['translation', 'mechanics.png'],
  ['biology', 'biology.png'],
];
const dryRun = process.argv.includes('--dry-run');
if (process.argv.slice(2).some((arg) => arg !== '--dry-run')) {
  throw new Error('Usage: node reels/assets/straight-wire-root-control/compose.mjs [--dry-run]');
}
for (const file of [input, timelinePath, ...mappings.map(([, file]) => resolve(here, file))]) {
  if (!existsSync(file)) throw new Error(`Required input is missing: ${file}`);
}
const timeline = JSON.parse(readFileSync(timelinePath, 'utf8'));
if (timeline.scenario !== id || !Array.isArray(timeline.shots)) {
  throw new Error(`Timeline must belong to ${id} and contain shots`);
}
if (timeline.width !== 1080 || timeline.height !== 1920) {
  throw new Error('Panels require a 1080 × 1920 timeline');
}
const args = ['-hide_banner', '-y', '-i', input];
const filters = [];
for (const [index, [shotId, panel]] of mappings.entries()) {
  const matches = timeline.shots.filter((shot) => shot.id === shotId);
  if (matches.length !== 1) throw new Error(`Expected exactly one timeline shot: ${shotId}`);
  // buildTimelineJson serializes videoStart + duration, not the internal startVideo/endVideo.
  const { videoStart: startVideo, duration } = matches[0];
  const endVideo = startVideo + duration;
  if (!Number.isFinite(startVideo) || !Number.isFinite(endVideo) || endVideo <= startVideo || startVideo < 0) {
    throw new Error(`Invalid video-time interval for ${shotId}`);
  }
  args.push('-loop', '1', '-i', resolve(here, panel));
  const base = index === 0 ? '0:v' : `panel${index}`;
  // Half-open intervals avoid bleeding a panel onto the next shot's first frame.
  filters.push(`[${base}][${index + 1}:v]overlay=x=70:y=1060:shortest=1:format=auto:enable='gte(t,${startVideo})*lt(t,${endVideo})'[panel${index + 1}]`);
  console.log(`${shotId}: ${startVideo.toFixed(3)}–${endVideo.toFixed(3)} s → ${panel}`);
}
args.push('-filter_complex', filters.join(';'), '-map', '[panel4]', '-map', '0:a',
  '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy',
  '-movflags', '+faststart', output);
if (dryRun) {
  console.log(JSON.stringify({ binary: ffmpegBinary(), args }, null, 2));
} else {
  const result = spawnSync(ffmpegBinary(), args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`ffmpeg failed (${result.signal ?? result.status})`);
  console.log(`Written: ${output}`);
}
