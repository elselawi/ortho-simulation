#!/usr/bin/env node
/**
 * One command for the whole Reel: picture + transcript, then voice-over + captions.
 *
 *   npm run reel:full -- deep-bite-tad-anterior-intrusion
 *
 * Equivalent to:
 *   npm run reel     -- <id>
 *   npm run reel:narrate -- <id>
 *
 * The second half uses OpenRouter TTS. It reads the key from `openrouter.local` at the repo
 * root (git-ignored) or from OPENROUTER_API_KEY. If narration fails, the silent reel and
 * transcript are still produced, and the command exits with a clear message.
 */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  process.stdout.write(
    'Usage: npm run reel:full -- <scenario-id> [render options]\n\n' +
      'Runs the silent render first, then the OpenRouter voice-over + captions.\n'
  );
  process.exit(args.length === 0 ? 1 : 0);
}

const target = args.find((arg) => !arg.startsWith('-'));
const run = (script, scriptArgs) => {
  const result = spawnSync(process.execPath, [resolve(HERE, script), ...scriptArgs], { stdio: 'inherit' });
  return result.status ?? 1;
};

const renderStatus = run('render-reel.mjs', args);
if (renderStatus !== 0) process.exit(renderStatus);

// The narrator only needs the scenario id; render-only flags would make it complain.
const narrateStatus = run('narrate-openrouter.mjs', [target]);
if (narrateStatus !== 0) {
  process.stderr.write(
    '\nThe silent reel + transcript are done; the voice-over step failed.\n' +
      'Put the OpenRouter key in openrouter.local at the repo root (or set OPENROUTER_API_KEY) ' +
      'and re-run: npm run reel:narrate -- <scenario-id>\n'
  );
}
process.exit(narrateStatus);
