import { useMemo } from 'react';
import {
  ArrowUpRight,
  Eye,
  Heart,
  Loader2,
  PlayCircle,
  RefreshCw,
  Users
} from 'lucide-react';
import type { AdminAnalytics, AdminVideo, AnalyticsReel, VideoLang } from '../../shared/types';
import { localePath } from '../../shared/locales';
import { formatCount } from '../lib/format';

interface AnalyticsPanelProps {
  analytics: AdminAnalytics | null;
  videos: AdminVideo[] | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

interface ChartDay {
  key: string;
  label: string;
  pageviews: number;
  plays: number;
}

function lastFourteenDays(analytics: AdminAnalytics | null): ChartDay[] {
  const byDay = new Map((analytics?.daily ?? []).map((point) => [point.day, point]));
  const today = new Date();
  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (13 - index))
    );
    const key = date.toISOString().slice(0, 10);
    const point = byDay.get(key);
    return {
      key,
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      pageviews: point?.pageviews ?? 0,
      plays: point?.plays ?? 0
    };
  });
}

function EmptyRow({ children }: { children: string }) {
  return <p className="analytics-empty">{children}</p>;
}

function reelLanguage(reel: AnalyticsReel, videos: AdminVideo[] | null): VideoLang {
  const recorded: VideoLang = reel.language === 'ar' ? 'ar' : 'en';
  const video = videos?.find((item) => item.slug === reel.slug);
  if (!video || video.locales[recorded].complete) return recorded;
  if (video.locales.en.complete) return 'en';
  if (video.locales.ar.complete) return 'ar';
  return recorded;
}

