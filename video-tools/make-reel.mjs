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
 * The second half needs the Concat app running (local TTS). If Concat is unavailable the
 * silent reel and transcript are still produced, and the command exits with a clear message.
 */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  process.stdout.write(
    'Usage: npm run reel:full -- <scenario-id> [render options]\n\n' +
      'Runs the silent render first, then the Concat voice-over + captions.\n'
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
const narrateStatus = run('narrate-reel.mjs', [target]);
if (narrateStatus !== 0) {
  process.stderr.write(
    '\nThe silent reel + transcript are done; the voice-over step failed.\n' +
      'Start the Concat app (local TTS) and re-run: npm run reel:narrate -- <scenario-id>\n'
  );
}
process.exit(narrateStatus);
