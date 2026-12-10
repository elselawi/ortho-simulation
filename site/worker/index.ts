import { BRAND } from '../shared/brand';
import type { PublicVideo, SortKey, VideoStatus } from '../shared/types';
import {
  adminIsConfigured,
  getAdminSession,
  handleLogin,
  handleLogout,
  handleSession,
  type Env
} from './auth';
import {
  apiError,
  clampInt,
  escapeXml,
  isSameOrigin,
  isRecord,
  json,
  readJson
} from './http';
import { handleAdminAnalytics } from './analytics';
import { handleAdminMediaUpload, handleMedia } from './media';
import {
  buildCatalog,
  buildFeed,
  buildLlms,
  buildRobots,
  buildSeoBundle,
  buildTranscriptFile,
  type SeoPageKind
} from './seo';
import {
  adjustLikes,
  createVideo,
  deleteVideo,
  getAdminStats,
  getPublicVideoBySlug,
  listAdminVideos,
  listTags,
  listVideos,
  parseVideoInput,
  recordView,
  updateVideo
} from './videos';

const SECURITY_HEADERS: Record<string, string> = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-origin'
};

function csp(secure: boolean, nonce: string): string {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' https://us-assets.i.posthog.com https://eu-assets.i.posthog.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "font-src 'self'",
    "connect-src 'self' https://us.i.posthog.com https://eu.i.posthog.com https://us-assets.i.posthog.com https://eu-assets.i.posthog.com",
    "manifest-src 'self'",
    "worker-src 'self'",
    secure ? 'upgrade-insecure-requests' : ''
  ]
    .filter(Boolean)
    .join('; ');
}

function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function robotsContent(noindex: boolean): string {
  return noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
}

function documentHeaders(secure: boolean, nonce: string): Headers {
  const headers = new Headers({
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'public, max-age=0, must-revalidate',
    ...SECURITY_HEADERS,
    'content-security-policy': csp(secure, nonce)
  });
  if (secure) {
    headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains');
  }
  return headers;
}

function machineHeaders(contentType: string): Headers {
  return new Headers({
    'content-type': contentType,
    'cache-control': 'public, max-age=3600',
    'access-control-allow-origin': '*',
    ...SECURITY_HEADERS
  });
}

function machineResponse(method: string, body: string, contentType: string): Response {
  const headers = machineHeaders(contentType);
  if (method === 'OPTIONS') {
    headers.set('access-control-allow-methods', 'GET, HEAD, OPTIONS');
    headers.set('access-control-allow-headers', 'content-type');
    return new Response(null, { status: 204, headers });
  }
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers });
  }
  return new Response(method === 'HEAD' ? null : body, { status: 200, headers });
}

interface PageMeta {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  canonical: string;
  ogType: string;
  noindex: boolean;
}

function truncateMeta(value: string, limit = 200): string {
  const normalized = value.replace(/\s+/g, ' ').trim();
  if (normalized.length <= limit) return normalized;
  return `${normalized.slice(0, limit - 1).trimEnd()}…`;
}

