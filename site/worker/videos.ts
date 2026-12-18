import type {
  AdminStats,
  AdminVideo,
  AdminVideoLocale,
  Difficulty,
  PublicVideo,
  SortKey,
  TagSummary,
  VideoLang,
  VideoStatus
} from '../shared/types';
import { LIMITS, POSTER_TYPES, VIDEO_TYPES, VIDEO_LANGS, isDifficulty } from '../shared/types';
import type { Env } from './auth';
import { escapeLike, isRecord } from './http';

export interface VideoRow {
  id: string;
  slug: string;
  difficulty: Difficulty;
  title: string;
  description: string;
  transcript: string;
  title_ar: string;
  description_ar: string;
  transcript_ar: string;
  status: VideoStatus;
  video_key: string;
  poster_key: string | null;
  preview_key: string | null;
  video_key_ar: string | null;
  poster_key_ar: string | null;
  preview_key_ar: string | null;
  mime_type: string;
  size_bytes: number;
  duration_seconds: number;
  width: number;
  height: number;
  mime_type_ar: string;
  size_bytes_ar: number;
  duration_seconds_ar: number;
  width_ar: number;
  height_ar: number;
  featured: number;
  views: number;
  likes: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  tags_json: string;
}

export interface VideoLocaleInput {
  title: string;
  description: string;
  transcript: string;
  videoKey?: string;
  posterKey?: string | null;
  previewKey?: string | null;
  durationSeconds?: number;
  width?: number;
  height?: number;
}

export interface VideoDraftInput {
  tags?: string[];
  status?: VideoStatus;
  featured?: boolean;
  difficulty?: Difficulty;
  /** `null` removes that language variant; omitted keys preserve existing data. */
  locales?: Partial<Record<VideoLang, VideoLocaleInput | null>>;
}

export interface VideoListOptions {
  tag?: string;
  q?: string;
  difficulty?: Difficulty;
  sort?: SortKey;
  limit?: number;
  offset?: number;
  includeDrafts?: boolean;
  status?: VideoStatus | 'all';
  lang?: VideoLang;
}

