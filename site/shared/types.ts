export type VideoStatus = 'draft' | 'published';

export type SortKey = 'curated' | 'newest' | 'views' | 'title' | 'difficulty';

export type VideoLang = 'en' | 'ar';

export const VIDEO_LANGS: readonly VideoLang[] = ['en', 'ar'];

export const DIFFICULTIES = ['basic', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  basic: 'Basic',
  medium: 'Medium',
  hard: 'Advanced'
};

export function isDifficulty(value: unknown): value is Difficulty {
  return value === 'basic' || value === 'medium' || value === 'hard';
}

export interface PublicVideo {
  id: string;
  slug: string;
  /** Language of the localized content served in this response. */
  lang: VideoLang;
  difficulty: Difficulty;
  title: string;
  description: string;
  tags: string[];
  durationSeconds: number;
  transcript: string;
  width: number;
  height: number;
  featured: boolean;
  views: number;
  likes: number;
  createdAt: string;
  publishedAt: string | null;
  updatedAt: string;
  /** Cache-busting version used on media URLs. */
  mediaVersion: number;
  videoUrl: string;
  posterUrl: string | null;
  previewUrl: string | null;
  /** Every language that has a complete published variant for this case. */
  languages: VideoLang[];
}

export interface AdminVideoLocale {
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
  /** True when the locale has both a title and a playable video object. */
  complete: boolean;
  videoUrl: string | null;
  posterUrl: string | null;
  previewUrl: string | null;
}

export interface AdminVideo {
  id: string;
  slug: string;
  difficulty: Difficulty;
  tags: string[];
  status: VideoStatus;
  featured: boolean;
  views: number;
  likes: number;
  createdAt: string;
  publishedAt: string | null;
  updatedAt: string;
  mediaVersion: number;
  locales: Record<VideoLang, AdminVideoLocale>;
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

export interface VideosResponse {
  videos: PublicVideo[];
}

export interface AdminVideosResponse {
  videos: AdminVideo[];
}

export interface TagsResponse {
  tags: TagSummary[];
}

export interface AdminSession {
  authenticated: boolean;
  username?: string;
}

export interface AdminStats {
  total: number;
  published: number;
  drafts: number;
  views: number;
  likes: number;
  mediaBytes: number;
}

export interface StatsResponse {
  stats: AdminStats;
}

export interface ApiErrorBody {
  error: string;
  message?: string;
}

export interface UploadedMedia {
  key: string;
  size: number;
  contentType: string;
}

/** One language variant of a case, as sent by the studio. */
export interface VideoLocaleDraft {
  title: string;
  description: string;
  transcript: string;
  videoKey: string;
  posterKey: string | null;
  previewKey?: string | null;
  durationSeconds: number;
  width: number;
  height: number;
}

export interface VideoDraftPayload {
  /** Create defaults these fields; update preserves fields that are omitted. */
  difficulty?: Difficulty;
  tags?: string[];
  status?: VideoStatus;
  featured?: boolean;
  /**
   * A locale entry describes that language's media and text. `null` removes the
   * variant; an omitted key leaves the existing variant untouched on update.
   */
  locales?: Partial<Record<VideoLang, VideoLocaleDraft | null>>;
}

export const LIMITS = {
  title: 120,
  description: 2000,
  transcript: 20_000,
  tags: 8,
  tagLength: 32,
  minPassword: 8,
  videoBytes: 100 * 1024 * 1024,
  posterBytes: 8 * 1024 * 1024
} as const;

export const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'] as const;
export const POSTER_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;


export interface AnalyticsSummary {
  pageviews: number;
  visitors: number;
  plays: number;
  likes: number;
  shares: number;
}

export interface AnalyticsDailyPoint {
  day: string;
  pageviews: number;
  visitors: number;
  plays: number;
}

export interface AnalyticsReel {
  slug: string;
  title: string;
  plays: number;
  viewers: number;
  language: VideoLang;
}

export interface AnalyticsBreakdown {
  label: string;
  value: number;
}

export interface AdminAnalytics {
  configured: boolean;
  range: '30d';
  generatedAt: string;
  summary: AnalyticsSummary;
  daily: AnalyticsDailyPoint[];
  topReels: AnalyticsReel[];
  sources: AnalyticsBreakdown[];
  countries: AnalyticsBreakdown[];
  searches: { query: string; searches: number }[];
}
