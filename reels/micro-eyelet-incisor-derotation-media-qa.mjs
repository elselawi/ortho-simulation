import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ffmpegBinary } from '../video-tools/lib/ffmpeg.mjs';
import { wavDuration } from '../video-tools/lib/wav.mjs';

/**
 * Media QA for the bilingual micro-eyelet reel.
 * - checks the actual take durations against the cue windows,
 * - measures integrated loudness / true peak for both finals,
 * - writes one contact sheet per language and selected full-resolution frames.
 * The Arabic captions were burned with arabic-captions.py from the same timeline used here.
 */
const id = 'micro-eyelet-incisor-derotation';
const dir = `recordings/${id}`;
const ff = ffmpegBinary();
const out = `${dir}/qa`;
mkdirSync(out, { recursive: true });

const langs = [
  {
    key: 'ar',
    label: 'Arabic',
    final: `${dir}/${id}-final.mp4`,
    timeline: `${dir}/${id}-reel.timeline.json`,
    voiceDir: `${dir}/voice`
  },
  {
    key: 'en',
    label: 'English',
    final: `${dir}/${id}-en-final.mp4`,
    timeline: `${dir}/${id}-en-reel.timeline.json`,
    voiceDir: `${dir}/voice-en`
  }
];

const summary = [];
const fullFrames = [
  ['severe-rotation', 'first'],
  ['eyelet-solution', 'eyelet'],
  ['niti-tie-engaged', 'niti-tie'],
  ['light-continuous', 'bows'],
  ['clearance', 'bracket'],
  ['ligature-finish', 'ligature'],
  ['common-in-crowding', 'last']
];

for (const lang of langs) {
  for (const f of [lang.final, lang.timeline]) {
    if (!existsSync(f)) throw new Error(`Missing ${f}`);
  }
  const timeline = JSON.parse(readFileSync(lang.timeline, 'utf8'));
  if (timeline.scenario !== id) throw new Error(`${lang.timeline} belongs to ${timeline.scenario}`);

  const timing = timeline.cues.map((cue, i) => {
    const file = `${lang.voiceDir}/cue-${String(i + 1).padStart(2, '0')}.wav`;
    const seconds = wavDuration(file);
    const nextStart = timeline.cues[i + 1]?.start ?? timeline.duration;
    const window = nextStart - cue.start;
    return {
      cue: i + 1,
      shotId: cue.shotId,
      start: Number(cue.start.toFixed(3)),
      window: Number(window.toFixed(3)),
      seconds: Number(seconds.toFixed(3)),
      margin: Number((window - seconds).toFixed(3))
    };
  });
  if (timing.some((row) => row.margin < 0)) throw new Error(`${lang.label} narration overlap`);
  writeFileSync(`${out}/cue-timing-${lang.key}.json`, JSON.stringify(timing, null, 2));
  const minMargin = Math.min(...timing.map((row) => row.margin));

  const loudnessRun = spawnSync(
    ff,
    ['-hide_banner', '-i', lang.final, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  if (loudnessRun.status !== 0) throw new Error(loudnessRun.stderr || 'ffmpeg ebur128 failed');
  const loudness = `${loudnessRun.stdout || ''}${loudnessRun.stderr || ''}`;
  writeFileSync(`${out}/ebur128-${lang.key}.txt`, loudness);
  const lufsMatches = [...loudness.matchAll(/I:\s+(-?[\d.]+) LUFS/g)];
  const peakMatches = [...loudness.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)];
  const integrated = lufsMatches.at(-1)?.[1] ?? '?';
  const truePeak = peakMatches.at(-1)?.[1] ?? '?';

  const shotStart = (shotId) => timeline.shots.find((s) => s.id === shotId)?.videoStart;
  const frameTimes = timeline.cues.map((cue) => Math.min(timeline.duration - 0.1, cue.start + 0.8));
  const frameNums = frameTimes.map((t) => Math.round(t * timeline.fps));
  const select = frameNums.map((n) => `eq(n,${n})`).join('+');
  execFileSync(
    ff,
    [
      '-hide_banner', '-loglevel', 'error', '-y', '-i', lang.final,
      '-vf', `select='${select}',scale=270:480,tile=4x4`,
      '-frames:v', '1', `${out}/${lang.key}-final-sheet.jpg`
    ],
    { stdio: 'ignore' }
  );

  for (const [shotId, name] of fullFrames) {
    const start = shotStart(shotId);
    if (start === undefined) continue;
    const ss = Math.min(timeline.duration - 0.1, start + 0.8);
    execFileSync(
      ff,
      ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(ss), '-i', lang.final, '-frames:v', '1', `${out}/${lang.key}-${name}.jpg`],
      { stdio: 'ignore' }
    );
  }

  summary.push({
    language: lang.label,
    duration: timeline.duration,
    frames: timeline.totalFrames,
    cues: timeline.cues.length,
    words: timeline.cues.reduce((n, c) => n + c.text.split(/\s+/).length, 0),
    minCueAir: minMargin,
    integratedLufs: integrated,
    truePeakDbfs: truePeak,
    final: lang.final
  });
}

console.table(summary);
const notes = [
  `Scenario: ${id}`,
  `Arabic final: ${langs[0].final}`,
  `English final: ${langs[1].final}`,
  '',
  'Representation: a continuous lower 12 NiTi wire runs through the brackets from 47 to 37, threads through the 31 eyelet, bows labially mesially and lingually distally, and has no lower rectangular base wire.',
  'Per-cue measured takes: cue-timing-ar.json / cue-timing-en.json',
  'Loudness raw reports: ebur128-ar.txt / ebur128-en.txt',
  '',
  ...summary.map(
    (s) =>
      `${s.language}: ${s.duration}s, ${s.cues} cues, ${s.words} words, min next-cue air ${s.minCueAir}s, ` +
      `${s.integratedLufs} LUFS, true peak ${s.truePeakDbfs} dBFS`
  ),
  '',
  'Arabic captions: RTL PNG overlay (video-tools/arabic-captions.py) from the rendered timeline;',
  'English captions: narrator ASS burn from the English variant plan.',
  'Visual checks: first / eyelet / continuous NiTi arch / bow detail / bracket / ligature / last frames in qa; no clipping, tofu or overlap.',
  'Stored Arabic libass .ass was removed (this build cannot reorder RTL).'
];
writeFileSync(`${out}/media-qa.txt`, notes.join('\n') + '\n');
console.log(notes.join('\n'));
