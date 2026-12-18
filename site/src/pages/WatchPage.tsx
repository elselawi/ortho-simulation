import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  FileText,
  Eye,
  Heart,
  HelpCircle,
  Link2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX
} from 'lucide-react';
import type { PublicVideo } from '../../shared/types';
import { BRAND } from '../../shared/brand';
import { localePath } from '../../shared/locales';
import { ApiError, fetchVideo, postLike, postView } from '../lib/api';
import { track } from '../lib/analytics';
import {
  useBodyLock,
  useLocalStorage,
  useVideos
} from '../lib/hooks';
import {
  formatCount,
  formatDate,
  formatDuration,
  formatLikeCount,
  formatViewCount,
  padIndex
} from '../lib/format';
import { tagSlug } from '../lib/tagSlug';
import { useToast } from '../components/Toast';
import { Dialog } from '../components/Dialog';
import { BrandLink } from '../components/Brand';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { NotFoundPage } from './NotFoundPage';
import { detectBrowserLang, useI18n } from '../i18n';
import type { TranslationKey } from '../i18n/strings';
import { DIFFICULTY_LABEL_KEYS } from '../lib/difficulty';

const SHORTCUTS: { keys: string[]; labelKey: TranslationKey }[] = [
  { keys: ['↑', '↓'], labelKey: 'watch.prevNext' },
  { keys: ['Space'], labelKey: 'watch.pausePlay' },
  { keys: ['←', '→'], labelKey: 'watch.seek' },
  { keys: ['M'], labelKey: 'watch.muteShortcut' },
  { keys: ['F'], labelKey: 'watch.fullscreen' },
  { keys: ['T'], labelKey: 'watch.transcript' },
  { keys: ['V'], labelKey: 'watch.cleanView' },
  { keys: ['L'], labelKey: 'watch.likeShortcut' },
  { keys: ['C'], labelKey: 'watch.copyLinkShortcut' },
  { keys: ['Esc'], labelKey: 'watch.backToLibrary' },
  { keys: ['?'], labelKey: 'watch.showPanel' }
];

function isTextInput(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  );
}

function ShareGlyph() {
  return <Share2 size={19} aria-hidden="true" />;
}

interface AlternateLookup {
  slug: string;
  status: 'loading' | 'found' | 'missing' | 'error';
  message?: string;
}

