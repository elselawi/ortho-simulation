import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, X } from 'lucide-react';
import type { Difficulty, PublicVideo, SortKey, TagSummary } from '../../shared/types';
import { DIFFICULTIES, isDifficulty } from '../../shared/types';
import { LOCALE_META } from '../../shared/locales';
import { useDocumentTitle, useTags, useVideos } from '../lib/hooks';
import { formatReelCount } from '../lib/format';
import { tagSlug } from '../lib/tagSlug';
import { track } from '../lib/analytics';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { LibraryCard, LibraryCardSkeleton } from '../components/LibraryCard';
import { useI18n } from '../i18n';
import type { TranslationKey } from '../i18n/strings';
import { DIFFICULTY_LABEL_KEYS } from '../lib/difficulty';

const SORTS: { key: SortKey; labelKey: TranslationKey }[] = [
  { key: 'curated', labelKey: 'home.sortCurated' },
  { key: 'newest', labelKey: 'home.sortNewest' },
  { key: 'views', labelKey: 'home.sortWatched' },
  { key: 'title', labelKey: 'home.sortTitle' },
  { key: 'difficulty', labelKey: 'home.sortDifficulty' }
];

function isSortKey(value: string | null): value is SortKey {
  return (
    value === 'curated' ||
    value === 'newest' ||
    value === 'views' ||
    value === 'title' ||
    value === 'difficulty'
  );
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
  const { lang, t } = useI18n();
  useDocumentTitle(LOCALE_META[lang].title);
  const { videos, loading, error, refresh } = useVideos(lang);
  const { tags } = useTags(lang);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const activeTag = params.get('tag') ?? '';
  const sortParam = params.get('sort');
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'curated';
  const difficultyParam = params.get('difficulty');
  const activeDifficulty: Difficulty | null = isDifficulty(difficultyParam)
    ? difficultyParam
    : null;
  const [queryInput, setQueryInput] = useState(query);
  const searchInput = useRef<HTMLInputElement>(null);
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
  }, []);

  const tagOptions = useMemo(() => (tags.length ? tags : deriveTags(videos)), [tags, videos]);
  const selectedTagName = useMemo(
    () => tagOptions.find((tag) => tag.slug === activeTag)?.name ?? null,
    [tagOptions, activeTag]
  );

  /**
   * Search + tag narrowing happens before the difficulty filter so the
   * difficulty counts always describe the set a level button would show.
   */
  const searchFiltered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const tagKey = activeTag.trim().toLowerCase();
    return videos.filter((video) => {
      if (tagKey && !video.tags.some((tag) => tagSlug(tag) === tagKey)) return false;
      if (!term) return true;
      return (
        video.title.toLowerCase().includes(term) ||
        video.description.toLowerCase().includes(term) ||
        video.tags.some((tag) => tag.toLowerCase().includes(term)) ||
        t(DIFFICULTY_LABEL_KEYS[video.difficulty]).toLowerCase().includes(term)
      );
    });
  }, [videos, query, activeTag, t]);

  const difficultyCounts = useMemo(() => {
    const counts: Record<Difficulty, number> = { basic: 0, medium: 0, hard: 0 };
    for (const video of searchFiltered) counts[video.difficulty] += 1;
    return counts;
  }, [searchFiltered]);

  const filtered = useMemo(() => {
    const result = activeDifficulty
      ? searchFiltered.filter((video) => video.difficulty === activeDifficulty)
      : searchFiltered;
    return [...result].sort((a, b) => {
      if (sort === 'curated') {
        const featured = Number(b.featured) - Number(a.featured);
        if (featured !== 0) return featured;
        return publishedTime(b) - publishedTime(a);
      }
      if (sort === 'newest') return publishedTime(b) - publishedTime(a);
      if (sort === 'views') return b.views - a.views || publishedTime(b) - publishedTime(a);
      if (sort === 'difficulty') {
        return (
          DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty) ||
          publishedTime(b) - publishedTime(a)
        );
      }
      return a.title.localeCompare(b.title);
    });
  }, [searchFiltered, activeDifficulty, sort]);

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
        difficulty: activeDifficulty,
        sort,
        language: lang
      });
    }, 650);
    return () => clearTimeout(timer);
  }, [query, filtered.length, activeTag, activeDifficulty, sort, lang]);

  const featured = useMemo(
    () => videos.find((video) => video.featured) ?? videos[0] ?? null,
    [videos]
  );
  const hasFilters = Boolean(query.trim() || activeTag || activeDifficulty);

  const selectTag = (tag: string | null) => {
    updateParams({ tag });
    track('library_filter', { tag: tag ?? 'all', language: lang });
  };

  const selectDifficulty = (level: Difficulty | null) => {
    const next = level !== null && activeDifficulty === level ? null : level;
    updateParams({ difficulty: next });
    track('library_difficulty', {
      difficulty: next ?? 'all',
      language: lang
    });
  };

  const changeSort = (next: string) => {
    if (!isSortKey(next)) return;
    updateParams({ sort: next });
    track('library_sort', { sort: next, language: lang });
  };

  const clearFilters = () => {
    if (hasFilters) {
      track('library_filter_clear', {
        query: query.trim() || null,
        tag: activeTag || null,
        difficulty: activeDifficulty,
        language: lang
      });
    }
    setQueryInput('');
    updateParams({ q: null, tag: null, difficulty: null });
  };

  const filterSummary = [
    activeDifficulty ? t(DIFFICULTY_LABEL_KEYS[activeDifficulty]) : null,
    selectedTagName,
    query.trim() ? `“${query.trim()}”` : null
  ]
    .filter(Boolean)
    .join(' · ');

  const resultLabel =
    loading && !videos.length
      ? t('home.opening')
      : hasFilters
        ? `${formatReelCount(filtered.length, lang)} — ${filterSummary || t('home.filtered')}`
        : `${formatReelCount(videos.length, lang)} ${t('home.inLibrary')}`;

  return (
    <div className="library-page">
      <SiteHeader feedSlug={featured?.slug ?? null} count={videos.length} />

      <main className="library-main" aria-label={t('home.mainAria')}>
        <h1 className="sr-only">{t('home.mainAria')}</h1>
        <section className="library-browser" id="library" aria-label={t('home.shelfAria')}>
          <div className="library-toolbar">
            <div className="library-difficulty">
              <span className="library-filter-label">{t('home.difficultyGroup')}</span>
              <div
                className="difficulty-nav"
                role="group"
                aria-label={t('home.difficultyNavAria')}
              >
                <button
                  type="button"
                  className={`difficulty-nav__button difficulty-nav__button--all ${
                    activeDifficulty ? '' : 'is-active'
                  }`.trim()}
                  onClick={() => selectDifficulty(null)}
                  aria-pressed={!activeDifficulty}
                >
                  <span>{t('home.allLevels')}</span>
                  <small>{searchFiltered.length}</small>
                </button>
                {DIFFICULTIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={`difficulty-nav__button difficulty-nav__button--${level} ${
                      activeDifficulty === level ? 'is-active' : ''
                    }`.trim()}
                    onClick={() => selectDifficulty(level)}
                    aria-pressed={activeDifficulty === level}
                  >
                    <span className="difficulty-nav__dot" aria-hidden="true" />
                    <span>{t(DIFFICULTY_LABEL_KEYS[level])}</span>
                    <small>{difficultyCounts[level]}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="library-controls">
              <div className="app-search">
                <Search size={16} aria-hidden="true" />
                <label htmlFor="library-search" className="sr-only">
                  {t('home.searchLabel')}
                </label>
                <input
                  id="library-search"
                  ref={searchInput}
                  type="search"
                  value={queryInput}
                  placeholder={t('home.searchPlaceholder')}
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
                    aria-label={t('home.clearSearch')}
                    onClick={() => {
                      setQueryInput('');
                      updateParams({ q: null });
                      searchInput.current?.focus();
                    }}
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <kbd className="searchbox__kbd" title={t('home.searchTitle')}>
                    /
                  </kbd>
                )}
              </div>

              <div className="app-sort">
                <label htmlFor="library-sort" className="sr-only">
                  {t('home.sortLabel')}
                </label>
                <select
                  id="library-sort"
                  value={sort}
                  onChange={(event) => changeSort(event.target.value)}
                >
                  {SORTS.map((option) => (
                    <option key={option.key} value={option.key}>
                      {t(option.labelKey)}
                    </option>
                  ))}
                </select>
              </div>

              {hasFilters && (
                <button type="button" className="app-clear" onClick={clearFilters}>
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>{t('home.clear')}</span>
                </button>
              )}
            </div>

            <div className="tag-strip" role="group" aria-label={t('home.filterGroup')}>
              <div className="tag-strip__list">
                <button
                  type="button"
                  className={`tag-filter ${activeTag ? '' : 'tag-filter--active'}`.trim()}
                  onClick={() => selectTag(null)}
                  aria-pressed={!activeTag}
                >
                  {t('home.allReels')}
                  <span>{videos.length}</span>
                </button>
                {tagOptions.map((tag) => (
                  <button
                    key={tag.slug}
                    type="button"
                    className={`tag-filter ${
                      activeTag === tag.slug ? 'tag-filter--active' : ''
                    }`.trim()}
                    onClick={() => selectTag(activeTag === tag.slug ? null : tag.slug)}
                    aria-pressed={activeTag === tag.slug}
                  >
                    {tag.name}
                    <span>{tag.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="library-results">
              <p className="library-results__count" aria-live="polite">
                {resultLabel}
              </p>
            </div>
          </div>

          {error ? (
            <div className="library-message">
              <p className="eyebrow">{t('home.connectionInterrupted')}</p>
              <h2>{t('home.libraryOutOfFocus')}</h2>
              <p>{error}</p>
              <button type="button" className="button button--mint" onClick={() => void refresh()}>
                <RotateCcw size={14} aria-hidden="true" />
                {t('home.tryAgain')}
              </button>
            </div>
          ) : loading && !videos.length ? (
            <div className="library-grid" aria-hidden="true">
              {Array.from({ length: 8 }, (_, index) => (
                <LibraryCardSkeleton key={index} index={index} />
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="library-message">
              <p className="eyebrow">{t('home.firstCut')}</p>
              <h2>{t('home.noReels')}</h2>
              <p>{t('home.noReelsBody')}</p>
              <Link to="/admin" className="button button--mint">
                {t('home.openStudio')}
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="library-message">
              <p className="eyebrow">{t('home.nothingMatched')}</p>
              <h2>{t('home.noMatch')}</h2>
              <p>{t('home.noMatchBody')}</p>
              <button type="button" className="button button--mint" onClick={clearFilters}>
                <RotateCcw size={14} aria-hidden="true" />
                {t('home.clearFilters')}
              </button>
            </div>
          ) : (
            <div className="library-grid">
              {filtered.map((video, index) => (
                <LibraryCard key={video.id} video={video} index={index} featured={video.featured} />
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
