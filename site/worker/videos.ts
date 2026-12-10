import type {
  AdminStats,
  AdminVideo,
  PublicVideo,
  SortKey,
  TagSummary,
  VideoStatus
} from '../shared/types';
import { LIMITS, POSTER_TYPES, VIDEO_TYPES } from '../shared/types';
import type { Env } from './auth';
import { escapeLike, isRecord } from './http';

export interface VideoRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  transcript: string;
  status: VideoStatus;
  video_key: string;
  poster_key: string | null;
  preview_key: string | null;
  mime_type: string;
  size_bytes: number;
  duration_seconds: number;
  width: number;
  height: number;
  featured: number;
  views: number;
  likes: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  tags_json: string;
}

export interface VideoDraftInput {
  title: string;
  description: string;
  tags: string[];
  transcript: string;
  status: VideoStatus;
  featured: boolean;
  videoKey?: string;
  posterKey?: string | null;
  previewKey?: string | null;
  durationSeconds?: number;
  width?: number;
  height?: number;
}

export interface VideoListOptions {
  tag?: string;
  q?: string;
  sort?: SortKey;
  limit?: number;
  offset?: number;
  includeDrafts?: boolean;
  status?: VideoStatus | 'all';
}

export interface MediaRecord {
  id: string;
  slug: string;
  title: string;
  status: VideoStatus;
  updated_at: string;
  mime_type: string;
  video_key: string;
  poster_key: string | null;
  preview_key: string | null;
}

const TAG_ARRAY = `COALESCE((
  SELECT json_group_array(x.name) FROM (
    SELECT t.name AS name
    FROM video_tags vt
    JOIN tags t ON t.id = vt.tag_id
    WHERE vt.video_id = v.id
    ORDER BY t.name COLLATE NOCASE
  ) AS x
), '[]')`;

const PUBLIC_COLUMNS = `
  v.id, v.slug, v.title, v.description, v.transcript, v.duration_seconds, v.width, v.height,
  v.featured, v.views, v.likes, v.created_at, v.updated_at, v.published_at,
  v.poster_key, v.preview_key, ${TAG_ARRAY} AS tags_json
`;

const ADMIN_COLUMNS = `
  ${PUBLIC_COLUMNS}, v.status, v.video_key, v.mime_type, v.size_bytes
`;

function parseTagsJson(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((tag): tag is string => typeof tag === 'string');
  } catch {
    return [];
  }
}

function mediaVersion(updatedAt: string): number {
  const parsed = Date.parse(updatedAt);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toPublicVideo(row: VideoRow): PublicVideo {
  const version = mediaVersion(row.updated_at);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    tags: parseTagsJson(row.tags_json),
    transcript: row.transcript,
    durationSeconds: row.duration_seconds,
    width: row.width,
    height: row.height,
    featured: Boolean(row.featured),
    views: row.views,
    likes: row.likes,
    createdAt: row.created_at,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    mediaVersion: version,
    videoUrl: `/media/video/${row.id}?v=${version}`,
    posterUrl: row.poster_key ? `/media/poster/${row.id}?v=${version}` : null,
    previewUrl: row.preview_key ? `/media/preview/${row.id}?v=${version}` : null
  };
}

export function toAdminVideo(row: VideoRow): AdminVideo {
  return {
    ...toPublicVideo(row),
    status: row.status,
    videoKey: row.video_key,
    posterKey: row.poster_key,
    previewKey: row.preview_key,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes
  };
}

function orderBy(sort: SortKey | undefined): string {
  switch (sort) {
    case 'newest':
      return 'COALESCE(v.published_at, v.created_at) DESC';
    case 'views':
      return 'v.views DESC, COALESCE(v.published_at, v.created_at) DESC';
    case 'title':
      return 'v.title COLLATE NOCASE ASC';
    case 'curated':
    default:
      return 'v.featured DESC, COALESCE(v.published_at, v.created_at) DESC';
  }
}

