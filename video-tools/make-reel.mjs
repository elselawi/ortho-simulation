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
 * The second half defaults to Fish Audio (key in `fish.local` or FISH_API_KEY). OpenRouter/HeyGen
 * is the fallback (key in `openrouter.local` or OPENROUTER_API_KEY). If narration fails, the silent
 * reel and transcript are still produced, and the command exits with a clear message.
 */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  process.stdout.write(
    'Usage: npm run reel:full -- <scenario-id> [render options]\n\n' +
      'Runs the silent render first, then the Fish Audio voice-over + captions (HeyGen fallback).\n'
  );
  process.exit(args.length === 0 ? 1 : 0);
}

const variantPattern = /^[a-z0-9][a-z0-9-]*$/;
const valueOptions = new Set(['--out', '--base-url', '--quality', '--variant']);
let target = null;
let variant = null;
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--variant') {
    const value = args[i + 1];
    if (typeof value !== 'string' || !variantPattern.test(value)) {
      process.stderr.write('--variant requires a nonempty lowercase slug such as "en" or "ar".\n');
      process.exit(1);
    }
    variant = value;
    i++;
  } else if (valueOptions.has(arg)) {
    // The renderer validates these values; skip them when finding the plan target.
    i++;
  } else if (!arg.startsWith('-') && target === null) {
    target = arg;
  }
}
if (!target) {
  process.stderr.write('No reel specified. Usage: npm run reel:full -- <scenario-id> [options]\n');
  process.exit(1);
}
const run = (script, scriptArgs) => {
  const result = spawnSync(process.execPath, [resolve(HERE, script), ...scriptArgs], { stdio: 'inherit' });
  return result.status ?? 1;
};

const renderStatus = run('render-reel.mjs', args);
if (renderStatus !== 0) process.exit(renderStatus);

// The narrator only needs the scenario id; render-only flags would make it complain.
const narrateStatus = run('narrate-openrouter.mjs', [target, ...(variant ? ['--variant', variant] : [])]);
if (narrateStatus !== 0) {
  process.stderr.write(
    '\nThe silent reel + transcript are done; the voice-over step failed.\n' +
      'Put the Fish Audio key in fish.local at the repo root (or set FISH_API_KEY) and re-run: ' +
      'npm run reel:narrate -- <scenario-id>. To use the HeyGen fallback explicitly: ' +
      'npm run reel:narrate -- <scenario-id> --provider openrouter\n'
  );
}
process.exit(narrateStatus);
