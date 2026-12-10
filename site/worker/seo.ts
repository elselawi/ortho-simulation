import { AUTHOR } from '../shared/author';
import { BRAND } from '../shared/brand';
import type { PublicVideo } from '../shared/types';
import { escapeHtml, escapeXml } from './http';

export type SeoPageKind = 'home' | 'watch' | 'admin';

export interface SeoBundle {
  headExtras: string;
  fallbackHtml: string;
  jsonLd: string;
}

type JsonObject = Record<string, unknown>;

const PERSON_ID = '#ali';
const WEBSITE_ID = '#website';
const DEFAULT_OG_IMAGE = '/og-default.jpg?v=3';

function absolute(origin: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${origin}${path.startsWith('/') ? '' : '/'}${path}`;
}

function watchUrl(origin: string, video: PublicVideo): string {
  return `${origin}/watch/${encodeURIComponent(video.slug)}`;
}

function isoDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remaining = total % 60;
  return `PT${hours ? `${hours}H` : ''}${minutes ? `${minutes}M` : ''}${remaining ? `${remaining}S` : ''}` || 'PT0S';
}

function videoPoster(origin: string, video: PublicVideo): string {
  return absolute(origin, video.posterUrl ?? DEFAULT_OG_IMAGE);
}

function publishedAt(video: PublicVideo): string {
  return video.publishedAt ?? video.createdAt;
}

function safeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function personNode(origin: string): JsonObject {
  return {
    '@type': 'Person',
    '@id': `${origin}/${PERSON_ID}`,
    name: AUTHOR.name,
    alternateName: AUTHOR.fullName,
    jobTitle: AUTHOR.role,
    description: AUTHOR.bio,
    url: AUTHOR.projects.find((project) => project.name === 'Blog')?.url ?? AUTHOR.clinic.url,
    sameAs: [...AUTHOR.sameAs],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Mosul',
      addressRegion: 'Nineveh',
      addressCountry: 'IQ'
    },
    worksFor: { '@id': `${AUTHOR.clinic.url}#clinic` },
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'College of Dentistry, University of Mosul'
    },
    knowsAbout: [
      'Orthodontics',
      'Dental implants',
      'Cephalometric analysis',
      'Digital dentistry',
      'Clinical photography'
    ]
  };
}

function clinicNode(origin: string): JsonObject {
  return {
    '@type': ['MedicalClinic', 'Dentist'],
    '@id': `${AUTHOR.clinic.url}#clinic`,
    name: AUTHOR.clinic.name,
    description: AUTHOR.clinic.tagline,
    url: AUTHOR.clinic.url,
    sameAs: [AUTHOR.instagram.url],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Mosul',
      addressRegion: 'Nineveh',
      addressCountry: 'IQ'
    },
    founder: { '@id': `${origin}/${PERSON_ID}` },
    areaServed: 'Mosul, Iraq'
  };
}

function projectNodes(origin: string): JsonObject[] {
  const apexo = AUTHOR.projects.find((project) => project.name === 'Apexo');
  const shade = AUTHOR.projects.find((project) => project.name === 'Shade Master');
  const cephalometric = AUTHOR.projects.find((project) => project.name === 'Cephalometric Analysis');
  const blog = AUTHOR.projects.find((project) => project.name === 'Blog');
  const nodes: JsonObject[] = [];
  if (apexo) {
    nodes.push({
      '@type': 'SoftwareApplication',
      '@id': `${apexo.url}#software`,
      name: apexo.name,
      description: 'Open-source, offline-first dental practice management software.',
      url: apexo.url,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Windows, macOS, Linux, iOS, Android, Web',
      creator: { '@id': `${origin}/${PERSON_ID}` }
    });
  }
  if (shade) {
    nodes.push({
      '@type': 'SoftwareApplication',
      '@id': `${shade.url}#software`,
      name: shade.name,
      description: 'Clinical tooth-shade matching companion for dental professionals.',
      url: shade.url,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Android, Web',
      creator: { '@id': `${origin}/${PERSON_ID}` }
    });
  }
  if (cephalometric) {
    nodes.push({
      '@type': 'WebApplication',
      '@id': `${cephalometric.url}#software`,
      name: cephalometric.name,
      description: 'Web-based cephalometric analysis for clinicians.',
      url: cephalometric.url,
      applicationCategory: 'HealthApplication',
      browserRequirements: 'Requires JavaScript',
      creator: { '@id': `${origin}/${PERSON_ID}` }
    });
  }
  if (blog) {
    nodes.push({
      '@type': 'Blog',
      '@id': `${blog.url}#blog`,
      name: 'Ali Saleem Blog',
      url: blog.url,
      inLanguage: 'en',
      author: { '@id': `${origin}/${PERSON_ID}` }
    });
  }
  return nodes;
}

