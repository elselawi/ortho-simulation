#!/usr/bin/env node
/**
 * Narrate a rendered Reel with Concat's local Kokoro TTS, mix it under the picture and burn
 * the captions — one command.
 *
 *   npm run reel -- deep-bite-tad-anterior-intrusion     # picture + transcript first
 *   npm run narrate -- deep-bite-tad-anterior-intrusion  # voice-over + captions
 *
 * Requires the Concat app to be running (its automation API is on 127.0.0.1:7420 and the
 * address/token are read from Concat's own automation.json).
 *
 * Output: recordings/<id>/<id>-final.mp4
 */
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { ConcatClient, ensureProject, speak, wavDuration } from './lib/concat.mjs';
import { ffmpegBinary } from './lib/ffmpeg.mjs';
import { REPO_DIR, RECORDINGS_DIR } from './lib/paths.mjs';
import { PlanError, resolvePlanPath } from './lib/plan.mjs';
import { buildAss, buildSrt, clock } from './lib/transcript.mjs';

const ANSI = {
  dim: '\u001b[2m',
  red: '\u001b[31m',
  yellow: '\u001b[33m',
  green: '\u001b[32m',
  cyan: '\u001b[36m',
  reset: '\u001b[0m'
};

const DEFAULT_PROJECT = `${process.env.HOME}/Movies/ConcatReels/orthosim-tts`;
const DEFAULT_MODEL = 'kokoro-82m-v1.0';
const DEFAULT_VOICE = 16; // am_michael — warm neutral male voice (see docs for the index map)

/**
 * Short stings for the verdict badges, synthesised on the fly so the pipeline needs no audio
 * assets. Descending pair = "wrong", rising pair = "right", single soft note = "warn"; each note
 * is faded at both ends so the concat never clicks.
 */
const STING_NOTES = {
  wrong: [[330, 0.16], [247, 0.32]],
  right: [[523, 0.12], [784, 0.28]],
  warn: [[294, 0.22]]
};

/** Render one WAV per tone in use and return [{ file, start, gain }] ready for the mix. */
function buildStingers(ffmpeg, outDir, verdicts) {
  mkdirSync(outDir, { recursive: true });
  const files = {};
  for (const tone of new Set(verdicts.map((v) => v.tone))) {
    const notes = STING_NOTES[tone] ?? STING_NOTES.warn;
    const file = resolve(outDir, `${tone}.wav`);
    const sources = [];
    for (const [freq, dur] of notes) {
      sources.push('-f', 'lavfi', '-i', `sine=frequency=${freq}:duration=${dur}`);
    }
    const shaped = notes.map(([, dur], i) => {
      const fadeOut = Math.max(0.02, dur - 0.06).toFixed(3);
      return `[${i}:a]afade=t=in:st=0:d=0.008,afade=t=out:st=${fadeOut}:d=0.05[a${i}]`;
    });
    const labels = notes.map((_, i) => `[a${i}]`).join('');
    execFileSync(
      ffmpeg,
      [
        '-hide_banner',
        '-y',
        '-loglevel',
        'error',
        ...sources,
        '-filter_complex',
        `${shaped.join(';')};${labels}concat=n=${notes.length}:v=0:a=1,lowpass=f=3200[out]`,
        '-map',
        '[out]',
        '-ar',
        '48000',
        '-ac',
        '1',
        file
      ],
      { stdio: 'ignore' }
    );
    files[tone] = file;
  }
  // Land the sting just after the cut so it reads as a reaction, not as a click on the edit.
  return verdicts.map((v) => ({ file: files[v.tone], start: v.start + 0.18, gain: 0.42 }));
}

function parseArgs(argv) {
  const opts = {
    target: null,
    voice: null,
    model: null,
    out: null,
    captions: true,
    project: process.env.CONCAT_TTS_PROJECT || DEFAULT_PROJECT,
    keepVoice: true
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--voice') opts.voice = Number(argv[++i]);
    else if (arg === '--model') opts.model = argv[++i];
    else if (arg === '--out') opts.out = argv[++i];
    else if (arg === '--project') opts.project = argv[++i];
    else if (arg === '--no-captions') opts.captions = false;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('-')) throw new PlanError(`Unknown option "${arg}"`);
    else if (!opts.target) opts.target = arg;
    else throw new PlanError(`Unexpected argument "${arg}"`);
  }
  return opts;
}

