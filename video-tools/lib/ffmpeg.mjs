/**
 * ffmpeg plumbing: frames go straight into a pipe, the watermark and the fades are burned
 * in the same pass, and the result is an Instagram-ready H.264 file. No intermediate media
 * is written to disk, so a 90 s reel costs one encode and ~40 MB.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUNDLED_FFMPEG = resolve(HERE, '../node_modules/ffmpeg-static/ffmpeg');

/** Bold sans that ships with this machine; `BADGE_FONT` overrides it for other hosts. */
const BADGE_FONTS = [
  '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
  '/System/Library/Fonts/Supplemental/Arial.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
];

const BADGE_COLORS = { warn: '0xd97706', wrong: '0xdc2626', right: '0x16a34a' };

function badgeFont() {
  const candidates = process.env.BADGE_FONT ? [process.env.BADGE_FONT, ...BADGE_FONTS] : BADGE_FONTS;
  const found = candidates.find((file) => existsSync(file));
  if (!found) {
    throw new Error(
      `no bold sans-serif font found for the verdict badges — install one or set BADGE_FONT.\n` +
        `Looked in:\n  ${candidates.join('\n  ')}`
    );
  }
  return found;
}

/**
 * drawtext is a mini-language, so the badge text is normalised to uppercase letters, digits,
 * spaces and hyphens — the characters that never need escaping inside `text='…'`.
 */
function badgeText(text) {
  return String(text)
    .toUpperCase()
    .replace(/[^A-Z0-9 -]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function ffmpegBinary() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  if (existsSync(BUNDLED_FFMPEG)) return BUNDLED_FFMPEG;
  throw new Error(
    `ffmpeg not found. Run "cd video-tools && pnpm install" (bundles ffmpeg-static), ` +
      `or set FFMPEG_PATH.`
  );
}

/**
 * @param {object} opts
 * @param {string} opts.output          absolute mp4 path
 * @param {number} opts.fps
 * @param {number} opts.frames          exact frame count
 * @param {number} opts.duration        seconds (for the fade-out start)
 * @param {number} opts.fadeIn
 * @param {number} opts.fadeOut
 * @param {{tile:string, sign:string}|null} opts.watermark
 * @param {Array<{text:string, tone:'warn'|'wrong'|'right', start:number, end:number}>} [opts.tags]
 *        verdict badges burned over their shot (absolute video seconds)
 * @param {string} opts.title
 * @param {string} opts.author
 */
export function startEncoder({
  output,
  fps,
  frames,
  duration,
  fadeIn,
  fadeOut,
  watermark,
  tags = [],
  title,
  author
}) {
  const bin = ffmpegBinary();

  const args = [
    '-hide_banner',
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-c:v',
    'mjpeg',
    '-i',
    'pipe:0'
  ];

  if (watermark) {
    args.push('-loop', '1', '-framerate', String(fps), '-i', watermark.tile);
    args.push('-loop', '1', '-framerate', String(fps), '-i', watermark.sign);
  }

  const chain = ['[0:v]format=rgb24[base]'];
  let last = 'base';
  if (watermark) {
    chain.push(`[${last}][1:v]overlay=0:0:format=auto:shortest=1[tiled]`);
    last = 'tiled';
    // The signature drifts on two slow sine paths so it never sits at a fixed pixel anchor.
    chain.push(
      `[${last}][2:v]overlay=x='(W-w)/2+7*sin(2*PI*t/13)':y='96+5*sin(2*PI*t/8)':format=auto:shortest=1[marked]`
    );
    last = 'marked';
  }

  // Verdict badges: one drawtext plate per tagged shot, enabled only inside its shot window.
  if (tags.length) {
    const font = badgeFont();
    for (const [i, tag] of tags.entries()) {
      const label = badgeText(tag.text);
      const color = BADGE_COLORS[tag.tone] ?? BADGE_COLORS.warn;
      const size = Math.max(30, Math.min(52, Math.floor(1620 / Math.max(label.length, 8))));
      chain.push(
        `[${last}]drawtext=fontfile='${font}':text='${label}'` +
          `:fontcolor=white:fontsize=${size}` +
          `:box=1:boxcolor=${color}@0.92:boxborderw=18` +
          `:x=(w-text_w)/2:y=300` +
          `:enable='between(t,${tag.start.toFixed(3)},${tag.end.toFixed(3)})'[badge${i}]`
      );
      last = `badge${i}`;
    }
  }

  const fades = [];
  if (fadeIn > 0) fades.push(`fade=t=in:st=0:d=${fadeIn.toFixed(2)}`);
  if (fadeOut > 0) {
    const start = Math.max(0, duration - fadeOut);
    fades.push(`fade=t=out:st=${start.toFixed(3)}:d=${fadeOut.toFixed(2)}`);
  }
  chain.push(`[${last}]${fades.length ? fades.join(',') + ',' : ''}format=yuv420p[out]`);

  args.push(
    '-filter_complex',
    chain.join(';'),
    '-map',
    '[out]',
    '-frames:v',
    String(frames),
    '-c:v',
    'libx264',
    '-preset',
    process.env.X264_PRESET || 'slow',
    '-crf',
    process.env.X264_CRF || '18',
    '-profile:v',
    'high',
    '-level',
    '4.2',
    '-pix_fmt',
    'yuv420p',
    '-r',
    String(fps),
    '-g',
    String(fps * 2),
    '-bf',
    '2',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-movflags',
    '+faststart',
    '-metadata',
    `title=${title}`,
    '-metadata',
    `artist=${author}`,
    '-metadata',
    `comment=${author} — OrthoSim 3D`,
    '-an',
    output
  );

  const proc = spawn(bin, args, { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (chunk) => {
    stderr = (stderr + chunk.toString()).slice(-12_000);
  });

  let broken = false;
  const closed = new Promise((resolve, reject) => {
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg failed (exit ${code})\n${stderr}`));
    });
  });

  return {
    async write(buffer) {
      if (broken) throw new Error('ffmpeg pipe is closed');
      if (!proc.stdin.writable) {
        broken = true;
        throw new Error(`ffmpeg stopped accepting frames\n${stderr}`);
      }
      if (!proc.stdin.write(buffer)) {
        try {
          await once(proc.stdin, 'drain');
        } catch {
          broken = true;
          throw new Error(`ffmpeg pipe broke while writing frames\n${stderr}`);
        }
      }
    },
    async finish() {
      proc.stdin.end();
      await closed;
    },
    abort() {
      broken = true;
      proc.stdin.destroy();
      proc.kill('SIGKILL');
    }
  };
}