function websiteNode(origin: string): JsonObject {
  return {
    '@type': 'WebSite',
    '@id': `${origin}/${WEBSITE_ID}`,
    url: `${origin}/`,
    name: BRAND.name,
    alternateName: BRAND.tagline,
    description: BRAND.description,
    inLanguage: 'en',
    publisher: { '@id': `${origin}/${PERSON_ID}` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${origin}/?q={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    }
  };
}

function videoNode(origin: string, video: PublicVideo): JsonObject {
  const canonical = watchUrl(origin, video);
  const node: JsonObject = {
    '@type': 'VideoObject',
    '@id': `${canonical}#video`,
    name: video.title,
    description: video.description,
    url: canonical,
    mainEntityOfPage: canonical,
    thumbnailUrl: [videoPoster(origin, video)],
    uploadDate: publishedAt(video),
    dateModified: video.updatedAt,
    duration: isoDuration(video.durationSeconds),
    contentUrl: `${origin}${video.videoUrl}`,
    inLanguage: 'en',
    isAccessibleForFree: true,
    isFamilyFriendly: true,
    keywords: video.tags.join(', '),
    isPartOf: { '@id': `${origin}/${WEBSITE_ID}` },
    author: { '@id': `${origin}/${PERSON_ID}` },
    publisher: { '@id': `${origin}/${PERSON_ID}` },
    interactionStatistic: [
      {
        '@type': 'InteractionCounter',
        interactionType: { '@type': 'WatchAction' },
        userInteractionCount: video.views
      },
      {
        '@type': 'InteractionCounter',
        interactionType: { '@type': 'LikeAction' },
        userInteractionCount: video.likes
      }
    ]
  };
  if (video.transcript) {
    node.transcript = video.transcript;
    node.accessibilityFeature = ['captions', 'transcript'];
  }
  return node;
}

function breadcrumbNode(origin: string, video: PublicVideo): JsonObject {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${watchUrl(origin, video)}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Case library',
        item: `${origin}/#library`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: video.title,
        item: watchUrl(origin, video)
      }
    ]
  };
}

function homePageNode(origin: string, videos: PublicVideo[]): JsonObject {
  const latest = videos.reduce((value, video) => {
    const time = Date.parse(video.updatedAt);
    return Number.isFinite(time) && time > value ? time : value;
  }, 0);
  const node: JsonObject = {
    '@type': 'CollectionPage',
    '@id': `${origin}/#library`,
    url: `${origin}/`,
    name: BRAND.title,
    description: BRAND.description,
    inLanguage: 'en',
    isPartOf: { '@id': `${origin}/${WEBSITE_ID}` },
    mainEntity: {
      '@type': 'ItemList',
      name: `${BRAND.name} clinical motion library`,
      numberOfItems: videos.length,
      itemListOrder: 'https://schema.org/ItemListOrderDescending',
      itemListElement: videos.map((video, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: video.title,
        url: watchUrl(origin, video)
      }))
    }
  };
  if (latest) node.dateModified = new Date(latest).toISOString();
  return node;
}

function watchPageNode(origin: string, video: PublicVideo): JsonObject {
  const canonical = watchUrl(origin, video);
  return {
    '@type': 'ItemPage',
    '@id': `${canonical}#page`,
    url: canonical,
    name: `${video.title} — ${BRAND.name}`,
    description: video.description,
    inLanguage: 'en',
    isPartOf: { '@id': `${origin}/${WEBSITE_ID}` },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: videoPoster(origin, video),
      width: video.width || 1080,
      height: video.height || 1920
    },
    mainEntity: { '@id': `${canonical}#video` },
    author: { '@id': `${origin}/${PERSON_ID}` },
    datePublished: publishedAt(video),
    dateModified: video.updatedAt,
    breadcrumb: { '@id': `${canonical}#breadcrumb` }
  };
}

