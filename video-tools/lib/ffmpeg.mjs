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
 * @param {string} opts.title
 * @param {string} opts.author
 */
export function startEncoder({ output, fps, frames, duration, fadeIn, fadeOut, watermark, title, author }) {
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
