#!/usr/bin/env node
/**
 * Narrate a rendered Reel with Fish Audio by default, mix it under the picture and burn the
 * captions. This is the default narrator: `npm run reel:narrate`.
 *
 *   npm run reel:narrate -- <scenario-id>
 *   npm run reel:narrate -- reels/variants/<id>.en.reel.mjs --variant en
 *
 * The default provider is direct Fish Audio (`/v1/tts`), model `s3-pro-free`, voice
 * `d66f7b7c41464e968598bc2f7ba65987`, mp3. The key is read from `fish.local` at the repo root
 * (git-ignored) or `FISH_API_KEY`. The model travels in the `model` request header and the voice
 * as `reference_id`, matching Fish's API.
 *
 * OpenRouter/HeyGen remains the fallback. Select it with `--provider openrouter` or
 * `tts.provider: 'openrouter'`; its key lives in `openrouter.local` or `OPENROUTER_API_KEY`.
 * If no Fish key is available but an OpenRouter key is, the narrator automatically falls back to
 * HeyGen Voice Turbo (`hugh`, PCM) and logs the switch. A runtime Fish failure does not switch
 * mid-reel (that would mix voices); re-run with `--provider openrouter` as the fallback.
 *
 * The plan pins the provider voice in its `tts` block. Omit `tts` to use the Fish default; new
 * plans should pin the default explicitly:
 *
 *   tts: { provider: 'fish', model: 's3-pro-free', voice: '28aeea...', format: 'mp3' }
 *
 * Legacy `narration`-only plans and plans whose `tts.model` begins with `heygen/` or
 * `fish-audio/` keep the old OpenRouter behavior. Always pin `voice`: a TTS model asked for a
 * line without a voice can choose a different speaker per request. The narrator handles HeyGen's
 * headerless 16-bit PCM and providers that return mp3.
 *
 * Pinning the voice is necessary but not sufficient: free-tier endpoints occasionally render
 * an individual take in a clearly different register, which still reads as "a different
 * person per sentence". After the first pass the narrator measures the opening pitch of every
 * take and re-draws outliers until the whole reel sits in one narrator's register (see
 * VOICE_GATE below); remaining outliers are reported, never silently shipped.
 *
 *   --provider <id>       fish (default) | openrouter (HeyGen fallback)
 *   --model <id>          TTS model (default: Fish s3-pro-free; fallback HeyGen Voice Turbo)
 *   --voice <id>          provider voice id (default: the pinned Fish voice; fallback hugh)
 *   --format <mp3|pcm>    output codec the provider supports (default: plan.tts.format)
 *   --instructions <text> optional delivery direction (OpenRouter models; direct Fish ignores it)
 *   --out <path>          override the output mp4
 *   --no-captions         skip burning captions
 *   --variant <slug>      narrate the <id>-<slug>-reel.mp4 variant and write <id>-<slug>-final.mp4
 *   --check-key           load the active provider key and make one tiny TTS request
 */
