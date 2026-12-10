import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Play,
  RotateCcw,
  Search,
  X
} from 'lucide-react';
import type { PublicVideo, SortKey, TagSummary } from '../../shared/types';
import { useBodyLock, useDocumentTitle, useTags, useVideos } from '../lib/hooks';
import { pluralize } from '../lib/format';
import { tagSlug } from '../lib/tagSlug';
import { BRAND } from '../../shared/brand';
import { track } from '../lib/analytics';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { LibraryCard, LibraryCardSkeleton } from '../components/LibraryCard';
import { Dialog } from '../components/Dialog';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'curated', label: 'Curated' },
  { key: 'newest', label: 'Newest first' },
  { key: 'views', label: 'Most watched' },
  { key: 'title', label: 'A–Z' }
];

function isSortKey(value: string | null): value is SortKey {
  return value === 'curated' || value === 'newest' || value === 'views' || value === 'title';
}

function publishedTime(video: PublicVideo): number {
  const date = Date.parse(video.publishedAt ?? video.createdAt);
  return Number.isFinite(date) ? date : 0;
}

function deriveTags(videos: PublicVideo[]): TagSummary[] {
  const map = new Map<string, TagSummary>();
  for (const video of videos) {
    for (const name of video.tags) {
      const slug = tagSlug(name);
      const existing = map.get(slug);
      if (existing) existing.count += 1;
      else map.set(slug, { name, slug, count: 1 });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function HomePage() {
  useDocumentTitle(BRAND.title);
  const { videos, loading, error, refresh } = useVideos();
  const { tags } = useTags();
  useBodyLock(true);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const activeTag = params.get('tag') ?? '';
  const sortParam = params.get('sort');
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'curated';
  const [queryInput, setQueryInput] = useState(query);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [shelfLeft, setShelfLeft] = useState(false);
  const [shelfRight, setShelfRight] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const tagStripRef = useRef<HTMLDivElement>(null);
  const lastTrackedSearch = useRef('');

  useEffect(() => {
    setQueryInput(query);
  }, [query]);

  const updateParams = (patch: Record<string, string | null>) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true }
    );
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (aboutOpen) return;
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (typing) {
        if (event.key === 'Escape') (target as HTMLElement).blur();
        return;
      }
      if (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault();
        searchInput.current?.focus();
        searchInput.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aboutOpen]);

  const tagOptions = useMemo(() => (tags.length ? tags : deriveTags(videos)), [tags, videos]);
  const selectedTagName = useMemo(
    () => tagOptions.find((tag) => tag.slug === activeTag)?.name ?? null,
    [tagOptions, activeTag]
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const tagKey = activeTag.trim().toLowerCase();
    const result = videos.filter((video) => {
      if (tagKey && !video.tags.some((tag) => tagSlug(tag) === tagKey)) return false;
      if (!term) return true;
      return (
        video.title.toLowerCase().includes(term) ||
        video.description.toLowerCase().includes(term) ||
        video.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
    return result.sort((a, b) => {
      if (sort === 'curated') {
        const featured = Number(b.featured) - Number(a.featured);
        if (featured !== 0) return featured;
        return publishedTime(b) - publishedTime(a);
      }
      if (sort === 'newest') return publishedTime(b) - publishedTime(a);
      if (sort === 'views') return b.views - a.views || publishedTime(b) - publishedTime(a);
      return a.title.localeCompare(b.title);
    });
  }, [videos, query, activeTag, sort]);

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      lastTrackedSearch.current = '';
      return;
    }
    if (term.length < 2) return;
    const timer = window.setTimeout(() => {
      if (lastTrackedSearch.current === term) return;
      lastTrackedSearch.current = term;
      track('library_search', {
        query: term,
        results: filtered.length,
        tag: activeTag || null,
        sort
      });
    }, 650);
    return () => clearTimeout(timer);
  }, [query, filtered.length, activeTag, sort]);

  const featured = useMemo(
    () => videos.find((video) => video.featured) ?? videos[0] ?? null,
    [videos]
  );
  const hasFilters = Boolean(query.trim() || activeTag);

  const updateShelfEdges = useCallback(() => {
    const element = shelfRef.current;
    if (!element) {
      setShelfLeft(false);
      setShelfRight(false);
      return;
    }
    setShelfLeft(element.scrollLeft > 8);
    setShelfRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateShelfEdges();
    const element = shelfRef.current;
    const observer = new ResizeObserver(updateShelfEdges);
    if (element) observer.observe(element);
    window.addEventListener('resize', updateShelfEdges);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateShelfEdges);
    };
  }, [filtered.length, loading, updateShelfEdges]);

  useEffect(() => {
    const element = shelfRef.current;
    if (!element) return;
    element.scrollTo({ left: 0, behavior: 'auto' });
    const frame = requestAnimationFrame(updateShelfEdges);
    return () => cancelAnimationFrame(frame);
  }, [query, activeTag, sort, updateShelfEdges]);

  useEffect(() => {
    const element = shelfRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (element.scrollWidth <= element.clientWidth) return;
      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [filtered.length, loading]);

  useEffect(() => {
    const element = tagStripRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (element.scrollWidth <= element.clientWidth) return;
      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, []);

  const scrollShelf = (direction: -1 | 1) => {
    const element = shelfRef.current;
    if (!element) return;
    element.scrollBy({
      left: direction * Math.max(280, element.clientWidth * 0.8),
      behavior: 'smooth'
    });
  };

  const selectTag = (tag: string | null) => {
    updateParams({ tag });
    track('library_filter', { tag: tag ?? 'all' });
  };

  const changeSort = (next: string) => {
    if (!isSortKey(next)) return;
    updateParams({ sort: next });
    track('library_sort', { sort: next });
  };

  const clearFilters = () => {
    if (query.trim() || activeTag) {
      track('library_filter_clear', {
        query: query.trim() || null,
        tag: activeTag || null
      });
    }
    setQueryInput('');
    updateParams({ q: null, tag: null });
  };

  const resultLabel = loading && !videos.length
    ? 'Opening library'
    : hasFilters
      ? `${pluralize(filtered.length, 'reel')} found${selectedTagName ? ` in ${selectedTagName}` : ''}`
      : `${pluralize(videos.length, 'reel')} in the library`;

  return (
    <div className="app-shell">
      <SiteHeader feedSlug={featured?.slug ?? null} count={videos.length} />

      <main className="app-main" aria-label="Reel library">
        <div className="library-head">
          <div>
            <p className="eyebrow">The library</p>
            <h1>Cases worth studying.</h1>
          </div>
          <p className="library-head__count" aria-live="polite">
            {resultLabel}
          </p>
        </div>

        <div className="library-controls">
          <div className="searchbox app-search">
            <Search size={16} aria-hidden="true" />
            <label htmlFor="library-search" className="sr-only">
              Search the library
            </label>
            <input
              id="library-search"
              ref={searchInput}
              type="search"
              value={queryInput}
              placeholder="Search cases, tags…"
              autoComplete="off"
              onChange={(event) => {
                setQueryInput(event.target.value);
                updateParams({ q: event.target.value || null });
              }}
            />
            {queryInput ? (
              <button
                type="button"
                className="searchbox__clear"
                aria-label="Clear search"
                onClick={() => {
                  setQueryInput('');
                  updateParams({ q: null });
                  searchInput.current?.focus();
                }}
              >
                <X size={14} />
              </button>
            ) : (
              <kbd className="searchbox__kbd" title="Press / to search">
                /
              </kbd>
            )}
          </div>

          <div className="sortbox app-sort">
            <label htmlFor="library-sort" className="sr-only">
              Sort by
            </label>
            <select
              id="library-sort"
              value={sort}
              onChange={(event) => changeSort(event.target.value)}
            >
              {SORTS.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button type="button" className="app-clear" onClick={clearFilters}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <div className="tag-strip" role="group" aria-label="Filter by tag">
          <div className="tag-strip__scroll" ref={tagStripRef}>
            <button
              type="button"
              className={`tag-filter ${activeTag ? '' : 'tag-filter--active'}`.trim()}
              onClick={() => selectTag(null)}
              aria-pressed={!activeTag}
            >
              All reels
              <span>{videos.length}</span>
            </button>
            {tagOptions.map((tag) => (
              <button
                key={tag.slug}
                type="button"
                className={`tag-filter ${activeTag === tag.slug ? 'tag-filter--active' : ''}`.trim()}
                onClick={() => selectTag(activeTag === tag.slug ? null : tag.slug)}
                aria-pressed={activeTag === tag.slug}
              >
                {tag.name}
                <span>{tag.count}</span>
              </button>
            ))}
          </div>
        </div>

        <section className="library-shelf" id="library-shelf" aria-label="Reels">
          {error ? (
            <div className="shelf-message">
              <p className="eyebrow">Connection interrupted</p>
              <h2>The library is out of focus.</h2>
              <p>{error}</p>
              <button type="button" className="button button--mint" onClick={() => void refresh()}>
                <RotateCcw size={14} aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : loading && !videos.length ? (
            <div className="library-shelf__track" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <LibraryCardSkeleton key={index} index={index} />
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="shelf-message">
              <p className="eyebrow">The first cut</p>
              <h2>No reels published yet.</h2>
              <p>The library is ready. Publish a case from the studio and it will appear here.</p>
              <Link to="/admin" className="button button--mint">
                Open the studio
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="shelf-message">
              <p className="eyebrow">Nothing matched</p>
              <h2>No case fits those filters.</h2>
              <p>Try a broader search, or clear the filters to see the whole library.</p>
              <button type="button" className="button button--mint" onClick={clearFilters}>
                <RotateCcw size={14} aria-hidden="true" />
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div
                className="library-shelf__track"
                ref={shelfRef}
                onScroll={updateShelfEdges}
                tabIndex={0}
                aria-label="Scrollable reel shelf"
              >
                {filtered.map((video) => (
                  <LibraryCard
                    key={video.id}
                    video={video}
                    index={videos.indexOf(video)}
                    featured={video.featured}
                  />
                ))}
              </div>

              {(shelfLeft || shelfRight) && (
                <>
                  <button
                    type="button"
                    className="shelf-arrow shelf-arrow--left"
                    onClick={() => scrollShelf(-1)}
                    disabled={!shelfLeft}
                    aria-label="Previous reels"
                  >
                    <ChevronLeft size={19} />
                  </button>
                  <button
                    type="button"
                    className="shelf-arrow shelf-arrow--right"
                    onClick={() => scrollShelf(1)}
                    disabled={!shelfRight}
                    aria-label="More reels"
                  >
                    <ChevronRight size={19} />
                  </button>
                </>
              )}

            </>
          )}
        </section>

      </main>

      <nav className="app-mobile-nav" aria-label="App navigation">
        <Link
          to={featured ? `/watch/${featured.slug}` : '/'}
          className="app-mobile-nav__item app-mobile-nav__item--feed"
        >
          <Play size={19} fill="currentColor" aria-hidden="true" />
          <span>The feed</span>
        </Link>
        <button
          type="button"
          className={`app-mobile-nav__item${aboutOpen ? ' is-active' : ''}`}
          onClick={() => setAboutOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={aboutOpen}
        >
          <Info size={19} aria-hidden="true" />
          <span>About</span>
        </button>
      </nav>

      <SiteFooter />

      <Dialog
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        label={`About ${BRAND.name}`}
        className="about-dialog-wrap"
      >
        <SiteFooter variant="sheet" />
      </Dialog>
    </div>
  );
}
