/** Filesystem anchors for the reel pipeline. Everything resolves inside the repo. */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TOOL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const REPO_DIR = resolve(TOOL_DIR, '..');
export const REELS_DIR = resolve(REPO_DIR, 'reels');
export const RECORDINGS_DIR = resolve(REPO_DIR, 'recordings');
export const WATERMARK_DIR = resolve(TOOL_DIR, 'watermark');