function buildJsonLd(origin: string, page: SeoPageKind, videos: PublicVideo[], video: PublicVideo | null): string {
  if (page === 'admin') return '';
  const graph: JsonObject[] = [
    personNode(origin),
    websiteNode(origin),
    clinicNode(origin),
    ...projectNodes(origin)
  ];
  if (page === 'home') {
    graph.push(homePageNode(origin, videos));
  } else if (page === 'watch' && video) {
    graph.push(watchPageNode(origin, video), videoNode(origin, video), breadcrumbNode(origin, video));
  }
  return safeJson({ '@context': 'https://schema.org', '@graph': graph });
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replaceAll('`', '&#96;');
}

function metaTagsForPage(
  origin: string,
  page: SeoPageKind,
  videos: PublicVideo[],
  video: PublicVideo | null
): string[] {
  const tags: string[] = [
    `<meta name="author" content="${escapeAttribute(AUTHOR.name)}">`,
    `<meta name="generator" content="orthoreels">`,
    `<meta name="application-name" content="${BRAND.name}">`,
    `<meta property="og:locale" content="en_US">`,
    `<link rel="sitemap" type="application/xml" title="Sitemap" href="${origin}/sitemap.xml">`,
    `<link rel="alternate" type="application/rss+xml" title="${escapeAttribute(`${BRAND.name} reel feed`)}" href="${origin}/feed.xml">`,
    `<link rel="alternate" type="application/json" title="${escapeAttribute(`${BRAND.name} machine-readable catalog`)}" href="${origin}/catalog.json">`,
    `<link rel="alternate" type="text/plain" title="${escapeAttribute(`${BRAND.name} LLM index`)}" href="${origin}/llms.txt">`,
    `<link rel="alternate" type="text/plain" title="${escapeAttribute(`${BRAND.name} full LLM index`)}" href="${origin}/llms-full.txt">`,
    `<link rel="author" href="${escapeAttribute(AUTHOR.projects.find((project) => project.name === 'Blog')?.url ?? AUTHOR.clinic.url)}">`,
    `<link rel="me" href="${escapeAttribute(AUTHOR.instagram.url)}">`
  ];

  if (page === 'home') {
    const topics = [...new Set(videos.flatMap((entry) => entry.tags))].slice(0, 16);
    tags.push(
      `<meta name="keywords" content="${escapeAttribute(['orthodontic videos', 'orthodontics', 'clinical motion library', BRAND.name, ...topics].join(', '))}">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta name="twitter:image:alt" content="${escapeAttribute(`${BRAND.name} — ${BRAND.tagline}`)}">`
    );
    const featured = videos[0];
    if (featured?.posterUrl) {
      tags.push(
        `<link rel="preload" as="image" href="${escapeAttribute(absolute(origin, featured.posterUrl))}" fetchpriority="high">`
      );
    }
  }

  if (page === 'watch' && video) {
    const canonical = watchUrl(origin, video);
    const poster = videoPoster(origin, video);
    tags.push(
      `<meta name="keywords" content="${escapeAttribute(['orthodontics', ...video.tags, AUTHOR.name, BRAND.name].join(', '))}">`,
      `<meta property="og:image:width" content="${video.posterUrl ? video.width || 1080 : 1200}">`,
      `<meta property="og:image:height" content="${video.posterUrl ? video.height || 1920 : 630}">`,
      `<meta name="twitter:image:alt" content="${escapeAttribute(video.title)}">`,
      `<meta property="og:video" content="${escapeAttribute(`${origin}${video.videoUrl}`)}">`,
      `<meta property="og:video:secure_url" content="${escapeAttribute(`${origin}${video.videoUrl}`)}">`,
      `<meta property="og:video:type" content="video/mp4">`,
      `<meta property="og:video:width" content="${video.width || 1080}">`,
      `<meta property="og:video:height" content="${video.height || 1920}">`,
      `<meta property="video:duration" content="${Math.round(video.durationSeconds)}">`,
      `<meta property="video:release_date" content="${escapeAttribute(publishedAt(video))}">`,
      ...video.tags.map((tag) => `<meta property="video:tag" content="${escapeAttribute(tag)}">`),
      `<meta property="article:published_time" content="${escapeAttribute(publishedAt(video))}">`,
      `<meta property="article:modified_time" content="${escapeAttribute(video.updatedAt)}">`,
      `<link rel="preload" as="image" href="${escapeAttribute(poster)}" fetchpriority="high">`,
      `<link rel="alternate" type="text/plain" title="${escapeAttribute(`${video.title} transcript`)}" href="${canonical}/transcript.txt">`
    );
  }

  return tags;
}

