#!/usr/bin/env node
/**
 * Legacy Concat narrator — the default `npm run reel:narrate` now uses narrate-openrouter.mjs.
 *
 * Narrate a rendered Reel with Concat's local Kokoro TTS, mix it under the picture and burn
 * the captions — one command.
 *
 *   npm run reel -- deep-bite-tad-anterior-intrusion                # picture + transcript first
 *   npm run reel:narrate:concat -- deep-bite-tad-anterior-intrusion # voice-over + captions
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
  statSync,
  writeFileSync
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import {
  ConcatClient,
  ensureProject,
  speak,
  ttsProjectPath,
  wavDuration
} from './lib/concat.mjs';
import { ffmpegBinary } from './lib/ffmpeg.mjs';
import { acquireLock, outputLockPath, ttsLockPath } from './lib/lock.mjs';
import { RECORDINGS_DIR } from './lib/paths.mjs';
import { PlanError, resolvePlanPath } from './lib/plan.mjs';
import { buildAss, buildSrt } from './lib/transcript.mjs';

const ANSI = {
  dim: '\u001b[2m',
  red: '\u001b[31m',
  yellow: '\u001b[33m',
  green: '\u001b[32m',
  cyan: '\u001b[36m',
  reset: '\u001b[0m'
};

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
    // Per-scenario scratch project by default. A single shared project lets concurrent
    // narrations delete/overwrite each other's WAVs; see `ttsProjectPath()`.
    project: process.env.CONCAT_TTS_PROJECT || null,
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
  return `Usage: npm run reel:narrate:concat -- <scenario-id> [options]

Generates the voice-over with Concat's Kokoro TTS, mixes it under the rendered Reel and burns
the captions.

Options:
  --voice <n>        Kokoro voice index (default 16 = am_michael)
  --model <id>       TTS model id (default ${DEFAULT_MODEL})
  --out <path>       override the output mp4
  --no-captions      skip burning captions
  --project <path>   Concat scratch project
                     (default ~/Movies/ConcatReels/orthosim-tts-<scenario>)

Voice indices: 0-10 are American female (af_*), 11-19 American male (am_*). 16 = am_michael,
17 = am_onyx (deeper). Set "narration": { "voice": n } in the reel plan to make it permanent.
`;
}

/** Atomic write, so a reader never sees a half-written caption/timeline file. */
function writeAtomic(path, content) {
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, content);
  renameSync(tmp, path);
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
  mkdirSync(outDir, { recursive: true });

  // One narration (or render) per scenario at a time. Different scenarios hold different
  // locks, so concurrent agents only wait when they target the same case.
  const releaseOutput = await acquireLock(outputLockPath(outDir), {
    label: `recordings/${scenario} (another render or narration is writing it)`,
    timeoutMs: 30 * 60_000,
    log
  });

  let assTmp = null;
  try {
    if (!existsSync(videoPath) || !existsSync(timelinePath)) {
      throw new PlanError(`No rendered reel for "${scenario}". Run: npm run reel -- ${scenario}`);
    }

    const timeline = JSON.parse(readFileSync(timelinePath, 'utf8'));
    if (timeline.scenario !== scenario) {
      throw new PlanError(
        `${timelinePath} was rendered for "${timeline.scenario}", not "${scenario}".\n` +
          `Run: npm run reel -- ${scenario}`
      );
    }
    if (timeline.plan && resolve(timeline.plan) !== resolve(planPath)) {
      throw new PlanError(
        `${timelinePath} was produced by ${timeline.plan}, not ${planPath}.\n` +
          `Re-render this plan: npm run reel -- ${scenario}`
      );
    }
    if (statSync(planPath).mtimeMs > statSync(timelinePath).mtimeMs + 1000) {
      log(
        `${ANSI.yellow}warning: ${planPath} is newer than the rendered timeline — ` +
          `re-run \`npm run reel -- ${scenario}\` to include the plan edits.${ANSI.reset}`
      );
    }

    const cues = timeline.cues;
    if (!cues?.length) throw new PlanError(`${timelinePath} has no narration cues`);

    const narration = plan.narration ?? {};
    const model = opts.model ?? narration.model ?? DEFAULT_MODEL;
    const voice = Number.isInteger(opts.voice) ? opts.voice : (narration.voice ?? DEFAULT_VOICE);

    log(`\n${ANSI.cyan}${timeline.title}${ANSI.reset}  ${ANSI.dim}(${scenario})${ANSI.reset}`);
    log(`${ANSI.dim}${cues.length} narration cues · ${model} · voice ${voice}${ANSI.reset}`);

    // Every scenario has its own Concat project. A shared project was the source of
    // cross-video narration: one run's cleanup / stale WAV became another run's cue.
    const projectPath = opts.project || ttsProjectPath(scenario);
    const client = await ConcatClient.connect();
    let spoken = [];
    const warnings = [];
    try {
      await ensureProject(client, projectPath);
      log(`${ANSI.dim}Concat project: ${projectPath}${ANSI.reset}`);

      // The project is a scratch area for generated WAVs only; clear this scenario's old
      // speech files under the TTS lock so no other narration is writing at the same time.
      const concatAudio = resolve(projectPath, 'audio');
      const releaseTts = await acquireLock(ttsLockPath(), {
        label: 'Concat speech engine (another narration is speaking)',
        staleMs: 10 * 60_000,
        log
      });
      try {
        if (existsSync(concatAudio)) {
          for (const file of readdirSync(concatAudio)) {
            if (file.startsWith('speech-') && file.endsWith('.wav')) {
              rmSync(resolve(concatAudio, file), { force: true });
            }
          }
        }
      } finally {
        await releaseTts();
      }

      const voiceDir = resolve(outDir, 'voice');
      mkdirSync(voiceDir, { recursive: true });
      // Remove stale cues from an earlier, longer version of the plan. Otherwise an old
      // `cue-15.wav` outlives a 14-line reel and looks like a cross-run artifact.
      for (const file of readdirSync(voiceDir)) {
        if (/^cue-\d+\.wav$/.test(file) || /\.trim\.wav$/.test(file)) {
          rmSync(resolve(voiceDir, file), { force: true });
        }
      }

      for (let i = 0; i < cues.length; i++) {
        const cue = cues[i];
        const index = String(i + 1).padStart(2, '0');
        process.stdout.write(
          `\r  voice ${i + 1}/${cues.length}  ${ANSI.dim}${cue.text.slice(0, 64)}…${ANSI.reset}   `
        );

        // Concat runs exactly one speech job at a time. Serialise every caller through the
        // global lock; the job id event then maps the audio to this line unambiguously.
        const releaseTts = await acquireLock(ttsLockPath(), {
          label: 'Concat speech engine (another narration is speaking)',
          staleMs: 10 * 60_000,
          log
        });
        let generated;
        try {
          generated = await speak(client, projectPath, { text: cue.text, model, voice });
        } finally {
          await releaseTts();
        }

        const target = resolve(voiceDir, `cue-${index}.wav`);
        copyFileSync(generated, target);
        // Trim only the lead-in. Never tail-trim the TTS: both the old two-sided -45 dB trim
        // and the later 0.04 s tail window clipped final phonemes on some sentences. Keep the
        // raw tail and add at most 0.05 s; if the natural tail overruns a cue window, move the
        // next line.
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

    // Re-time the captions to the generated voice. Keep them beside the deliverable and only
    // publish them with the final MP4 below, so a failed encode cannot leave new captions on an
    // old picture.
    const srtContent = buildSrt(spoken);
    const assPath = resolve(outDir, `${scenario}-reel.ass`);
    const assContent = buildAss(spoken, { width: timeline.width, height: timeline.height });
    assTmp = `${assPath}.part-${process.pid}.ass`;
    writeFileSync(assTmp, assContent);

    const ffmpeg = ffmpegBinary();
    const output = opts.out
      ? resolve(process.cwd(), opts.out)
      : resolve(outDir, `${scenario}-final.mp4`);
    mkdirSync(dirname(output), { recursive: true });
    // Encode to a run-private name and rename on success: a failed run must never leave a
    // partial file at the deliverable path (or let a reader mistake it for this run's output).
    const outputTmp = `${output}.part-${process.pid}.mp4`;

    const inputs = ['-hide_banner', '-y', '-loglevel', 'error', '-i', videoPath];

    // Sound design: every verdict badge that the picture burns in also gets a short sting
    // under the voice, so "not the fix" lands as a judgement rather than as an instruction.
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
      chain.push(`[0:v]ass=${assTmp}[vout]`);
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
      outputTmp
    );

    try {
      log(`  mixing + encoding…`);
      execFileSync(ffmpeg, args, { stdio: ['ignore', 'inherit', 'inherit'] });
      renameSync(outputTmp, output);
      writeAtomic(srtPath, srtContent);
      renameSync(assTmp, assPath);
      assTmp = null;
    } catch (err) {
      rmSync(outputTmp, { force: true });
      throw err;
    }
    log(`${ANSI.dim}captions re-timed to the voice-over: ${srtPath}${ANSI.reset}`);

    const totalSpeech = spoken.reduce((n, c) => n + c.duration, 0);
    log(`\n${ANSI.green}done${ANSI.reset}`);
    log(`  final       ${output}`);
    log(
      `  voice-over  ${resolve(outDir, 'voice')}  ${ANSI.dim}(${spoken.length} clips · ` +
        `${totalSpeech.toFixed(1)}s of speech in ${timeline.duration.toFixed(1)}s)${ANSI.reset}`
    );
    log(`  captions    ${opts.captions ? `${srtPath} (+ .ass burned in)` : 'skipped'}`);
    if (warnings.length) {
      log(`${ANSI.yellow}  ${warnings.length} pacing warning(s) — see above${ANSI.reset}`);
    }
    return 0;
  } finally {
    if (assTmp) rmSync(assTmp, { force: true });
    await releaseOutput();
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
