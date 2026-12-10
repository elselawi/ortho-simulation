/**
 * Cross-process locks for the Reel pipeline.
 *
 * Two kinds of shared resource need serialising when several agents render/narrate at the
 * same time:
 *
 *   1. Concat's speech engine. The desktop app can synthesise exactly **one** utterance at a
 *      time and rejects a second job with `a speech generation is already running`. The job
 *      mapping (see `lib/concat.mjs`) is only trustworthy if requests are serialised, so every
 *      `speech.speak` call from every process takes `ttsLockPath()` first.
 *   2. A scenario's `recordings/<id>/` directory. Two renders (or a render racing a narration)
 *      of the same case would interleave writes into the same MP4/SRT/timeline, so each step
 *      takes `recordings/<id>/.reel.lock` for its whole duration. Different scenarios use
 *      different directories and therefore never wait on each other.
 *
 * The lock is an atomically created file (`open(..., 'wx')`) containing the owner's pid and
 * timestamp. A crashed owner is detected by pid liveness (or an age cap) and its lock is
 * reclaimed, so a killed render cannot wedge the workspace forever.
 */
import {
  closeSync,
  mkdirSync,
  openSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeSync
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** True when `pid` is a live process on this host. EPERM means it exists but we cannot signal it. */
function processAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM';
  }
}

function lockAge(path) {
  try {
    const stat = statSync(path);
    return Date.now() - stat.mtimeMs;
  } catch {
    return 0;
  }
}

function isStale(path, staleMs) {
  if (lockAge(path) > staleMs) return true;
  try {
    const info = JSON.parse(readFileSync(path, 'utf8') || '{}');
    return !processAlive(info.pid);
  } catch {
    // The owner creates the file and then writes it, so an unreadable file may be a live lock
    // caught in that microsecond window. Only reclaim it once it is clearly abandoned.
    return lockAge(path) > 5_000;
  }
}

function tryRemove(path) {
  try {
    unlinkSync(path);
  } catch {
    // Someone else reclaimed it first.
  }
}

/**
 * Acquire an exclusive lock, waiting for a live owner to finish.
 *
 * @param {string} path                       lock file path
 * @param {object} [options]
 * @param {string} [options.label]            human name used in the wait/timeout message
 * @param {number} [options.timeoutMs]        max wait before throwing (default 30 min)
 * @param {number} [options.staleMs]          age after which a live-looking lock is reclaimed
 * @param {(msg: string) => void} [options.log]
 * @returns {Promise<() => Promise<void>>} release function (idempotent)
 */
export async function acquireLock(
  path,
  { label = path, timeoutMs = 30 * 60_000, staleMs = 2 * 60 * 60_000, log = () => {} } = {}
) {
  mkdirSync(dirname(path), { recursive: true });
  const started = Date.now();
  let announced = false;

  for (;;) {
    try {
      const fd = openSync(path, 'wx');
      try {
        writeSync(
          fd,
          `${JSON.stringify({
            pid: process.pid,
            label,
            at: new Date().toISOString()
          })}\n`
        );
      } finally {
        closeSync(fd);
      }

      let released = false;
      return async () => {
        if (released) return;
        released = true;
        try {
          const info = JSON.parse(readFileSync(path, 'utf8') || '{}');
          // Only the owner removes its own lock; if a stale lock was reclaimed and re-created
          // by another process, do not delete theirs.
          if (info.pid === process.pid) tryRemove(path);
        } catch {
          tryRemove(path);
        }
      };
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      if (isStale(path, staleMs)) {
        tryRemove(path);
        continue;
      }
      if (Date.now() - started > timeoutMs) {
        let owner = '';
        try {
          owner = readFileSync(path, 'utf8').trim();
        } catch {
          // ignored
        }
        throw new Error(
          `Timed out after ${Math.round(timeoutMs / 1000)}s waiting for ${label}.` +
            (owner ? `\nLock owner: ${owner}` : '') +
            `\nLock file: ${path}\nIf no other run is active, delete the lock file and retry.`
        );
      }
      if (!announced) {
        announced = true;
        log(`waiting for ${label}…`);
      }
      await sleep(250);
    }
  }
}

/** Global Concat TTS lock, shared by every process on this machine. */
export function ttsLockPath() {
  return process.env.CONCAT_TTS_LOCK || join(homedir(), 'Movies/ConcatReels', '.orthosim-tts.lock');
}

/** Per-scenario output lock, inside the directory being written. */
export function outputLockPath(dir) {
  return join(dir, '.reel.lock');
}
