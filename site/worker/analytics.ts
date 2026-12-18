import type {
  AdminAnalytics,
  AnalyticsBreakdown,
  AnalyticsDailyPoint,
  AnalyticsReel,
  AnalyticsSummary,
  VideoLang
} from '../shared/types';
import type { Env } from './auth';
import { apiError, json } from './http';

const RANGE = '30d' as const;
const CACHE_TTL_MS = 60_000;
const REQUEST_TIMEOUT_MS = 12_000;

interface PostHogQueryResponse {
  results?: unknown[][];
  error?: string | null;
}

interface CacheEntry {
  expiresAt: number;
  value: AdminAnalytics;
}


// Local development traffic must not inflate the studio's audience numbers.
const PRODUCTION_TRAFFIC = `
  coalesce(toString(properties.$host), '') NOT LIKE 'localhost%'
  AND coalesce(toString(properties.$host), '') NOT LIKE '127.0.0.1%'
`;

const cache = new Map<string, CacheEntry>();

const SUMMARY_QUERY = `
SELECT
  countIf(event = '$pageview') AS pageviews,
  uniqExactIf(distinct_id, event = '$pageview') AS visitors,
  countIf(event = 'reel_play') AS plays,
  countIf(event = 'reel_like') AS likes,
  countIf(event IN ('reel_share', 'reel_copy_link')) AS shares
FROM events
WHERE timestamp >= now() - interval 30 day
  AND ${PRODUCTION_TRAFFIC}
`;

const DAILY_QUERY = `
SELECT
  toDate(timestamp) AS day,
  countIf(event = '$pageview') AS pageviews,
  uniqExactIf(distinct_id, event = '$pageview') AS visitors,
  countIf(event = 'reel_play') AS plays
FROM events
WHERE timestamp >= now() - interval 14 day
  AND ${PRODUCTION_TRAFFIC}
GROUP BY day
ORDER BY day
`;

const TOP_REELS_QUERY = `
SELECT
  toString(properties.reel_slug) AS slug,
  toString(properties.reel_title) AS title,
  count() AS plays,
  uniqExact(distinct_id) AS viewers,
  coalesce(nullIf(toString(properties.language), ''), 'en') AS language
FROM events
WHERE event = 'reel_play' AND timestamp >= now() - interval 30 day
  AND ${PRODUCTION_TRAFFIC}
GROUP BY slug, title, language
ORDER BY plays DESC
LIMIT 8
`;

const SOURCES_QUERY = `
SELECT
  coalesce(nullIf(toString(properties.$referring_domain), ''), 'Direct') AS source,
  count() AS pageviews
FROM events
WHERE event = '$pageview' AND timestamp >= now() - interval 30 day
  AND ${PRODUCTION_TRAFFIC}
GROUP BY source
ORDER BY pageviews DESC
LIMIT 6
`;

const COUNTRIES_QUERY = `
SELECT
  coalesce(nullIf(toString(properties.$geoip_country_name), ''), 'Unknown') AS country,
  uniqExact(distinct_id) AS visitors
FROM events
WHERE event = '$pageview' AND timestamp >= now() - interval 30 day
  AND ${PRODUCTION_TRAFFIC}
GROUP BY country
ORDER BY visitors DESC
LIMIT 6
`;

const SEARCHES_QUERY = `
SELECT
  toString(properties.query) AS query,
  count() AS searches
FROM events
WHERE event = 'library_search' AND timestamp >= now() - interval 30 day
  AND ${PRODUCTION_TRAFFIC}
GROUP BY query
ORDER BY searches DESC
LIMIT 6
`;

