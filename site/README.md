# orthoreels — clinical 3D graphics for orthodontists

A searchable video library for the orthodontic cases rendered in this repo, presented in
clinical 3D. The public home is a normal vertically scrolling library with prominent
difficulty navigation; the watch page is an immersive vertical reel feed. The admin studio
publishes bilingual cases to Cloudflare.

**Live:** [cusp-ortho.alisaleem.workers.dev](https://cusp-ortho.alisaleem.workers.dev)  
**Studio:** [/admin](https://cusp-ortho.alisaleem.workers.dev/admin)

> **Launch credentials:** the admin username is `admin`; the generated password and
> session secret are stored in [`site/.secrets.local`](./.secrets.local) (git-ignored,
> mode 600). Change them with the commands in [Rotate the admin credentials](#rotate-the-admin-credentials).

---

## What is in here

**Public**

- **Library home:** a sticky top bar, then the library itself: a prominent difficulty switcher (All / Basic / Medium / Advanced with live counts), search, tag filters and sort, followed by a responsive card grid. The page scrolls vertically like a normal website — no fixed app viewport, no bottom app navbar and no locked scroll.
- **Bilingual English / Arabic:** the public site mirrors to RTL on `/ar`, with a language switch in the top bar and another above the like controls on a reel. A first visit to the site follows the browser's preferred language, with the time zone as a fallback; the manual choice is remembered. The studio stays in English.
- **Difficulty navigation:** every case is graded `basic`, `medium` or `hard`. The library difficulty switcher filters instantly with counts and is reflected in the URL (`/?difficulty=basic`), cards carry a colour-coded difficulty badge, and watch pages show a difficulty badge that links back to that filtered library.
- Search across title, description, tags and difficulty; filter by any tag and by difficulty; sort by curated, newest, most watched, A–Z or difficulty.
- On phones the sticky top bar keeps the brand, language switch and feed link; the footer and its About/project links remain in the normal page flow.
- Deep-indigo brand system inspired by the orthoreels logo (`#312E81`), with lighter indigo tints for contrast and accessibility. Responsive down to 390 px with reduced-motion and keyboard focus support.
- A use/attribution note in the footer: videos may be used in projects and lectures with a credit and link back to orthoreels.
- Immersive `/watch/<slug>` (English) and `/ar/watch/<slug>` (Arabic) feed with vertically snapping slides, swipe navigation on
  touch, up/down arrow navigation, `Space` play/pause, seek, mute, fullscreen, like,
  share, copy link and a keyboard-shortcut sheet. **Clean view** (`V` key or the chevron
  button above the case label) strips every overlay and gradient for a video-only view.
- Deep-linkable reels with dynamic title, description, Open Graph, Twitter and video
  metadata injected at the edge.
- **Search and AI discovery:** localized JSON-LD (`Person`, `WebSite`, `VideoObject`, `ItemPage`,
  `BreadcrumbList`, `CollectionPage`/`ItemList`), `hreflang` alternates, video sitemap extensions, per-language RSS, a
  server-rendered no-JavaScript catalog, `/llms.txt`, `/llms-full.txt`, a machine-readable
  `/catalog.json`, and plain-text transcripts for every reel.

**By [Dr. Ali A. Saleem](https://blog.apexo.app/)** — dentist and 3D graphics hobbyist in Mosul, Iraq.
The footer links to his other projects: [Apexo](https://apexo.app),
[Shade Master](https://shade.apexo.app/),
[Cephalometric Analysis](https://cephalometric.apexo.app/),
[his blog](https://blog.apexo.app/),
[Instagram](https://www.instagram.com/alidentclinic/),
[GitHub](https://github.com/elselawi) and
[Alident Clinic](https://alidentclinic.com/en).

**Studio**

- Username/password sign-in backed by Cloudflare secrets, signed HttpOnly session cookie
  and D1-backed login throttling.
- **English and Arabic video tabs** for the same case: each language has its own drag-and-drop video, poster, title, description and transcript. The case ID, URL slug, difficulty, tags, visibility, featured flag and counters are shared.
- Drag-and-drop upload with progress, client-side duration/resolution probing and
  automatic poster capture from the first compelling frame — per language.
- Difficulty (`Basic` / `Medium` / `Advanced`), up to eight shared tags, draft/published visibility and the featured flag.
- Edit metadata or replace media; publish/unpublish; feature; copy public link; delete
  from both D1 and R2.
- Dashboard with published/draft counts, views, likes and R2 storage usage.
- **PostHog audience analytics** in the studio: pageviews, unique visitors, reel plays,
  likes/shares, 14-day trend, top reels, referrers, countries and search terms. Data is
  queried server-side so the PostHog personal API key never reaches the browser.

**Infrastructure**

- Cloudflare Worker using **Workers Assets** for the Vite build.
- **D1** for the catalog, tags, counts and login throttling.
- **R2** for videos and posters, streamed through the Worker with HTTP Range support
  (seekable video) and immutable cache headers for versioned URLs.
- No accounts for viewers. No video platform dependency. Everything is on Cloudflare.

---

## Architecture

```
Browser
  ├── /                    Worker → ASSETS /index.html + injected meta
  ├── /watch/:slug         Worker → ASSETS /index.html + per-reel meta
  ├── /ar, /ar/watch/:slug Worker → ASSETS /index.html + Arabic meta, hreflang
  ├── /admin               Worker → ASSETS /index.html (noindex)
  ├── /api/videos?lang=ar, /api/tags?lang=ar, /api/videos/:slug/{view,like}
  ├── /media/{en|ar}/{video,poster}/:id?v=...   (old unprefixed URLs stay English)
  ├── /feed.xml, /ar/feed.xml
  ├── /watch/:slug/transcript.txt, /ar/watch/:slug/transcript.txt
  └── /sitemap.xml, /robots.txt

Worker (worker/index.ts)
  ├── auth.ts       HMAC-signed session, constant-time credential checks, throttling
  ├── videos.ts     bilingual D1 catalog queries, validation, CRUD, view/like counters
  ├── media.ts      uploads to R2, signed/public range streaming, cache semantics
  └── http.ts       JSON, cookies, origin checks, LIKE escaping

React app (src/)
  ├── HomePage      vertically scrolling grid, difficulty/tag/search/sort state in the URL
  ├── WatchPage     snap feed, autoplay coordination, controls, shortcuts, language switch
  ├── i18n/         language provider, browser/time-zone detection, EN/AR dictionaries
  ├── AdminPage     session gate → login or studio
  └── admin/        dashboard, editor, upload/poster pipeline
```

### D1 schema

- `videos` — one row per case. The original columns hold the English video/editorial
  fields; `*_ar` columns hold the Arabic video, poster, title, description, transcript,
  dimensions and duration. `difficulty` (`basic` / `medium` / `hard`), status, featured,
  views, likes and timestamps are shared.
- `tags`, `video_tags` — many-to-many tags with stable slugs.
- `login_attempts` — short-lived per-IP throttle for the admin login.

Migrations live in [`migrations/`](./migrations). `0001_init.sql` and
`0002_transcripts.sql` are the original schema; `0003_bilingual.sql` adds the Arabic
columns and `0004_difficulty.sql` adds the difficulty column/index. Apply new migrations
with `pnpm db:migrate:local` / `pnpm db:migrate:remote`.

### R2 layout

```
videos/YYYY/MM/<uuid>.mp4
posters/YYYY/MM/<uuid>.jpg
previews/YYYY/MM/<uuid>.mp4   (optional, not used by the current seed)
```

Public media is served by the Worker, never directly from the bucket. Drafts are only
available to a signed-in admin. Videos support `Range` requests; versions are encoded in
the URL (`?v=<updated_at_ms>`) so the app can cache posters/videos as immutable.

---

## Local development

Requirements: Node 22.18+, pnpm 10+, and a Cloudflare account (only for remote work).
The site is its own pnpm project; it is intentionally separate from the root simulation
app and from `video-tools/`.

```bash
cd site
pnpm install
pnpm db:migrate:local
pnpm dev
```

- Web: <http://localhost:8788>
- API (Wrangler): <http://localhost:8787>
- Studio: <http://localhost:8788/admin>

`pnpm dev` runs Vite and `wrangler dev --local` together. Vite proxies `/api`, `/media`,
`/sitemap.xml` and `/robots.txt` to the local Worker. Local D1 and R2 state live under
`.wrangler/`, which is ignored.

Create `site/.dev.vars` for local secrets (already present in this working copy):

```dotenv
ADMIN_USERNAME=admin
ADMIN_PASSWORD=dev-only-password-change-me
SESSION_SECRET=dev-only-session-secret-change-me-0123456789abcdef
```

### Useful commands

```bash
pnpm typecheck            # app + Worker TypeScript
pnpm build                # typecheck + production Vite build
pnpm db:migrate:local     # apply new D1 migrations locally
pnpm db:migrate:remote    # apply new D1 migrations to Cloudflare
pnpm deploy               # build + `wrangler deploy`
```

Use the project-local Wrangler (`pnpm exec wrangler …`) rather than a globally installed
one. Local `.wrangler` state created by a newer Wrangler can fail under an older binary.

### Seeding

Production was seeded with the deep-bite case plus three chapter clips. The reproducible
seed script is [`scripts/seed.mjs`](./scripts/seed.mjs); it uploads through the same
authenticated media API the studio uses, so it also acts as an integration test.

Source files are expected in `site/.seed/` (ignored):

```
deep-bite-tad-anterior-intrusion-final.mp4
diagnosis.mp4
technique.mp4
finishing.mp4
full-poster.jpg
diagnosis-poster.jpg
technique-poster.jpg
finishing-poster.jpg
```

The chapter clips were cut from the full render with the repo's ffmpeg binary; posters were
taken from the **silent** reel so captions aren't baked into thumbnails.

Each entry in the seed array is the English locale and carries the shared `difficulty`
(`basic`, `medium` or `hard`); an optional `ar` block adds the Arabic video, poster,
title, description, transcript and duration for the same case. The script preserves an
existing Arabic variant when an entry has no `ar` block, and skips a case whose media,
text and difficulty already match.

```bash
# local
node --env-file=.dev.vars scripts/seed.mjs

# production
set -a; source .secrets.local; set +a
ORTHOREELS_BASE_URL=https://cusp-ortho.alisaleem.workers.dev node scripts/seed.mjs
```

The script is safe to re-run. The full upload checklist, API payload example and
verification commands live in the
[orthoreels publishing skill](../.agents/skills/orthoreels-publishing/SKILL.md).

---

## Publishing workflow

1. Sign in at `/admin`.
2. **Upload a reel** and choose the **English** or **Arabic** tab. Each tab has its own
   MP4/WebM/MOV video (up to 100 MB), auto-captured poster, title, description and
   transcript. The tabs show **Ready** when a language has a title and video.
3. Choose the shared **Difficulty** (`Basic`, `Medium` or `Advanced`), then add the shared tags,
   visibility and featured flag. They apply to both languages. Transcripts in each
   language feed that language's transcript dialog, search, structured data, RSS, sitemap
   and LLM index.
4. Publish. A language appears in its library and feed as soon as its title and video
   are complete; a missing language simply stays out of that language's library until
   it is added (the dashboard shows EN/AR readiness pills).
5. Use the pencil to edit metadata, the eye to unpublish/republish, the star to feature,
   the link button to copy the public URL, and the bin to delete the case and both
   languages' R2 files.

Videos are uploaded to R2 first and the editorial record is written to D1 afterwards.
If saving metadata fails after a media upload, retrying reuses the uploaded object rather
than uploading again. English lives at `/watch/<slug>`; Arabic lives at
`/ar/watch/<slug>`. Editing the English title never changes the shared slug, so both
language URLs stay stable.

---

## Languages and RTL

- **URLs:** English is unprefixed (`/`, `/watch/<slug>`); Arabic is prefixed (`/ar`,
  `/ar/watch/<slug>`). Each language page is crawlable on its own and reciprocally
  linked with `hreflang` when both variants exist.
- **First visit:** the stored manual choice wins; otherwise the browser's preferred
  language decides, with the time zone as a fallback when the browser exposes neither
  English nor Arabic. Root and watch links redirect to the Arabic variant when it
  exists; explicit `/ar` URLs are never redirected away.
- **Switching:** the home top-bar switch and the switch above the like controls on a
  reel preserve the current case, search, tag and hash. The choice is stored in
  `localStorage` as `cusp:lang`.
- **RTL:** `<html lang="ar" dir="rtl">` is set server-side and by the app. Public
  stylesheets use logical properties for direction-sensitive spacing, borders and
  positioning, with RTL icon flips for navigational arrows. Arabic copy and display
  headings use self-hosted Tajawal, with Latin text falling back to Instrument Sans.
- **Studio:** the dashboard and editor remain English. Content fields are per-language;
  identity, slug, tags, visibility, featured, views, likes and timestamps are shared.
- **Machine files:** `/llms.txt`, `/llms-full.txt` and `/catalog.json` include both
  languages; `sitemap.xml` lists both language URLs and their alternates; each language
  has its own RSS feed and plain-text transcripts.

The operational upload checklist is in
[`.agents/skills/orthoreels-publishing/SKILL.md`](../.agents/skills/orthoreels-publishing/SKILL.md).

## Analytics (PostHog)

The public app initialises `posthog-js` from the values in `.env`:

```bash
VITE_POSTHOG_PROJECT_TOKEN=phc_...   # public project token, safe for the browser bundle
VITE_POSTHOG_HOST=https://us.i.posthog.com
```

The studio reads aggregate data through `GET /api/admin/analytics`, which is protected by
the admin session and queries the PostHog Query API server-side. The personal API key in
`posthog.local` is **never** sent to the browser. Configure the Worker with:

```bash
# Non-secret project id and API host (also in wrangler.jsonc vars):
#   POSTHOG_PROJECT_ID=805982
#   POSTHOG_API_HOST=https://us.posthog.com

# One-time secret upload:
pnpm exec wrangler secret put POSTHOG_PERSONAL_API_KEY
# paste the value stored in posthog.local when prompted
```

For local development, the same values are supplied through `.dev.vars`; both that file and
`posthog.local` are gitignored.

Tracked events:

| Event | When |
| --- | --- |
| `$pageview` | Home or watch route entered (admin routes excluded) |
| `reel_open` | A reel becomes the active feed item |
| `reel_play` | The video starts playing (once per reel per visit) |
| `reel_progress` / `reel_complete` | 50% / 95% of the video reached |
| `reel_like` / `reel_unlike` | Like is saved or removed |
| `reel_share` / `reel_copy_link` | Native share succeeds or link is copied |
| `reel_transcript_open` | Transcript opened |
| `clean_view` / `clean_view_exit` | Clean video-only mode toggled |
| `library_search` | Debounced search term |
| `library_filter` / `library_sort` / `library_filter_clear` | Library controls |

The browser SDK has autocapture and session recording disabled; only the explicit events
above are captured. Analytics is disabled on `localhost` by default; set
`VITE_POSTHOG_ENABLE_DEV=true` only if you deliberately want local test events. The
studio queries exclude localhost traffic. The personal key is only used by the Worker. The dashboard response is cached in the Worker for 60 seconds; the refresh button
bypasses that cache.

## Branding

The brand is **orthoreels**. The supplied app icon lives at [`site/logo.svg`](./logo.svg) and
pairs a tooth, an orthodontic wire and a play triangle. The primary accent is deep indigo
**`#312E81`**, supported by lighter indigo tints for text, focus rings and progress on dark
surfaces. Solid actions use the deep accent; readable highlights use the lighter tints.

It is deliberately easy to replace:

| What | Where |
| --- | --- |
| Name, tagline, meta title/description | [`shared/brand.ts`](./shared/brand.ts) and [`index.html`](./index.html) |
| Author, clinic, Instagram, GitHub, projects and outbound links | [`shared/author.ts`](./shared/author.ts) |
| Logo + wordmark | [`site/logo.svg`](./logo.svg) and [`src/components/Brand.tsx`](./src/components/Brand.tsx) |
| Favicon, app icons | `public/logo.svg`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png` |
| Social preview | `public/og-default.jpg` |
| PWA metadata | `public/manifest.webmanifest` |
| Visual system | [`src/styles/base.css`](./src/styles/base.css) (tokens at the top; shared badges/cards) and [`src/styles/home.css`](./src/styles/home.css) (top bar, library grid, footer) |
| Worker name / URL | [`wrangler.jsonc`](./wrangler.jsonc) `name` |

The typeface pair is Instrument Serif + Instrument Sans (SIL OFL), self-hosted in
`public/fonts/`. Arabic copy uses Tajawal (SIL OFL, self-hosted there). Icons are
Lucide (ISC).

---

## Search, scraping and AI discovery

orthoreels is designed to be readable by traditional search engines and by AI retrieval and
research agents:

- Every home/watch document is server-rendered by the Worker with canonical metadata,
  Open Graph/Twitter tags, preload hints and a complete no-JS fallback catalog inside
  `#root`. React replaces it with the interactive app when JavaScript loads; non-JS users
  and simple scrapers still get the titles, descriptions, tags, links, posters and video in
  the language of the URL.
- Arabic documents are served at `/ar` and `/ar/watch/<slug>` with `lang="ar" dir="rtl"`,
  Arabic meta, Open Graph locale `ar_IQ` and reciprocal `hreflang` links (`en`, `ar`,
  `x-default`) whenever the other language variant exists.
- JSON-LD is injected into the `<head>` with a per-request CSP nonce. It models the author
  as a `Person` (with `sameAs` to all projects, Instagram, GitHub and the clinic), the site as a
  `WebSite`, each reel as a `VideoObject` with a transcript and `educationalLevel`
  (difficulty), plus `ItemPage`,
  `BreadcrumbList` and `CollectionPage`/`ItemList` nodes.
- `sitemap.xml` includes the Google **video sitemap** extension for every published
  language variant (thumbnail, language-specific content URL, title, description,
  duration, publication date and tags) plus `xhtml:link` `hreflang` alternates.
- `/llms.txt` is a concise index for LLM retrieval; `/llms-full.txt` includes full
  descriptions and transcripts. `/catalog.json` is a clean JSON representation for
  agents that prefer structured data (both include difficulty). `/feed.xml` and
  `/ar/feed.xml` are RSS 2.0 feeds in English and Arabic.
- `/watch/<slug>/transcript.txt` and `/ar/watch/<slug>/transcript.txt` expose each
  transcript as plain text, and every watch page links to its own language's transcript
  with `<link rel="alternate" type="text/plain">`.
- Machine endpoints are CORS-open and cache for an hour.
- `robots.txt` allows public content to be crawled by search and AI agents. It currently
  sends `Content-Signal: search=yes, ai-input=yes, ai-train=yes` (permissive; edit to suit your policy); change or remove that
  line in [`worker/seo.ts`](./worker/seo.ts) if you prefer a stricter policy. `/admin` and
  `/api/` are disallowed.
- Posters carry width/height attributes and descriptive alt text; the featured poster is
  preloaded to protect LCP.
- To refresh all discovery surfaces after a content change, redeploy. Most derive from D1
  dynamically; nothing is generated at build time.

### Machine-readable index endpoints

| Endpoint | Purpose |
| --- | --- |
| `/sitemap.xml` | Pages + Google video sitemap extension |
| `/llms.txt` | LLM index (titles, links, summaries, author/project links) |
| `/llms-full.txt` | Full descriptions and transcripts |
| `/catalog.json` | Structured JSON catalog with transcripts and media URLs |
| `/feed.xml` | RSS 2.0 for readers and crawlers |
| `/ar/feed.xml` | Arabic RSS 2.0 |
| `/watch/<slug>/transcript.txt` | English plain-text transcript |
| `/ar/watch/<slug>/transcript.txt` | Arabic plain-text transcript |
| `/robots.txt` | Crawl policy, AI crawlers, Content-Signal, sitemap location |

When you add or edit a reel, the transcript field for each language in the studio feeds
all of these (the English transcript feeds the English indexes; the Arabic transcript
feeds the Arabic indexes).

## Security and operations

- `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET` are Cloudflare Worker secrets; they
  are not in the bundle or the database.
- Admin sessions are HMAC-signed, `HttpOnly`, `SameSite=Strict`, `Secure` in production,
  valid for seven days. Rotating `SESSION_SECRET` invalidates all sessions.
- Credential checks are constant-time (SHA-256 + byte comparison). Login is limited to 10
  failures per IP per 10 minutes using D1.
- Mutating admin requests require a same-origin `Origin`. Viewer likes/views also check
  origin; there is no public upload path.
- Uploads are limited to 100 MB video / 8 MB poster, restricted by MIME type; object keys
  are generated server-side.
- HTML responses carry a strict CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, and a
  restrictive permissions policy. `/admin` is `noindex`.
- Public media URLs are cacheable; draft media requires an admin cookie.
- Back up D1 with `pnpm exec wrangler d1 export cusp-db --remote --output cusp-backup.sql`.
  R2 objects can be copied with `wrangler r2 object get` / `put`.

### Rotate the admin credentials

```bash
cd site
printf '%s' 'new-username' | pnpm exec wrangler secret put ADMIN_USERNAME
printf '%s' 'a-new-long-password' | pnpm exec wrangler secret put ADMIN_PASSWORD
openssl rand -hex 32 | pnpm exec wrangler secret put SESSION_SECRET
```

Then update or delete `site/.secrets.local`. No redeploy is needed; secrets are picked up
by the running Worker. Existing sessions are invalidated when `SESSION_SECRET` changes.

### Custom domain

Add a custom domain to the `cusp-ortho` Worker in **Cloudflare Dashboard → Workers &
Pages → cusp-ortho → Settings → Domains & Routes**, or add a `routes` entry to
`wrangler.jsonc` and redeploy. Metadata and the sitemap derive their absolute URLs from the
request origin, so no code change is required.

---

## Keyboard shortcuts (feed)

| Key | Action |
| --- | --- |
| `↑` / `↓` | Previous / next reel |
| `Space` | Pause / play |
| `←` / `→` | Seek 5 seconds |
| `M` | Mute / unmute |
| `F` | Fullscreen |
| `L` | Like |
| `C` | Copy link |
| `V` | Clean view (video only) |
| `?` | Show the shortcut sheet |
| `Esc` | Back to the library |

Shortcuts are suppressed while typing in an input or while an interactive control handles
the key, so screen-reader and native controls still behave normally.

On touch devices, swipe vertically through the reel feed. The feed uses scroll snapping and
pauses off-screen videos.

---

## API overview

Public:

- `GET /api/videos?q=&tag=&difficulty=basic|medium|hard&sort=curated|newest|views|title|difficulty&limit=&offset=&lang=en|ar`
- `GET /api/videos/:slug?lang=en|ar`
- `GET /api/tags?lang=en|ar`
- `POST /api/videos/:slug/view`
- `POST /api/videos/:slug/like` (`{"action":"like"|"unlike"}`)
- `GET /watch/:slug/transcript.txt`, `GET /ar/watch/:slug/transcript.txt`
- `GET /llms.txt`, `GET /llms-full.txt`, `GET /catalog.json`, `GET /feed.xml`, `GET /ar/feed.xml`

Admin (session cookie required):

- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`
- `GET /api/admin/videos`, `GET /api/admin/stats`, `GET /api/admin/analytics`
- `POST /api/admin/media?kind=video|poster&filename=...` (raw stream body)
- `POST /api/admin/videos`, `PATCH /api/admin/videos/:id`, `DELETE /api/admin/videos/:id`

Admin video write payloads use `locales`. `en` and `ar` each carry their own
`title`, `description`, `transcript`, video/poster keys and duration/dimensions; `null`
removes that variant and an omitted key preserves the existing one:

```json
{
  "difficulty": "hard",
  "tags": ["Deep Bite", "TADs"],
  "status": "published",
  "featured": false,
  "locales": {
    "en": {
      "title": "Deep Bite — TAD Anterior Intrusion",
      "description": "…",
      "transcript": "…",
      "videoKey": "videos/2026/12/<uuid>.mp4",
      "posterKey": "posters/2026/12/<uuid>.jpg",
      "durationSeconds": 89.5,
      "width": 1080,
      "height": 1920
    },
    "ar": {
      "title": "العضة العميقة — الإدخال الأمامي",
      "description": "…",
      "transcript": "…",
      "videoKey": "videos/2026/12/<uuid>.mp4",
      "posterKey": "posters/2026/12/<uuid>.jpg",
      "durationSeconds": 91,
      "width": 1080,
      "height": 1920
    }
  }
}
```

The legacy single-language payload (`title`, `description`, `transcript` at the top
level) is still accepted as an English-only case for scripts and old clients.

---

## Troubleshooting

- **`ERR_PNPM_IGNORED_BUILDS`** — `site/pnpm-workspace.yaml` already approves the `esbuild`
  and `workerd` build scripts. Run `pnpm install` again; if a new dependency needs a build,
  approve it explicitly.
- **Port already in use** — the web dev server is `8788`, the API is `8787`. Change them in
  `package.json` and `vite.config.ts` together.
- **Video uploads but won't play** — H.264 MP4 is the safest format. MOV/HEVC can be stored
  but may not play in every browser. The studio warns when the browser cannot decode a file.
- **Login silently fails** — confirm the three secrets exist (`wrangler secret list`), and
  wait ten minutes if the D1 throttle was triggered by failed attempts.
- **Media 404s for a draft** — drafts are only served with an admin cookie; publish the
  reel or sign in.
- **`/ar/watch/<slug>` returns 404 while the English page works** — that case has no
  complete Arabic variant yet (Arabic title and video object are both required). Add it
  in the Arabic tab of the studio; the English page stays live meanwhile.
- **A new migration is needed after pulling** — run `pnpm db:migrate:local` for local
  development and `pnpm db:migrate:remote` before deploying.