export function buildSeoBundle(
  origin: string,
  nonce: string,
  page: SeoPageKind,
  videos: PublicVideo[],
  video: PublicVideo | null
): SeoBundle {
  if (page === 'admin') {
    return { headExtras: '', fallbackHtml: '', jsonLd: '' };
  }
  const jsonLd = buildJsonLd(origin, page, videos, video);
  const tags = metaTagsForPage(origin, page, videos, video);
  if (jsonLd) {
    tags.push(
      `<script type="application/ld+json" nonce="${escapeAttribute(nonce)}">${jsonLd}</script>`
    );
  }
  return {
    headExtras: tags.join('\n'),
    fallbackHtml: page === 'home' ? renderHomeFallback(origin, videos) : video ? renderWatchFallback(origin, video) : '',
    jsonLd
  };
}

const FALLBACK_STYLE = `
  .orthoreels-static{max-width:1080px;margin:0 auto;padding:64px 24px 80px;color:#f4f1e8;font-family:'Instrument Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6}
  .orthoreels-static a{color:#a5b4fc}
  .orthoreels-static .kicker{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#a5b4fc;margin:0 0 18px}
  .orthoreels-static h1{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(44px,7vw,82px);line-height:.94;letter-spacing:-.035em;margin:0 0 22px;color:#f4f1e8}
  .orthoreels-static h2{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:30px;margin:48px 0 18px;color:#f4f1e8}
  .orthoreels-static .lede{max-width:670px;color:#9b9b9b;font-size:16px;margin:0 0 26px}
  .orthoreels-static .credit{color:#9b9b9b;font-size:13px;margin:24px 0 8px}
  .orthoreels-static .static-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:26px;margin:34px 0 0;padding:0;list-style:none}
  .orthoreels-static .static-card{border-top:1px solid rgba(255,255,255,.14);padding-top:16px}
  .orthoreels-static .static-card img{width:100%;height:auto;max-height:420px;object-fit:cover;border-radius:12px;display:block;margin-bottom:14px}
  .orthoreels-static .static-card h3{font-size:21px;line-height:1.2;margin:0 0 8px;font-weight:500}
  .orthoreels-static .static-card h3 a{color:#f4f1e8}
  .orthoreels-static .static-card p{color:#9b9b9b;font-size:13px;margin:0 0 10px}
  .orthoreels-static .static-card small{color:#777777;font-size:11px}
  .orthoreels-static .static-tags{color:#a5b4fc;font-size:11px;letter-spacing:.06em}
  .orthoreels-static .static-actions{display:flex;flex-wrap:wrap;gap:18px;margin-top:22px;font-size:13px}
  .orthoreels-static video{display:block;width:auto;max-width:100%;max-height:560px;height:auto;margin:0 0 24px;border-radius:14px;background:#000;border:1px solid rgba(255,255,255,.14)}
  @media(max-width:700px){.orthoreels-static video{width:100%;max-height:none}}
  .orthoreels-static .transcript{margin-top:30px;padding-top:20px;border-top:1px solid rgba(255,255,255,.14);color:#d0d0d0;font-size:14px;line-height:1.8}
  .orthoreels-static .transcript p{margin:0 0 1em}
  .orthoreels-static .static-meta{color:#777777;font-size:12px;margin:10px 0 20px}
  .orthoreels-static .static-empty{color:#9b9b9b;font-size:14px}
  .orthoreels-static .static-brand{display:flex;align-items:center;gap:12px;margin-bottom:28px}
  .orthoreels-static .static-brand img{width:48px;height:48px;border-radius:10px}
  .orthoreels-static .static-brand strong{font-family:'Instrument Sans',sans-serif;font-size:20px;font-weight:600;letter-spacing:-.055em;color:#f4f4f4}
`;

