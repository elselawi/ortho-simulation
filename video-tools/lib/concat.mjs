/**
 * Minimal client for the Concat desktop app's local JSON-RPC automation server.
 *
 * Concat (0.2.x) listens on 127.0.0.1:7420, speaks newline-delimited JSON-RPC over a raw TCP
 * socket, and requires an `auth` call as the first message. Address and token are published in
 * `~/Library/Application Support/app.concat.editor/automation.json` while the app is running.
 *
 * We only use `speech.speak` (Kokoro TTS) here: it writes one WAV per call into the project's
 * `audio/` folder. Everything else — mixing, captions, encoding — stays in ffmpeg so the
 * pipeline is reproducible from the repo alone.
 *
 * Concat runs **one speech job at a time** and answers `speech.speak` with a job id before the
 * audio exists. The completion event (`speech.done`) carries the exact file for that job. We
 * correlate on the job id instead of guessing from the folder: with two narrations running, the
 * old "first new WAV" heuristic could copy another case's line into this reel. Every caller
 * must still hold `ttsLockPath()` (see `lib/lock.mjs`) around `speak()` so Concat is asked for
 * one utterance at a time.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import net from 'node:net';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';

const AUTOMATION_FILE = join(homedir(), 'Library/Application Support/app.concat.editor/automation.json');

/**
 * Concat only writes inside the user's home directory, so each scenario gets its own scratch
 * project. A single shared project would let concurrent narrations delete and overwrite each
 * other's WAVs even with correct job correlation.
 */