export async function listVideos(env: Env, options: VideoListOptions = {}): Promise<PublicVideo[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (!options.includeDrafts) {
    where.push(`v.status = 'published'`);
  } else if (options.status && options.status !== 'all') {
    where.push('v.status = ?');
    params.push(options.status);
  }

  const normalizedTag = options.tag?.trim().toLowerCase();
  if (normalizedTag) {
    where.push(`EXISTS (
      SELECT 1 FROM video_tags fvt JOIN tags ft ON ft.id = fvt.tag_id
      WHERE fvt.video_id = v.id AND ft.slug = ?
    )`);
    params.push(normalizedTag);
  }

  const query = options.q?.trim();
  if (query) {
    const like = `%${escapeLike(query)}%`;
    where.push(`(
      v.title LIKE ? ESCAPE '\\' OR v.description LIKE ? ESCAPE '\\' OR EXISTS (
        SELECT 1 FROM video_tags qvt JOIN tags qt ON qt.id = qvt.tag_id
        WHERE qvt.video_id = v.id AND qt.name LIKE ? ESCAPE '\\'
      )
    )`);
    params.push(like, like, like);
  }

  const limit = Math.min(200, Math.max(1, options.limit ?? 100));
  const offset = Math.max(0, options.offset ?? 0);
  const columns = options.includeDrafts ? ADMIN_COLUMNS : PUBLIC_COLUMNS;
  const sql = `
    SELECT ${columns}
    FROM videos v
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${orderBy(options.sort)}
    LIMIT ? OFFSET ?
  `;
  const result = await env.DB.prepare(sql)
    .bind(...params, limit, offset)
    .all<VideoRow>();
  return (result.results ?? []).map(options.includeDrafts ? toAdminVideo : toPublicVideo);
}

export async function listAdminVideos(
  env: Env,
  options: { status?: VideoStatus | 'all'; q?: string } = {}
): Promise<AdminVideo[]> {
  return (await listVideos(env, {
    includeDrafts: true,
    status: options.status ?? 'all',
    q: options.q,
    limit: 200,
    sort: 'newest'
  })) as AdminVideo[];
}

export async function getPublicVideoBySlug(env: Env, slug: string): Promise<PublicVideo | null> {
  const row = await env.DB.prepare(
    `SELECT ${PUBLIC_COLUMNS} FROM videos v WHERE v.slug = ? AND v.status = 'published' LIMIT 1`
  )
    .bind(slug)
    .first<VideoRow>();
  return row ? toPublicVideo(row) : null;
}

export async function getAdminVideoById(env: Env, id: string): Promise<AdminVideo | null> {
  const row = await env.DB.prepare(`SELECT ${ADMIN_COLUMNS} FROM videos v WHERE v.id = ? LIMIT 1`)
    .bind(id)
    .first<VideoRow>();
  return row ? toAdminVideo(row) : null;
}

export async function getMediaRecord(env: Env, id: string): Promise<MediaRecord | null> {
  const row = await env.DB.prepare(
    `SELECT id, slug, title, status, updated_at, mime_type, video_key, poster_key, preview_key
     FROM videos WHERE id = ? LIMIT 1`
  )
    .bind(id)
    .first<MediaRecord>();
  return row ?? null;
}

export async function listTags(env: Env): Promise<TagSummary[]> {
  const result = await env.DB.prepare(
    `SELECT t.name, t.slug, COUNT(vt.video_id) AS count
     FROM tags t
     JOIN video_tags vt ON vt.tag_id = t.id
     JOIN videos v ON v.id = vt.video_id AND v.status = 'published'
     GROUP BY t.id
     ORDER BY count DESC, t.name COLLATE NOCASE ASC`
  ).all<TagSummary>();
  return result.results ?? [];
}