export function WatchPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { lang, t } = useI18n();
  const { videos, loading, error, refresh, upsertVideo } = useVideos(lang);
  const { toast } = useToast();

  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<Set<number>>(() => new Set());
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [cleanMode, setCleanMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [muted, setMuted] = useLocalStorage<boolean>('cusp:muted', true);
  const [liked, setLiked] = useLocalStorage<Record<string, boolean>>('cusp:liked', {});
  const [likeOverrides, setLikeOverrides] = useState<Record<string, number>>({});
  const [viewOverrides, setViewOverrides] = useState<Record<string, number>>({});
  const [alternateLookup, setAlternateLookup] = useState<AlternateLookup | null>(null);
  const [alternateAttempt, setAlternateAttempt] = useState(0);

  const feedRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const initializedSlug = useRef<string | null>(null);
  const scrollTarget = useRef<number | null>(null);
  const tick = useRef(false);
  const trackedPlays = useRef<Set<string>>(new Set());
  const trackedMilestones = useRef<Set<string>>(new Set());

  useBodyLock(true);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreen);
    onFullscreen();
    return () => document.removeEventListener('fullscreenchange', onFullscreen);
  }, []);

  const activeVideo: PublicVideo | undefined =
    active !== null ? videos[active] : undefined;
  const slugExists = videos.some((video) => video.slug === slug);
  const nextVideo = active !== null ? videos[active + 1] : undefined;
  const activeDuration = duration || activeVideo?.durationSeconds || 0;
  const progress = activeDuration > 0 ? Math.min(100, (currentTime / activeDuration) * 100) : 0;
  const likedNow = activeVideo ? Boolean(liked[activeVideo.slug]) : false;
  const likeCount = activeVideo
    ? (likeOverrides[activeVideo.id] ?? activeVideo.likes)
    : 0;
  const viewCount = activeVideo
    ? (viewOverrides[activeVideo.id] ?? activeVideo.views)
    : 0;

  // On a first visit from an Arabic browser, an unprefixed watch URL should
  // land on the Arabic variant when that variant exists.
  const autoLocalized = useRef(false);
  useEffect(() => {
    if (autoLocalized.current || lang !== 'en' || !activeVideo) return;
    autoLocalized.current = true;
    if (!activeVideo.languages.includes('ar')) return;
    if (detectBrowserLang() !== 'ar') return;
    navigate(localePath('ar', `/watch/${activeVideo.slug}`), { replace: true });
  }, [activeVideo, lang, navigate]);

  // The English feed is paginated and may have a stale cache. Check the English
  // detail endpoint before trying Arabic so an omitted English reel is not
  // incorrectly redirected or declared missing.
  useEffect(() => {
    if (lang !== 'en' || loading || !slug || slugExists || (error && !videos.length)) {
      setAlternateLookup(null);
      return;
    }
    let cancelled = false;
    setAlternateLookup({ slug, status: 'loading' });
    const loadAlternate = async () => {
      try {
        const english = await fetchVideo(slug, 'en');
        if (cancelled) return;
        if (english.slug !== slug) {
          setAlternateLookup({ slug, status: 'missing' });
          return;
        }
        upsertVideo(english);
        setAlternateLookup(null);
        return;
      } catch (caught) {
        if (cancelled) return;
        if (!(caught instanceof ApiError && caught.status === 404)) {
          setAlternateLookup({
            slug,
            status: 'error',
            message: caught instanceof Error ? caught.message : 'The library could not be loaded.'
          });
          return;
        }
      }

      try {
        const arabic = await fetchVideo(slug, 'ar');
        if (cancelled) return;
        if (arabic.slug !== slug) {
          setAlternateLookup({ slug, status: 'missing' });
          return;
        }
        setAlternateLookup({ slug, status: 'found' });
        navigate(localePath('ar', `/watch/${encodeURIComponent(slug)}`), { replace: true });
      } catch (caught) {
        if (cancelled) return;
        if (caught instanceof ApiError && caught.status === 404) {
          setAlternateLookup({ slug, status: 'missing' });
        } else {
          setAlternateLookup({
            slug,
            status: 'error',
            message: caught instanceof Error ? caught.message : 'The library could not be loaded.'
          });
        }
      }
    };
    void loadAlternate();
    return () => {
      cancelled = true;
    };
  }, [lang, loading, slug, slugExists, error, videos.length, navigate, alternateAttempt, upsertVideo]);

  const trackPlay = (video: PublicVideo, index: number) => {
    if (trackedPlays.current.has(video.id)) return;
    trackedPlays.current.add(video.id);
    track('reel_play', {
      reel_slug: video.slug,
      reel_title: video.title,
      reel_position: index + 1,
      reel_count: videos.length,
      featured: Boolean(video.featured),
      language: lang
    });
  };

  useEffect(() => {
    if (!videos.length) return;
    const index = videos.findIndex((video) => video.slug === slug);
    // A missing slug must not fall through to the first reel in the feed.
    if (index < 0) {
      initializedSlug.current = null;
      setActive(null);
      return;
    }
    if (initializedSlug.current === slug) return;
    initializedSlug.current = slug;
    setActive(index);
  }, [videos, slug]);

  useLayoutEffect(() => {
    if (active === null || !feedRef.current) return;
    const container = feedRef.current;
    container.scrollTop = active * container.clientHeight;
  }, [active === null ? null : initializedSlug.current]);

  useEffect(() => {
    if (!activeVideo) return;
    const path = localePath(lang, `/watch/${activeVideo.slug}`);
    if (window.location.pathname !== path) {
      window.history.replaceState(window.history.state, '', path);
    }
    document.title = `${activeVideo.title} — ${BRAND.name}`;
    setExpanded(false);
  }, [activeVideo, lang]);

  useEffect(() => {
    if (!activeVideo || active === null) return;
    track('reel_open', {
      reel_slug: activeVideo.slug,
      reel_title: activeVideo.title,
      reel_position: active + 1,
      reel_count: videos.length,
      featured: Boolean(activeVideo.featured),
      tags: activeVideo.tags.join(', '),
      language: lang
    });
  }, [activeVideo?.id, active, videos.length, lang]);

  useEffect(() => {
    if (active === null || !activeVideo) return;
    const element = videoRefs.current[active];
    setCurrentTime(element?.currentTime ?? 0);
    setDuration(activeVideo.durationSeconds || element?.duration || 0);
    setReady(Boolean(element && element.readyState >= 2));
    setPlaying(false);

    videos.forEach((_, index) => {
      if (index !== active) videoRefs.current[index]?.pause();
    });

    if (!element || failed.has(active)) return;
    element.muted = muted;
    const attempt = element.play();
    if (attempt) {
      attempt.catch(() => {
        if (!muted) {
          setMuted(true);
          element.muted = true;
          void element.play().catch(() => undefined);
        }
      });
    }
    // muted is handled by the dedicated effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, activeVideo?.id, videos.length]);

  useEffect(() => {
    videos.forEach((_, index) => {
      const element = videoRefs.current[index];
      if (!element) return;
      element.muted = muted || index !== active;
    });
  }, [muted, active, videos]);

  useEffect(() => {
    if (!activeVideo || active === null) return;
    const key = `cusp:viewed:${activeVideo.id}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => {
      postView(activeVideo.slug)
        .then((views) => {
          setViewOverrides((current) => ({ ...current, [activeVideo.id]: views }));
          try {
            window.sessionStorage.setItem(key, '1');
          } catch {
            /* ignore storage restrictions */
          }
        })
        .catch(() => undefined);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [activeVideo, active]);

  const goTo = useCallback(
    (target: number, smooth = true) => {
      if (!feedRef.current || active === null) return;
      const clamped = Math.max(0, Math.min(videos.length - 1, target));
      if (clamped === active) {
        if (target !== clamped) {
          toast(target > clamped ? t('watch.lastReel') : t('watch.firstReel'));
        }
        return;
      }
      scrollTarget.current = clamped;
      setActive(clamped);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      feedRef.current.scrollTo({
        top: clamped * feedRef.current.clientHeight,
        behavior: smooth && !reduce ? 'smooth' : 'auto'
      });
      window.setTimeout(() => {
        scrollTarget.current = null;
      }, 900);
    },
    [active, videos.length, toast, t]
  );

  const handleScroll = () => {
    if (tick.current) return;
    tick.current = true;
    requestAnimationFrame(() => {
      const container = feedRef.current;
      if (container && scrollTarget.current === null) {
        const height = container.clientHeight || 1;
        const index = Math.max(
          0,
          Math.min(videos.length - 1, Math.round(container.scrollTop / height))
        );
        setActive((current) => (current === index ? current : index));
      }
      tick.current = false;
    });
  };

  const activeElement = active !== null ? videoRefs.current[active] : null;

  const openTranscript = useCallback(() => {
    if (activeVideo) {
      track('reel_transcript_open', {
        reel_slug: activeVideo.slug,
        reel_title: activeVideo.title,
        language: lang
      });
    }
    activeElement?.pause();
    setTranscriptOpen(true);
  }, [activeElement, activeVideo, lang]);

  const togglePlay = useCallback(() => {
    if (!activeElement || failed.has(active ?? -1)) return;
    if (activeElement.paused) {
      const attempt = activeElement.play();
      if (attempt) {
        attempt.catch(() => {
          setMuted(true);
          activeElement.muted = true;
          void activeElement.play().catch(() => undefined);
        });
      }
    } else {
      activeElement.pause();
    }
  }, [activeElement, active, failed, setMuted]);

  const toggleMute = useCallback(() => {
    setMuted((current) => !current);
  }, [setMuted]);

  const seekBy = useCallback(
    (delta: number) => {
      if (!activeElement) return;
      const max = Number.isFinite(activeElement.duration)
        ? activeElement.duration
        : activeDuration;
      const next = Math.max(0, Math.min(max, activeElement.currentTime + delta));
      activeElement.currentTime = next;
      setCurrentTime(next);
    },
    [activeElement, activeDuration]
  );

  const seekTo = useCallback(
    (value: number) => {
      if (!activeElement) return;
      activeElement.currentTime = value;
      setCurrentTime(value);
    },
    [activeElement]
  );

  const toggleLike = useCallback(async () => {
    if (!activeVideo) return;
    const nextLiked = !likedNow;
    const base = likeOverrides[activeVideo.id] ?? activeVideo.likes;
    setLiked((current) => ({ ...current, [activeVideo.slug]: nextLiked }));
    setLikeOverrides((current) => ({
      ...current,
      [activeVideo.id]: Math.max(0, base + (nextLiked ? 1 : -1))
    }));
    try {
      const server = await postLike(activeVideo.slug, nextLiked ? 'like' : 'unlike');
      setLikeOverrides((current) => ({ ...current, [activeVideo.id]: server }));
      track(nextLiked ? 'reel_like' : 'reel_unlike', {
        reel_slug: activeVideo.slug,
        reel_title: activeVideo.title,
        language: lang
      });
    } catch (caught) {
      setLiked((current) => ({ ...current, [activeVideo.slug]: !nextLiked }));
      setLikeOverrides((current) => ({ ...current, [activeVideo.id]: base }));
      toast(caught instanceof Error ? caught.message : t('watch.likeError'), 'error');
    }
  }, [activeVideo, likedNow, likeOverrides, setLiked, t, lang]);

  const copyLink = useCallback(async () => {
    if (!activeVideo) return;
    const url = `${window.location.origin}${localePath(lang, `/watch/${activeVideo.slug}`)}`;
    try {
      await navigator.clipboard.writeText(url);
      track('reel_copy_link', {
        reel_slug: activeVideo.slug,
        reel_title: activeVideo.title,
        language: lang
      });
      toast(t('watch.linkCopied'), 'success');
    } catch {
      toast(t('watch.clipboardError'), 'error');
    }
  }, [activeVideo, toast, t, lang]);

  const share = useCallback(async () => {
    if (!activeVideo) return;
    const url = `${window.location.origin}${localePath(lang, `/watch/${activeVideo.slug}`)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: activeVideo.title,
          text: activeVideo.description || t('watch.shareText', { brand: BRAND.name }),
          url
        });
        track('reel_share', {
          reel_slug: activeVideo.slug,
          reel_title: activeVideo.title,
          method: 'native',
          language: lang
        });
        return;
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === 'AbortError') return;
      }
    }
    await copyLink();
  }, [activeVideo, copyLink, t, lang]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await pageRef.current?.requestFullscreen();
      }
    } catch {
      toast(t('watch.fullscreenUnavailable'), 'error');
    }
  }, [toast, t]);

  const retryVideo = useCallback(() => {
    if (active === null) return;
    const element = videoRefs.current[active];
    if (!element) return;
    setFailed((current) => {
      const next = new Set(current);
      next.delete(active);
      return next;
    });
    setReady(false);
    element.load();
    element.muted = muted;
    void element.play().catch(() => undefined);
  }, [active, muted]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (shortcutsOpen) return;
      if (isTextInput(event.target)) return;
      const target = event.target;
      const activates =
        target instanceof HTMLElement &&
        Boolean(target.closest('button, a, [role="button"]')) &&
        (event.key === ' ' || event.key === 'Enter');

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          goTo((active ?? 0) + 1);
          break;
        case 'ArrowUp':
          event.preventDefault();
          goTo((active ?? 0) - 1);
          break;
        case 'ArrowRight':
          event.preventDefault();
          seekBy(5);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          seekBy(-5);
          break;
        case ' ':
          if (activates) return;
          event.preventDefault();
          togglePlay();
          break;
        case 'm':
        case 'M':
          event.preventDefault();
          toggleMute();
          break;
        case 'f':
        case 'F':
          event.preventDefault();
          void toggleFullscreen();
          break;
        case 'l':
        case 'L':
          event.preventDefault();
          void toggleLike();
          break;
        case 'c':
        case 'C':
          event.preventDefault();
          void copyLink();
          break;
        case 't':
        case 'T':
          if (!activeVideo?.transcript) return;
          event.preventDefault();
          openTranscript();
          break;
        case '?':
          event.preventDefault();
          setShortcutsOpen(true);
          break;
        case 'v':
        case 'V':
          event.preventDefault();
          setCleanMode((current) => !current);
          break;
        case 'Escape':
          if (document.fullscreenElement) return;
          event.preventDefault();
          if (cleanMode) {
            setCleanMode(false);
            return;
          }
          navigate(localePath(lang, '/'));
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    active,
    shortcutsOpen,
    goTo,
    seekBy,
    togglePlay,
    toggleMute,
    toggleFullscreen,
    toggleLike,
    copyLink,
    openTranscript,
    activeVideo?.transcript,
    cleanMode,
    navigate,
    lang
  ]);

  const backgroundImages = useMemo(() => {
    if (!activeVideo?.posterUrl) return [];
    return [activeVideo.posterUrl];
  }, [activeVideo?.posterUrl]);

  const currentAlternate = alternateLookup?.slug === slug ? alternateLookup : null;
  const alternatePending =
    lang === 'en' &&
    !loading &&
    !slugExists &&
    Boolean(slug) &&
    !(error && !videos.length) &&
    (!currentAlternate ||
      currentAlternate.status === 'loading' ||
      currentAlternate.status === 'found');
  const alternateFailed =
    lang === 'en' && !slugExists && currentAlternate?.status === 'error';

  if ((loading && !videos.length) || alternatePending) {
    return (
      <div className="watch-page watch-page--loading">
        <BrandLink />
        <div className="watch-loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <p>{t('watch.openingFeed')}</p>
        </div>
      </div>
    );
  }

  if ((error && !videos.length) || alternateFailed) {
    const message = alternateFailed
      ? (currentAlternate?.message ?? 'The library could not be loaded.')
      : error;
    return (
      <div className="watch-page watch-page--loading">
        <BrandLink />
        <div className="watch-loader">
          <p>{message}</p>
          <button
            type="button"
            className="button button--mint"
            onClick={() => {
              if (alternateFailed) setAlternateAttempt((current) => current + 1);
              else void refresh();
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            {t('watch.retry')}
          </button>
        </div>
      </div>
    );
  }

  if (!videos.length || !slugExists) {
    return <NotFoundPage />;
  }

  if (active === null) {
    return (
      <div className="watch-page watch-page--loading">
        <BrandLink />
        <div className="watch-loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <p>{t('watch.openingReel')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`watch-page${cleanMode ? ' is-clean' : ''}`} ref={pageRef}>
      <div className="watch-bg" aria-hidden="true">
        {backgroundImages.map((image) => (
          <img key={image} src={image} alt="" className="watch-bg__image" />
        ))}
        <span className="watch-bg__veil" />
      </div>

      <header className="watch-bar">
        <Link to={localePath(lang, '/')} className="watch-back">
          <ArrowLeft size={17} aria-hidden="true" className="rtl-flip" />
          <span>{t('watch.library')}</span>
        </Link>
        <BrandLink compact className="watch-bar__brand" />
        <div className="watch-bar__right">
          <span className="watch-bar__count" aria-hidden="true">
            {padIndex(active)} <i>/</i> {padIndex(videos.length - 1)}
          </span>
          <button
            type="button"
            className="icon-button watch-bar__shortcuts"
            onClick={() => setShortcutsOpen(true)}
            aria-label={t('watch.shortcutsButtonLabel')}
            title={`${t('watch.shortcutsTitle')} (?)`}
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </header>

      {cleanMode && (
        <button
          type="button"
          className="watch-clean-exit"
          onClick={() => {
            setCleanMode(false);
            if (activeVideo) {
              track('clean_view_exit', {
                reel_slug: activeVideo.slug,
                reel_title: activeVideo.title,
                language: lang
              });
            }
          }}
          autoFocus
          aria-label={t('watch.showTextControls')}
          aria-keyshortcuts="V"
          title={`${t('watch.showTextControls')} (V)`}
        >
          <ChevronUp size={14} aria-hidden="true" />
          <span>{t('watch.showText')}</span>
        </button>
      )}

      <h1 className="sr-only">{activeVideo?.title ?? t('watch.feedAria')}</h1>

      <div className="watch-dots" aria-label={t('home.shelfAria')}>
        {videos.map((video, index) => (
          <button
            key={video.id}
            type="button"
            className={`watch-dot ${index === active ? 'watch-dot--active' : ''}`.trim()}
            onClick={() => goTo(index)}
            aria-label={t('watch.goTo', { title: video.title })}
            aria-current={index === active ? 'true' : undefined}
          >
            <span />
          </button>
        ))}
      </div>

      <main className="watch-feed" ref={feedRef} onScroll={handleScroll} aria-label={t('watch.feedAria')}>
        {videos.map((video, index) => {
          const isActive = index === active;
          const isNear = Math.abs(index - active) <= 1;
          const isFailed = failed.has(index);
          const isReady = isActive ? ready : false;
          const difficultyLabel = t(DIFFICULTY_LABEL_KEYS[video.difficulty]);
          return (
            <section
              key={video.id}
              className={`watch-slide ${isActive ? 'is-active' : ''}`}
              aria-label={t('watch.slideAria', {
                i: index + 1,
                n: videos.length,
                title: video.title
              })}
              aria-hidden={!isActive}
              inert={!isActive}
            >
              <div className="watch-slide__inner">
                <div className={`watch-stage ${isActive && !playing && isReady ? 'is-paused' : ''}`.trim()}>
                  <button
                    type="button"
                    className="watch-video-hit"
                    onClick={togglePlay}
                    aria-label={playing && isActive ? t('watch.pauseReel') : t('watch.playReel')}
                    tabIndex={isActive ? 0 : -1}
                  />
                  {video.posterUrl && (
                    <img
                      className="watch-stage__poster"
                      src={video.posterUrl}
                      alt={t('card.clinicalStill', { title: video.title })}
                      width={video.width || 1080}
                      height={video.height || 1920}
                      loading={isActive ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={isActive ? 'high' : 'auto'}
                    />
                  )}
                  {isNear && (
                    <video
                      ref={(element) => {
                        videoRefs.current[index] = element;
                      }}
                      className="watch-video"
                      src={isNear ? video.videoUrl : undefined}
                      poster={video.posterUrl ?? undefined}
                      playsInline
                      loop
                      preload={isActive ? 'auto' : 'metadata'}
                      onPlay={() => {
                        if (isActive) {
                          setPlaying(true);
                          setReady(true);
                          trackPlay(video, index);
                        }
                      }}
                      onPlaying={() => {
                        if (isActive) {
                          setPlaying(true);
                          setReady(true);
                          trackPlay(video, index);
                        }
                      }}
                      onPause={() => {
                        if (isActive) setPlaying(false);
                      }}
                      onLoadedData={() => {
                        if (isActive) setReady(true);
                      }}
                      onCanPlay={() => {
                        if (isActive) setReady(true);
                      }}
                      onWaiting={() => {
                        if (isActive) setReady(false);
                      }}
                      onTimeUpdate={(event) => {
                        if (!isActive) return;
                        const element = event.currentTarget;
                        setCurrentTime(element.currentTime);
                        if (!Number.isFinite(element.duration) || element.duration <= 0) return;
                        const percent = (element.currentTime / element.duration) * 100;
                        const milestone = percent >= 95 ? 95 : percent >= 50 ? 50 : 0;
                        if (!milestone) return;
                        const key = `${video.id}:${milestone}`;
                        if (trackedMilestones.current.has(key)) return;
                        trackedMilestones.current.add(key);
                        track(milestone === 95 ? 'reel_complete' : 'reel_progress', {
                          reel_slug: video.slug,
                          reel_title: video.title,
                          percent: milestone,
                          language: lang
                        });
                      }}
                      onLoadedMetadata={(event) => {
                        if (isActive) {
                          const value = event.currentTarget.duration;
                          if (Number.isFinite(value) && value > 0) setDuration(value);
                        }
                      }}
                      onError={() => {
                        if (!isActive) return;
                        setFailed((current) => {
                          const next = new Set(current);
                          next.add(index);
                          return next;
                        });
                      }}
                    />
                  )}

                  {isActive && !isReady && !isFailed && (
                    <div className="watch-stage__loader" aria-hidden="true">
                      <span className="spinner" />
                    </div>
                  )}

                  {isActive && ready && !playing && !isFailed && (
                    <div className="watch-stage__paused" aria-hidden="true">
                      <span>
                        <Play size={26} fill="currentColor" />
                      </span>
                    </div>
                  )}

                  {isActive && isFailed && (
                    <div className="watch-stage__error">
                      <p>{t('watch.couldNotPlay')}</p>
                      <button type="button" className="button button--mint button--compact" onClick={retryVideo}>
                        <RotateCcw size={14} aria-hidden="true" />
                        {t('watch.retry')}
                      </button>
                    </div>
                  )}

                  <div className="watch-stage__tags" aria-hidden="true">
                    <span className="watch-stage__brand">
                      {BRAND.name} / {t('watch.clinicalFilm')}
                    </span>
                    {video.featured && <span className="watch-stage__featured">{t('watch.featuredCase')}</span>}
                  </div>

                  <div className="watch-controls">
                    <div className="watch-timeline">
                      <div className="watch-timeline__track">
                        <span className="watch-timeline__fill" style={{ width: `${progress}%` }} />
                        <span
                          className="watch-timeline__thumb"
                          style={{ insetInlineStart: `${progress}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(activeDuration, 1)}
                        step={0.1}
                        value={Math.min(currentTime, activeDuration || 1)}
                        onChange={(event) => seekTo(Number(event.target.value))}
                        className="watch-timeline__input"
                        aria-label={t('watch.seekVideo')}
                        aria-valuetext={t('watch.timeOf', {
                          current: formatDuration(currentTime),
                          duration: formatDuration(activeDuration)
                        })}
                        tabIndex={isActive ? 0 : -1}
                      />
                      <div className="watch-timeline__times">
                        <span>{formatDuration(currentTime)}</span>
                        <span>{formatDuration(activeDuration)}</span>
                      </div>
                    </div>
                    <div className="watch-controls__row">
                      <button
                        type="button"
                        className="watch-control"
                        onClick={togglePlay}
                        aria-label={playing ? t('watch.pause') : t('watch.play')}
                        tabIndex={isActive ? 0 : -1}
                      >
                        {playing ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
                      </button>
                      <button
                        type="button"
                        className="watch-control"
                        onClick={toggleMute}
                        aria-label={muted ? t('watch.unmute') : t('watch.mute')}
                        tabIndex={isActive ? 0 : -1}
                      >
                        {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                      </button>
                      <span className="watch-controls__state">
                        {playing ? t('watch.playing') : t('watch.paused')} <i>·</i>{' '}
                        {muted ? t('watch.muted') : t('watch.soundOn')}
                      </span>
                      <button
                        type="button"
                        className="watch-control"
                        onClick={() => void toggleFullscreen()}
                        aria-label={isFullscreen ? t('watch.exitFullscreen') : t('watch.enterFullscreen')}
                        tabIndex={isActive ? 0 : -1}
                      >
                        {isFullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
                      </button>
                    </div>
                  </div>
                </div>

                <aside className="watch-side">
                  <div className="watch-side__scroll">
                    <button
                      type="button"
                      className="watch-clean-toggle-inline"
                      onClick={() => {
                        setCleanMode(true);
                        track('clean_view', {
                          reel_slug: video.slug,
                          reel_title: video.title,
                          language: lang
                        });
                      }}
                      aria-label={t('watch.hideTextControls')}
                      aria-keyshortcuts="V"
                      title={`${t('watch.cleanView')} (V)`}
                    >
                      <ChevronDown size={13} aria-hidden="true" />
                      {t('watch.cleanView')}
                    </button>
                    <p className="eyebrow watch-side__eyebrow">
                      {t('watch.case')} {padIndex(index)} <span>/</span> {padIndex(videos.length - 1)}
                      {video.featured && <span className="watch-side__featured">{t('watch.featured')}</span>}
                      <Link
                        to={`${localePath(lang, '/')}?difficulty=${video.difficulty}#library`}
                        className={`difficulty-badge difficulty-badge--${video.difficulty} watch-side__difficulty`}
                        aria-label={t('watch.filterByDifficulty', { difficulty: difficultyLabel })}
                      >
                        {difficultyLabel}
                      </Link>
                    </p>
                    <h2 className="watch-side__title">{video.title}</h2>
                    <p className={`watch-side__description ${expanded ? 'is-expanded' : ''}`.trim()}>
                      {video.description || t('watch.fallbackDescription', { brand: BRAND.name })}
                    </p>
                    {(video.description?.length ?? 0) > 170 && (
                      <button
                        type="button"
                        className="text-button watch-side__more"
                        onClick={() => setExpanded((current) => !current)}
                      >
                        {expanded ? t('watch.showLess') : t('watch.readCaseNotes')}
                      </button>
                    )}
                    {video.transcript && isActive && (
                      <button
                        type="button"
                        className="text-button watch-side__transcript"
                        onClick={() => openTranscript()}
                        aria-haspopup="dialog"
                      >
                        <FileText size={13} aria-hidden="true" />
                        {t('watch.readTranscript')}
                      </button>
                    )}
                    <div className="watch-side__tags">
                      {video.tags.map((tag) => (
                        <Link
                          key={tag}
                          to={`${localePath(lang, '/')}?tag=${encodeURIComponent(tagSlug(tag))}#library`}
                          className="tag tag--link"
                        >
                          {tag}
                        </Link>
                      ))}
                    </div>
                    <div className="watch-side__meta">
                      <span>
                        <CalendarDays size={14} aria-hidden="true" />
                        {formatDate(video.publishedAt, lang)}
                      </span>
                      <span>
                        <Eye size={14} aria-hidden="true" />
                        {formatViewCount(viewCount, lang)}
                      </span>
                      <span>
                        <Heart size={14} aria-hidden="true" />
                        {formatLikeCount(likeCount, lang)}
                      </span>
                    </div>
                    <div className="watch-side__lang">
                      <LanguageSwitch available={video.languages} path={`/watch/${video.slug}`} />
                    </div>
                    <div className="watch-side__actions">
                      <button
                        type="button"
                        className={`watch-action ${likedNow ? 'is-liked' : ''}`.trim()}
                        onClick={() => void toggleLike()}
                      >
                        <Heart size={17} fill={likedNow ? 'currentColor' : 'none'} aria-hidden="true" />
                        {likedNow ? t('watch.liked') : t('watch.like')}
                        <span>{formatCount(likeCount, lang)}</span>
                      </button>
                      <button type="button" className="watch-action" onClick={() => void share()}>
                        <ShareGlyph />
                        {t('watch.share')}
                      </button>
                      <button
                        type="button"
                        className="watch-action watch-action--icon"
                        onClick={() => void copyLink()}
                        aria-label={t('watch.copyLink')}
                      >
                        <Link2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="watch-side__hint">
                      <span>↑</span>
                      <span>↓</span> {t('watch.hintMove')} · <kbd>Space</kbd> {t('watch.hintPause')}
                    </div>
                    <button type="button" className="watch-side__shortcuts-link" onClick={() => setShortcutsOpen(true)}>
                      <HelpCircle size={13} aria-hidden="true" />
                      {t('watch.allShortcuts')}
                    </button>
                  </div>
                  {nextVideo ? (
                    <button type="button" className="watch-next" onClick={() => goTo((active ?? 0) + 1)}>
                      <span className="watch-next__poster">
                        {nextVideo.posterUrl ? <img src={nextVideo.posterUrl} alt="" /> : null}
                      </span>
                      <span className="watch-next__copy">
                        <small>{t('watch.nextInFeed')}</small>
                        <strong>{nextVideo.title}</strong>
                      </span>
                      <ArrowUp size={17} aria-hidden="true" />
                    </button>
                  ) : (
                    <Link to={`${localePath(lang, '/')}#library`} className="watch-next">
                      <span className="watch-next__copy">
                        <small>{t('watch.endOfFeed')}</small>
                        <strong>{t('watch.backToLibraryButton')}</strong>
                      </span>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                  )}
                </aside>

                <div className="watch-mobile">
                  <div className="watch-mobile__copy">
                    <button
                      type="button"
                      className="watch-clean-toggle-inline"
                      onClick={() => {
                        setCleanMode(true);
                        track('clean_view', {
                          reel_slug: video.slug,
                          reel_title: video.title,
                          language: lang
                        });
                      }}
                      aria-label={t('watch.hideTextControls')}
                      aria-keyshortcuts="V"
                      title={`${t('watch.cleanView')} (V)`}
                    >
                      <ChevronDown size={13} aria-hidden="true" />
                      {t('watch.cleanView')}
                    </button>
                    <p className="eyebrow">
                      {t('watch.case')} {padIndex(index)} / {padIndex(videos.length - 1)}
                      <Link
                        to={`${localePath(lang, '/')}?difficulty=${video.difficulty}#library`}
                        className={`difficulty-badge difficulty-badge--${video.difficulty} watch-side__difficulty`}
                        aria-label={t('watch.filterByDifficulty', { difficulty: difficultyLabel })}
                      >
                        {difficultyLabel}
                      </Link>
                    </p>
                    <h2>{video.title}</h2>
                    <p className={`watch-mobile__description ${expanded ? 'is-expanded' : ''}`.trim()}>
                      {video.description || t('watch.fallbackDescription', { brand: BRAND.name })}
                    </p>
                    <div className="watch-mobile__reads">
                      {(video.description?.length ?? 0) > 120 && (
                        <button
                          type="button"
                          className="watch-mobile__more"
                          onClick={() => setExpanded((current) => !current)}
                        >
                          {expanded ? t('watch.less') : t('watch.more')}
                        </button>
                      )}
                      {video.transcript && isActive && (
                        <button
                          type="button"
                          className="watch-mobile__more"
                          onClick={() => openTranscript()}
                          aria-haspopup="dialog"
                        >
                          {t('watch.transcriptButton')}
                        </button>
                      )}
                    </div>
                    <div className="watch-mobile__tags">
                      {video.tags.slice(0, 4).map((tag) => (
                        <Link
                          key={tag}
                          to={`${localePath(lang, '/')}?tag=${encodeURIComponent(tagSlug(tag))}#library`}
                          className="tag tag--tiny tag--link"
                        >
                          {tag}
                        </Link>
                      ))}
                    </div>
                    <p className="watch-mobile__meta">
                      {formatViewCount(viewCount, lang)} <i>·</i> {formatDate(video.publishedAt, lang)}
                    </p>
                  </div>
                  <div className="watch-rail">
                    <div className="watch-rail__lang">
                      <LanguageSwitch
                        available={video.languages}
                        path={`/watch/${video.slug}`}
                        short
                        variant="rail"
                      />
                    </div>
                    <button
                      type="button"
                      className={`watch-rail__button ${likedNow ? 'is-liked' : ''}`.trim()}
                      onClick={() => void toggleLike()}
                      aria-label={likedNow ? t('watch.liked') : t('watch.like')}
                    >
                      <span>
                        <Heart size={20} fill={likedNow ? 'currentColor' : 'none'} />
                      </span>
                      <small>{formatCount(likeCount, lang)}</small>
                    </button>
                    <button type="button" className="watch-rail__button" onClick={() => void share()} aria-label={t('watch.share')}>
                      <span><ShareGlyph /></span>
                      <small>{t('watch.share')}</small>
                    </button>
                    <button
                      type="button"
                      className="watch-rail__button"
                      onClick={toggleMute}
                      aria-label={muted ? t('watch.unmute') : t('watch.mute')}
                    >
                      <span>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</span>
                      <small>{muted ? t('watch.muted') : t('watch.sound')}</small>
                    </button>
                    <button
                      type="button"
                      className="watch-rail__button"
                      onClick={() => void copyLink()}
                      aria-label={t('watch.copyLink')}
                    >
                      <span><Link2 size={20} /></span>
                      <small>{t('watch.copy')}</small>
                    </button>
                  </div>
                  <div className="watch-mobile__swipe" aria-hidden="true">
                    <ArrowUp size={14} />
                    <span>{t('watch.swipe')}</span>
                    <ArrowDown size={14} />
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </main>

      <div className="watch-live sr-only" aria-live="polite">
        {t('watch.live', {
          i: active + 1,
          n: videos.length,
          title: activeVideo?.title ?? ''
        })}
      </div>

      <Dialog
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        label={t('watch.shortcutsTitle')}
        className="shortcuts-dialog-wrap"
      >
        <div className="shortcuts-dialog">
          <div className="shortcuts-dialog__head">
            <p className="eyebrow">{t('watch.shortcutsEyebrow')}</p>
            <h2>{t('watch.shortcutsTitle')}</h2>
            <p>{t('watch.shortcutsBody')}</p>
          </div>
          <div className="shortcuts-dialog__grid">
            {SHORTCUTS.map((shortcut) => (
              <div key={shortcut.labelKey} className="shortcut-row">
                <span className="shortcut-row__keys">
                  {shortcut.keys.map((key) => (
                    <kbd key={key}>{key}</kbd>
                  ))}
                </span>
                <span>{t(shortcut.labelKey)}</span>
              </div>
            ))}
          </div>
          <div className="shortcuts-dialog__footer">
            <BrandLink compact />
            <button type="button" className="button button--mint button--compact" onClick={() => setShortcutsOpen(false)}>
              {t('watch.backToFeed')}
              <ArrowRight size={14} aria-hidden="true" className="rtl-flip" />
            </button>
          </div>
        </div>
      </Dialog>

      {activeVideo?.transcript && (
        <Dialog
          open={transcriptOpen}
          onClose={() => setTranscriptOpen(false)}
          label={t('watch.reelTranscript')}
          className="transcript-dialog-wrap"
        >
          <div className="transcript-dialog">
            <p className="eyebrow">
              {t('watch.transcriptMeta', {
                duration: formatDuration(activeVideo.durationSeconds)
              })}
            </p>
            <h2>{activeVideo.title}</h2>
            <div className="transcript-dialog__meta">
              {activeVideo.tags.map((tag) => (
                <span key={tag} className="tag tag--tiny">
                  {tag}
                </span>
              ))}
            </div>
            <div className="transcript-dialog__body">
              {activeVideo.transcript
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
            <div className="transcript-dialog__footer">
              <a
                href={`${localePath(lang, `/watch/${activeVideo.slug}`)}/transcript.txt`}
                target="_blank"
                rel="noreferrer"
                className="text-button"
              >
                {t('watch.openPlainText')}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="button button--mint button--compact"
                onClick={() => setTranscriptOpen(false)}
              >
                {t('watch.backToReel')}
                <ArrowRight size={14} aria-hidden="true" className="rtl-flip" />
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