import { execFileSync } from 'node:child_process';
import {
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

import { REPO_DIR, RECORDINGS_DIR } from './lib/paths.mjs';
import { wavDuration } from './lib/wav.mjs';
import { ffmpegBinary } from './lib/ffmpeg.mjs';
import { acquireLock, outputLockPath } from './lib/lock.mjs';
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

const DEFAULT_PROVIDER = 'fish';
const DEFAULT_MODEL = 'heygen/heygen-voice-1-turbo:free';
const DEFAULT_VOICE = 'hugh';
const DEFAULT_FORMAT = 'pcm';
const SPEECH_URL = 'https://openrouter.ai/api/v1/audio/speech';
const FISH_SPEECH_URL = 'https://api.fish.audio/v1/tts';
const DEFAULT_FISH_MODEL = 's3-pro-free';
const DEFAULT_FISH_VOICE = 'd66f7b7c41464e968598bc2f7ba65987';
const DEFAULT_FISH_FORMAT = 'mp3';

/**
 * Voice-consistency gate. The opening of each take is the comparable region (sentence-final
 * rise would bias short emphatic lines). A take is re-drawn when its median F0 deviates from
 * the reel median by more than maxDeviationHz AND maxDeviationPct; measured drift on HeyGen's
 * free tier was 25–55 Hz against a ~110 Hz core, while normal prosody stayed inside ~17 Hz.
 */
const VOICE_GATE = {
  maxRounds: 4,
  maxDeviationHz: 20,
  maxDeviationPct: 0.15,
  skipSec: 0.15,
  prefixSec: 2.5
};

const STING_NOTES = {
  wrong: [[330, 0.16], [247, 0.32]],
  right: [[523, 0.12], [784, 0.28]],
  warn: [[294, 0.22]]
};

function parseArgs(argv) {
  const opts = {
    target: null,
    provider: null,
    model: null,
    voice: null,
    format: null,
    instructions: null,
    out: null,
    captions: true,
    checkKey: false,
    variant: null
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--provider') opts.provider = argv[++i];
    else if (arg === '--model') opts.model = argv[++i];
    else if (arg === '--voice') opts.voice = argv[++i];
    else if (arg === '--format') opts.format = argv[++i];
    else if (arg === '--instructions') opts.instructions = argv[++i];
    else if (arg === '--out') opts.out = argv[++i];
    else if (arg === '--no-captions') opts.captions = false;
    else if (arg === '--check-key') opts.checkKey = true;
    else if (arg === '--variant') opts.variant = argv[++i];
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('-')) throw new PlanError(`Unknown option "${arg}"`);
    else if (!opts.target) opts.target = arg;
    else throw new PlanError(`Unexpected argument "${arg}"`);
  }
  if (
    opts.variant !== null &&
    (typeof opts.variant !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(opts.variant))
  ) {
    throw new PlanError('--variant must be a nonempty lowercase slug such as "en" or "ar".');
  }
  return opts;
}

function usage() {
  return `Usage: npm run reel:narrate -- <scenario-id> [options]

Reads the Fish Audio key from fish.local (or FISH_API_KEY) by default. OpenRouter/HeyGen is the
fallback: pass --provider openrouter to use openrouter.local (or OPENROUTER_API_KEY) with
HeyGen Voice Turbo. The picture (recordings/<id>/<id>-reel.mp4) and its timeline must already be
rendered.

Options:
  --provider <id>       fish (default) | openrouter (HeyGen fallback)
  --model <id>          TTS model (default ${DEFAULT_FISH_MODEL}; fallback ${DEFAULT_MODEL})
  --voice <id>          provider voice id (default ${DEFAULT_FISH_VOICE}; fallback ${DEFAULT_VOICE})
  --format <mp3|pcm>    output codec the provider supports (default: plan.tts.format)
  --instructions <text> optional delivery direction (OpenRouter models; direct Fish ignores it)
  --out <path>          override the output mp4
  --no-captions         skip burning captions
  --variant <slug>      narrate the <id>-<slug>-reel.mp4 variant and write <id>-<slug>-final.mp4
  --check-key           load the active key and make one tiny TTS request, then exit
`;
}

function writeAtomic(path, content) {
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, content);
  renameSync(tmp, path);
}

/**
 * OpenRouter key precedence: OPENROUTER_API_KEY in the environment, then `openrouter.local` at
 * the repo root. Returns null when no key exists, so the caller can decide whether to fall back.
 * The file may contain the bare key or `OPENROUTER_API_KEY=...`; comments and blank lines are
 * ignored.
 */
