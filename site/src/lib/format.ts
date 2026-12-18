import type { VideoLang } from '../../shared/types';

function numberLocale(lang: VideoLang): string {
  return lang === 'ar' ? 'ar-IQ' : 'en';
}

function dateLocale(lang: VideoLang): string {
  return lang === 'ar' ? 'ar-IQ' : 'en-GB';
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const remaining = total % 60;
  return `${minutes}:${String(remaining).padStart(2, '0')}`;
}

export function formatRuntime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const remaining = total % 60;
  return `${minutes}:${String(remaining).padStart(2, '0')}`;
}

export function formatNumber(value: number, lang: VideoLang = 'en'): string {
  if (!Number.isFinite(value)) return numberLocale(lang) === 'ar-IQ' ? '٠' : '0';
  return new Intl.NumberFormat(numberLocale(lang)).format(value);
}

export function formatCount(value: number, lang: VideoLang = 'en'): string {
  if (!Number.isFinite(value)) return formatNumber(0, lang);
  if (value < 1000) return formatNumber(Math.max(0, Math.round(value)), lang);
  return new Intl.NumberFormat(numberLocale(lang), {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value);
}

export function formatDate(iso: string | null, lang: VideoLang = 'en'): string {
  if (!iso) return lang === 'ar' ? 'غير منشور' : 'Unpublished';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return lang === 'ar' ? 'غير معروف' : 'Unknown';
  return new Intl.DateTimeFormat(dateLocale(lang), {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

export function formatShortDate(iso: string | null, lang: VideoLang = 'en'): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(dateLocale(lang), { day: '2-digit', month: 'short' }).format(date);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** index;
  return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
}

export function padIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatFileDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

/** Localized "N reels" phrase with correct Arabic plural forms. */
export function formatReelCount(count: number, lang: VideoLang = 'en'): string {
  if (lang === 'en') {
    return `${formatNumber(count, 'en')} ${count === 1 ? 'reel' : 'reels'}`;
  }
  const category = new Intl.PluralRules('ar').select(count);
  switch (category) {
    case 'zero':
      return 'لا مقاطع';
    case 'one':
      return 'مقطع واحد';
    case 'two':
      return 'مقطعان';
    case 'few':
      return `${formatNumber(count, 'ar')} مقاطع`;
    case 'many':
      return `${formatNumber(count, 'ar')} مقطعًا`;
    default:
      return `${formatNumber(count, 'ar')} مقطع`;
  }
}

export function formatViewCount(count: number, lang: VideoLang = 'en'): string {
  if (lang === 'en') return `${formatCount(count, 'en')} ${count === 1 ? 'view' : 'views'}`;
  const category = new Intl.PluralRules('ar').select(count);
  switch (category) {
    case 'zero':
      return 'لا مشاهدات';
    case 'one':
      return 'مشاهدة واحدة';
    case 'two':
      return 'مشاهدتان';
    case 'few':
      return `${formatCount(count, 'ar')} مشاهدات`;
    case 'many':
      return `${formatCount(count, 'ar')} مشاهدة`;
    default:
      return `${formatCount(count, 'ar')} مشاهدة`;
  }
}

export function formatLikeCount(count: number, lang: VideoLang = 'en'): string {
  if (lang === 'en') return `${formatCount(count, 'en')} ${count === 1 ? 'like' : 'likes'}`;
  const category = new Intl.PluralRules('ar').select(count);
  switch (category) {
    case 'zero':
      return 'لا إعجابات';
    case 'one':
      return 'إعجاب واحد';
    case 'two':
      return 'إعجابان';
    case 'few':
      return `${formatCount(count, 'ar')} إعجابات`;
    case 'many':
      return `${formatCount(count, 'ar')} إعجابًا`;
    default:
      return `${formatCount(count, 'ar')} إعجاب`;
  }
}
