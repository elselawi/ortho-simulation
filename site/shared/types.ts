export type VideoStatus = 'draft' | 'published';

export type SortKey = 'curated' | 'newest' | 'views' | 'title';

export interface PublicVideo {
  id: string;
  slug: string;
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
}

export interface AdminVideo extends PublicVideo {
  status: VideoStatus;
  videoKey: string;
  posterKey: string | null;
  previewKey: string | null;
  mimeType: string;
  sizeBytes: number;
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

export interface VideoDraftPayload {
  title: string;
  description: string;
  tags: string[];
  transcript: string;
  status: VideoStatus;
  featured: boolean;
  videoKey: string;
  posterKey: string | null;
  previewKey?: string | null;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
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
