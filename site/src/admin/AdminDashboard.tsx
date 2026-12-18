import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Film,
  HardDrive,
  Heart,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AdminAnalytics, AdminStats, AdminVideo, VideoDraftPayload, VideoStatus } from '../../shared/types';
import { DIFFICULTY_LABELS } from '../../shared/types';
import {
  ApiError,
  adminDeleteVideo,
  adminFetchAnalytics,
  adminFetchStats,
  adminFetchVideos,
  adminUpdateVideo
} from '../lib/api';
import { formatBytes, formatCount, formatDate, formatDuration } from '../lib/format';
import { useDocumentTitle } from '../lib/hooks';
import { useToast } from '../components/Toast';
import { BRAND } from '../../shared/brand';
import { localePath } from '../../shared/locales';
import { BrandLink } from '../components/Brand';
import { Dialog } from '../components/Dialog';
import { AnalyticsPanel } from './AnalyticsPanel';
import { VideoEditor } from './VideoEditor';

type StatusFilter = 'all' | VideoStatus;
type EditorTarget = AdminVideo | 'new' | null;

interface AdminDashboardProps {
  username: string;
  onSignOut: () => void;
  onUnauthorized: () => void;
}

function payloadFromVideo(
  video: AdminVideo,
  patch: { status?: VideoStatus; featured?: boolean }
): VideoDraftPayload {
  return {
    difficulty: video.difficulty,
    tags: video.tags,
    status: patch.status ?? video.status,
    featured: patch.featured ?? video.featured,
    // Shared quick actions must not remove or rewrite either language variant.
    locales: {}
  };
}

function displayTitle(video: AdminVideo): string {
  return video.locales.en.title || video.locales.ar.title || 'Untitled reel';
}

function publicPathForVideo(video: AdminVideo): string {
  const lang = video.locales.en.complete ? 'en' : video.locales.ar.complete ? 'ar' : 'en';
  return localePath(lang, `/watch/${video.slug}`);
}

function displayDescription(video: AdminVideo): string {
  return video.locales.en.description || video.locales.ar.description;
}

function posterFor(video: AdminVideo): string | null {
  return video.locales.en.posterUrl ?? video.locales.ar.posterUrl;
}

function durationFor(video: AdminVideo): number {
  return video.locales.en.durationSeconds || video.locales.ar.durationSeconds;
}

function sizeFor(video: AdminVideo): number {
  return (
    video.locales.en.sizeBytes +
    video.locales.ar.sizeBytes
  );
}

