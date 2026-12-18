#!/usr/bin/env node
/**
 * Burn the two user-supplied teaching SVGs (already rasterised as transparent PNG cards)
 * into the finished, captioned reel while the narration talks about each object.
 *
 *   positioning gauge  → the cue whose text contains "positioning gauge"
 *   indirect tray      → the cue whose text contains "bonding tray"
 *
 * The cue start/end come from the rendered timeline, so the panels follow any re-timing of the
 * narration. The source final video is left untouched; the composited copy is written next to
 * it as `<id>-explained.mp4` (English) or `<id>-ar-explained.mp4` (Arabic).
 *
 * Usage:
 *   node reels/assets/bracket-placement-precision/compose.mjs --lang en
 *   node reels/assets/bracket-placement-precision/compose.mjs --lang ar
 *   node reels/assets/bracket-placement-precision/compose.mjs --lang en --dry-run
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegBinary } from '../../../video-tools/lib/ffmpeg.mjs';
import { recordingDir } from './recording-paths.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const id = 'bracket-placement-precision';

function parseArgs(argv) {
  const opts = { lang: 'en', dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--lang') opts.lang = argv[++i];
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node reels/assets/bracket-placement-precision/compose.mjs --lang en|ar [--dry-run]');
      process.exit(0);
    } else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['en', 'ar'].includes(opts.lang)) throw new Error('--lang must be en or ar');
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
const suffix = opts.lang === 'ar' ? '-ar' : '';
const recording = recordingDir(root, id, suffix);
const timelinePath = resolve(recording, `${id}${suffix}-reel.timeline.json`);
const input = resolve(recording, `${id}${suffix}-final.mp4`);
const output = resolve(recording, `${id}${suffix}-explained.mp4`);

/** In-video placement (1080×1920): both cards sit above the caption band, bottom ≈ 1440 px. */
const PANELS = [
  {
    name: 'positioning gauge',
    needle: 'positioning gauge',
    file: 'positioning-gauge.png',
    x: 290,
    y: 942,
    width: 500,
    height: 492
  },
  {
    name: 'indirect bonding tray',
    needle: 'bonding tray',
    file: 'indirect-bonding-tray.png',
    x: 310,
    y: 1026,
    width: 460,
    height: 414
  }
];

for (const file of [timelinePath, input, ...PANELS.map((p) => resolve(here, p.file))]) {
  if (!existsSync(file)) throw new Error(`Required input is missing: ${file}`);
}

const timeline = JSON.parse(readFileSync(timelinePath, 'utf8'));
if (timeline.scenario !== id) throw new Error(`Timeline belongs to "${timeline.scenario}", not ${id}`);
if (timeline.width !== 1080 || timeline.height !== 1920) {
  throw new Error('These panels require a 1080 × 1920 timeline');
}
if (!Array.isArray(timeline.cues) || timeline.cues.length === 0) {
  throw new Error('Timeline has no narration cues');
}

const placed = PANELS.map((panel) => {
  const matches = timeline.cues.filter((cue) => cue.text.toLowerCase().includes(panel.needle));
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one cue containing "${panel.needle}", found ${matches.length}`);
  }
  const cue = matches[0];
  const start = Number(cue.start);
  const end = Number(cue.end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || start < 0) {
    throw new Error(`Invalid cue interval for "${panel.name}": ${cue.start}–${cue.end}`);
  }
  if (end > timeline.duration + 0.05) {
    throw new Error(`Cue end ${end} for "${panel.name}" is beyond the video (${timeline.duration}s)`);
  }
  return { ...panel, start, end };
});

for (const panel of placed) {
  console.log(
    `${panel.name}: cue ${panel.start.toFixed(2)}–${panel.end.toFixed(2)} s → ` +
      `${panel.file} at x=${panel.x}, y=${panel.y}`
  );
}

const args = ['-hide_banner', '-y', '-i', input];
for (const panel of placed) {
  args.push('-loop', '1', '-framerate', String(timeline.fps), '-i', resolve(here, panel.file));
}
const filters = [];
let last = '0:v';
placed.forEach((panel, index) => {
  const out = `panel${index + 1}`;
  filters.push(
    `[${last}][${index + 1}:v]overlay=x=${panel.x}:y=${panel.y}:format=auto:shortest=1:` +
      `enable='gte(t,${panel.start.toFixed(3)})*lt(t,${panel.end.toFixed(3)})'[${out}]`
  );
  last = out;
});
args.push(
  '-filter_complex',
  filters.join(';'),
  '-map',
  `[${last}]`,
  '-map',
  '0:a',
  '-c:v',
  'libx264',
  '-preset',
  'medium',
  '-crf',
  '18',
  '-pix_fmt',
  'yuv420p',
  '-r',
  String(timeline.fps),
  '-c:a',
  'copy',
  '-t',
  timeline.duration.toFixed(3),
  '-movflags',
  '+faststart',
  output
);

if (opts.dryRun) {
  console.log(JSON.stringify({ binary: ffmpegBinary(), args }, null, 2));
} else {
  const result = spawnSync(ffmpegBinary(), args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`ffmpeg failed (${result.signal ?? result.status})`);
  console.log(`wrote ${output}`);
}
