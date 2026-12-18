import type { Difficulty, VideoLang } from './types';

export interface LocaleMeta {
  htmlLang: string;
  dir: 'ltr' | 'rtl';
  ogLocale: string;
  ogLocaleAlternate: string;
  title: string;
  tagline: string;
  description: string;
  libraryName: string;
  difficulty: Record<Difficulty, string>;
  difficultyLabel: string;
  staticNote: string;
  reelsHeading: string;
  noReels: string;
  transcript: string;
  backToLibrary: string;
  plainTranscript: string;
  seconds: string;
  views: string;
  published: string;
  duration: string;
  tags: string;
  descriptionLabel: string;
  transcriptHeading: string;
  authorBio: string;
  authorCredit: string;
  machineReadable: string;
  videoUnsupported: string;
  openVideo: string;
  clinicalStill: string;
}

/**
 * Localized brand copy used by the Worker (document metadata, static fallbacks,
 * feeds, LLM indexes) and by the React app for document titles.
 */
export const LOCALE_META: Record<VideoLang, LocaleMeta> = {
  en: {
    htmlLang: 'en',
    dir: 'ltr',
    ogLocale: 'en_US',
    ogLocaleAlternate: 'ar_IQ',
    title: 'orthoreels — Clinical 3D graphics for orthodontists',
    tagline: 'Clinical 3D graphics for orthodontists',
    description:
      'A curated library of orthodontic cases and some biomechanics that are useful every day, shown in 3D. Watch, search and study clinical movement frame by frame.',
    libraryName: 'orthoreels clinical video library',
    difficulty: { basic: 'Basic', medium: 'Medium', hard: 'Advanced' },
    difficultyLabel: 'Difficulty',
    staticNote:
      'This is the static catalog. The full site adds difficulty filters, search, sorting, keyboard controls and an immersive reel feed. JavaScript is required for the interactive experience.',
    reelsHeading: 'Clinical video library',
    noReels: 'No reels have been published yet.',
    transcript: 'Transcript',
    backToLibrary: 'Back to the library',
    plainTranscript: 'Plain-text transcript',
    seconds: 'seconds',
    views: 'views',
    published: 'Published',
    duration: 'Duration',
    tags: 'Tags',
    descriptionLabel: 'Description',
    transcriptHeading: 'Transcript',
    authorBio:
      'Dentist in Mosul, Iraq. A programming and 3D graphics hobbyist. I document clinical movement and build software for the specialty. This is one of my projects.',
    authorCredit: 'Made with love by Dr. Ali A. Saleem in Mosul, Iraq.',
    machineReadable: 'Machine-readable library',
    videoUnsupported: 'Your browser cannot play this video.',
    openVideo: 'Open the MP4',
    clinicalStill: 'clinical still'
  },
  ar: {
    htmlLang: 'ar',
    dir: 'rtl',
    ogLocale: 'ar_IQ',
    ogLocaleAlternate: 'en_US',
    title: 'orthoreels — رسومات ثلاثية الأبعاد سريرية لأطباء تقويم الأسنان',
    tagline: 'رسومات ثلاثية الأبعاد سريرية لأطباء تقويم الأسنان',
    description:
      'مكتبة منتقاة من حالات تقويم الاسنان وبعض البايوميكانكس المفيدة في كل يوم، معروضة بتقنية ثلاثية الأبعاد. شاهد وابحث وادرس الحركة السريرية إطارًا بإطار.',
    libraryName: 'مكتبة orthoreels للفيديو السريري',
    difficulty: { basic: 'أساسي', medium: 'متوسط', hard: 'متقدم' },
    difficultyLabel: 'المستوى',
    staticNote:
      'هذا هو الفهرس الثابت. يضيف الموقع الكامل مرشحات المستوى والبحث والترتيب واختصارات لوحة المفاتيح وموجز المقاطع. يتطلب التفاعل تشغيل JavaScript.',
    reelsHeading: 'مكتبة الفيديو السريري',
    noReels: 'لم تُنشر أي مقاطع بعد.',
    transcript: 'النص المكتوب',
    backToLibrary: 'العودة إلى المكتبة',
    plainTranscript: 'النص المكتوب بصيغة نص عادي',
    seconds: 'ثانية',
    views: 'مشاهدة',
    published: 'نُشر في',
    duration: 'المدة',
    tags: 'الوسوم',
    descriptionLabel: 'الوصف',
    transcriptHeading: 'النص المكتوب',
    authorBio:
      'طبيب اسنان في الموصل، العراق. هاوي برمجة و3D graphics أوثّق الحركة السريرية وأبني برمجيات لتخصص طب الأسنان. وهذا احد مشاريعي',
    authorCredit: 'صُنع بحب على يد د. علي عبد الكريم سليم في الموصل، العراق.',
    machineReadable: 'المكتبة القابلة للقراءة آليًا',
    videoUnsupported: 'متصفحك لا يستطيع تشغيل هذا الفيديو.',
    openVideo: 'فتح ملف MP4',
    clinicalStill: 'لقطة سريرية'
  }
};

export function isVideoLang(value: unknown): value is VideoLang {
  return value === 'en' || value === 'ar';
}

export function localeDirection(lang: VideoLang): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

/** Adds or removes the `/ar` prefix while keeping the logical path untouched. */
export function localePath(lang: VideoLang, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'en') return clean;
  if (clean === '/') return '/ar';
  return `/ar${clean}`;
}

/** Splits `/ar/watch/slug` into `{ lang: 'ar', path: '/watch/slug' }`. */
export function parseLocalePath(pathname: string): { lang: VideoLang; path: string } {
  if (pathname === '/ar' || pathname === '/ar/') return { lang: 'ar', path: '/' };
  if (pathname.startsWith('/ar/')) {
    const rest = pathname.slice(3);
    return { lang: 'ar', path: rest || '/' };
  }
  return { lang: 'en', path: pathname || '/' };
}

export function otherLang(lang: VideoLang): VideoLang {
  return lang === 'ar' ? 'en' : 'ar';
}
