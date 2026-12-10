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
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import net from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';

const AUTOMATION_FILE = join(homedir(), 'Library/Application Support/app.concat.editor/automation.json');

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
  #nextId = 0;

  static async connect({ address, token, timeoutMs = 10_000 } = {}) {
    const endpoint = address && token ? { address, token } : concatEndpoint();
    const [host, port] = endpoint.address.split(':');
    const client = new ConcatClient();
    await client.#open(host, Number(port), timeoutMs);
    await client.call('auth', { token: endpoint.token });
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
        for (const { reject: r } of this.#pending.values()) r(err);
        this.#pending.clear();
        reject(err);
      });
      socket.on('close', () => {
        for (const { reject: r } of this.#pending.values()) {
          r(new ConcatError('Concat closed the automation connection'));
        }
        this.#pending.clear();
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
      const waiter = message.id !== undefined ? this.#pending.get(message.id) : null;
      if (!waiter) continue; // unsolicited event (Concat can push events)
      this.#pending.delete(message.id);
      if (message.error) {
        const detail = message.error.data?.code ? ` (${message.error.data.code})` : '';
        waiter.reject(new ConcatError(`${waiter.method}: ${message.error.message}${detail}`));
      } else {
        waiter.resolve(message.result);
      }
    }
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
    const slash = projectPath.lastIndexOf('/');
    const location = projectPath.slice(0, slash);
    const name = projectPath.slice(slash + 1);
    await client.call('project.create', { location, name });
    if (!existsSync(marker)) {
      throw new ConcatError(`Concat did not create a project at ${projectPath}`);
    }
    return projectPath;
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

/**
 * Synthesise one line and return the generated WAV path.
 * Concat answers immediately with a job id and writes the file asynchronously, so we watch the
 * project's audio folder for the new file.
 */
export async function speak(client, projectPath, { text, model, voice, timeoutMs = 60_000 }) {
  const before = listWavs(projectPath);
  await client.call('speech.speak', { path: projectPath, text, model, voice });
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const after = listWavs(projectPath);
    for (const file of after) {
      if (!before.has(file)) return join(projectPath, 'audio', file);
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