function usage() {
  return `Usage: npm run narrate -- <scenario-id> [options]

Generates the voice-over with Concat's Kokoro TTS, mixes it under the rendered Reel and burns
the captions.

Options:
  --voice <n>        Kokoro voice index (default 16 = am_michael)
  --model <id>       TTS model id (default ${DEFAULT_MODEL})
  --out <path>       override the output mp4
  --no-captions      skip burning captions
  --project <path>   Concat scratch project (default ${DEFAULT_PROJECT})

Voice indices: 0-10 are American female (af_*), 11-19 American male (am_*). 16 = am_michael,
17 = am_onyx (deeper). Set "narration": { "voice": n } in the reel plan to make it permanent.
`;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write(usage());
    return 0;
  }
  const log = (msg) => process.stdout.write(`${msg}\n`);

  const planPath = resolvePlanPath(opts.target);
  const planModule = await import(pathToFileURL(planPath).href);
  const plan = planModule.default ?? {};
  const scenario = plan.scenario;
  if (!scenario) throw new PlanError(`${planPath}: "scenario" is required`);

  const outDir = resolve(RECORDINGS_DIR, scenario);
  const videoPath = resolve(outDir, `${scenario}-reel.mp4`);
  const timelinePath = resolve(outDir, `${scenario}-reel.timeline.json`);
  const srtPath = resolve(outDir, `${scenario}-reel.srt`);
  if (!existsSync(videoPath) || !existsSync(timelinePath)) {
    throw new PlanError(`No rendered reel for "${scenario}". Run: npm run reel -- ${scenario}`);
  }

  const timeline = JSON.parse(readFileSync(timelinePath, 'utf8'));
  const cues = timeline.cues;
  if (!cues?.length) throw new PlanError(`${timelinePath} has no narration cues`);

  const narration = plan.narration ?? {};
  const model = opts.model ?? narration.model ?? DEFAULT_MODEL;
  const voice = Number.isInteger(opts.voice) ? opts.voice : (narration.voice ?? DEFAULT_VOICE);

  log(`\n${ANSI.cyan}${timeline.title}${ANSI.reset}  ${ANSI.dim}(${scenario})${ANSI.reset}`);
  log(`${ANSI.dim}${cues.length} narration cues · ${model} · voice ${voice}${ANSI.reset}`);

  const client = await ConcatClient.connect();
  const projectPath = await ensureProject(client, opts.project);
  log(`${ANSI.dim}Concat project: ${projectPath}${ANSI.reset}`);

  // The Concat project is only a scratch area for generated WAVs — keep the main disk tidy.
  const concatAudio = resolve(projectPath, 'audio');
  if (existsSync(concatAudio)) {
    for (const file of readdirSync(concatAudio)) {
      if (file.endsWith('.wav')) rmSync(resolve(concatAudio, file), { force: true });
    }
  }

  const voiceDir = resolve(outDir, 'voice');
  mkdirSync(voiceDir, { recursive: true });

  const spoken = [];
  const warnings = [];
  try {
    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i];
      const index = String(i + 1).padStart(2, '0');
      process.stdout.write(`\r  voice ${i + 1}/${cues.length}  ${ANSI.dim}${cue.text.slice(0, 64)}…${ANSI.reset}   `);
      const generated = await speak(client, projectPath, { text: cue.text, model, voice });
      const target = resolve(voiceDir, `cue-${index}.wav`);
      copyFileSync(generated, target);
      // Trim only the lead-in. Never tail-trim the TTS: both the old two-sided -45 dB trim and
      // the later 0.04 s tail window clipped final phonemes on some sentences. Keep the raw tail
      // and add at most 0.05 s; if the natural tail overruns a cue window, move the next line.
      execFileSync(ffmpegBinary(), [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-i',
        target,
        '-af',
        'silenceremove=start_periods=1:start_duration=0:start_threshold=-50dB:detection=peak,' +
          'apad=pad_dur=0.05',
        '-ar',
        '24000',
        '-ac',
        '1',
        `${target}.trim.wav`
      ]);
      renameSync(`${target}.trim.wav`, target);
      const duration = wavDuration(target);

      const nextStart = i + 1 < cues.length ? cues[i + 1].start : timeline.duration;
      const window = nextStart - cue.start;
      if (duration > window) {
        warnings.push(
          `cue ${i + 1} speaks for ${duration.toFixed(2)}s but only ${window.toFixed(2)}s is free — ` +
            `shorten the line or move the next cue.`
        );
      }
      spoken.push({
        index: i + 1,
        text: cue.text,
        start: cue.start,
        end: Math.min(cue.start + duration + 0.35, nextStart - 0.05),
        duration,
        file: target
      });
    }
  } finally {
    client.close();
  }
  process.stdout.write('\n');

  for (const warning of warnings) log(`${ANSI.yellow}pacing: ${warning}${ANSI.reset}`);

  // Re-time the caption file to the generated voice so burned captions track the words.
  writeFileSync(srtPath, buildSrt(spoken));
  const assPath = resolve(outDir, `${scenario}-reel.ass`);
  writeFileSync(assPath, buildAss(spoken, { width: timeline.width, height: timeline.height }));
  log(`${ANSI.dim}captions re-timed to the voice-over: ${srtPath}${ANSI.reset}`);

  const ffmpeg = ffmpegBinary();
  const output = opts.out
    ? resolve(process.cwd(), opts.out)
    : resolve(outDir, `${scenario}-final.mp4`);

  const inputs = ['-hide_banner', '-y', '-loglevel', 'error', '-i', videoPath];

  // Sound design: every verdict badge that the picture burns in also gets a short sting under
  // the voice, so "not the fix" lands as a judgement rather than as an instruction.
  const verdicts = Array.isArray(timeline.tags) ? timeline.tags : [];
  const stingers = verdicts.length ? buildStingers(ffmpeg, resolve(outDir, 'sfx'), verdicts) : [];
  if (stingers.length) {
    log(`${ANSI.dim}${stingers.length} verdict sting(s) mixed under the voice${ANSI.reset}`);
  }

  const tracks = [
    ...spoken.map((cue) => ({ file: cue.file, start: cue.start, gain: 1 })),
    ...stingers
  ];
  for (const track of tracks) inputs.push('-i', track.file);

  const chain = [];
  tracks.forEach((track, i) => {
    const delayMs = Math.round(track.start * 1000);
    const gain = track.gain === 1 ? '' : `volume=${track.gain},`;
    chain.push(`[${i + 1}:a]${gain}adelay=${delayMs}:all=1[a${i}]`);
  });
  const mixed = tracks.map((_, i) => `[a${i}]`).join('');
  chain.push(
    `${mixed}amix=inputs=${tracks.length}:normalize=0:duration=longest,` +
      `pan=stereo|c0=c0|c1=c0,` +
      `apad,atrim=0:${timeline.duration.toFixed(3)},` +
      `loudnorm=I=-16:TP=-1.5:LRA=11[aout]`
  );

  const args = [...inputs];
  if (opts.captions) {
    chain.push(`[0:v]ass=${assPath}[vout]`);
    args.push('-filter_complex', chain.join(';'), '-map', '[vout]', '-map', '[aout]');
    args.push(
      '-c:v',
      'libx264',
      '-preset',
      process.env.X264_PRESET || 'medium',
      '-crf',
      '17',
      '-profile:v',
      'high',
      '-level',
      '4.2',
      '-pix_fmt',
      'yuv420p',
      '-r',
      String(timeline.fps),
      '-g',
      String(timeline.fps * 2)
    );
  } else {
    args.push('-filter_complex', chain.join(';'), '-map', '0:v', '-map', '[aout]', '-c:v', 'copy');
  }

  args.push(
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-movflags',
    '+faststart',
    '-metadata',
    `title=${timeline.title}`,
    '-metadata',
    'artist=Ali A. Saleem',
    '-metadata',
    'comment=Ali A. Saleem — OrthoSim 3D',
    '-t',
    timeline.duration.toFixed(3),
    output
  );

  log(`  mixing + encoding…`);
  execFileSync(ffmpeg, args, { stdio: ['ignore', 'inherit', 'inherit'] });

  const totalSpeech = spoken.reduce((n, c) => n + c.duration, 0);
  log(`\n${ANSI.green}done${ANSI.reset}`);
  log(`  final       ${output}`);
  log(`  voice-over  ${voiceDir}  ${ANSI.dim}(${spoken.length} clips · ${totalSpeech.toFixed(1)}s of speech in ${timeline.duration.toFixed(1)}s)${ANSI.reset}`);
  log(`  captions    ${opts.captions ? `${srtPath} (+ .ass burned in)` : 'skipped'}`);
  if (warnings.length) {
    log(`${ANSI.yellow}  ${warnings.length} pacing warning(s) — see above${ANSI.reset}`);
  }
  return 0;
}

main()
  .then((code) => {
    process.exitCode = code ?? 0;
  })
  .catch((err) => {
    process.stderr.write(`\n${ANSI.red}${err instanceof PlanError ? err.message : err.stack || err}${ANSI.reset}\n\n`);
    process.exitCode = 1;
  });
