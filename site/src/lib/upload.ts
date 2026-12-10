export interface ProbedVideo {
  durationSeconds: number;
  width: number;
  height: number;
  poster: Blob | null;
}

function waitForEvent(target: HTMLVideoElement, event: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('The video is taking too long to read. Try a smaller or faster-loading file.'));
    }, timeoutMs);
    const onEvent = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('This video could not be decoded. Use an H.264 MP4 or WebM file.'));
    };
    function cleanup() {
      window.clearTimeout(timer);
      target.removeEventListener(event, onEvent);
      target.removeEventListener('error', onError);
    }
    target.addEventListener(event, onEvent, { once: true });
    target.addEventListener('error', onError, { once: true });
  });
}

function capturePoster(video: HTMLVideoElement): Promise<Blob | null> {
  const maxWidth = 1080;
  const scale = Math.min(1, maxWidth / video.videoWidth);
  const width = Math.max(1, Math.round(video.videoWidth * scale));
  const height = Math.max(1, Math.round(video.videoHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return Promise.resolve(null);
  try {
    context.drawImage(video, 0, 0, width, height);
  } catch {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.87);
  });
}

export async function probeVideo(file: File): Promise<ProbedVideo> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'auto';
  video.muted = true;
  video.playsInline = true;
  video.crossOrigin = 'anonymous';
  video.src = url;

  try {
    await waitForEvent(video, 'loadedmetadata', 20_000);
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    const width = video.videoWidth;
    const height = video.videoHeight;
    let poster: Blob | null = null;
    if (width > 0 && height > 0) {
      const at = Math.min(Math.max(0.15, duration * 0.12), 1.6, Math.max(0.15, duration - 0.1));
      video.currentTime = at;
      try {
        await waitForEvent(video, 'seeked', 10_000);
        poster = await capturePoster(video);
      } catch {
        poster = null;
      }
    }
    return { durationSeconds: Number(duration.toFixed(2)), width, height, poster };
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

export function makePosterFileName(originalName: string): string {
  const stem = originalName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-');
  return `${stem || 'reel'}-poster.jpg`;
}