export interface MediaRecord {
  id: string;
  slug: string;
  title: string;
  status: VideoStatus;
  updated_at: string;
  mime_type: string;
  video_key: string | null;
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

const COLUMNS = `v.*, ${TAG_ARRAY} AS tags_json`;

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

function mediaUrl(lang: VideoLang, kind: 'video' | 'poster' | 'preview', id: string, version: number): string {
  return `/media/${lang}/${kind}/${id}?v=${version}`;
}

function hasKey(key: string | null | undefined): key is string {
  return typeof key === 'string' && key.length > 0;
}

function localeComplete(row: VideoRow, lang: VideoLang): boolean {
  return lang === 'ar'
    ? row.title_ar.trim().length > 0 && hasKey(row.video_key_ar)
    : row.title.trim().length > 0 && hasKey(row.video_key);
}

function availableLanguages(row: VideoRow): VideoLang[] {
  return VIDEO_LANGS.filter((lang) => localeComplete(row, lang));
}

function completeCondition(lang: VideoLang): string {
  return lang === 'ar'
    ? `v.title_ar <> '' AND v.video_key_ar IS NOT NULL AND v.video_key_ar <> ''`
    : `v.title <> '' AND v.video_key IS NOT NULL AND v.video_key <> ''`;
}

function titleColumn(lang: VideoLang): string {
  return lang === 'ar' ? 'v.title_ar' : 'v.title';
}

function descriptionColumn(lang: VideoLang): string {
  return lang === 'ar' ? 'v.description_ar' : 'v.description';
}

export function toPublicVideo(row: VideoRow, lang: VideoLang = 'en'): PublicVideo {
  const version = mediaVersion(row.updated_at);
  const fields =
    lang === 'ar'
      ? {
          title: row.title_ar,
          description: row.description_ar,
          transcript: row.transcript_ar,
          durationSeconds: row.duration_seconds_ar,
          width: row.width_ar,
          height: row.height_ar,
          videoKey: row.video_key_ar,
          posterKey: row.poster_key_ar,
          previewKey: row.preview_key_ar
        }
      : {
          title: row.title,
          description: row.description,
          transcript: row.transcript,
          durationSeconds: row.duration_seconds,
          width: row.width,
          height: row.height,
          videoKey: row.video_key,
          posterKey: row.poster_key,
          previewKey: row.preview_key
        };

  let posterUrl = hasKey(fields.posterKey) ? mediaUrl(lang, 'poster', row.id, version) : null;
  if (!posterUrl && lang === 'ar' && hasKey(row.poster_key)) {
    // The Arabic case can borrow the English poster until its own is uploaded.
    posterUrl = mediaUrl('en', 'poster', row.id, version);
  }

  let previewUrl = hasKey(fields.previewKey) ? mediaUrl(lang, 'preview', row.id, version) : null;
  if (!previewUrl && lang === 'ar' && hasKey(row.preview_key)) {
    previewUrl = mediaUrl('en', 'preview', row.id, version);
  }

  return {
    id: row.id,
    slug: row.slug,
    lang,
    difficulty: row.difficulty,
    title: fields.title,
    description: fields.description,
    tags: parseTagsJson(row.tags_json),
    transcript: fields.transcript,
    durationSeconds: fields.durationSeconds,
    width: fields.width,
    height: fields.height,
    featured: Boolean(row.featured),
    views: row.views,
    likes: row.likes,
    createdAt: row.created_at,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    mediaVersion: version,
    videoUrl: hasKey(fields.videoKey) ? mediaUrl(lang, 'video', row.id, version) : '',
    posterUrl,
    previewUrl,
    languages: availableLanguages(row)
  };
}

function adminLocale(row: VideoRow, lang: VideoLang): AdminVideoLocale {
  const version = mediaVersion(row.updated_at);
  const fields =
    lang === 'ar'
      ? {
          title: row.title_ar,
          description: row.description_ar,
          transcript: row.transcript_ar,
          videoKey: row.video_key_ar,
          posterKey: row.poster_key_ar,
          previewKey: row.preview_key_ar,
          mimeType: row.mime_type_ar,
          sizeBytes: row.size_bytes_ar,
          durationSeconds: row.duration_seconds_ar,
          width: row.width_ar,
          height: row.height_ar
        }
      : {
          title: row.title,
          description: row.description,
          transcript: row.transcript,
          videoKey: row.video_key,
          posterKey: row.poster_key,
          previewKey: row.preview_key,
          mimeType: row.mime_type,
          sizeBytes: row.size_bytes,
          durationSeconds: row.duration_seconds,
          width: row.width,
          height: row.height
        };

  return {
    ...fields,
    complete: localeComplete(row, lang),
    videoUrl: hasKey(fields.videoKey) ? mediaUrl(lang, 'video', row.id, version) : null,
    posterUrl: hasKey(fields.posterKey) ? mediaUrl(lang, 'poster', row.id, version) : null,
    previewUrl: hasKey(fields.previewKey) ? mediaUrl(lang, 'preview', row.id, version) : null
  };
}

export function toAdminVideo(row: VideoRow): AdminVideo {
  return {
    id: row.id,
    slug: row.slug,
    difficulty: row.difficulty,
    tags: parseTagsJson(row.tags_json),
    status: row.status,
    featured: Boolean(row.featured),
    views: row.views,
    likes: row.likes,
    createdAt: row.created_at,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    mediaVersion: mediaVersion(row.updated_at),
    locales: {
      en: adminLocale(row, 'en'),
      ar: adminLocale(row, 'ar')
    }
  };
}

function orderBy(sort: SortKey | undefined, lang: VideoLang): string {
  switch (sort) {
    case 'newest':
      return 'COALESCE(v.published_at, v.created_at) DESC';
    case 'views':
      return 'v.views DESC, COALESCE(v.published_at, v.created_at) DESC';
    case 'title':
      return `${titleColumn(lang)} COLLATE NOCASE ASC`;
    case 'difficulty':
      return `CASE v.difficulty WHEN 'basic' THEN 0 WHEN 'medium' THEN 1 WHEN 'hard' THEN 2 ELSE 3 END ASC, COALESCE(v.published_at, v.created_at) DESC`;
    case 'curated':
    default:
      return 'v.featured DESC, COALESCE(v.published_at, v.created_at) DESC';
  }
}

async function queryVideos(env: Env, options: VideoListOptions): Promise<VideoRow[]> {
  const lang = options.lang ?? 'en';
  const where: string[] = [];
  const params: unknown[] = [];

  if (!options.includeDrafts) {
    where.push(`v.status = 'published'`);
    where.push(completeCondition(lang));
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

  if (options.difficulty) {
    where.push('v.difficulty = ?');
    params.push(options.difficulty);
  }

  const query = options.q?.trim();
  if (query) {
    const like = `%${escapeLike(query)}%`;
    where.push(`(
      ${titleColumn(lang)} LIKE ? ESCAPE '\\' OR ${descriptionColumn(lang)} LIKE ? ESCAPE '\\' OR EXISTS (
        SELECT 1 FROM video_tags qvt JOIN tags qt ON qt.id = qvt.tag_id
        WHERE qvt.video_id = v.id AND qt.name LIKE ? ESCAPE '\\'
      )
    )`);
    params.push(like, like, like);
  }

  const limit = Math.min(200, Math.max(1, options.limit ?? 100));
  const offset = Math.max(0, options.offset ?? 0);
  const sql = `
    SELECT ${COLUMNS}
    FROM videos v
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${orderBy(options.sort, lang)}
    LIMIT ? OFFSET ?
  `;
  const result = await env.DB.prepare(sql)
    .bind(...params, limit, offset)
    .all<VideoRow>();
  return result.results ?? [];
}

export async function listVideos(env: Env, options: VideoListOptions = {}): Promise<PublicVideo[]> {
  const lang = options.lang ?? 'en';
  const rows = await queryVideos(env, { ...options, includeDrafts: false });
  return rows.map((row) => toPublicVideo(row, lang));
}

export async function listAdminVideos(
  env: Env,
  options: { status?: VideoStatus | 'all'; q?: string } = {}
): Promise<AdminVideo[]> {
  const rows = await queryVideos(env, {
    includeDrafts: true,
    status: options.status ?? 'all',
    q: options.q,
    limit: 200,
    sort: 'newest'
  });
  return rows.map(toAdminVideo);
}

export async function getPublicVideoBySlug(
  env: Env,
  slug: string,
  lang: VideoLang = 'en'
): Promise<PublicVideo | null> {
  const row = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM videos v
     WHERE v.slug = ? AND v.status = 'published' AND ${completeCondition(lang)}
     LIMIT 1`
  )
    .bind(slug)
    .first<VideoRow>();
  return row ? toPublicVideo(row, lang) : null;
}

export async function getAdminVideoById(env: Env, id: string): Promise<AdminVideo | null> {
  const row = await env.DB.prepare(`SELECT ${COLUMNS} FROM videos v WHERE v.id = ? LIMIT 1`)
    .bind(id)
    .first<VideoRow>();
  return row ? toAdminVideo(row) : null;
}

export async function getMediaRecord(
  env: Env,
  id: string,
  lang: VideoLang = 'en'
): Promise<MediaRecord | null> {
  const row =
    lang === 'ar'
      ? await env.DB.prepare(
          `SELECT
             id, slug, COALESCE(NULLIF(title_ar, ''), title) AS title, status, updated_at,
             mime_type_ar AS mime_type, video_key_ar AS video_key,
             poster_key_ar AS poster_key, preview_key_ar AS preview_key
           FROM videos WHERE id = ? LIMIT 1`
        )
          .bind(id)
          .first<MediaRecord>()
      : await env.DB.prepare(
          `SELECT
             id, slug, title, status, updated_at, mime_type,
             video_key, poster_key, preview_key
           FROM videos WHERE id = ? LIMIT 1`
        )
          .bind(id)
          .first<MediaRecord>();
  return row ?? null;
}

export async function listTags(env: Env, lang: VideoLang = 'en'): Promise<TagSummary[]> {
  const result = await env.DB.prepare(
    `SELECT t.name, t.slug, COUNT(vt.video_id) AS count
     FROM tags t
     JOIN video_tags vt ON vt.tag_id = t.id
     JOIN videos v ON v.id = vt.video_id AND v.status = 'published' AND ${completeCondition(lang)}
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
       COALESCE(SUM(size_bytes + size_bytes_ar), 0) AS mediaBytes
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

function optionalNumber(value: unknown, min: number, max: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return Math.min(max, Math.max(min, value));
}

function optionalDimension(value: unknown): number | undefined {
  const parsed = optionalNumber(value, 0, 10_000);
  return parsed === undefined ? undefined : Math.round(parsed);
}

export interface ParseResult {
  value?: VideoDraftInput;
  error?: string;
}

function localeLabel(lang: VideoLang): string {
  return lang === 'ar' ? 'Arabic' : 'English';
}

function parseLocaleInput(raw: unknown, lang: VideoLang): { value?: VideoLocaleInput; error?: string } {
  if (!isRecord(raw)) return { error: `The ${localeLabel(lang)} version must be an object.` };

  const title = sanitizeTitle(raw.title);
  if (!title) {
    return {
      error: `${localeLabel(lang)} title is required and must be ${LIMITS.title} characters or fewer.`
    };
  }

  const description = sanitizeDescription(raw.description ?? '');
  if (description === null) {
    return { error: `${localeLabel(lang)} description must be ${LIMITS.description} characters or fewer.` };
  }

  const transcript = sanitizeTranscript(raw.transcript ?? '');
  if (transcript === null) {
    return { error: `${localeLabel(lang)} transcript must be ${LIMITS.transcript} characters or fewer.` };
  }

  const textKey = (value: unknown): string | undefined =>
    typeof value === 'string' && value.length > 0 ? value : undefined;

  const posterKey =
    raw.posterKey === null ? null : textKey(raw.posterKey);
  const previewKey =
    raw.previewKey === null ? null : textKey(raw.previewKey);

  return {
    value: {
      title,
      description,
      transcript,
      videoKey: textKey(raw.videoKey),
      posterKey,
      previewKey,
      durationSeconds: optionalNumber(raw.durationSeconds, 0, 60 * 60 * 6),
      width: optionalDimension(raw.width),
      height: optionalDimension(raw.height)
    }
  };
}

export function parseVideoInput(body: unknown): ParseResult {
  if (!isRecord(body)) return { error: 'Expected a JSON object.' };

  let tags: string[] | undefined;
  if (body.tags !== undefined) {
    const parsedTags = normalizeTags(body.tags ?? []);
    if (!parsedTags) return { error: 'Tags must be a list of strings.' };
    tags = parsedTags;
  }

  let status: VideoStatus | undefined;
  if (body.status !== undefined) {
    status = body.status === 'published' ? 'published' : 'draft';
  }
  let featured: boolean | undefined;
  if (body.featured !== undefined) featured = body.featured === true;
  let difficulty: Difficulty | undefined;
  if (body.difficulty !== undefined) {
    if (!isDifficulty(body.difficulty)) {
      return { error: 'Difficulty must be basic, medium or hard.' };
    }
    difficulty = body.difficulty;
  }

  const locales: Partial<Record<VideoLang, VideoLocaleInput | null>> = {};

  if (body.locales === undefined && typeof body.title === 'string') {
    // Backwards-compatible single-language payload (older studio clients/scripts).
    const parsed = parseLocaleInput(body, 'en');
    if (!parsed.value) return { error: parsed.error };
    locales.en = parsed.value;
  } else {
    const rawLocales = body.locales;
    if (rawLocales === undefined || rawLocales === null) {
      // Shared fields only; valid for an update, rejected by createVideo.
    } else if (!isRecord(rawLocales)) {
      return { error: 'Locales must be an object.' };
    } else {
      for (const lang of VIDEO_LANGS) {
        if (!(lang in rawLocales)) continue;
        const raw = rawLocales[lang];
        if (raw === null) {
          locales[lang] = null;
          continue;
        }
        const parsed = parseLocaleInput(raw, lang);
        if (!parsed.value) return { error: parsed.error };
        locales[lang] = parsed.value;
      }
    }
  }

  return { value: { tags, status, featured, difficulty, locales } };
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

async function resolveLocaleMedia(
  env: Env,
  input: VideoLocaleInput,
  existing: AdminVideoLocale | null
): Promise<ResolvedMedia> {
  const videoKey = input.videoKey ?? existing?.videoKey ?? undefined;
  if (!videoKey) throw new Error('A video file is required for each language version.');

  const isNewVideo = !existing || videoKey !== existing.videoKey;
  let mimeType = existing?.mimeType ?? 'video/mp4';
  let sizeBytes = existing?.sizeBytes ?? 0;

  if (isNewVideo) {
    const videoHead = await assertKeyKind(env, videoKey, 'video');
    mimeType = videoHead.httpMetadata?.contentType ?? 'video/mp4';
    sizeBytes = videoHead.size;
    if (!(VIDEO_TYPES as readonly string[]).includes(mimeType)) {
      throw new Error('That video format is not supported. Use MP4, WebM or MOV.');
    }
  }

  let posterKey: string | null;
  if (input.posterKey === undefined) {
    posterKey = existing?.posterKey ?? null;
  } else if (input.posterKey === null) {
    posterKey = null;
  } else {
    posterKey = input.posterKey;
    if (posterKey !== existing?.posterKey) {
      const head = await assertKeyKind(env, posterKey, 'poster');
      const contentType = head.httpMetadata?.contentType ?? '';
      if (!(POSTER_TYPES as readonly string[]).includes(contentType)) {
        throw new Error('The poster must be a JPEG, PNG or WebP image.');
      }
    }
  }

  let previewKey: string | null;
  if (input.previewKey === undefined) {
    previewKey = existing?.previewKey ?? null;
  } else if (input.previewKey === null) {
    previewKey = null;
  } else {
    previewKey = input.previewKey;
    if (previewKey !== existing?.previewKey) {
      await assertKeyKind(env, previewKey, 'preview');
    }
  }

  return { videoKey, posterKey, previewKey, mimeType, sizeBytes };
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

interface LocaleState {
  title: string;
  description: string;
  transcript: string;
  videoKey: string | null;
  posterKey: string | null;
  previewKey: string | null;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
}

function emptyLocaleState(): LocaleState {
  return {
    title: '',
    description: '',
    transcript: '',
    videoKey: null,
    posterKey: null,
    previewKey: null,
    mimeType: 'video/mp4',
    sizeBytes: 0,
    durationSeconds: 0,
    width: 0,
    height: 0
  };
}

function localeStateFromAdmin(locale: AdminVideoLocale): LocaleState {
  return {
    title: locale.title,
    description: locale.description,
    transcript: locale.transcript,
    videoKey: locale.videoKey,
    posterKey: locale.posterKey,
    previewKey: locale.previewKey,
    mimeType: locale.mimeType,
    sizeBytes: locale.sizeBytes,
    durationSeconds: locale.durationSeconds,
    width: locale.width,
    height: locale.height
  };
}

async function localeStateFromInput(
  env: Env,
  input: VideoLocaleInput,
  existing: AdminVideoLocale | null
): Promise<LocaleState> {
  const media = await resolveLocaleMedia(env, input, existing);
  return {
    title: input.title,
    description: input.description,
    transcript: input.transcript,
    videoKey: media.videoKey,
    posterKey: media.posterKey,
    previewKey: media.previewKey,
    mimeType: media.mimeType,
    sizeBytes: media.sizeBytes,
    durationSeconds: input.durationSeconds ?? existing?.durationSeconds ?? 0,
    width: input.width ?? existing?.width ?? 0,
    height: input.height ?? existing?.height ?? 0
  };
}

function localeStateComplete(locale: LocaleState): boolean {
  return locale.title.trim().length > 0 && hasKey(locale.videoKey);
}

function assertPublishable(
  status: VideoStatus,
  locales: { en: LocaleState; ar: LocaleState }
): void {
  if (status === 'published' && !VIDEO_LANGS.some((lang) => localeStateComplete(locales[lang]))) {
    throw new Error('A published reel needs at least one complete language with a title and video.');
  }
}

const INSERT_VIDEO_SQL = `INSERT INTO videos (
  id, slug, difficulty,
  title, description, transcript,
  title_ar, description_ar, transcript_ar,
  status,
  video_key, poster_key, preview_key,
  video_key_ar, poster_key_ar, preview_key_ar,
  mime_type, size_bytes, duration_seconds, width, height,
  mime_type_ar, size_bytes_ar, duration_seconds_ar, width_ar, height_ar,
  featured, views, likes, created_at, updated_at, published_at
) VALUES (
  ?, ?, ?,
  ?, ?, ?,
  ?, ?, ?,
  ?,
  ?, ?, ?,
  ?, ?, ?,
  ?, ?, ?, ?, ?,
  ?, ?, ?, ?, ?,
  ?, 0, 0, ?, ?, ?
)`;

const UPDATE_VIDEO_SQL = `UPDATE videos SET
  difficulty = ?,
  title = ?, description = ?, transcript = ?,
  title_ar = ?, description_ar = ?, transcript_ar = ?,
  status = ?,
  video_key = ?, poster_key = ?, preview_key = ?,
  video_key_ar = ?, poster_key_ar = ?, preview_key_ar = ?,
  mime_type = ?, size_bytes = ?, duration_seconds = ?, width = ?, height = ?,
  mime_type_ar = ?, size_bytes_ar = ?, duration_seconds_ar = ?, width_ar = ?, height_ar = ?,
  featured = ?, updated_at = ?, published_at = ?
WHERE id = ?`;

interface MediaReferenceRow {
  video_key: string | null;
  poster_key: string | null;
  preview_key: string | null;
  video_key_ar: string | null;
  poster_key_ar: string | null;
  preview_key_ar: string | null;
}

/** Return every object key that any other catalog row can still serve. */
async function referencedMediaKeys(env: Env, excludeId: string): Promise<Set<string>> {
  const result = await env.DB.prepare(`
    SELECT video_key, poster_key, preview_key,
           video_key_ar, poster_key_ar, preview_key_ar
    FROM videos
    WHERE id != ?
  `).bind(excludeId).all<MediaReferenceRow>();
  const keys = new Set<string>();
  for (const row of result.results ?? []) {
    for (const key of [
      row.video_key,
      row.poster_key,
      row.preview_key,
      row.video_key_ar,
      row.poster_key_ar,
      row.preview_key_ar
    ]) {
      if (hasKey(key)) keys.add(key);
    }
    // Arabic posters/previews borrow these English objects when their own
    // locale does not have one. Keep those fallback references explicit.
    if (!hasKey(row.poster_key_ar) && hasKey(row.poster_key)) keys.add(row.poster_key);
    if (!hasKey(row.preview_key_ar) && hasKey(row.preview_key)) keys.add(row.preview_key);
  }
  return keys;
}

async function deleteUnreferencedKeys(
  env: Env,
  candidates: string[],
  excludeId: string
): Promise<void> {
  const unique = [...new Set(candidates)].filter((key) => key.length > 0);
  if (!unique.length) return;
  try {
    const referenced = await referencedMediaKeys(env, excludeId);
    const keys = unique.filter((key) => !referenced.has(key));
    if (keys.length) await env.MEDIA.delete(keys);
  } catch (error) {
    // A reference lookup failure must not turn into deletion of objects that
    // may still be in use. Cleanup remains best-effort.
    console.error('failed to delete replaced media objects', error);
  }
}

async function collectUnreferencedKeys(
  env: Env,
  previous: { en: LocaleState; ar: LocaleState },
  next: { en: LocaleState; ar: LocaleState },
  id: string
): Promise<void> {
  const nextKeys = new Set<string>();
  for (const locale of [next.en, next.ar]) {
    for (const key of [locale.videoKey, locale.posterKey, locale.previewKey]) {
      if (key) nextKeys.add(key);
    }
  }
  // Arabic can borrow the English poster and preview when it has no own key.
  if (!next.ar.posterKey && next.en.posterKey) nextKeys.add(next.en.posterKey);
  if (!next.ar.previewKey && next.en.previewKey) nextKeys.add(next.en.previewKey);

  const stale = new Set<string>();
  for (const locale of [previous.en, previous.ar]) {
    for (const key of [locale.videoKey, locale.posterKey, locale.previewKey]) {
      if (key && !nextKeys.has(key)) stale.add(key);
    }
  }
  await deleteUnreferencedKeys(env, [...stale], id);
}

export async function createVideo(env: Env, input: VideoDraftInput): Promise<AdminVideo> {
  const localeInputs = input.locales ?? {};
  if (!localeInputs.en && !localeInputs.ar) {
    throw new Error('Add an English or Arabic video before saving.');
  }

  const enInput = localeInputs.en;
  const arInput = localeInputs.ar;
  const en = enInput ? await localeStateFromInput(env, enInput, null) : emptyLocaleState();
  const ar = arInput ? await localeStateFromInput(env, arInput, null) : emptyLocaleState();
  const status = input.status ?? 'draft';
  const tags = input.tags ?? [];
  const featured = input.featured ?? false;
  assertPublishable(status, { en, ar });

  const id = crypto.randomUUID();
  const slug = await uniqueSlug(env, slugifyTitle(en.title || ar.title || 'reel'));
  const difficulty: Difficulty = input.difficulty ?? 'basic';
  const now = new Date().toISOString();
  const tagIds = await resolveTagIds(env, tags);
  const publishedAt = status === 'published' ? now : null;

  const statements = [
    env.DB.prepare(INSERT_VIDEO_SQL).bind(
      id,
      slug,
      difficulty,
      en.title,
      en.description,
      en.transcript,
      ar.title,
      ar.description,
      ar.transcript,
      status,
      en.videoKey ?? '',
      en.posterKey,
      en.previewKey,
      ar.videoKey,
      ar.posterKey,
      ar.previewKey,
      en.mimeType,
      en.sizeBytes,
      en.durationSeconds,
      en.width,
      en.height,
      ar.mimeType,
      ar.sizeBytes,
      ar.durationSeconds,
      ar.width,
      ar.height,
      featured ? 1 : 0,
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

  const previous = {
    en: localeStateFromAdmin(existing.locales.en),
    ar: localeStateFromAdmin(existing.locales.ar)
  };
  const next = { en: { ...previous.en }, ar: { ...previous.ar } };
  const localeInputs = input.locales ?? {};

  for (const lang of VIDEO_LANGS) {
    if (!(lang in localeInputs)) continue;
    const raw = localeInputs[lang];
    if (raw === null) {
      next[lang] = emptyLocaleState();
    } else if (raw) {
      next[lang] = await localeStateFromInput(env, raw, existing.locales[lang]);
    }
  }

  const status = input.status ?? existing.status;
  const featured = input.featured ?? existing.featured;
  assertPublishable(status, next);

  const now = new Date().toISOString();
  const difficulty: Difficulty = input.difficulty ?? existing.difficulty;
  const publishedAt =
    status === 'published' ? (existing.publishedAt ?? now) : existing.publishedAt;
  const tags = input.tags;
  const tagIds = tags === undefined ? [] : await resolveTagIds(env, tags);

  const statements = [
    env.DB.prepare(UPDATE_VIDEO_SQL).bind(
      difficulty,
      next.en.title,
      next.en.description,
      next.en.transcript,
      next.ar.title,
      next.ar.description,
      next.ar.transcript,
      status,
      next.en.videoKey ?? '',
      next.en.posterKey,
      next.en.previewKey,
      next.ar.videoKey,
      next.ar.posterKey,
      next.ar.previewKey,
      next.en.mimeType,
      next.en.sizeBytes,
      next.en.durationSeconds,
      next.en.width,
      next.en.height,
      next.ar.mimeType,
      next.ar.sizeBytes,
      next.ar.durationSeconds,
      next.ar.width,
      next.ar.height,
      featured ? 1 : 0,
      now,
      publishedAt,
      id
    )
  ];
  if (tags !== undefined) {
    statements.push(
      env.DB.prepare('DELETE FROM video_tags WHERE video_id = ?').bind(id),
      ...tagIds.map((tagId) =>
        env.DB.prepare('INSERT INTO video_tags (video_id, tag_id) VALUES (?, ?)').bind(id, tagId)
      )
    );
  }
  await env.DB.batch(statements);
  await pruneOrphanTags(env);
  await collectUnreferencedKeys(env, previous, next, id);

  const video = await getAdminVideoById(env, id);
  return video ? { video } : { notFound: true };
}

export async function deleteVideo(env: Env, id: string): Promise<boolean> {
  const video = await getAdminVideoById(env, id);
  if (!video) return false;
  await env.DB.prepare('DELETE FROM videos WHERE id = ?').bind(id).run();
  await pruneOrphanTags(env);
  const keys = VIDEO_LANGS.flatMap((lang) => {
    const locale = video.locales[lang];
    return [locale.videoKey, locale.posterKey, locale.previewKey];
  }).filter((key): key is string => typeof key === 'string' && key.length > 0);
  await deleteUnreferencedKeys(env, keys, id);
  return true;
}