export function ttsProjectPath(scenario) {
  const safe = String(scenario ?? 'scratch')
    .replace(/[^a-z0-9-]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  return join(homedir(), 'Movies/ConcatReels', `orthosim-tts-${safe || 'scratch'}`);
}

export class ConcatError extends Error {}

/** Read the address/token Concat publishes for automation, or fall back to env. */
export function concatEndpoint() {
  const address = process.env.CONCAT_ADDRESS;
  const token = process.env.CONCAT_TOKEN;
  if (address && token) return { address, token };
  if (!existsSync(AUTOMATION_FILE)) {
    throw new ConcatError(
      `Concat's automation file was not found at:\n  ${AUTOMATION_FILE}\n` +
        `Open the Concat app (it starts the local API), or set CONCAT_ADDRESS and CONCAT_TOKEN.`
    );
  }
  const info = JSON.parse(readFileSync(AUTOMATION_FILE, 'utf8'));
  if (!info.address || !info.token) {
    throw new ConcatError(
      `Concat automation is not enabled (no address/token in ${AUTOMATION_FILE}). ` +
        `Turn the local API on in Concat settings.`
    );
  }
  return { address: info.address, token: info.token };
}

export class ConcatClient {
  #socket;
  #buffer = '';
  #pending = new Map();
  #jobs = new Map();
  #finishedJobs = new Map();
  #nextId = 0;

  static async connect({ address, token, timeoutMs = 10_000 } = {}) {
    const endpoint = address && token ? { address, token } : concatEndpoint();
    const [host, port] = endpoint.address.split(':');
    const client = new ConcatClient();
    await client.#open(host, Number(port), timeoutMs);
    // `auth` is the one call that could otherwise hang forever on a stale automation session
    // (the old symptom: the narrator sits silently). Fail with a clear message instead.
    await client.call('auth', { token: endpoint.token }, Math.max(timeoutMs, 15_000));
    return client;
  }

  #open(host, port, timeoutMs) {
    return new Promise((resolve, reject) => {
      const socket = net.createConnection({ host, port });
      this.#socket = socket;
      const timer = setTimeout(() => {
        socket.destroy();
        reject(new ConcatError(`Timed out connecting to Concat at ${host}:${port}`));
      }, timeoutMs);
      socket.setEncoding('utf8');
      socket.once('connect', () => {
        clearTimeout(timer);
        resolve();
      });
      socket.on('data', (chunk) => this.#onData(chunk));
      socket.on('error', (err) => {
        clearTimeout(timer);
        this.#rejectAll(err);
        reject(err);
      });
      socket.on('close', () => {
        this.#rejectAll(new ConcatError('Concat closed the automation connection'));
      });
    });
  }

  #onData(chunk) {
    this.#buffer += chunk;
    let index;
    while ((index = this.#buffer.indexOf('\n')) >= 0) {
      const line = this.#buffer.slice(0, index).trim();
      this.#buffer = this.#buffer.slice(index + 1);
      if (!line) continue;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        continue;
      }
      if (message.id === undefined || message.id === null) {
        this.#onEvent(message);
        continue;
      }
      const waiter = this.#pending.get(message.id);
      if (!waiter) continue;
      this.#pending.delete(message.id);
      if (message.error) {
        const detail = message.error.data?.code ? ` (${message.error.data.code})` : '';
        waiter.reject(new ConcatError(`${waiter.method}: ${message.error.message}${detail}`));
      } else {
        waiter.resolve(message.result);
      }
    }
  }

  /** Concat pushes job events without an `id`; the speech ones settle a `waitForSpeech`. */
  #onEvent(message) {
    const { method, params = {} } = message;
    if (method === 'speech.done' && params.job) {
      this.#settleJob(params.job, {
        file: params.file,
        duration: typeof params.duration === 'number' ? params.duration : undefined
      });
    } else if (method === 'speech.failed' && params.job) {
      const detail = params.error?.message || 'speech generation failed';
      this.#settleJob(params.job, null, new ConcatError(`speech.speak (${params.job}): ${detail}`));
    }
  }

  #settleJob(job, value, error) {
    const waiter = this.#jobs.get(job);
    if (waiter) {
      this.#jobs.delete(job);
      clearTimeout(waiter.timer);
      if (error) waiter.reject(error);
      else waiter.resolve(value);
      return;
    }
    // The completion can arrive before the caller registers (it is fast for short lines):
    // remember it so `waitForSpeech` does not miss its own result.
    if (value || error) {
      this.#finishedJobs.set(job, { value, error, at: Date.now() });
      for (const [id, entry] of this.#finishedJobs) {
        if (Date.now() - entry.at > 10 * 60_000) this.#finishedJobs.delete(id);
      }
    }
  }

  #rejectAll(error) {
    for (const { reject } of this.#pending.values()) reject(error);
    this.#pending.clear();
    for (const { reject, timer } of this.#jobs.values()) {
      clearTimeout(timer);
      reject(error);
    }
    this.#jobs.clear();
  }

  /**
   * Wait for the size-bearing `speech.done` event of one job.
   * Returns `{ file, duration }`; rejects on `speech.failed` or timeout.
   */
  waitForSpeech(job, timeoutMs = 60_000) {
    const finished = this.#finishedJobs.get(job);
    if (finished) {
      this.#finishedJobs.delete(job);
      return finished.error ? Promise.reject(finished.error) : Promise.resolve(finished.value);
    }
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#jobs.delete(job);
        reject(new ConcatError(`Concat did not finish speech job ${job} within ${timeoutMs / 1000}s`));
      }, timeoutMs);
      this.#jobs.set(job, { resolve, reject, timer });
    });
  }

  call(method, params = {}, timeoutMs = 120_000) {
    const id = ++this.#nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#pending.delete(id);
        reject(new ConcatError(`${method}: no reply from Concat after ${timeoutMs / 1000}s`));
      }, timeoutMs);
      this.#pending.set(id, {
        method,
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        }
      });
      this.#socket.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }

  close() {
    this.#socket?.end();
    this.#socket?.destroy();
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Create the scratch project if it is not on disk yet, then return its path. */
export async function ensureProject(client, projectPath) {
  const marker = join(projectPath, 'concat.json');
  if (!existsSync(marker)) {
    const location = dirname(projectPath);
    const name = basename(projectPath);
    try {
      await client.call('project.create', { location, name });
    } catch (err) {
      // Another process can win the create race for the same project. If the project is on
      // disk now, open it instead of failing.
      if (!existsSync(marker)) {
        throw new ConcatError(`Concat could not create the scratch project ${projectPath}: ${err.message}`);
      }
    }
    // Concat writes the project asynchronously; give it a moment before declaring failure.
    const deadline = Date.now() + 5_000;
    while (!existsSync(marker) && Date.now() < deadline) await sleep(50);
    if (!existsSync(marker)) {
      throw new ConcatError(`Concat did not create a project at ${projectPath}`);
    }
  }
  // A project can exist on disk while Concat has it closed, and `speech.speak` into a closed
  // project fails with `notOpen` even though auth succeeded. `project.open` is idempotent.
  try {
    await client.call('project.open', { path: projectPath });
  } catch (err) {
    throw new ConcatError(
      `Concat could not open the scratch project ${projectPath}: ${err.message}\n` +
        `Open it once in the Concat window, then re-run.`
    );
  }
  return projectPath;
}

function listWavs(projectPath) {
  const dir = join(projectPath, 'audio');
  if (!existsSync(dir)) return new Set();
  return new Set(readdirSync(dir).filter((f) => f.endsWith('.wav')));
}

/** Wait until a WAV stops growing, so a partially written file is never copied. */
async function waitForStableFile(file, timeoutMs = 8_000) {
  const deadline = Date.now() + timeoutMs;
  let lastSize = -1;
  let stable = 0;
  while (Date.now() < deadline) {
    try {
      const size = statSync(file).size;
      if (size > 44 && size === lastSize) {
        stable += 1;
        if (stable >= 2) return file;
      } else {
        stable = 0;
        lastSize = size;
      }
    } catch {
      // Not there yet.
    }
    await sleep(80);
  }
  if (existsSync(file)) return file;
  throw new ConcatError(`Concat reported ${file} but the file is missing`);
}

/** Best-effort cancel so a timed-out job does not keep Concat busy for the next run. */
async function cancelSpeech(client, job) {
  if (!job) return;
  try {
    await client.call('speech.cancel', { job }, 5_000);
  } catch {
    // The job may already be finished; the next run will report if Concat is still busy.
  }
}

/**
 * Synthesise one line and return the generated WAV path.
 *
 * Concat answers `speech.speak` with a job id and writes the audio asynchronously; its
 * `speech.done` event is the **only** authoritative job → file mapping. Do not scan the folder
 * for "the first new WAV": when two narrations run, that returns another case's line.
 */
export async function speak(client, projectPath, { text, model, voice, timeoutMs = 60_000 }) {
  const before = listWavs(projectPath);
  let reply;
  try {
    reply = await client.call('speech.speak', { path: projectPath, text, model, voice });
  } catch (err) {
    const hint = /already running/i.test(err.message)
      ? '\nConcat allows one speech job at a time. Run the narrator through the pipeline ' +
        '(it takes ~/Movies/ConcatReels/.orthosim-tts.lock); a direct Concat client is competing for it.'
      : '';
    throw new ConcatError(`${err.message}${hint}`);
  }

  if (reply?.output && existsSync(reply.output)) {
    return waitForStableFile(reply.output);
  }

  if (reply?.job) {
    let done;
    try {
      done = await client.waitForSpeech(reply.job, timeoutMs);
    } catch (err) {
      await cancelSpeech(client, reply.job);
      throw err;
    }
    if (!done?.file) throw new ConcatError(`speech job ${reply.job} finished without a file`);
    return waitForStableFile(done.file);
  }

  // Legacy Concat without the `events` capability: poll, but take the newest stable file. The
  // caller holds the TTS lock, so no other narration can be writing here at the same time.
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const after = [...listWavs(projectPath)].filter((f) => !before.has(f));
    if (after.length) {
      const newest = after
        .map((f) => join(projectPath, 'audio', f))
        .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
      return waitForStableFile(newest);
    }
    await sleep(120);
  }
  throw new ConcatError(`Concat did not produce audio for: "${text.slice(0, 60)}…"`);
}

/** Duration of a PCM WAV file, in seconds (avoids needing ffprobe in Node). */
export function wavDuration(path) {
  const buf = readFileSync(path);
  if (buf.toString('ascii', 0, 4) !== 'RIFF') throw new ConcatError(`${path} is not a RIFF WAV`);
  let offset = 12;
  let byteRate = 0;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') byteRate = buf.readUInt32LE(offset + 16);
    if (id === 'data') {
      if (!byteRate) throw new ConcatError(`${path}: missing fmt chunk`);
      return size / byteRate;
    }
    offset += 8 + size + (size % 2);
  }
  throw new ConcatError(`${path}: missing data chunk`);
}