export function AdminDashboard({ username, onSignOut, onUnauthorized }: AdminDashboardProps) {
  useDocumentTitle(`Studio — ${BRAND.name}`);
  const { toast } = useToast();
  const [videos, setVideos] = useState<AdminVideo[] | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState<EditorTarget>(null);
  const [deleting, setDeleting] = useState<AdminVideo | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [library, nextStats] = await Promise.all([adminFetchVideos(), adminFetchStats()]);
      setVideos(library);
      setStats(nextStats);
      setError(null);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        onUnauthorized();
        return;
      }
      setError(caught instanceof Error ? caught.message : 'The studio could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadAnalytics = useCallback(async (force = false) => {
    setAnalyticsLoading(true);
    try {
      const next = await adminFetchAnalytics(force);
      setAnalytics(next);
      setAnalyticsError(null);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        onUnauthorized();
        return;
      }
      setAnalyticsError(caught instanceof Error ? caught.message : 'Analytics could not be loaded.');
    } finally {
      setAnalyticsLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void loadAnalytics(false);
  }, [loadAnalytics]);

  const knownTags = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const video of videos ?? []) {
      for (const tag of video.tags) {
        const key = tag.toLowerCase();
        const existing = counts.get(key);
        if (existing) existing.count += 1;
        else counts.set(key, { name: tag, count: 1 });
      }
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).map((entry) => entry.name);
  }, [videos]);

  const counts = useMemo(() => {
    const library = videos ?? [];
    return {
      all: library.length,
      published: library.filter((video) => video.status === 'published').length,
      draft: library.filter((video) => video.status === 'draft').length
    };
  }, [videos]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (videos ?? []).filter((video) => {
      if (statusFilter !== 'all' && video.status !== statusFilter) return false;
      if (!term) return true;
      return (
        video.locales.en.title.toLowerCase().includes(term) ||
        video.locales.ar.title.toLowerCase().includes(term) ||
        video.locales.en.description.toLowerCase().includes(term) ||
        video.locales.ar.description.toLowerCase().includes(term) ||
        DIFFICULTY_LABELS[video.difficulty].toLowerCase().includes(term) ||
        video.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }, [videos, statusFilter, search]);

  const applyPatch = async (
    video: AdminVideo,
    patch: { status?: VideoStatus; featured?: boolean }
  ) => {
    if (busyId) return;
    setBusyId(video.id);
    try {
      const saved = await adminUpdateVideo(video.id, payloadFromVideo(video, patch));
      setVideos((current) =>
        current ? current.map((item) => (item.id === saved.id ? saved : item)) : current
      );
      setStats(await adminFetchStats());
      if (patch.status === 'published') toast('Reel published to the library.', 'success');
      else if (patch.status === 'draft') toast('Reel moved to drafts.', 'success');
      else if (patch.featured) toast('Reel featured.', 'success');
      else if (patch.featured === false) toast('Reel removed from featured.', 'success');
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        onUnauthorized();
        return;
      }
      toast(caught instanceof Error ? caught.message : 'That change could not be saved.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const copyLink = async (video: AdminVideo) => {
    const url = `${window.location.origin}${publicPathForVideo(video)}`;
    try {
      await navigator.clipboard.writeText(url);
      toast('Public link copied.', 'success');
    } catch {
      toast('Could not access the clipboard.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    try {
      await adminDeleteVideo(deleting.id);
      setVideos((current) => (current ? current.filter((video) => video.id !== deleting.id) : current));
      setDeleting(null);
      setStats(await adminFetchStats());
      toast('Reel deleted from the library and storage.', 'success');
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        onUnauthorized();
        return;
      }
      toast(caught instanceof Error ? caught.message : 'The reel could not be deleted.', 'error');
    } finally {
      setDeleteBusy(false);
    }
  };

  const statCards = [
    {
      label: 'Reels in library',
      value: stats ? String(stats.total).padStart(2, '0') : '—',
      note: stats ? `${stats.published} published · ${stats.drafts} draft` : 'Loading',
      Icon: Film
    },
    {
      label: 'Total views',
      value: stats ? formatCount(stats.views) : '—',
      note: stats ? `${formatCount(stats.likes)} ${stats.likes === 1 ? 'like' : 'likes'}` : 'Loading',
      Icon: Eye
    },
    {
      label: 'Drafts',
      value: stats ? String(stats.drafts).padStart(2, '0') : '—',
      note: 'Private until published',
      Icon: Pencil
    },
    {
      label: 'R2 media',
      value: stats ? formatBytes(stats.mediaBytes) : '—',
      note: 'Both languages',
      Icon: HardDrive
    }
  ];

  return (
    <div className="admin-page">
      <header className="admin-bar">
        <div className="admin-bar__left">
          <BrandLink compact />
          <span className="admin-bar__divider" aria-hidden="true" />
          <span className="admin-bar__badge">Studio</span>
        </div>
        <div className="admin-bar__right">
          <a href="/" target="_blank" rel="noreferrer" className="admin-bar__view">
            <ExternalLink size={14} aria-hidden="true" />
            View site
          </a>
          <span className="admin-user">
            <span className="admin-user__avatar" aria-hidden="true">
              {username.slice(0, 1).toUpperCase()}
            </span>
            <span className="admin-user__name">{username}</span>
          </span>
          <button type="button" className="icon-button" onClick={onSignOut} aria-label="Sign out" title="Sign out">
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <main className="admin-main">
        <section className="admin-hero">
          <div>
            <p className="eyebrow">Publishing desk</p>
            <h1 className="admin-title">
              Studio<span>.</span>
            </h1>
            <p>
              Add a case with its English and Arabic videos, write both case notes and transcripts,
              tag the procedure. Each completed language appears in that language's library and
              vertical feed immediately.
            </p>
          </div>
          <div className="admin-hero__actions">
            <button type="button" className="button button--mint button--large" onClick={() => setEditor('new')}>
              <UploadCloud size={17} aria-hidden="true" />
              Upload a reel
            </button>
            <span className="admin-hero__hint">
              <Check size={13} aria-hidden="true" />
              Cloudflare R2 · D1 catalog
            </span>
          </div>
        </section>

        <section className="stat-grid" aria-label="Library statistics">
          {statCards.map(({ label, value, note, Icon }) => (
            <article key={label} className="stat-card">
              <span className="stat-card__icon">
                <Icon size={17} aria-hidden="true" />
              </span>
              <p>{label}</p>
              <strong>{value}</strong>
              <small>{note}</small>
            </article>
          ))}
        </section>

        <AnalyticsPanel
          analytics={analytics}
          videos={videos}
          loading={analyticsLoading}
          error={analyticsError}
          onRefresh={() => void loadAnalytics(true)}
        />

        <section className="admin-library">
          <div className="admin-library__head">
            <div>
              <p className="eyebrow">The catalog</p>
              <h2>Library</h2>
            </div>
            <div className="admin-library__tools">
              <div className="admin-search">
                <Search size={15} aria-hidden="true" />
                <label htmlFor="admin-search" className="sr-only">
                  Search reels
                </label>
                <input
                  id="admin-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search reels, tags…"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
                    <X size={14} />
                  </button>
                )}
              </div>
              <button type="button" className="icon-button" onClick={() => void load()} aria-label="Refresh library" title="Refresh">
                <RefreshCw size={16} className={loading ? 'spin' : undefined} />
              </button>
            </div>
          </div>

          <div className="admin-tabs" role="tablist" aria-label="Filter by status">
            {(
              [
                ['all', 'All reels', counts.all],
                ['published', 'Published', counts.published],
                ['draft', 'Drafts', counts.draft]
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={statusFilter === key}
                className={statusFilter === key ? 'is-active' : ''}
                onClick={() => setStatusFilter(key)}
              >
                {label}
                <span>{count}</span>
              </button>
            ))}
          </div>

          {error ? (
            <div className="admin-empty">
              <p className="eyebrow">Lost the thread</p>
              <h3>The catalog did not load.</h3>
              <p>{error}</p>
              <button type="button" className="button button--mint" onClick={() => void load()}>
                <RefreshCw size={15} aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : loading && !videos ? (
            <div className="admin-list" aria-hidden="true">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="admin-row admin-row--skeleton">
                  <div className="admin-row__skeleton-poster" />
                  <div className="admin-row__skeleton-copy">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">
              <span className="admin-empty__icon">
                <Film size={22} aria-hidden="true" />
              </span>
              <p className="eyebrow">{search || statusFilter !== 'all' ? 'No matches' : 'The first cut'}</p>
              <h3>
                {search || statusFilter !== 'all'
                  ? 'No reel fits this view.'
                  : 'Your studio is ready for its first reel.'}
              </h3>
              <p>
                {search || statusFilter !== 'all'
                  ? 'Try a different search or switch back to all reels.'
                  : 'Upload a vertical video, add the case note and publish it to the library.'}
              </p>
              {search || statusFilter !== 'all' ? (
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <button type="button" className="button button--mint" onClick={() => setEditor('new')}>
                  <Plus size={15} aria-hidden="true" />
                  Upload the first reel
                </button>
              )}
            </div>
          ) : (
            <div className="admin-list">
              {filtered.map((video) => {
                const isBusy = busyId === video.id;
                const title = displayTitle(video);
                const description = displayDescription(video);
                const poster = posterFor(video);
                const arabicTitle = video.locales.ar.title;
                return (
                  <article key={video.id} className={`admin-row ${isBusy ? 'is-busy' : ''}`.trim()}>
                    <div className="admin-row__reel">
                      <a
                        href={publicPathForVideo(video)}
                        target="_blank"
                        rel="noreferrer"
                        className="admin-row__poster"
                        aria-label={`Open ${title}`}
                      >
                        {poster ? <img src={poster} alt="" loading="lazy" /> : <span>{title.slice(0, 1)}</span>}
                      </a>
                      <div className="admin-row__copy">
                        <div className="admin-row__titleline">
                          <a href={publicPathForVideo(video)} target="_blank" rel="noreferrer">
                            <h3>{title}</h3>
                          </a>
                          <span className={`difficulty-badge difficulty-badge--${video.difficulty}`}>
                            {DIFFICULTY_LABELS[video.difficulty]}
                          </span>
                          <span className="admin-row__langs">
                            <span className={`lang-pill ${video.locales.en.complete ? 'is-on' : ''}`.trim()}>EN</span>
                            <span className={`lang-pill ${video.locales.ar.complete ? 'is-on' : ''}`.trim()}>AR</span>
                          </span>
                          {video.featured && (
                            <span className="featured-pill">
                              <Sparkles size={11} aria-hidden="true" />
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="admin-row__tags">
                          {video.tags.slice(0, 5).map((tag) => (
                            <span key={tag} className="tag tag--tiny">
                              {tag}
                            </span>
                          ))}
                          {video.tags.length > 5 && <span className="tag tag--tiny tag--ghost">+{video.tags.length - 5}</span>}
                        </div>
                        {video.locales.en.title && arabicTitle && (
                          <p className="admin-row__title-alt" lang="ar" dir="rtl">
                            {arabicTitle}
                          </p>
                        )}
                        <p className="admin-row__description">{description || 'No case note yet.'}</p>
                        <p className="admin-row__meta">
                          {formatDuration(durationFor(video))} <i>·</i> {formatBytes(sizeFor(video))} <i>·</i>{' '}
                          {formatDate(video.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="admin-row__status">
                      <span className={`status-pill status-pill--${video.status}`}>
                        {video.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                      <small>
                        {video.status === 'published'
                          ? formatDate(video.publishedAt)
                          : 'Not in the library'}
                      </small>
                    </div>

                    <div className="admin-row__metrics">
                      <span title="Views">
                        <Eye size={14} aria-hidden="true" />
                        {formatCount(video.views)}
                      </span>
                      <span title="Likes">
                        <Heart size={14} aria-hidden="true" />
                        {formatCount(video.likes)}
                      </span>
                    </div>

                    <div className="admin-row__actions">
                      <button
                        type="button"
                        className="button button--subtle button--compact"
                        onClick={() => setEditor(video)}
                        disabled={isBusy}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <div className="admin-row__icons">
                        <button
                          type="button"
                          className={`icon-button ${video.featured ? 'is-on' : ''}`.trim()}
                          onClick={() => void applyPatch(video, { featured: !video.featured })}
                          aria-label={video.featured ? 'Remove from featured' : 'Feature this reel'}
                          title={video.featured ? 'Remove from featured' : 'Feature this reel'}
                          disabled={isBusy}
                        >
                          <Star size={16} fill={video.featured ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => void copyLink(video)}
                          aria-label="Copy public link"
                          title="Copy public link"
                          disabled={isBusy}
                        >
                          <Link2 size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() =>
                            void applyPatch(video, {
                              status: video.status === 'published' ? 'draft' : 'published'
                            })
                          }
                          aria-label={video.status === 'published' ? 'Move to drafts' : 'Publish reel'}
                          title={video.status === 'published' ? 'Move to drafts' : 'Publish reel'}
                          disabled={isBusy}
                        >
                          {isBusy ? (
                            <Loader2 size={16} className="spin" />
                          ) : video.status === 'published' ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button--danger"
                          onClick={() => setDeleting(video)}
                          aria-label={`Delete ${title}`}
                          title="Delete reel"
                          disabled={isBusy}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="admin-footer">
          <span>© {new Date().getFullYear()} {BRAND.name} Studio</span>
          <span>Media served from Cloudflare R2 · Catalog in D1</span>
          <Link to="/">View the public library</Link>
        </footer>
      </main>

      {editor !== null && (
        <VideoEditor
          video={editor === 'new' ? null : editor}
          knownTags={knownTags}
          onClose={() => setEditor(null)}
          onSaved={(saved) => {
            const wasEditing = editor !== 'new';
            setEditor(null);
            toast(
              wasEditing
                ? 'Changes saved to the reel.'
                : saved.status === 'published'
                  ? 'Reel published to the library.'
                  : 'Draft saved to the studio.',
              'success'
            );
            void load();
          }}
        />
      )}

      <Dialog
        open={deleting !== null}
        onClose={() => {
          if (!deleteBusy) setDeleting(null);
        }}
        label="Delete reel"
        className="confirm-dialog-wrap"
      >
        <div className="confirm-dialog">
          <span className="confirm-dialog__icon">
            <Trash2 size={22} aria-hidden="true" />
          </span>
          <p className="eyebrow">Permanent action</p>
          <h2>Delete “{deleting ? displayTitle(deleting) : ''}”?</h2>
          <p>
            This removes the case from both language libraries and permanently deletes the English
            and Arabic videos and posters from Cloudflare R2. It cannot be undone.
          </p>
          <div className="confirm-dialog__actions">
            <button
              type="button"
              className="button button--ghost"
              onClick={() => setDeleting(null)}
              disabled={deleteBusy}
            >
              Keep reel
            </button>
            <button
              type="button"
              className="button button--danger"
              onClick={() => void confirmDelete()}
              disabled={deleteBusy}
            >
              {deleteBusy ? <Loader2 size={15} className="spin" aria-hidden="true" /> : <Trash2 size={15} aria-hidden="true" />}
              Delete permanently
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