function findOpenRouterApiKey() {
  const fromEnv = process.env.OPENROUTER_API_KEY?.trim();
  if (fromEnv) return { key: fromEnv, source: 'OPENROUTER_API_KEY' };

  const keyPath = resolve(REPO_DIR, 'openrouter.local');
  if (existsSync(keyPath)) {
    for (const line of readFileSync(keyPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const value = trimmed
        .replace(/^OPENROUTER_API_KEY\s*=\s*/, '')
        .trim()
        .replace(/^['"]|['"]$/g, '');
      if (value) return { key: value, source: keyPath };
    }
  }
  return null;
}

function loadApiKey() {
  const found = findOpenRouterApiKey();
  if (found) return found;
  throw new PlanError(
    'No OpenRouter API key. Put it in openrouter.local at the repo root (git-ignored) or set ' +
      'OPENROUTER_API_KEY.'
  );
}


/**
 * Fish Audio key precedence: FISH_API_KEY in the environment, then `fish.local` at the repo
 * root. Returns null when no key exists, so the narrator can fall back to OpenRouter/HeyGen.
 * The file may contain the bare key or `FISH_API_KEY=...`; comments and blank lines are ignored.
 * The key is never printed.
 */
function findFishApiKey() {
  const fromEnv = process.env.FISH_API_KEY?.trim();
  if (fromEnv) return { key: fromEnv, source: 'FISH_API_KEY' };

  const keyPath = resolve(REPO_DIR, 'fish.local');
  if (existsSync(keyPath)) {
    for (const line of readFileSync(keyPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const value = trimmed
        .replace(/^FISH_API_KEY\s*=\s*/, '')
        .trim()
        .replace(/^['"]|['"]$/g, '');
      if (value) return { key: value, source: keyPath };
    }
  }
  return null;
}

function loadFishApiKey() {
  const found = findFishApiKey();
  if (found) return found;
  throw new PlanError(
    'No Fish Audio API key. Put it in fish.local at the repo root (git-ignored) or set ' +
      'FISH_API_KEY.'
  );
}

/** Render one WAV per verdict tone and return [{ file, start, gain }] ready for the mix. */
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
  return verdicts.map((v) => ({ file: files[v.tone], start: v.start + 0.18, gain: 0.42 }));
}

/* ------------------------------------------------------------------ */
/* Voice-consistency gate helpers                                      */
/* ------------------------------------------------------------------ */

/** Parse a RIFF/WAVE file into `{ sampleRate, samples }` (mono 16-bit or float PCM). */
function readWavPcm(path) {
  const buf = readFileSync(path);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`${path}: not a RIFF/WAVE file`);
  }
  let offset = 12;
  let format = null;
  let sampleRate = 0;
  let channels = 0;
  let data = null;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (id === 'fmt ') {
      format = buf.readUInt16LE(body);
      channels = buf.readUInt16LE(body + 2);
      sampleRate = buf.readUInt32LE(body + 4);
    } else if (id === 'data') {
      data = buf.subarray(body, Math.min(body + size, buf.length));
    }
    offset = body + size + (size % 2);
  }
  if (!data || format === null) throw new Error(`${path}: missing fmt/data chunks`);
  let samples;
  if (format === 1 && channels === 1) {
    samples = new Float64Array(data.length >> 1);
    for (let i = 0; i < samples.length; i++) samples[i] = data.readInt16LE(i * 2) / 32768;
  } else if (format === 3 && channels === 1) {
    samples = new Float64Array(data.length >> 2);
    for (let i = 0; i < samples.length; i++) samples[i] = data.readFloatLE(i * 4);
  } else {
    throw new Error(`${path}: expected mono PCM (format ${format}, ${channels}ch)`);
  }
  return { sampleRate, samples };
}

function medianOf(values) {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Median F0 via autocorrelation on an 8 kHz decimation, 60–400 Hz band, voiced frames only. */
function medianF0Hz(path, { skipSec, prefixSec }) {
  const { sampleRate, samples } = readWavPcm(path);
  const sr = 8000;
  const step = Math.max(1, Math.round(sampleRate / sr));
  const n = Math.floor(samples.length / step);
  const x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = samples[i * step];
  const from = Math.floor(skipSec * sr);
  const to = Math.min(x.length, Math.floor((skipSec + prefixSec) * sr));
  const frame = Math.floor(0.04 * sr);
  const hop = Math.floor(0.01 * sr);
  const lo = Math.floor(sr / 400);
  const hi = Math.floor(sr / 60);
  const f0s = [];
  for (let i = from; i + frame < to; i += hop) {
    let rms = 0;
    for (let k = 0; k < frame; k++) rms += x[i + k] * x[i + k];
    rms = Math.sqrt(rms / frame);
    if (rms < 0.02) continue;
    let mean = 0;
    for (let k = 0; k < frame; k++) mean += x[i + k];
    mean /= frame;
    let norm0 = 0;
    for (let k = 0; k < frame; k++) norm0 += (x[i + k] - mean) * (x[i + k] - mean);
    norm0 = norm0 || 1e-9;
    let bestLag = 0;
    let bestVal = 0;
    for (let lag = lo; lag <= hi && i + lag + frame < x.length; lag++) {
      let sum = 0;
      let norm = 0;
      for (let k = 0; k < frame; k++) {
        const a = x[i + k] - mean;
        const b = x[i + lag + k] - mean;
        sum += a * b;
        norm += b * b;
      }
      const score = sum / Math.sqrt(norm0 * (norm || 1e-9));
      if (score > bestVal) {
        bestVal = score;
        bestLag = lag;
      }
    }
    if (bestVal > 0.5 && bestLag > 0) f0s.push(sr / bestLag);
  }
  return f0s.length ? medianOf(f0s) : NaN;
}

/**
 * One line of speech from OpenRouter. The endpoint returns raw audio bytes (mp3), not JSON.
 * Retries transient failures; a 4xx (bad key/model/voice) fails immediately.
 */
async function speakOpenRouter({ apiKey, model, text, voice, format, instructions, log }) {
  const payload = {
    model,
    input: text,
    response_format: format
  };
  if (voice) payload.voice = voice;
  if (instructions) payload.instructions = instructions;

  let lastError = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(SPEECH_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(180_000)
      });
      const contentType = res.headers.get('content-type') ?? '';
      if (!res.ok) {
        const body = await res.text();
        const err = new Error(`OpenRouter TTS ${res.status}: ${body.slice(0, 500)}`);
        // 429/5xx are worth retrying; a bad request is not.
        if (res.status === 429 || res.status >= 500) {
          lastError = err;
        } else {
          throw err;
        }
      } else if (!contentType.startsWith('audio/')) {
        const body = await res.text();
        throw new Error(`OpenRouter TTS returned ${contentType}: ${body.slice(0, 500)}`);
      } else {
        return { audio: Buffer.from(await res.arrayBuffer()), contentType };
      }
    } catch (err) {
      if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
        lastError = new Error(`OpenRouter TTS timed out on attempt ${attempt}`);
      } else if (err instanceof Error && /OpenRouter TTS 4\d\d/.test(err.message)) {
        throw err;
      } else {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }
    if (attempt < 4) {
      const wait = 1500 * attempt;
      log(`${ANSI.yellow}  TTS retry ${attempt}/3 in ${wait} ms: ${lastError?.message}${ANSI.reset}`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastError ?? new Error('OpenRouter TTS failed');
}


/**
 * One line of speech from Fish Audio's direct `/v1/tts`. The model is sent in the `model`
 * header (matching the documented API), the pinned voice model id as `reference_id`, and the
 * response is raw audio bytes (mp3). Retries transient failures; a 4xx fails immediately.
 */
async function speakFish({ apiKey, model, text, voice, format, log }) {
  const payload = {
    text,
    reference_id: voice,
    format
  };

  let lastError = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(FISH_SPEECH_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          model
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(180_000)
      });
      const contentType = res.headers.get('content-type') ?? '';
      if (!res.ok) {
        const body = await res.text();
        const hint =
          res.status === 401 || res.status === 402 || res.status === 403
            ? ' Use --provider openrouter to fall back to the HeyGen voice.'
            : '';
        const err = new Error(`Fish Audio TTS ${res.status}: ${body.slice(0, 500)}${hint}`);
        if (res.status === 429 || res.status >= 500) {
          lastError = err;
        } else {
          throw err;
        }
      } else if (!contentType.startsWith('audio/')) {
        const body = await res.text();
        throw new Error(`Fish Audio TTS returned ${contentType}: ${body.slice(0, 500)}`);
      } else {
        return { audio: Buffer.from(await res.arrayBuffer()), contentType };
      }
    } catch (err) {
      if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
        lastError = new Error(`Fish Audio TTS timed out on attempt ${attempt}`);
      } else if (err instanceof Error && /Fish Audio TTS 4\d\d/.test(err.message)) {
        throw err;
      } else {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }
    if (attempt < 4) {
      const wait = 1500 * attempt;
      log(`${ANSI.yellow}  TTS retry ${attempt}/3 in ${wait} ms: ${lastError?.message}${ANSI.reset}`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastError ?? new Error('Fish Audio TTS failed');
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

  const ttsConfig = plan.tts ?? {};
  // New plans use the pinned Fish default. Legacy `narration`-only plans and plans whose tts
  // model is an OpenRouter model keep the old OpenRouter/HeyGen behavior.
  const legacyNarration = Boolean(plan.narration && !plan.tts);
  const planModel = String(ttsConfig.model ?? '').trim();
  const planProvider = ttsConfig.provider
    ? String(ttsConfig.provider).toLowerCase()
    : /^(heygen|fish-audio|fish)\//i.test(planModel)
      ? 'openrouter'
      : null;
  const selectedProvider = opts.provider ? String(opts.provider).toLowerCase() : null;
  let provider =
    selectedProvider ?? planProvider ?? (legacyNarration ? 'openrouter' : DEFAULT_PROVIDER);
  if (!['openrouter', 'fish'].includes(provider)) {
    throw new PlanError(`Unsupported TTS provider "${provider}" (use fish or openrouter).`);
  }

  // An explicit --provider switch must also switch provider-specific model/voice/format
  // defaults instead of sending a Fish model id to OpenRouter (or the reverse).
  const switchingProvider = Boolean(
    selectedProvider && planProvider && selectedProvider !== planProvider
  );
  const allowPlanModel = !switchingProvider;

  let model =
    opts.model ??
    (allowPlanModel ? ttsConfig.model : undefined) ??
    (provider === 'fish'
      ? DEFAULT_FISH_MODEL
      : process.env.OPENROUTER_TTS_MODEL ?? DEFAULT_MODEL);
  let isHeyGen = provider === 'openrouter' && model.startsWith('heygen/');
  let voice =
    opts.voice ??
    (allowPlanModel ? ttsConfig.voice : undefined) ??
    (provider === 'fish' ? DEFAULT_FISH_VOICE : isHeyGen ? DEFAULT_VOICE : null);
  let format = (
    opts.format ??
    (allowPlanModel ? ttsConfig.format : undefined) ??
    (provider === 'fish' ? DEFAULT_FISH_FORMAT : isHeyGen ? DEFAULT_FORMAT : 'mp3')
  ).toLowerCase();
  const instructions = opts.instructions ?? ttsConfig.instructions ?? null;

  if (provider === 'fish' && /^(heygen|fish-audio|fish)\//i.test(String(model))) {
    throw new PlanError(
      `Fish Audio cannot use the OpenRouter model "${model}". ` +
        `Use --provider openrouter or a Fish model such as ${DEFAULT_FISH_MODEL}.`
    );
  }
  if (provider === 'openrouter' && String(model) === DEFAULT_FISH_MODEL) {
    throw new PlanError(`OpenRouter cannot use the Fish model "${model}". Use --provider fish.`);
  }

  if (!voice) {
    log(
      `${ANSI.yellow}warning: no tts.voice pinned — the provider may pick a different speaker ` +
        `for each line. Set tts.voice in ${planPath}.${ANSI.reset}`
    );
  }

  let apiKey;
  let keySource;
  let usedFallback = false;
  if (provider === 'fish') {
    const fishKey = findFishApiKey();
    if (fishKey) {
      apiKey = fishKey.key;
      keySource = fishKey.source;
    } else {
      const openRouterKey = findOpenRouterApiKey();
      if (!openRouterKey) {
        throw new PlanError(
          'No Fish Audio key (fish.local / FISH_API_KEY) and no OpenRouter key for the ' +
            'HeyGen fallback (openrouter.local / OPENROUTER_API_KEY).'
        );
      }
      log(
        `${ANSI.yellow}warning: no Fish Audio key (fish.local / FISH_API_KEY); falling back ` +
          `to OpenRouter/HeyGen voice ${DEFAULT_VOICE}.${ANSI.reset}`
      );
      provider = 'openrouter';
      model = process.env.OPENROUTER_TTS_MODEL ?? DEFAULT_MODEL;
      isHeyGen = model.startsWith('heygen/');
      voice = DEFAULT_VOICE;
      format = isHeyGen ? DEFAULT_FORMAT : 'mp3';
      apiKey = openRouterKey.key;
      keySource = openRouterKey.source;
      usedFallback = true;
    }
  } else {
    const openRouterKey = findOpenRouterApiKey();
    if (!openRouterKey) {
      throw new PlanError(
        'No OpenRouter API key. Put it in openrouter.local at the repo root (git-ignored) or ' +
          'set OPENROUTER_API_KEY, or use the default --provider fish with fish.local.'
      );
    }
    apiKey = openRouterKey.key;
    keySource = openRouterKey.source;
  }

  if (!['mp3', 'pcm'].includes(format)) {
    throw new PlanError(`Unsupported TTS format "${format}" (use mp3 or pcm).`);
  }

  const speak = provider === 'fish' ? speakFish : speakOpenRouter;

  if (opts.checkKey) {
    const { audio } = await speak({
      apiKey,
      model,
      text: provider === 'fish' ? 'Fish Audio key check.' : 'OpenRouter TTS key check.',
      voice,
      format,
      instructions: null,
      log
    });
    log(
      `${ANSI.green}key OK${ANSI.reset} (${keySource}) · ${provider} · ${model}` +
        `${voice ? ` · voice ${voice}` : ''} · ${format} · ${audio.length} bytes returned`
    );
    return 0;
  }

  const outDir = resolve(RECORDINGS_DIR, scenario);
  const baseName = opts.variant ? `${scenario}-${opts.variant}` : scenario;
  const videoPath = resolve(outDir, `${baseName}-reel.mp4`);
  const timelinePath = resolve(outDir, `${baseName}-reel.timeline.json`);
  const srtPath = resolve(outDir, `${baseName}-reel.srt`);
  mkdirSync(outDir, { recursive: true });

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

    log(`\n${ANSI.cyan}${timeline.title}${ANSI.reset}  ${ANSI.dim}(${scenario})${ANSI.reset}`);
    log(
      `${ANSI.dim}${cues.length} narration cues · ${provider}${usedFallback ? ' (fallback)' : ''} · ${model}` +
        `${voice ? ` · voice ${voice}` : ' · default voice'} · ${format}` +
        ` · key: ${keySource}${ANSI.reset}`
    );

    const voiceDir = resolve(outDir, opts.variant ? `voice-${opts.variant}` : 'voice');
    mkdirSync(voiceDir, { recursive: true });
    for (const file of readdirSync(voiceDir)) {
      if (/^cue-\d+\.(wav|mp3|pcm)$/.test(file) || /\.trim\.wav$/.test(file)) {
        rmSync(resolve(voiceDir, file), { force: true });
      }
    }

    const ffmpeg = ffmpegBinary();
    const warnings = [];

    /** Synthesize one cue, lead-trim it into `cue-NN.wav`, and return the wav path. */
    async function renderTake(cue, index) {
      const { audio, contentType } = await speak({
        apiKey,
        model,
        text: cue.text,
        voice,
        format,
        instructions,
        log
      });
      const rawPath = resolve(voiceDir, `cue-${index}.${format}`);
      writeFileSync(rawPath, audio);

      const target = resolve(voiceDir, `cue-${index}.wav`);
      // PCM is headerless 16-bit little-endian; the provider publishes rate/channels in the
      // content-type (HeyGen: audio/pcm;rate=44100;channels=1). Fall back to 44.1 kHz mono.
      const pcmRate = Number(/rate=(\d+)/i.exec(contentType)?.[1] ?? 44100);
      const pcmChannels = Number(/channels=(\d+)/i.exec(contentType)?.[1] ?? 1);
      const input = format === 'pcm'
        ? ['-f', 's16le', '-ar', String(pcmRate), '-ac', String(pcmChannels), '-i', rawPath]
        : ['-i', rawPath];
      execFileSync(ffmpeg, [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        ...input,
        // Lead trim only; preserve the natural TTS tail (never tail-trim).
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
      rmSync(rawPath, { force: true });
      return target;
    }

    // Pass 1 — one take per cue.
    const takes = [];
    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i];
      const index = String(i + 1).padStart(2, '0');
      process.stdout.write(
        `\r  voice ${i + 1}/${cues.length}  ${ANSI.dim}${cue.text.slice(0, 64)}…${ANSI.reset}   `
      );
      takes.push({
        index: i + 1,
        text: cue.text,
        start: cue.start,
        file: await renderTake(cue, index)
      });
    }
    process.stdout.write('\n');

    // Pass 2 — voice-consistency gate: re-draw takes that landed in a different register.
    if (voice && takes.length >= 3) {
      for (let round = 1; round <= VOICE_GATE.maxRounds; round++) {
        const pitches = takes.map((take) => medianF0Hz(take.file, VOICE_GATE));
        const core = medianOf(pitches.filter((v) => !Number.isNaN(v)));
        if (!Number.isFinite(core)) break;
        const outliers = takes
          .map((take, i) => ({ take, pitch: pitches[i] }))
          .filter(({ pitch }) => {
            if (!Number.isFinite(pitch)) return true; // unusable measurement — re-draw
            const dev = Math.abs(pitch - core);
            return dev > VOICE_GATE.maxDeviationHz && dev > core * VOICE_GATE.maxDeviationPct;
          });
        if (outliers.length === 0) {
          log(
            `${ANSI.dim}voice gate round ${round}: all ${takes.length} takes within ` +
              `${VOICE_GATE.maxDeviationHz} Hz of the ${core.toFixed(0)} Hz reel median${ANSI.reset}`
          );
          break;
        }
        const list = outliers
          .map(({ take, pitch }) =>
            `#${take.index} (${Number.isFinite(pitch) ? `${pitch.toFixed(0)} Hz` : 'unreadable'})`
          )
          .join(', ');
        log(
          `${ANSI.yellow}voice gate round ${round}/${VOICE_GATE.maxRounds}: re-drawing ${list} — ` +
            `reel median ${core.toFixed(0)} Hz${ANSI.reset}`
        );
        for (const { take } of outliers) {
          const cue = cues[take.index - 1];
          const index = String(take.index).padStart(2, '0');
          process.stdout.write(
            `\r  redraw ${index}  ${ANSI.dim}${cue.text.slice(0, 64)}…${ANSI.reset}   `
          );
          take.file = await renderTake(cue, index);
        }
        process.stdout.write('\n');
        if (round === VOICE_GATE.maxRounds) {
          warnings.push(
            `voice gate gave up after ${VOICE_GATE.maxRounds} rounds — some takes still sit ` +
              `outside the reel's median register; consider a different tts.voice.`
          );
        }
      }
    }

    const spoken = takes.map((take) => {
      const duration = wavDuration(take.file);
      const nextStart =
        take.index < cues.length ? cues[take.index].start : timeline.duration;
      const window = nextStart - take.start;
      if (duration > window) {
        warnings.push(
          `cue ${take.index} speaks for ${duration.toFixed(2)}s but only ${window.toFixed(2)}s is free — ` +
            `shorten the line or move the next cue.`
        );
      }
      return {
        index: take.index,
        text: take.text,
        start: take.start,
        end: Math.min(take.start + duration + 0.35, nextStart - 0.05),
        duration,
        file: take.file
      };
    });

    for (const warning of warnings) log(`${ANSI.yellow}pacing: ${warning}${ANSI.reset}`);

    const srtContent = buildSrt(spoken);
    const assPath = resolve(outDir, `${baseName}-reel.ass`);
    const assContent = buildAss(spoken, { width: timeline.width, height: timeline.height });
    assTmp = `${assPath}.part-${process.pid}.ass`;
    writeFileSync(assTmp, assContent);

    const output = opts.out
      ? resolve(process.cwd(), opts.out)
      : resolve(outDir, `${baseName}-final.mp4`);
    mkdirSync(dirname(output), { recursive: true });
    const outputTmp = `${output}.part-${process.pid}.mp4`;

    const inputs = ['-hide_banner', '-y', '-loglevel', 'error', '-i', videoPath];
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
    tracks.forEach((track, idx) => {
      const delayMs = Math.round(track.start * 1000);
      const gain = track.gain === 1 ? '' : `volume=${track.gain},`;
      chain.push(`[${idx + 1}:a]${gain}adelay=${delayMs}:all=1[a${idx}]`);
    });
    const mixed = tracks.map((_, idx) => `[a${idx}]`).join('');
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
      `  voice-over  ${voiceDir}  ${ANSI.dim}(${spoken.length} clips · ` +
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
    process.stderr.write(`\n${ANSI.red}${err instanceof PlanError ? err.message : err.stack || err}\n\n`);
    process.exitCode = 1;
  });