function authorLinks(origin: string): string {
  const items = [
    `<a href="${escapeAttribute(AUTHOR.clinic.url)}" rel="noreferrer">${escapeHtml(AUTHOR.clinic.name)}</a>`,
    `<a href="${escapeAttribute(AUTHOR.instagram.url)}" rel="me noreferrer">${escapeHtml(AUTHOR.instagram.handle)}</a>`,
    `<a href="${escapeAttribute(AUTHOR.github.url)}" rel="me noreferrer">${escapeHtml(AUTHOR.github.handle)} on GitHub</a>`,
    ...AUTHOR.projects.map(
      (project) => `<a href="${escapeAttribute(project.url)}" rel="noreferrer">${escapeHtml(project.name)}</a>`
    )
  ];
  return `<p class="credit">${escapeHtml(AUTHOR.credit)}</p><p class="credit">${escapeHtml(AUTHOR.bio)}</p><div class="static-actions">${items.join('')}<a href="${origin}/llms.txt">Machine-readable library</a></div>`;
}

function renderHomeFallback(origin: string, videos: PublicVideo[]): string {
  const cards = videos.length
    ? `<ul class="static-grid">${videos
        .map((video) => {
          const link = watchUrl(origin, video);
          const image = video.posterUrl
            ? `<img src="${escapeAttribute(absolute(origin, video.posterUrl))}" alt="${escapeAttribute(`${video.title} — clinical still`)}" width="${video.width || 1080}" height="${video.height || 1920}" loading="lazy">`
            : '';
          return `<li class="static-card">${image}<h3><a href="${link}">${escapeHtml(video.title)}</a></h3><p>${escapeHtml(video.description)}</p><p class="static-tags">${video.tags.map(escapeHtml).join(' · ')}</p><small>${Math.round(video.durationSeconds)} seconds · ${video.views} views</small></li>`;
        })
        .join('')}</ul>`
    : '<p class="static-empty">No reels have been published yet.</p>';

  return `<div class="orthoreels-static"><style>${FALLBACK_STYLE}</style><div class="static-brand"><img src="${origin}/logo.svg?v=3" alt=""><strong>${escapeHtml(BRAND.name)}</strong></div><p class="kicker">${escapeHtml(BRAND.tagline)}</p><h1>Cases worth studying.</h1><p class="lede">${escapeHtml(BRAND.description)}</p><p class="lede">This is the static catalog. The full site adds swipe navigation, keyboard controls, search and filtering. JavaScript is required for the interactive feed.</p><h2>Clinical motion library</h2>${cards}${authorLinks(origin)}</div>`;
}

function renderWatchFallback(origin: string, video: PublicVideo): string {
  const poster = video.posterUrl ? ` poster="${escapeAttribute(absolute(origin, video.posterUrl))}"` : '';
  const transcriptParagraphs = video.transcript
    ? video.transcript
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
        .join('')
    : '';
  const transcript = transcriptParagraphs
    ? `<div class="transcript"><h2>Transcript</h2>${transcriptParagraphs}</div>`
    : '';
  return `<div class="orthoreels-static"><style>${FALLBACK_STYLE}</style><div class="static-brand"><a href="${origin}/"><img src="${origin}/logo.svg?v=3" alt=""></a><strong>${escapeHtml(BRAND.name)}</strong></div><p class="kicker">Clinical motion library</p><h1>${escapeHtml(video.title)}</h1><p class="static-meta">${Math.round(video.durationSeconds)} seconds · ${escapeHtml(publishedAt(video))} · ${video.views} views</p><video controls preload="metadata" width="${video.width || 1080}" height="${video.height || 1920}"${poster} src="${escapeAttribute(`${origin}${video.videoUrl}`)}">Your browser cannot play this video. <a href="${escapeAttribute(`${origin}${video.videoUrl}`)}">Open the MP4</a>.</video><p class="lede">${escapeHtml(video.description)}</p><p class="static-tags">${video.tags.map(escapeHtml).join(' · ')}</p><div class="static-actions"><a href="${origin}/">Back to the library</a><a href="${watchUrl(origin, video)}/transcript.txt">Plain-text transcript</a></div>${transcript}${authorLinks(origin)}</div>`;
}

