import { POSTER_TYPES, VIDEO_TYPES, LIMITS } from '../shared/types';
import type { UploadedMedia, VideoLang } from '../shared/types';
import { getAdminSession, type Env } from './auth';
import { apiError, json } from './http';
import { getMediaRecord } from './videos';

type MediaKind = 'video' | 'poster' | 'preview';

function normalizeContentType(value: string | null): string {
  if (!value) return '';
  return value.split(';')[0]?.trim().toLowerCase() ?? '';
}

function extensionFor(contentType: string): string {
  const map: Record<string, string> = {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
  };
  return map[contentType] ?? 'bin';
}

function maxBytesFor(kind: MediaKind): number {
  return kind === 'poster' ? LIMITS.posterBytes : LIMITS.videoBytes;
}

export async function handleAdminMediaUpload(
  request: Request,
  env: Env,
  url: URL
): Promise<Response> {
  if (request.method !== 'POST') return apiError(405, 'method_not_allowed');
  if (!(await getAdminSession(request, env))) return apiError(401, 'unauthorized');

  const kind = url.searchParams.get('kind');
  if (kind !== 'video' && kind !== 'poster' && kind !== 'preview') {
    return apiError(400, 'invalid_kind', 'Choose a video, poster or preview upload.');
  }

  const contentType = normalizeContentType(request.headers.get('content-type'));
  const allowed: readonly string[] = kind === 'poster' ? POSTER_TYPES : VIDEO_TYPES;
  if (!allowed.includes(contentType)) {
    return apiError(
      415,
      'unsupported_media_type',
      kind === 'poster'
        ? 'The poster must be a JPEG, PNG or WebP image.'
        : 'The video must be an MP4, WebM or MOV file.'
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (!contentLengthHeader) {
    return apiError(411, 'length_required', 'The upload must include a Content-Length header.');
  }
  const contentLength = Number(contentLengthHeader);
  if (!Number.isFinite(contentLength) || contentLength <= 0) {
    return apiError(400, 'invalid_upload', 'The file is empty.');
  }
  if (contentLength > maxBytesFor(kind)) {
    return apiError(
      413,
      'file_too_large',
      `That file is too large. The limit is ${Math.floor(maxBytesFor(kind) / (1024 * 1024))} MB.`
    );
  }
  if (!request.body) return apiError(400, 'invalid_upload', 'No file body was received.');

  const filename = (url.searchParams.get('filename') ?? 'upload').slice(0, 180);
  const now = new Date();
  const folder = kind === 'video' ? 'videos' : kind === 'poster' ? 'posters' : 'previews';
  const key = `${folder}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}.${extensionFor(contentType)}`;

  let object: R2Object;
  try {
    object = await env.MEDIA.put(key, request.body, {
      httpMetadata: {
        contentType,
        cacheControl: 'public, max-age=31536000, immutable'
      },
      customMetadata: {
        originalName: filename,
        uploadedAt: now.toISOString()
      }
    });
  } catch (error) {
    console.error('media upload failed', error);
    return apiError(502, 'upload_failed', 'The file could not be stored. Please try again.');
  }

  const payload: UploadedMedia = {
    key,
    size: object.size,
    contentType
  };
  return json(payload, { status: 201 });
}

interface ParsedRange {
  offset: number;
  length: number;
}

function parseRange(header: string, size: number): ParsedRange | 'invalid' | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;
  const startRaw = match[1] ?? '';
  const endRaw = match[2] ?? '';
  if (!startRaw && !endRaw) return null;

  if (!startRaw) {
    const suffix = Number(endRaw);
    if (!Number.isFinite(suffix) || suffix <= 0) return 'invalid';
    const offset = Math.max(0, size - suffix);
    return { offset, length: size - offset };
  }

  const start = Number(startRaw);
  if (!Number.isFinite(start) || start < 0 || start >= size) return 'invalid';
  const end = endRaw ? Math.min(Number(endRaw), size - 1) : size - 1;
  if (!Number.isFinite(end) || end < start) return 'invalid';
  return { offset: start, length: end - start + 1 };
}

function baseMediaHeaders(record: {
  updated_at: string;
  mime_type: string;
}, kind: MediaKind, contentType: string, url: URL): Headers {
  const headers = new Headers({
    'content-type': contentType,
    'accept-ranges': 'bytes',
    'x-content-type-options': 'nosniff',
    'content-disposition': 'inline',
    'cross-origin-resource-policy': 'same-origin'
  });
  const version = Date.parse(record.updated_at);
  const requestedVersion = Number(url.searchParams.get('v'));
  const immutable = Number.isFinite(version) && requestedVersion === version;
  headers.set('cache-control', immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=60');
  if (kind === 'poster') headers.set('content-type', contentType);
  return headers;
}

export async function handleMedia(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return apiError(405, 'method_not_allowed');
  }

  const match = /^\/media\/(?:(en|ar)\/)?(video|poster|preview)\/([A-Za-z0-9-]+)$/.exec(url.pathname);
  if (!match) return apiError(404, 'not_found');
  const lang: VideoLang = match[1] === 'ar' ? 'ar' : 'en';
  const kind = match[2] as MediaKind;
  const id = match[3] ?? '';

  const record = await getMediaRecord(env, id, lang);
  if (!record) return apiError(404, 'not_found');
  if (record.status !== 'published') {
    const session = await getAdminSession(request, env);
    if (!session) return apiError(404, 'not_found');
  }

  const key = kind === 'video' ? record.video_key : kind === 'poster' ? record.poster_key : record.preview_key;
  if (!key) return apiError(404, 'not_found');

  const object = await env.MEDIA.head(key);
  if (!object) return apiError(404, 'not_found');

  const contentType =
    kind === 'video'
      ? record.mime_type
      : (object.httpMetadata?.contentType ?? (kind === 'poster' ? 'image/jpeg' : 'video/mp4'));
  const headers = baseMediaHeaders(record, kind, contentType, url);
  headers.set('content-length', String(object.size));
  headers.set('etag', object.httpEtag);

  const ifNoneMatch = request.headers.get('If-None-Match');
  if (ifNoneMatch && (ifNoneMatch === object.httpEtag || ifNoneMatch === '*')) {
    return new Response(null, { status: 304, headers });
  }

  const rangeHeader = request.headers.get('Range');
  if (rangeHeader) {
    const parsed = parseRange(rangeHeader, object.size);
    if (parsed === 'invalid') {
      const invalidHeaders = new Headers(headers);
      invalidHeaders.set('content-range', `bytes */${object.size}`);
      return new Response(null, { status: 416, headers: invalidHeaders });
    }
    if (parsed) {
      const body = await env.MEDIA.get(key, {
        range: { offset: parsed.offset, length: parsed.length }
      });
      if (!body) {
        const invalidHeaders = new Headers(headers);
        invalidHeaders.set('content-range', `bytes */${object.size}`);
        return new Response(null, { status: 416, headers: invalidHeaders });
      }
      const partialHeaders = new Headers(headers);
      partialHeaders.set('content-length', String(parsed.length));
      partialHeaders.set(
        'content-range',
        `bytes ${parsed.offset}-${parsed.offset + parsed.length - 1}/${object.size}`
      );
      return new Response(request.method === 'HEAD' ? null : body.body, {
        status: 206,
        headers: partialHeaders
      });
    }
  }

  if (request.method === 'HEAD') return new Response(null, { status: 200, headers });
  const body = await env.MEDIA.get(key);
  if (!body) return apiError(404, 'not_found');
  return new Response(body.body, { status: 200, headers });
}