export async function getAdminStats(env: Env): Promise<AdminStats> {
  const row = await env.DB.prepare(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS published,
       COALESCE(SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END), 0) AS drafts,
       COALESCE(SUM(views), 0) AS views,
       COALESCE(SUM(likes), 0) AS likes,
       COALESCE(SUM(size_bytes), 0) AS mediaBytes
     FROM videos`
  ).first<AdminStats>();
  return row ?? { total: 0, published: 0, drafts: 0, views: 0, likes: 0, mediaBytes: 0 };
}

export async function recordView(env: Env, slug: string): Promise<number | null> {
  const result = await env.DB.prepare(
    `UPDATE videos SET views = views + 1 WHERE slug = ? AND status = 'published'`
  )
    .bind(slug)
    .run();
  if (!result.meta.changes) return null;
  const row = await env.DB.prepare('SELECT views FROM videos WHERE slug = ?').bind(slug).first<{ views: number }>();
  return row?.views ?? null;
}

export async function adjustLikes(env: Env, slug: string, delta: 1 | -1): Promise<number | null> {
  const result = await env.DB.prepare(
    `UPDATE videos SET likes = MAX(0, likes + ?) WHERE slug = ? AND status = 'published'`
  )
    .bind(delta, slug)
    .run();
  if (!result.meta.changes) return null;
  const row = await env.DB.prepare('SELECT likes FROM videos WHERE slug = ?').bind(slug).first<{ likes: number }>();
  return row?.likes ?? null;
}

export function normalizeTagName(value: string): string {
  return value
    .normalize('NFKC')
    .replace(/[#＃]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, LIMITS.tagLength);
}

export function slugifyTag(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  if (slug) return slug;
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return `tag-${hash.toString(36)}`;
}

export function normalizeTags(input: unknown): string[] | null {
  if (!Array.isArray(input)) return null;
  const tags: string[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    if (typeof raw !== 'string') return null;
    const name = normalizeTagName(raw);
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(name);
    if (tags.length >= LIMITS.tags) break;
  }
  return tags;
}

export function slugifyTitle(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72)
    .replace(/-+$/g, '');
  return slug || 'reel';
}

async function uniqueSlug(env: Env, base: string): Promise<string> {
  let candidate = base;
  for (let index = 2; index < 60; index += 1) {
    const existing = await env.DB.prepare('SELECT id FROM videos WHERE slug = ?').bind(candidate).first<{ id: string }>();
    if (!existing) return candidate;
    candidate = `${base}-${index}`;
  }
  return `${base}-${crypto.randomUUID().slice(0, 6)}`;
}

function sanitizeTitle(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const title = value.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (!title || title.length > LIMITS.title) return null;
  return title;
}

function sanitizeDescription(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const description = value.normalize('NFKC').replace(/\r\n/g, '\n').trim();
  if (description.length > LIMITS.description) return null;
  return description;
}

function sanitizeTranscript(value: unknown): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const transcript = value.normalize('NFKC').replace(/\r\n/g, '\n').trim();
  if (transcript.length > LIMITS.transcript) return null;
  return transcript;
}

function numberInRange(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export interface ParseResult {
  value?: VideoDraftInput;
  error?: string;
}

export function parseVideoInput(body: unknown): ParseResult {
  if (!isRecord(body)) return { error: 'Expected a JSON object.' };

  const title = sanitizeTitle(body.title);
  if (!title) return { error: `Title is required and must be ${LIMITS.title} characters or fewer.` };

  const description = sanitizeDescription(body.description ?? '');
  if (description === null) {
    return { error: `Description must be ${LIMITS.description} characters or fewer.` };
  }

  const tags = normalizeTags(body.tags ?? []);
  if (!tags) return { error: 'Tags must be a list of strings.' };

  const transcript = sanitizeTranscript(body.transcript ?? '');
  if (transcript === null) {
    return { error: `Transcript must be ${LIMITS.transcript} characters or fewer.` };
  }

  const status: VideoStatus = body.status === 'published' ? 'published' : 'draft';
  const featured = body.featured === true;
  const videoKey = typeof body.videoKey === 'string' && body.videoKey ? body.videoKey : undefined;
  const posterKey =
    body.posterKey === null ? null : typeof body.posterKey === 'string' && body.posterKey ? body.posterKey : undefined;
  const previewKey =
    body.previewKey === null
      ? null
      : typeof body.previewKey === 'string' && body.previewKey
        ? body.previewKey
        : undefined;

  return {
    value: {
      title,
      description,
      tags,
      transcript,
      status,
      featured,
      videoKey,
      posterKey,
      previewKey,
      durationSeconds: numberInRange(body.durationSeconds, 0, 60 * 60 * 6, 0),
      width: Math.round(numberInRange(body.width, 0, 10_000, 0)),
      height: Math.round(numberInRange(body.height, 0, 10_000, 0))
    }
  };
}

interface ResolvedMedia {
  videoKey: string;
  posterKey: string | null;
  previewKey: string | null;
  mimeType: string;
  sizeBytes: number;
}

async function assertKeyKind(env: Env, key: string, kind: 'video' | 'poster' | 'preview'): Promise<R2Object> {
  const prefix = kind === 'video' ? 'videos/' : kind === 'poster' ? 'posters/' : 'previews/';
  if (!key.startsWith(prefix)) throw new Error('That media key does not belong to this library.');
  const head = await env.MEDIA.head(key);
  if (!head) throw new Error('The uploaded file could not be found. Try uploading it again.');
  return head;
}

async function resolveMedia(
  env: Env,
  input: VideoDraftInput,
  existing: AdminVideo | null
): Promise<ResolvedMedia> {
  const videoKey = input.videoKey ?? existing?.videoKey;
  if (!videoKey) throw new Error('A video file is required.');
  const isNewVideo = !existing || videoKey !== existing.videoKey;
  const videoHead = isNewVideo ? await assertKeyKind(env, videoKey, 'video') : null;
  const mimeType = videoHead?.httpMetadata?.contentType ?? existing?.mimeType ?? 'video/mp4';
  if (!(VIDEO_TYPES as readonly string[]).includes(mimeType)) {
    throw new Error('That video format is not supported. Use MP4, WebM or MOV.');
  }

  let posterKey: string | null;
  if (input.posterKey === undefined) {
    posterKey = existing?.posterKey ?? null;
  } else if (input.posterKey === null) {
    posterKey = null;
  } else {
    posterKey = input.posterKey;
    const head = await assertKeyKind(env, posterKey, 'poster');
    const contentType = head.httpMetadata?.contentType ?? '';
    if (!(POSTER_TYPES as readonly string[]).includes(contentType)) {
      throw new Error('The poster must be a JPEG, PNG or WebP image.');
    }
  }

  let previewKey: string | null;
  if (input.previewKey === undefined) {
    previewKey = existing?.previewKey ?? null;
  } else if (input.previewKey === null) {
    previewKey = null;
  } else {
    previewKey = input.previewKey;
    await assertKeyKind(env, previewKey, 'preview');
  }

  return {
    videoKey,
    posterKey,
    previewKey,
    mimeType,
    sizeBytes: videoHead?.size ?? existing?.sizeBytes ?? 0
  };
}

async function resolveTagIds(env: Env, names: string[]): Promise<number[]> {
  const ids: number[] = [];
  const seenSlugs = new Set<string>();
  for (const name of names) {
    const slug = slugifyTag(name);
    if (seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    await env.DB.prepare('INSERT INTO tags (name, slug) VALUES (?, ?) ON CONFLICT(slug) DO NOTHING')
      .bind(name, slug)
      .run();
    const row = await env.DB.prepare('SELECT id FROM tags WHERE slug = ?').bind(slug).first<{ id: number }>();
    if (row) ids.push(row.id);
  }
  return ids;
}

async function pruneOrphanTags(env: Env): Promise<void> {
  await env.DB.prepare('DELETE FROM tags WHERE id NOT IN (SELECT DISTINCT tag_id FROM video_tags)').run();
}

export async function createVideo(env: Env, input: VideoDraftInput): Promise<AdminVideo> {
  const media = await resolveMedia(env, input, null);
  const id = crypto.randomUUID();
  const slug = await uniqueSlug(env, slugifyTitle(input.title));
  const now = new Date().toISOString();
  const tagIds = await resolveTagIds(env, input.tags);
  const publishedAt = input.status === 'published' ? now : null;

  const statements = [
    env.DB.prepare(
      `INSERT INTO videos (
         id, slug, title, description, transcript, status, video_key, poster_key, preview_key,
         mime_type, size_bytes, duration_seconds, width, height, featured, views, likes,
         created_at, updated_at, published_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?)`
    ).bind(
      id,
      slug,
      input.title,
      input.description,
      input.transcript,
      input.status,
      media.videoKey,
      media.posterKey,
      media.previewKey,
      media.mimeType,
      media.sizeBytes,
      input.durationSeconds ?? 0,
      input.width ?? 0,
      input.height ?? 0,
      input.featured ? 1 : 0,
      now,
      now,
      publishedAt
    ),
    ...tagIds.map((tagId) =>
      env.DB.prepare('INSERT INTO video_tags (video_id, tag_id) VALUES (?, ?)').bind(id, tagId)
    )
  ];
  await env.DB.batch(statements);

  const created = await getAdminVideoById(env, id);
  if (!created) throw new Error('The reel was saved but could not be read back.');
  return created;
}

export interface UpdateResult {
  video?: AdminVideo;
  notFound?: boolean;
}

export async function updateVideo(env: Env, id: string, input: VideoDraftInput): Promise<UpdateResult> {
  const existing = await getAdminVideoById(env, id);
  if (!existing) return { notFound: true };
  const media = await resolveMedia(env, input, existing);
  const now = new Date().toISOString();
  const publishedAt =
    input.status === 'published' ? (existing.publishedAt ?? now) : existing.publishedAt;
  const tagIds = await resolveTagIds(env, input.tags);

  const statements = [
    env.DB.prepare(
      `UPDATE videos SET
         title = ?, description = ?, transcript = ?, status = ?, video_key = ?, poster_key = ?, preview_key = ?,
         mime_type = ?, size_bytes = ?, duration_seconds = ?, width = ?, height = ?, featured = ?,
         updated_at = ?, published_at = ?
       WHERE id = ?`
    ).bind(
      input.title,
      input.description,
      input.transcript,
      input.status,
      media.videoKey,
      media.posterKey,
      media.previewKey,
      media.mimeType,
      media.sizeBytes,
      input.durationSeconds ?? existing.durationSeconds,
      input.width ?? existing.width,
      input.height ?? existing.height,
      input.featured ? 1 : 0,
      now,
      publishedAt,
      id
    ),
    env.DB.prepare('DELETE FROM video_tags WHERE video_id = ?').bind(id),
    ...tagIds.map((tagId) =>
      env.DB.prepare('INSERT INTO video_tags (video_id, tag_id) VALUES (?, ?)').bind(id, tagId)
    )
  ];
  await env.DB.batch(statements);
  await pruneOrphanTags(env);

  const video = await getAdminVideoById(env, id);
  return video ? { video } : { notFound: true };
}

export async function deleteVideo(env: Env, id: string): Promise<boolean> {
  const video = await getAdminVideoById(env, id);
  if (!video) return false;
  await env.DB.prepare('DELETE FROM videos WHERE id = ?').bind(id).run();
  await pruneOrphanTags(env);
  const keys = [video.videoKey, video.posterKey, video.previewKey].filter(
    (key): key is string => typeof key === 'string' && key.length > 0
  );
  if (keys.length) {
    try {
      await env.MEDIA.delete(keys);
    } catch (error) {
      console.error('failed to delete media objects', error);
    }
  }
  return true;
}