function markdownLinkText(value: string): string {
  return value.replace(/[\[\]]/g, '');
}

function formatDurationWords(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, '0')}`;
}

export function buildLlms(origin: string, videos: PublicVideo[], full: boolean): string {
  const header = `# ${BRAND.name} — ${BRAND.tagline}

> ${BRAND.description}

${BRAND.name} is a curated, clinically oriented motion library created by ${AUTHOR.name}, an ${AUTHOR.role.toLowerCase()} in Mosul, Iraq. It collects vertical case reels on orthodontic diagnosis, biomechanics, anchorage, finishing and retention.

Canonical site: ${origin}/
Author: ${AUTHOR.name} — ${AUTHOR.projects.find((project) => project.name === 'Blog')?.url}
Location: Mosul, Iraq
Clinic: ${AUTHOR.clinic.name} — ${AUTHOR.clinic.url}
Instagram: ${AUTHOR.instagram.handle} — ${AUTHOR.instagram.url}

When citing, credit "${BRAND.name} by Dr. Ali A. Saleem" and link to the canonical reel page.
`;

  const list = videos
    .map((video) => {
      const url = watchUrl(origin, video);
      const tags = video.tags.join(', ');
      return full
        ? `## ${markdownLinkText(video.title)}

URL: ${url}
Duration: ${formatDurationWords(video.durationSeconds)}
Published: ${publishedAt(video)}
Tags: ${tags}

${video.description}${video.transcript ? `\n\n### Transcript\n\n${video.transcript}` : ''}`
        : `- [${markdownLinkText(video.title)}](${url}) — ${formatDurationWords(video.durationSeconds)} · ${tags}\n  ${video.description}`;
    })
    .join('\n\n---\n\n');

  const resources = `

## Machine-readable resources

- Full LLM text: ${origin}/llms-full.txt
- JSON catalog: ${origin}/catalog.json
- RSS feed: ${origin}/feed.xml
- Sitemap: ${origin}/sitemap.xml
- Plain-text transcripts: append \`/transcript.txt\` to any reel URL

## Author's other projects

${AUTHOR.projects.map((project) => `- [${project.name}](${project.url}) — ${project.tagline}`).join('\n')}
- [${AUTHOR.clinic.name}](${AUTHOR.clinic.url}) — ${AUTHOR.clinic.tagline}
- [Instagram ${AUTHOR.instagram.handle}](${AUTHOR.instagram.url})
`;

  return full ? `${header}\n## Reels\n\n${list || 'No reels have been published yet.'}${resources}` : `${header}\n## Reels\n\n${list || 'No reels have been published yet.'}${resources}`;
}

export function buildCatalog(origin: string, videos: PublicVideo[]): string {
  const latest = videos.reduce((value, video) => {
    const time = Date.parse(video.updatedAt);
    return Number.isFinite(time) && time > value ? time : value;
  }, 0);
  return JSON.stringify(
    {
      name: BRAND.name,
      tagline: BRAND.tagline,
      description: BRAND.description,
      url: `${origin}/`,
      generatedAt: new Date().toISOString(),
      updatedAt: latest ? new Date(latest).toISOString() : null,
      copyright: `© ${BRAND.year} ${AUTHOR.name}`,
      author: {
        name: AUTHOR.name,
        fullName: AUTHOR.fullName,
        role: AUTHOR.role,
        location: AUTHOR.location,
        url: AUTHOR.projects.find((project) => project.name === 'Blog')?.url ?? AUTHOR.clinic.url,
        sameAs: [...AUTHOR.sameAs],
        clinic: AUTHOR.clinic,
        instagram: AUTHOR.instagram,
        projects: AUTHOR.projects
      },
      resources: {
        llms: `${origin}/llms.txt`,
        llmsFull: `${origin}/llms-full.txt`,
        rss: `${origin}/feed.xml`,
        sitemap: `${origin}/sitemap.xml`
      },
      reels: videos.map((video) => ({
        id: video.id,
        slug: video.slug,
        url: watchUrl(origin, video),
        title: video.title,
        description: video.description,
        tags: video.tags,
        transcript: video.transcript,
        durationSeconds: video.durationSeconds,
        duration: isoDuration(video.durationSeconds),
        publishedAt: publishedAt(video),
        updatedAt: video.updatedAt,
        posterUrl: videoPoster(origin, video),
        videoUrl: `${origin}${video.videoUrl}`,
        transcriptUrl: `${watchUrl(origin, video)}/transcript.txt`,
        views: video.views,
        likes: video.likes
      }))
    },
    null,
    2
  );
}