async function serveDocument(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: SECURITY_HEADERS });
  }
  const secure = url.protocol === 'https:';
  const defaultImage = `${url.origin}/og-default.jpg?v=3`;
  const isAdmin = url.pathname === '/admin' || url.pathname.startsWith('/admin/');
  const pageKind: SeoPageKind = isAdmin ? 'admin' : url.pathname.startsWith('/watch/') ? 'watch' : 'home';
  let notFound = false;
  let videos: PublicVideo[] = [];
  let currentVideo: PublicVideo | null = null;

  let meta: PageMeta = {
    title: BRAND.title,
    description: BRAND.description,
    image: defaultImage,
    imageAlt: `${BRAND.name} — ${BRAND.tagline}`,
    canonical: `${url.origin}/`,
    ogType: 'website',
    noindex: isAdmin
  };

  if (pageKind === 'home') {
    videos = await listVideos(env, { limit: 100, sort: 'curated' });
    meta = {
      ...meta,
      description: BRAND.description
    };
  } else if (pageKind === 'watch') {
    const slug = decodeURIComponent(url.pathname.slice('/watch/'.length)).replace(/\/+$/, '');
    currentVideo = slug ? await getPublicVideoBySlug(env, slug) : null;
    if (currentVideo) {
      videos = [currentVideo];
      meta = {
        title: `${currentVideo.title} — ${BRAND.name}`,
        description: truncateMeta(currentVideo.description || BRAND.description),
        image: currentVideo.posterUrl ? `${url.origin}${currentVideo.posterUrl}` : defaultImage,
        imageAlt: currentVideo.title,
        canonical: `${url.origin}/watch/${encodeURIComponent(currentVideo.slug)}`,
        ogType: 'video.other',
        noindex: false
      };
    } else {
      notFound = true;
      meta = {
        title: `Reel not found — ${BRAND.name}`,
        description: 'This reel is not in the library.',
        image: defaultImage,
        imageAlt: `${BRAND.name} — ${BRAND.tagline}`,
        canonical: `${url.origin}${url.pathname}`,
        ogType: 'website',
        noindex: true
      };
    }
  } else {
    meta = {
      title: `Studio — ${BRAND.name}`,
      description: `The ${BRAND.name} publishing studio.`,
      image: defaultImage,
      imageAlt: `${BRAND.name} studio`,
      canonical: `${url.origin}/admin`,
      ogType: 'website',
      noindex: true
    };
  }

  const assetResponse = await env.ASSETS.fetch(
    new Request(new URL('/index.html', url), {
      headers: { accept: 'text/html' }
    })
  );
  if (!assetResponse.ok) {
    return new Response('The site build is missing. Run `pnpm build` first.', { status: 500 });
  }

  const nonce = createNonce();
  const seo =
    isAdmin || notFound
      ? { headExtras: '', fallbackHtml: '', jsonLd: '' }
      : buildSeoBundle(url.origin, nonce, pageKind, videos, currentVideo);

  const rewriter = new HTMLRewriter();
  rewriter
    .on('title', {
      element(element) {
        element.setInnerContent(meta.title);
      }
    })
    .on('meta[name="description"]', {
      element(element) {
        element.setAttribute('content', meta.description);
      }
    })
    .on('meta[name="robots"]', {
      element(element) {
        element.setAttribute('content', robotsContent(meta.noindex));
      }
    })
    .on('meta[property="og:title"]', {
      element(element) {
        element.setAttribute('content', meta.title);
      }
    })
    .on('meta[property="og:description"]', {
      element(element) {
        element.setAttribute('content', meta.description);
      }
    })
    .on('meta[property="og:type"]', {
      element(element) {
        element.setAttribute('content', meta.ogType);
      }
    })
    .on('meta[property="og:url"]', {
      element(element) {
        element.setAttribute('content', meta.canonical);
      }
    })
    .on('meta[property="og:image"]', {
      element(element) {
        element.setAttribute('content', meta.image);
      }
    })
    .on('meta[property="og:image:alt"]', {
      element(element) {
        element.setAttribute('content', meta.imageAlt);
      }
    })
    .on('meta[property="og:site_name"]', {
      element(element) {
        element.setAttribute('content', BRAND.name);
      }
    })
    .on('meta[name="twitter:card"]', {
      element(element) {
        element.setAttribute('content', 'summary_large_image');
      }
    })
    .on('meta[name="twitter:title"]', {
      element(element) {
        element.setAttribute('content', meta.title);
      }
    })
    .on('meta[name="twitter:description"]', {
      element(element) {
        element.setAttribute('content', meta.description);
      }
    })
    .on('meta[name="twitter:image"]', {
      element(element) {
        element.setAttribute('content', meta.image);
      }
    })
    .on('link[rel="canonical"]', {
      element(element) {
        element.setAttribute('href', meta.canonical);
      }
    });

  if (seo.headExtras) {
    rewriter.on('head', {
      element(element) {
        element.append(seo.headExtras, { html: true });
      }
    });
  }
  if (seo.fallbackHtml) {
    rewriter.on('#root', {
      element(element) {
        element.setInnerContent(seo.fallbackHtml, { html: true });
      }
    });
  }

  const transformed = rewriter.transform(assetResponse);
  const headers = documentHeaders(secure, nonce);
  headers.set('x-robots-tag', robotsContent(meta.noindex));
  return new Response(request.method === 'HEAD' ? null : transformed.body, {
    status: notFound ? 404 : 200,
    headers
  });
}

