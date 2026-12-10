import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play, Sparkles } from 'lucide-react';
import type { PublicVideo } from '../../shared/types';
import { BRAND } from '../../shared/brand';
import { formatCount, formatDate, formatDuration, padIndex } from '../lib/format';

export function LibraryCard({
  video,
  index,
  featured = false
}: {
  video: PublicVideo;
  index: number;
  featured?: boolean;
}) {
  const [imageOk, setImageOk] = useState(true);
  const viewLabel = video.views === 0 ? 'New' : `${formatCount(video.views)} views`;

  return (
    <Link
      to={`/watch/${video.slug}`}
      className="library-card"
      aria-label={`Watch ${video.title}`}
    >
      <div className={`library-card__media ${imageOk ? '' : 'library-card__media--fallback'}`.trim()}>
        {video.posterUrl && imageOk ? (
          <img
            src={video.posterUrl}
            alt={`${video.title} — clinical still`}
            width={video.width || 1080}
            height={video.height || 1920}
            loading={index < 2 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={index === 0 ? 'high' : 'auto'}
            onError={() => setImageOk(false)}
          />
        ) : (
          <div className="library-card__fallback">
            <span>{video.tags[0] ?? BRAND.name}</span>
          </div>
        )}
        <span className="library-card__scrim" />

        <div className="library-card__top">
          <span className="library-card__index">{padIndex(index)}</span>
          {featured && (
            <span className="library-card__featured">
              <Sparkles size={10} aria-hidden="true" />
              Featured
            </span>
          )}
          <span className="library-card__duration">{formatDuration(video.durationSeconds)}</span>
        </div>

        <span className="library-card__play" aria-hidden="true">
          <Play size={19} fill="currentColor" />
        </span>

        <div className="library-card__content">
          <div className="library-card__tags">
            {video.tags.slice(0, 2).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
            {video.tags.length > 2 && <span className="library-card__tag-more">+{video.tags.length - 2}</span>}
          </div>
          <h2 className="library-card__title">{video.title}</h2>
          {video.description && <p className="library-card__description">{video.description}</p>}
          <div className="library-card__meta">
            <span>
              {viewLabel} <i aria-hidden="true">·</i> {formatDate(video.publishedAt)}
            </span>
            <span className="library-card__arrow" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function LibraryCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div className="library-card library-card--skeleton" aria-hidden="true">
      <div className="library-card__skeleton-media skeleton-shimmer" />
      <div className="library-card__skeleton-copy">
        <span className="skeleton-line" />
        <span className="skeleton-line skeleton-line--wide" />
        <span className="skeleton-line skeleton-line--short" />
      </div>
      {index === 0 && <span className="sr-only">Loading reels</span>}
    </div>
  );
}