function rfc822(iso: string): string {
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) ? date.toUTCString() : new Date(0).toUTCString();
}

export function buildFeed(origin: string, videos: PublicVideo[]): string {
  const latest = videos.reduce((value, video) => {
    const time = Date.parse(video.updatedAt);
    return Number.isFinite(time) && time > value ? time : value;
  }, 0);
  const items = videos
    .slice(0, 50)
    .map((video) => {
      const url = watchUrl(origin, video);
      const categories = video.tags
        .map((tag) => `<category>${escapeXml(tag)}</category>`)
        .join('');
      const poster = videoPoster(origin, video);
      return `<item>
  <title>${escapeXml(video.title)}</title>
  <link>${escapeXml(url)}</link>
  <guid isPermaLink="true">${escapeXml(url)}</guid>
  <pubDate>${rfc822(publishedAt(video))}</pubDate>
  <dc:creator>${escapeXml(AUTHOR.name)}</dc:creator>
  ${categories}
  <description>${escapeXml(`${video.description} Duration: ${formatDurationWords(video.durationSeconds)}. Tags: ${video.tags.join(', ')}.`)}</description>
  <media:thumbnail url="${escapeXml(poster)}" width="${video.width || 1080}" height="${video.height || 1920}" />
  <media:content url="${escapeXml(`${origin}${video.videoUrl}`)}" medium="video" isDefault="true">
    <media:title type="plain">${escapeXml(video.title)}</media:title>
    <media:description type="plain">${escapeXml(video.description)}</media:description>
    <media:thumbnail url="${escapeXml(poster)}" width="${video.width || 1080}" height="${video.height || 1920}" />
  </media:content>
</item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>${escapeXml(BRAND.name)} — ${escapeXml(BRAND.tagline)}</title>
  <link>${escapeXml(`${origin}/`)}</link>
  <description>${escapeXml(BRAND.description)}</description>
  <language>en</language>
  <copyright>${escapeXml(`© ${BRAND.year} ${AUTHOR.name}`)}</copyright>
  <generator>${BRAND.name}</generator>
  <lastBuildDate>${rfc822(latest ? new Date(latest).toISOString() : new Date().toISOString())}</lastBuildDate>
  <atom:link href="${escapeXml(`${origin}/feed.xml`)}" rel="self" type="application/rss+xml" />
  <image>
    <url>${escapeXml(`${origin}/icon-512.png?v=3`)}</url>
    <title>${escapeXml(BRAND.name)}</title>
    <link>${escapeXml(`${origin}/`)}</link>
  </image>
${items}
</channel>
</rss>`;
}

export function buildTranscriptFile(origin: string, video: PublicVideo): string {
  const header = `${video.title}

${BRAND.name} — ${BRAND.tagline}
${watchUrl(origin, video)}
Published: ${publishedAt(video)}
Duration: ${formatDurationWords(video.durationSeconds)}
Tags: ${video.tags.join(', ')}

Description
-----------
${video.description}

Transcript
----------
`;
  return `${header}${video.transcript}\n`;
}

export function buildRobots(origin: string): string {
  const disallow = ['Disallow: /admin', 'Disallow: /api/'].join('\n');
  const aiAgents = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'anthropic-ai',
    'PerplexityBot',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot',
    'Amazonbot',
    'meta-externalagent'
  ];
  return `# ${BRAND.name} — search and AI crawlers are welcome to read public reels.
# Content-Signal asks for citation-friendly use of the public catalog.
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: *
Allow: /
${disallow}

${aiAgents
  .map(
    (agent) => `User-agent: ${agent}
Allow: /
${disallow}`
  )
  .join('\n\n')}

Sitemap: ${origin}/sitemap.xml
`;
}