function numberValue(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function textValue(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function emptySummary(): AnalyticsSummary {
  return { pageviews: 0, visitors: 0, plays: 0, likes: 0, shares: 0 };
}

function emptyAnalytics(configured: boolean): AdminAnalytics {
  return {
    configured,
    range: RANGE,
    generatedAt: new Date().toISOString(),
    summary: emptySummary(),
    daily: [],
    topReels: [],
    sources: [],
    countries: [],
    searches: []
  };
}

async function query(env: Env, sql: string): Promise<unknown[][]> {
  const apiKey = env.POSTHOG_PERSONAL_API_KEY;
  const projectId = env.POSTHOG_PROJECT_ID;
  if (!apiKey || !projectId) throw new Error('PostHog is not configured.');
  const host = (env.POSTHOG_API_HOST ?? 'https://us.posthog.com').replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${host}/api/projects/${encodeURIComponent(projectId)}/query/`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        query: { kind: 'HogQLQuery', query: sql },
        // Query API results can otherwise stay cached for up to an hour; the
        // studio analytics panel should reflect fresh events on refresh.
        refresh: 'force_blocking'
      }),
      signal: controller.signal
    });
    const payload = (await response.json().catch(() => null)) as PostHogQueryResponse | null;
    if (!response.ok) {
      throw new Error(payload?.error || `PostHog query failed (${response.status}).`);
    }
    if (payload?.error) throw new Error(payload.error);
    if (!Array.isArray(payload?.results)) throw new Error('PostHog returned an unexpected response.');
    return payload.results;
  } finally {
    clearTimeout(timer);
  }
}

function parseSummary(rows: unknown[][]): AnalyticsSummary {
  const row = rows[0] ?? [];
  return {
    pageviews: numberValue(row[0]),
    visitors: numberValue(row[1]),
    plays: numberValue(row[2]),
    likes: numberValue(row[3]),
    shares: numberValue(row[4])
  };
}

function parseDaily(rows: unknown[][]): AnalyticsDailyPoint[] {
  return rows
    .map((row) => ({
      day: textValue(row[0]),
      pageviews: numberValue(row[1]),
      visitors: numberValue(row[2]),
      plays: numberValue(row[3])
    }))
    .filter((point) => point.day.length > 0);
}

function parseReels(rows: unknown[][]): AnalyticsReel[] {
  return rows
    .map((row) => {
      const slug = textValue(row[0]);
      const language: VideoLang = textValue(row[4]) === 'ar' ? 'ar' : 'en';
      return {
        slug,
        title: textValue(row[1], slug),
        plays: numberValue(row[2]),
        viewers: numberValue(row[3]),
        // Events written before language tracking was added remain English.
        language
      };
    })
    .filter((reel) => reel.slug.length > 0);
}

function parseBreakdown(rows: unknown[][]): AnalyticsBreakdown[] {
  return rows
    .map((row) => ({ label: textValue(row[0], 'Unknown'), value: numberValue(row[1]) }))
    .filter((row) => row.label.length > 0);
}

function parseSearches(rows: unknown[][]): { query: string; searches: number }[] {
  return rows
    .map((row) => ({ query: textValue(row[0]), searches: numberValue(row[1]) }))
    .filter((row) => row.query.length > 0);
}

export async function handleAdminAnalytics(env: Env, force = false): Promise<Response> {
  const configured = Boolean(env.POSTHOG_PERSONAL_API_KEY && env.POSTHOG_PROJECT_ID);
  if (!configured) return json({ analytics: emptyAnalytics(false) });

  const cacheKey = `${env.POSTHOG_PROJECT_ID}:${RANGE}`;
  const cached = cache.get(cacheKey);
  if (!force && cached && cached.expiresAt > Date.now()) {
    return json({ analytics: cached.value });
  }

  try {
    const [summaryRows, dailyRows, reelRows, sourceRows, countryRows, searchRows] = await Promise.all([
      query(env, SUMMARY_QUERY),
      query(env, DAILY_QUERY),
      query(env, TOP_REELS_QUERY),
      query(env, SOURCES_QUERY),
      query(env, COUNTRIES_QUERY),
      query(env, SEARCHES_QUERY)
    ]);

    const analytics: AdminAnalytics = {
      configured: true,
      range: RANGE,
      generatedAt: new Date().toISOString(),
      summary: parseSummary(summaryRows),
      daily: parseDaily(dailyRows),
      topReels: parseReels(reelRows),
      sources: parseBreakdown(sourceRows).map((source) =>
        source.label === '$direct' ? { ...source, label: 'Direct' } : source
      ),
      countries: parseBreakdown(countryRows),
      searches: parseSearches(searchRows)
    };

    cache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, value: analytics });
    return json({ analytics });
  } catch (error) {
    console.error('PostHog analytics query failed:', error instanceof Error ? error.message : error);
    return apiError(502, 'posthog_unavailable', 'PostHog analytics could not be loaded right now.');
  }
}