function isoDate(value: string): string {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : new Date().toISOString();
}

async function serveSitemap(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 });
  }
  const videos = await listVideos(env, { limit: 500, sort: 'newest' });
  const latest = videos.reduce((value, video) => {
    const time = Date.parse(video.updatedAt);
    return Number.isFinite(time) && time > value ? time : value;
  }, 0);
  const origin = url.origin;

  const videoEntries = videos.map((video) => {
    const loc = `${origin}/watch/${encodeURIComponent(video.slug)}`;
    const poster = video.posterUrl ? `${origin}${video.posterUrl}` : `${origin}/og-default.jpg?v=3`;
    const content = `${origin}${video.videoUrl}`;
    const tags = video.tags
      .map((tag) => `<video:tag>${escapeXml(tag)}</video:tag>`)
      .join('');
    return `<url>
  <loc>${escapeXml(loc)}</loc>
  <lastmod>${escapeXml(isoDate(video.updatedAt).slice(0, 10))}</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.8</priority>
  <video:video>
    <video:thumbnail_loc>${escapeXml(poster)}</video:thumbnail_loc>
    <video:title>${escapeXml(video.title)}</video:title>
    <video:description>${escapeXml(video.description)}</video:description>
    <video:content_loc>${escapeXml(content)}</video:content_loc>
    <video:duration>${Math.max(1, Math.round(video.durationSeconds))}</video:duration>
    <video:publication_date>${escapeXml(isoDate(video.publishedAt ?? video.createdAt))}</video:publication_date>
    <video:family_friendly>yes</video:family_friendly>
    ${tags}
  </video:video>
</url>`;
  });

  const entries = [
    `<url>
  <loc>${escapeXml(`${origin}/`)}</loc>
  ${latest ? `<lastmod>${escapeXml(isoDate(new Date(latest).toISOString()).slice(0, 10))}</lastmod>` : ''}
  <changefreq>weekly</changefreq>
  <priority>1.0</priority>
</url>`,
    ...videoEntries
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries.join('\n')}\n</urlset>`;
  const headers = new Headers({
    'content-type': 'application/xml; charset=utf-8',
    'cache-control': 'public, max-age=3600',
    ...SECURITY_HEADERS
  });
  return new Response(request.method === 'HEAD' ? null : xml, { status: 200, headers });
}

function serveRobots(url: URL): Response {
  return new Response(buildRobots(url.origin), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      ...SECURITY_HEADERS
    }
  });
}

async function serveLlms(request: Request, env: Env, url: URL, full: boolean): Promise<Response> {
  const videos = await listVideos(env, { limit: 200, sort: 'newest' });
  return machineResponse(request.method, buildLlms(url.origin, videos, full), 'text/plain; charset=utf-8');
}

async function serveCatalog(request: Request, env: Env, url: URL): Promise<Response> {
  const videos = await listVideos(env, { limit: 200, sort: 'newest' });
  return machineResponse(request.method, buildCatalog(url.origin, videos), 'application/json; charset=utf-8');
}

async function serveFeed(request: Request, env: Env, url: URL): Promise<Response> {
  const videos = await listVideos(env, { limit: 200, sort: 'newest' });
  return machineResponse(request.method, buildFeed(url.origin, videos), 'application/rss+xml; charset=utf-8');
}

async function serveTranscript(request: Request, env: Env, url: URL): Promise<Response> {
  const match = /^\/watch\/([^/]+)\/transcript\.txt$/.exec(url.pathname);
  const slug = match ? decodeURIComponent(match[1] ?? '') : '';
  const video = slug ? await getPublicVideoBySlug(env, slug) : null;
  if (!video || !video.transcript) {
    return new Response('Transcript not found.', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS }
    });
  }
  return machineResponse(request.method, buildTranscriptFile(url.origin, video), 'text/plain; charset=utf-8');
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, '') || '/api';
  const method = request.method;

  if (path === '/api/health' && method === 'GET') {
    return json({ ok: true, service: 'orthoreels', adminConfigured: adminIsConfigured(env) });
  }

  if (path === '/api/videos' && method === 'GET') {
    const q = url.searchParams.get('q') ?? undefined;
    const tag = url.searchParams.get('tag') ?? undefined;
    const sortParam = url.searchParams.get('sort');
    const allowedSorts: SortKey[] = ['curated', 'newest', 'views', 'title'];
    const sort = allowedSorts.includes(sortParam as SortKey) ? (sortParam as SortKey) : 'curated';
    const limit = clampInt(url.searchParams.get('limit'), 100, 1, 200);
    const offset = clampInt(url.searchParams.get('offset'), 0, 0, 10_000);
    const videos = await listVideos(env, { q, tag, sort, limit, offset });
    return json({ videos });
  }

  if (path === '/api/tags' && method === 'GET') {
    return json({ tags: await listTags(env) });
  }

  if (path === '/api/admin/login' && method === 'POST') {
    if (!isSameOrigin(request)) return apiError(403, 'cross_origin');
    return handleLogin(request, env);
  }
  if (path === '/api/admin/logout' && method === 'POST') {
    if (!isSameOrigin(request)) return apiError(403, 'cross_origin');
    return handleLogout(request, env);
  }
  if (path === '/api/admin/session' && method === 'GET') {
    return handleSession(request, env);
  }

  const adminSession = path.startsWith('/api/admin/') ? await getAdminSession(request, env) : null;
  if (path.startsWith('/api/admin/') && !adminSession) return apiError(401, 'unauthorized');
  if (path.startsWith('/api/admin/') && method !== 'GET' && !isSameOrigin(request)) {
    return apiError(403, 'cross_origin');
  }

  if (path === '/api/admin/videos' && method === 'GET') {
    const statusParam = url.searchParams.get('status');
    const status: VideoStatus | 'all' =
      statusParam === 'published' || statusParam === 'draft' ? statusParam : 'all';
    return json({ videos: await listAdminVideos(env, { status }) });
  }

  if (path === '/api/admin/stats' && method === 'GET') {
    return json({ stats: await getAdminStats(env) });
  }

  if (path === '/api/admin/analytics' && method === 'GET') {
    return handleAdminAnalytics(env, url.searchParams.get('refresh') === '1');
  }

  if (path === '/api/admin/media' && method === 'POST') {
    return handleAdminMediaUpload(request, env, url);
  }

  if (path === '/api/admin/videos' && method === 'POST') {
    let body: unknown;
    try {
      body = await readJson(request);
    } catch (error) {
      return apiError(400, 'invalid_request', error instanceof Error ? error.message : 'Invalid request.');
    }
    const parsed = parseVideoInput(body);
    if (!parsed.value) return apiError(400, 'invalid_video', parsed.error);
    try {
      const video = await createVideo(env, parsed.value);
      return json({ video }, { status: 201 });
    } catch (error) {
      return apiError(400, 'video_not_saved', error instanceof Error ? error.message : 'The reel could not be saved.');
    }
  }

  const adminVideoMatch = /^\/api\/admin\/videos\/([A-Za-z0-9-]+)$/.exec(path);
  if (adminVideoMatch) {
    const id = adminVideoMatch[1] ?? '';
    if (method === 'PATCH') {
      let body: unknown;
      try {
        body = await readJson(request);
      } catch (error) {
        return apiError(400, 'invalid_request', error instanceof Error ? error.message : 'Invalid request.');
      }
      const parsed = parseVideoInput(body);
      if (!parsed.value) return apiError(400, 'invalid_video', parsed.error);
      try {
        const result = await updateVideo(env, id, parsed.value);
        if (result.notFound || !result.video) return apiError(404, 'not_found', 'That reel no longer exists.');
        return json({ video: result.video });
      } catch (error) {
        return apiError(400, 'video_not_saved', error instanceof Error ? error.message : 'The reel could not be saved.');
      }
    }
    if (method === 'DELETE') {
      const deleted = await deleteVideo(env, id);
      if (!deleted) return apiError(404, 'not_found', 'That reel no longer exists.');
      return json({ deleted: true });
    }
    return apiError(405, 'method_not_allowed');
  }

  const likeMatch = /^\/api\/videos\/([^/]+)\/like$/.exec(path);
  if (likeMatch && method === 'POST') {
    if (!isSameOrigin(request)) return apiError(403, 'cross_origin');
    let body: unknown;
    try {
      body = await readJson(request);
    } catch {
      body = null;
    }
    const action = isRecord(body) && body.action === 'unlike' ? 'unlike' : 'like';
    const likes = await adjustLikes(env, decodeURIComponent(likeMatch[1] ?? ''), action === 'like' ? 1 : -1);
    if (likes === null) return apiError(404, 'not_found');
    return json({ likes });
  }

  const viewMatch = /^\/api\/videos\/([^/]+)\/view$/.exec(path);
  if (viewMatch && method === 'POST') {
    if (!isSameOrigin(request)) return apiError(403, 'cross_origin');
    const views = await recordView(env, decodeURIComponent(viewMatch[1] ?? ''));
    if (views === null) return apiError(404, 'not_found');
    return json({ views });
  }

  const publicVideoMatch = /^\/api\/videos\/([^/]+)$/.exec(path);
  if (publicVideoMatch && method === 'GET') {
    const video = await getPublicVideoBySlug(env, decodeURIComponent(publicVideoMatch[1] ?? ''));
    if (!video) return apiError(404, 'not_found');
    return json({ video });
  }

  return apiError(404, 'not_found');
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) {
        return await handleApi(request, env, url);
      }
      if (url.pathname.startsWith('/media/')) {
        return await handleMedia(request, env, url);
      }
      if (url.pathname === '/sitemap.xml') {
        return await serveSitemap(request, env, url);
      }
      if (url.pathname === '/robots.txt') {
        return serveRobots(url);
      }
      if (url.pathname === '/llms.txt') {
        return await serveLlms(request, env, url, false);
      }
      if (url.pathname === '/llms-full.txt') {
        return await serveLlms(request, env, url, true);
      }
      if (url.pathname === '/catalog.json') {
        return await serveCatalog(request, env, url);
      }
      if (url.pathname === '/feed.xml') {
        return await serveFeed(request, env, url);
      }
      if (/^\/watch\/[^/]+\/transcript\.txt$/.test(url.pathname)) {
        return await serveTranscript(request, env, url);
      }
      if (
        url.pathname === '/' ||
        url.pathname.startsWith('/watch/') ||
        url.pathname === '/admin' ||
        url.pathname.startsWith('/admin/')
      ) {
        return await serveDocument(request, env, url);
      }
      return await env.ASSETS.fetch(request);
    } catch (error) {
      console.error('unhandled request error', error);
      if (url.pathname.startsWith('/api/')) {
        return apiError(500, 'internal_error', 'Something went wrong. Please try again.');
      }
      return new Response('Something went wrong.', {
        status: 500,
        headers: { 'content-type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS }
      });
    }
  }
} satisfies ExportedHandler<Env>;
