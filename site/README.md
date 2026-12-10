# orthoreels — clinical motion library

A vertical, searchable video library for the orthodontic cases rendered in this repo.
The public site is a fixed-height, app-like library shelf plus an immersive reel feed; the
admin studio publishes new cases to Cloudflare.

**Live:** [cusp-ortho.alisaleem.workers.dev](https://cusp-ortho.alisaleem.workers.dev)  
**Studio:** [/admin](https://cusp-ortho.alisaleem.workers.dev/admin)

> **Launch credentials:** the admin username is `admin`; the generated password and
> session secret are stored in [`site/.secrets.local`](./.secrets.local) (git-ignored,
> mode 600). Change them with the commands in [Rotate the admin credentials](#rotate-the-admin-credentials).

---

## What is in here

**Public**

- **App shell home:** a left header rail, a centre horizontal reel shelf, and an About/footer rail on the right. Nothing on the home page scrolls vertically.
- Search and tag filters live in the centre and remain available in every layout, including compact landscape; cards can be browsed horizontally with the wheel, trackpad, touch or shelf arrows.
- On tablets and phones the header moves to the top, the footer rail becomes a bottom app navbar with **The feed** and **About**, and About opens the author/project sheet.
- Deep-indigo brand system inspired by the orthoreels logo (`#312E81`), with lighter indigo tints for contrast and accessibility. Responsive down to 390 px with reduced-motion and keyboard focus support.
- A use/attribution note in the About/footer rail: videos may be used in projects and lectures with a credit and link back to orthoreels.
- Search across **title, description and tags**; filter by any tag; sort by curated,
  newest, most watched or A–Z.
- Immersive `/watch/<slug>` feed with vertically snapping slides, swipe navigation on
  touch, up/down arrow navigation, `Space` play/pause, seek, mute, fullscreen, like,
  share, copy link and a keyboard-shortcut sheet. **Clean view** (`V` key or the chevron
  button above the case label) strips every overlay and gradient for a video-only view.
- Deep-linkable reels with dynamic title, description, Open Graph, Twitter and video
  metadata injected at the edge.
- **Search and AI discovery:** JSON-LD (`Person`, `WebSite`, `VideoObject`, `ItemPage`,
  `BreadcrumbList`, `CollectionPage`/`ItemList`), video sitemap extensions, RSS, a
  server-rendered no-JavaScript catalog, `/llms.txt`, `/llms-full.txt`, a machine-readable
  `/catalog.json`, and plain-text transcripts for every reel.

**By [Dr. Ali A. Saleem](https://blog.apexo.app/)** — orthodontist in Mosul, Iraq.
The About rail and mobile sheet link to his other projects: [Apexo](https://apexo.app),
[Shade Master](https://shade.apexo.app/),
[Cephalometric Analysis](https://cephalometric.apexo.app/),
[his blog](https://blog.apexo.app/),
[Instagram](https://www.instagram.com/alidentclinic/),
[GitHub](https://github.com/elselawi) and
[Alident Clinic](https://alidentclinic.com/en).

**Studio**

- Username/password sign-in backed by Cloudflare secrets, signed HttpOnly session cookie
  and D1-backed login throttling.
- Drag-and-drop upload with progress, client-side duration/resolution probing and
  automatic poster capture from the first compelling frame.
- Title, description, an optional transcript, up to eight tags, draft/published
  visibility, featured flag.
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
  ├── /admin               Worker → ASSETS /index.html (noindex)
  ├── /api/videos, /api/tags, /api/videos/:slug/{view,like}
  ├── /media/{video,poster}/:id?v=...
  └── /sitemap.xml, /robots.txt

Worker (worker/index.ts)
  ├── auth.ts       HMAC-signed session, constant-time credential checks, throttling
  ├── videos.ts     D1 catalog queries, validation, CRUD, view/like counters
  ├── media.ts      uploads to R2, signed/public range streaming, cache semantics
  └── http.ts       JSON, cookies, origin checks, LIKE escaping

React app (src/)
  ├── HomePage      featured stack, search/tag/sort state in the URL
  ├── WatchPage     snap feed, autoplay coordination, controls, shortcuts
  ├── AdminPage     session gate → login or studio
  └── admin/        dashboard, editor, upload/poster pipeline
```

### D1 schema

- `videos` — editorial record, R2 keys, dimensions/duration/size, transcript, status,
  featured, views, likes, timestamps.
- `tags`, `video_tags` — many-to-many tags with stable slugs.
- `login_attempts` — short-lived per-IP throttle for the admin login.

Migrations live in [`migrations/`](./migrations). Both `0001_init.sql` and
`0002_transcripts.sql` have been applied to the local and remote `cusp-db` database.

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

```bash
# local
node --env-file=.dev.vars scripts/seed.mjs

# production
set -a; source .secrets.local; set +a
ORTHOREELS_BASE_URL=https://cusp-ortho.alisaleem.workers.dev node scripts/seed.mjs
```

The script skips any title that already exists, so it is safe to re-run.

---

## Publishing workflow

1. Sign in at `/admin`.
2. **Upload a reel** — drop an MP4/WebM/MOV (up to 100 MB), then review the auto-captured
   poster.
3. Add the title, case note, **transcript**, tags and visibility; optionally feature it.
   The transcript is strongly recommended: it powers accessibility, the transcript
   dialog, search-engine understanding and the AI/LLM indexes.
4. Publish. The reel is visible in the library and feed immediately.
5. Use the pencil to edit metadata, the eye to unpublish/republish, the star to feature,
   the link button to copy the public URL, and the bin to delete the reel and its R2 files.

The video is uploaded to R2 first and the editorial record is written to D1 afterwards.
If saving metadata fails after a media upload, retrying reuses the uploaded object rather
than uploading again.

---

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
| Visual system | [`src/styles/base.css`](./src/styles/base.css) (tokens at the top) and [`src/styles/home.css`](./src/styles/home.css) (app shell) |
| Worker name / URL | [`wrangler.jsonc`](./wrangler.jsonc) `name` |

The typeface pair is Instrument Serif + Instrument Sans (SIL OFL), self-hosted in
`public/fonts/`. Icons are Lucide (ISC).

---

## Search, scraping and AI discovery

orthoreels is designed to be readable by traditional search engines and by AI retrieval and
research agents:

- Every home/watch document is server-rendered by the Worker with canonical metadata,
  Open Graph/Twitter tags, preload hints and a complete no-JS fallback catalog inside
  `#root`. React replaces it with the interactive app when JavaScript loads; non-JS users
  and simple scrapers still get the titles, descriptions, tags, links, posters and video.
- JSON-LD is injected into the `<head>` with a per-request CSP nonce. It models the author
  as a `Person` (with `sameAs` to all projects, Instagram, GitHub and the clinic), the site as a
  `WebSite`, each reel as a `VideoObject` with a transcript, plus `ItemPage`,
  `BreadcrumbList` and `CollectionPage`/`ItemList` nodes.
- `sitemap.xml` includes the Google **video sitemap** extension: thumbnail, content URL,
  title, description, duration, publication date and tags.
- `/llms.txt` is a concise index for LLM retrieval; `/llms-full.txt` includes full
  descriptions and transcripts. `/catalog.json` is a clean JSON representation for
  agents that prefer structured data. `/feed.xml` is an RSS 2.0 feed.
- `/watch/<slug>/transcript.txt` exposes each transcript as plain text, and every watch
  page links to it with `<link rel="alternate" type="text/plain">`.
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
| `/watch/<slug>/transcript.txt` | Plain-text transcript |
| `/robots.txt` | Crawl policy, AI crawlers, Content-Signal, sitemap location |

When you add or edit a reel, the transcript field in the studio feeds all of these.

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

- `GET /api/videos?q=&tag=&sort=&limit=&offset=`
- `GET /api/videos/:slug`
- `GET /api/tags`
- `POST /api/videos/:slug/view`
- `POST /api/videos/:slug/like` (`{"action":"like"|"unlike"}`)
- `GET /watch/:slug/transcript.txt`
- `GET /llms.txt`, `GET /llms-full.txt`, `GET /catalog.json`, `GET /feed.xml`

Admin (session cookie required):

- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`
- `GET /api/admin/videos`, `GET /api/admin/stats`, `GET /api/admin/analytics`
- `POST /api/admin/media?kind=video|poster&filename=...` (raw stream body)
- `POST /api/admin/videos`, `PATCH /api/admin/videos/:id`, `DELETE /api/admin/videos/:id`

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