export function AnalyticsPanel({ analytics, videos, loading, error, onRefresh }: AnalyticsPanelProps) {
  const days = useMemo(() => lastFourteenDays(analytics), [analytics]);
  const maxDay = Math.max(1, ...days.map((day) => Math.max(day.pageviews, day.plays)));
  const summary = analytics?.summary;
  const configured = analytics?.configured ?? true;
  const updatedLabel = analytics?.generatedAt
    ? new Date(analytics.generatedAt).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      })
    : null;

  return (
    <section className="analytics-panel" aria-labelledby="analytics-title">
      <div className="analytics-panel__head">
        <div>
          <p className="eyebrow">Audience</p>
          <h2 id="analytics-title">Analytics</h2>
          <p className="analytics-panel__sub">
            PostHog · last 30 days
            {updatedLabel ? ` · updated ${updatedLabel}` : ''}
          </p>
        </div>
        <div className="analytics-panel__actions">
          <span className={`analytics-status${configured && !error ? ' is-live' : ''}`}>
            <i aria-hidden="true" />
            {error ? 'Unavailable' : configured ? 'PostHog live' : 'Not configured'}
          </span>
          <button
            type="button"
            className="icon-button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh analytics"
            title="Refresh analytics"
          >
            <RefreshCw size={15} className={loading ? 'spin' : undefined} />
          </button>
        </div>
      </div>

      {error ? (
        <div className="analytics-state">
          <p>Analytics could not be loaded.</p>
          <span>{error}</span>
          <button type="button" className="text-button" onClick={onRefresh}>
            Try again
          </button>
        </div>
      ) : !configured ? (
        <div className="analytics-state">
          <p>PostHog is not connected yet.</p>
          <span>
            Add the PostHog project key to the Worker secrets to load audience data here.
          </span>
        </div>
      ) : loading && !analytics ? (
        <div className="analytics-state analytics-state--loading">
          <Loader2 size={18} className="spin" aria-hidden="true" />
          <span>Loading PostHog data…</span>
        </div>
      ) : (
        <>
          <div className="analytics-kpis">
            <article className="analytics-kpi">
              <span className="analytics-kpi__icon">
                <Eye size={15} aria-hidden="true" />
              </span>
              <p>Pageviews</p>
              <strong>{formatCount(summary?.pageviews ?? 0)}</strong>
              <small>Public library and reels</small>
            </article>
            <article className="analytics-kpi">
              <span className="analytics-kpi__icon">
                <Users size={15} aria-hidden="true" />
              </span>
              <p>Visitors</p>
              <strong>{formatCount(summary?.visitors ?? 0)}</strong>
              <small>Unique people</small>
            </article>
            <article className="analytics-kpi">
              <span className="analytics-kpi__icon">
                <PlayCircle size={15} aria-hidden="true" />
              </span>
              <p>Reel plays</p>
              <strong>{formatCount(summary?.plays ?? 0)}</strong>
              <small>Video starts</small>
            </article>
            <article className="analytics-kpi">
              <span className="analytics-kpi__icon">
                <Heart size={15} aria-hidden="true" />
              </span>
              <p>Engagement</p>
              <strong>{formatCount((summary?.likes ?? 0) + (summary?.shares ?? 0))}</strong>
              <small>
                {formatCount(summary?.likes ?? 0)} likes · {formatCount(summary?.shares ?? 0)} shares
              </small>
            </article>
          </div>

          {(summary?.pageviews ?? 0) === 0 && (
            <p className="analytics-notice">
              PostHog is connected. The first visits and reel plays will appear here as people
              use the library.
            </p>
          )}

          <div className="analytics-grid">
            <article className="analytics-card analytics-card--chart">
              <div className="analytics-card__head">
                <div>
                  <h3>Last 14 days</h3>
                  <p>Pageviews and reel plays</p>
                </div>
                <div className="analytics-legend" aria-hidden="true">
                  <span className="analytics-legend__views">Pageviews</span>
                  <span className="analytics-legend__plays">Plays</span>
                </div>
              </div>
              <div
                className="analytics-chart"
                role="img"
                aria-label="Daily pageviews and reel plays for the last 14 days"
              >
                {days.map((day, index) => (
                  <div className="analytics-chart__day" key={day.key}>
                    <div className="analytics-chart__columns">
                      <span
                        className="analytics-chart__bar analytics-chart__bar--views"
                        style={{ height: `${Math.max(0, (day.pageviews / maxDay) * 100)}%` }}
                        title={`${day.label}: ${formatCount(day.pageviews)} pageviews`}
                      />
                      <span
                        className="analytics-chart__bar analytics-chart__bar--plays"
                        style={{ height: `${Math.max(0, (day.plays / maxDay) * 100)}%` }}
                        title={`${day.label}: ${formatCount(day.plays)} plays`}
                      />
                    </div>
                    <span className="analytics-chart__label">
                      {index % 3 === 0 || index === days.length - 1 ? day.label : ''}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            <article className="analytics-card">
              <div className="analytics-card__head">
                <div>
                  <h3>Top reels</h3>
                  <p>By play events</p>
                </div>
              </div>
              {analytics?.topReels.length ? (
                <div className="analytics-reels">
                  <div className="analytics-reels__head" aria-hidden="true">
                    <span>Reel</span>
                    <span>Plays</span>
                    <span>Viewers</span>
                  </div>
                  {analytics.topReels.map((reel) => {
                    const language = reelLanguage(reel, videos);
                    return (
                      <a
                        key={`${reel.slug}-${reel.language ?? 'legacy'}-${language}-${reel.title}`}
                        className="analytics-reel"
                        href={localePath(language, `/watch/${reel.slug}`)}
                        target="_blank"
                        rel="noreferrer"
                        lang={language}
                      >
                        <span className="analytics-reel__title">
                          {reel.title}
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </span>
                        <span>{formatCount(reel.plays)}</span>
                        <span>{formatCount(reel.viewers)}</span>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <EmptyRow>No reel plays recorded yet.</EmptyRow>
              )}
            </article>
          </div>

          <div className="analytics-grid analytics-grid--three">
            <article className="analytics-card">
              <div className="analytics-card__head">
                <div>
                  <h3>Traffic sources</h3>
                  <p>Pageviews by referrer</p>
                </div>
              </div>
              {analytics?.sources.length ? (
                <div className="analytics-list">
                  {analytics.sources.map((source) => (
                    <div className="analytics-list__row" key={source.label}>
                      <span>{source.label}</span>
                      <strong>{formatCount(source.value)}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyRow>No referrer data yet.</EmptyRow>
              )}
            </article>

            <article className="analytics-card">
              <div className="analytics-card__head">
                <div>
                  <h3>Countries</h3>
                  <p>Visitors by location</p>
                </div>
              </div>
              {analytics?.countries.length ? (
                <div className="analytics-list">
                  {analytics.countries.map((country) => (
                    <div className="analytics-list__row" key={country.label}>
                      <span>{country.label}</span>
                      <strong>{formatCount(country.value)}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyRow>No location data yet.</EmptyRow>
              )}
            </article>

            <article className="analytics-card">
              <div className="analytics-card__head">
                <div>
                  <h3>Search terms</h3>
                  <p>What people look for</p>
                </div>
              </div>
              {analytics?.searches.length ? (
                <div className="analytics-list">
                  {analytics.searches.map((term) => (
                    <div className="analytics-list__row" key={term.query}>
                      <span>{term.query}</span>
                      <strong>{formatCount(term.searches)}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyRow>No searches yet.</EmptyRow>
              )}
            </article>
          </div>

          <p className="analytics-panel__foot">
            Anonymous event data from PostHog. Refreshes are cached for up to one minute.
          </p>
        </>
      )}
    </section>
  );
}
