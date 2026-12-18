import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play, Sparkles } from 'lucide-react';
import type { PublicVideo } from '../../shared/types';
import { BRAND } from '../../shared/brand';
import { localePath } from '../../shared/locales';
import { formatDate, formatDuration, formatViewCount } from '../lib/format';
import { useI18n } from '../i18n';
import { DIFFICULTY_LABEL_KEYS } from '../lib/difficulty';

export function LibraryCard({
  video,
  index,
  featured = false
}: {
  video: PublicVideo;
  index: number;
  featured?: boolean;
}) {
  const { lang, t } = useI18n();
  const [imageOk, setImageOk] = useState(true);
  const viewLabel =
    video.views === 0 ? t('card.new') : formatViewCount(video.views, lang);
  const difficultyLabel = t(DIFFICULTY_LABEL_KEYS[video.difficulty]);

  return (
    <Link
      to={localePath(lang, `/watch/${video.slug}`)}
      className="library-card"
      aria-label={`${t('card.watch', { title: video.title })} · ${difficultyLabel}`}
    >
      <div className={`library-card__media ${imageOk ? '' : 'library-card__media--fallback'}`.trim()}>
        {video.posterUrl && imageOk ? (
          <img
            src={video.posterUrl}
            alt={t('card.clinicalStill', { title: video.title })}
            width={video.width || 1080}
            height={video.height || 1920}
            loading={index < 4 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={index === 0 ? 'high' : 'auto'}
            onError={() => setImageOk(false)}
          />
        ) : (
          <div className="library-card__fallback">
            <span>{video.tags[0] ?? BRAND.name}</span>
          </div>
        )}

        <div className="library-card__badges">
          <span className={`difficulty-badge difficulty-badge--${video.difficulty}`}>
            {difficultyLabel}
          </span>
          {featured && (
            <span className="library-card__featured">
              <Sparkles size={10} aria-hidden="true" />
              {t('card.featured')}
            </span>
          )}
        </div>
        <span className="library-card__duration">{formatDuration(video.durationSeconds)}</span>
        <span className="library-card__play" aria-hidden="true">
          <Play size={19} fill="currentColor" />
        </span>
      </div>

      <div className="library-card__body">
        {video.tags.length > 0 && (
          <div className="library-card__tags">
            {video.tags.slice(0, 2).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
            {video.tags.length > 2 && (
              <span className="library-card__tag-more">+{video.tags.length - 2}</span>
            )}
          </div>
        )}
        <h2 className="library-card__title">{video.title}</h2>
        {video.description && <p className="library-card__description">{video.description}</p>}
        <div className="library-card__meta">
          <span>
            {viewLabel} <i aria-hidden="true">·</i> {formatDate(video.publishedAt, lang)}
          </span>
          <span className="library-card__arrow" aria-hidden="true">
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function LibraryCardSkeleton({ index = 0 }: { index?: number }) {
  const { t } = useI18n();
  return (
    <div className="library-card library-card--skeleton" aria-hidden="true">
      <div className="library-card__skeleton-media skeleton-shimmer" />
      <div className="library-card__skeleton-copy">
        <span className="skeleton-line skeleton-line--short" />
        <span className="skeleton-line skeleton-line--wide" />
        <span className="skeleton-line" />
      </div>
      {index === 0 && <span className="sr-only">{t('card.loadingReels')}</span>}
    </div>
  );
}
