import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The renderer and narrator write to recordings/<id>. Some earlier local reviews were moved to
 * the ignored recordings/_<id> directory; use that directory only as a fallback for an existing
 * timeline, never as the destination for a new documented run.
 */
export function recordingDir(root, id, suffix = '') {
  const canonical = resolve(root, 'recordings', id);
  const legacy = resolve(root, 'recordings', `_${id}`);
  const timeline = `${id}${suffix}-reel.timeline.json`;
  if (existsSync(resolve(canonical, timeline))) return canonical;
  if (existsSync(resolve(legacy, timeline))) return legacy;
  return canonical;
}
