---
name: orthoreels-publishing
description: Upload, edit and publish bilingual (English + Arabic) orthodontic video cases to the orthoreels site in ./site, including difficulty grading, using the /admin studio or the authenticated seed/API workflow.
whenToUse: Use whenever the user asks to add, replace, publish, tag, grade, translate, or verify a video case on the orthoreels site (site/), or needs to understand how English/Arabic cases, difficulty filters, RTL pages, slugs, transcripts, sitemaps or feeds work.
---

# orthoreels — Bilingual Video Publishing Skill

The public site is in `site/` (React + Cloudflare Worker, D1 catalog, R2 media).
The **studio at `/admin` is the primary way to upload**. Its UI stays English, but every
case can carry an English and an Arabic variant.

## Non-Negotiable Rules

1. **One case, two language variants.** A case has one row in `videos` (one `id`, one
   `slug`). The English variant uses the original columns; the Arabic variant uses the
   `*_ar` columns. Never create a second `videos` row for the Arabic video.
2. **Per-language content:** video file, poster, duration, dimensions, title,
   description and transcript. **Shared case fields:** id, slug, difficulty, tags, status,
   featured, views, likes and timestamps.
3. **Use the studio or the authenticated API/seed script.** Do not write R2 objects or
   D1 rows by hand; the worker validates media keys, MIME types, limits and slug
   uniqueness.
4. **Never commit secrets.** Admin credentials live in `site/.secrets.local` /
   `.dev.vars`; `fish.local`, `openrouter.local` and `posthog.local` are also ignored.
5. **Keep the slug stable.** Titles can change; the slug is the case URL for both
   languages (`/watch/<slug>` and `/ar/watch/<slug>`).
6. **No language is shown in the wrong library.** A language appears in its library,
   feed, sitemap and transcript only when both a title and a playable video object
   exist for that language. English-only legacy cases stay live in English and return
   `404` on `/ar/watch/<slug>` until Arabic is uploaded.
7. **Run the gates:** `pnpm typecheck`, `pnpm build`, and after content edits verify the
   endpoints in the checklist below. Apply D1 migrations before deploying changed code.
8. **Difficulty is a required case property.** Use exactly `basic`, `medium` or `hard`
   (the studio labels them Basic, Medium, Advanced). The public library filters and sorts by
   it; never put difficulty into a locale block.
9. **Tags are navigation, not keywords.** Use **1–2 tags, never more than 3**, and only
   for the video's central subject. Read "Choosing Tags" below before adding or editing
   tags; the API's 8-tag limit is a safety ceiling, not a target.

## Media Specs

| Item | Requirement |
| --- | --- |
| Video | MP4 (H.264 preferred), WebM or MOV; vertical 9:16; 1080 × 1920 looks best; ≤ 100 MB |
| Poster | JPEG, PNG or WebP; ≤ 8 MB; auto-captured from the video or uploaded manually |
| English title | Required for the English variant |
| Arabic title | Required for the Arabic variant |
| Description | Up to 2,000 characters per language |
| Transcript | Optional but strongly recommended; up to 20,000 characters per language |
| Tags | 1–2 shared tags, 3 maximum; 32 characters each (the API accepts up to 8 but is not a target) |
| Difficulty | `basic`, `medium` or `hard`; shared by both languages |

Chapter clips and social cuts are fine; upload each as its own case only if it should
have its own slug. A case with one English video and one Arabic video is one case.

## Choosing Tags (be conservative)

Tags are the library's navigation filters, not a keyword dump. A visitor clicks one
expecting every result to be about that subject. Broad labels such as `Biomechanics`,
`Case Study`, `Finishing` or `Orthodontics` describe almost every reel, so they describe
nothing. The same goes for conditions, materials or complications merely mentioned in
passing.

**The rule is 1–2 tags per video, with 3 as the absolute maximum.** The API still accepts
up to 8 as a hard validation limit, but that is a ceiling, not a target. Before tagging,
read the title, description and full transcript, then:

1. **Name the one-sentence subject.** Usually that is the main condition and/or the
   technique the reel is teaching. Tags must name that subject, not its background:
   "Deep Bite — TAD Anterior Intrusion" is `Deep Bite` + `TADs`.
2. **Ask whether the candidate is central or incidental.** Extraction, a wire material,
   a bracket type, a complication shown in a warning, or an alternative case mentioned at
   the end are not tags. If the word appears only once in passing, leave it out.
3. **Apply the mislead test.** Would a visitor who clicks this tag feel misled? Remove the
   tag if yes. Reject meta tags (`Biomechanics`, `Case Study`, `Finishing`,
   `Orthodontics`, `Side Effects`) and one-off context tags (e.g. `Class III` on a
   Class II reel that only mentions reversing an elastic for a Class III case).
4. **Do not duplicate a concept.** Don't pair near-synonyms or the general with the
   specific (`Class II` + `Class II Elastics`, `TADs` + `Miniscrew`, `Bracket Placement` +
   `Bracket Positioning`, `Rotation Control` + `Rotation Wedge`). Keep the more exact one.
   Reuse the existing spelling from `GET /api/tags`; do not invent a synonym.
5. **Count and stop.** If you have 3, re-test each tag. If removing one still leaves the
   video's main subject named, remove it.

Examples from the current library:

| Reel | Tags | Reason |
| --- | --- | --- |
| Deep Bite — TAD Anterior Intrusion | `Deep Bite`, `TADs` | condition + defining technique |
| Rotation Wedges — A Cushion Under the Wire | `Rotation Wedge`, `Rotation Control` | named technique + the problem it solves |
| How to Plan Your Orthodontic Cases | `Treatment Planning` | one subject; the examples are not separate tags |
| Canine Hook, Class II Elastic — O-Ring Spin vs. Steel Tie | `Class II Elastics`, `Rotation Control` | the force system and the problem it solves |

When editing an existing case, **trim before adding**: delete every tag that is not
about the central topic, and keep the case's other fields (difficulty, status, featured
and both locale records) intact. When using the admin API for a tag-only edit, PATCH with
the current `difficulty`, `tags`, `status` and `featured`, and **omit `locales`**
(omitting it preserves both languages; `status` and `featured` default to
`draft`/`false` if you leave them out). The studio's Edit form sends the full record for
you. After a tag edit, check that `GET /api/tags` shows the reduced vocabulary, each
`GET /api/videos?tag=<slug>` count matches its tag count, and every reel has 1–3 tags.

## Studio Workflow (manual)

1. Open `/admin` and sign in.
2. Click **Upload a reel**.
3. On the **English** tab:
   - Drop or choose the English vertical video.
   - Review the auto-captured poster (replace it if needed).
   - Write the English title, description and transcript.
4. Switch to the **Arabic** tab (the tabs show `Ready`/`Missing`):
   - Drop or choose the Arabic vertical video.
   - Review/replace the Arabic poster.
   - Write the Arabic title, description and transcript in Arabic.
5. Choose the shared **Difficulty** (`Basic`, `Medium`, `Advanced`), add the **shared tags**
   (1–2 exact-topic tags, 3 at most — see "Choosing Tags"), choose **Draft/Published**,
   and optionally **Feature**.
6. Save. The studio uploads each new video/poster to R2, then writes both language
   variants to D1. Retrying a failed save reuses already-uploaded objects.
7. Verify on the public pages and discovery endpoints (see below).

Editing an existing case: open **Edit**, switch tabs, change that language's fields or
replace its media. Replacing only the English video does not touch the Arabic variant.
Clearing a language's title and saving removes that language variant (use with care).

## URLs, Language Detection and SEO

- English: `/`, `/watch/<slug>`, `/watch/<slug>/transcript.txt`, `/feed.xml`.
- Arabic: `/ar`, `/ar/watch/<slug>`, `/ar/watch/<slug>/transcript.txt`, `/ar/feed.xml`.
- The home library filters by difficulty with `/?difficulty=basic|medium|hard` (or
  `/ar?difficulty=…`), preserves tag/search/sort in the URL, and scrolls vertically as a
  normal library page. Cards and watch pages show a colour-coded difficulty badge.
- Media: `/media/en/video/<id>`, `/media/ar/video/<id>`, and the poster/preview
  equivalents. Old unprefixed media URLs still serve English.
- A first visit uses the stored choice (`localStorage` key `cusp:lang`), then the
  browser's preferred language, then the time zone as a fallback. English is the
  `x-default`. The home top bar and the area above the like controls on a reel have
  language switches; the studio stays English.
- Automatically generated SEO surfaces: `hreflang` alternates, localized
  `<html lang dir>`, canonical/OG/Twitter/VideoObject metadata, per-language JSON-LD
  `inLanguage`, video sitemap entries, RSS, `/catalog.json`, `/llms.txt`,
  `/llms-full.txt` and plain-text transcripts. No manual sitemap editing is needed.

## Automation: Seed Script and API

The reproducible seed is `site/scripts/seed.mjs`. Each entry is English at the top
level, with an optional `ar` block:

```js
{
  file: 'case-en.mp4',
  poster: 'case-en.jpg',
  title: 'English case title',
  description: 'English description',
  transcript: 'English transcript',
  tags: ['Deep Bite', 'TADs'],
  difficulty: 'hard',
  durationSeconds: 89.5,
  featured: false,
  ar: {
    file: 'case-ar.mp4',
    poster: 'case-ar.jpg',
    title: 'عنوان الحالة بالعربية',
    description: 'الوصف بالعربية',
    transcript: 'النص المكتوب بالعربية',
    durationSeconds: 91
  }
}
```

Run locally:

```bash
cd site
node --env-file=.dev.vars scripts/seed.mjs
```

Run against production with the admin credentials from `.secrets.local`:

```bash
cd site
set -a; source .secrets.local; set +a
ORTHOREELS_BASE_URL=https://cusp-ortho.alisaleem.workers.dev node scripts/seed.mjs
```

The script logs in, prints existing cases by title, uploads any missing media, and
creates/updates through the same authenticated API as the studio. It preserves an
existing Arabic variant when an entry has no `ar` block.
The same 1–2 tag rule applies to `tags` in seed entries and direct API payloads.

Direct API write payload (the worker requires the admin session cookie):

```json
{
  "difficulty": "hard",
  "tags": ["Deep Bite", "TADs"],
  "status": "published",
  "featured": false,
  "locales": {
    "en": {
      "title": "English title",
      "description": "English description",
      "transcript": "English transcript",
      "videoKey": "videos/2026/12/<uuid>.mp4",
      "posterKey": "posters/2026/12/<uuid>.jpg",
      "durationSeconds": 89.5,
      "width": 1080,
      "height": 1920
    },
    "ar": {
      "title": "العنوان بالعربية",
      "description": "الوصف بالعربية",
      "transcript": "النص المكتوب بالعربية",
      "videoKey": "videos/2026/12/<uuid>.mp4",
      "posterKey": "posters/2026/12/<uuid>.jpg",
      "durationSeconds": 91,
      "width": 1080,
      "height": 1920
    }
  }
}
```

`locales.<lang>: null` removes a variant; omitting a language preserves its existing
data on update. Media keys come from `POST /api/admin/media?kind=video|poster&filename=…`.
The legacy top-level single-language payload is accepted as English-only.

## Migration and Deployment

```bash
cd site
pnpm db:migrate:local    # local D1
pnpm typecheck
pnpm build
pnpm db:migrate:remote   # production D1, before deploying new code
pnpm deploy
```

`migrations/0003_bilingual.sql` adds the Arabic columns and
`migrations/0004_difficulty.sql` adds the difficulty column/index. Both are additive and
do not remove or rewrite existing English cases.

## Verification Checklist

Replace `<slug>` and the host as appropriate.

```bash
# language routing and metadata
curl -sS  http://localhost:8788/ | grep -oE 'hreflang="[^"]*" href="[^"]*"'
curl -sS  http://localhost:8788/ar | grep -oE '<html[^>]*>|<title>[^<]*</title>|hreflang="[^"]*"'
curl -sSI http://localhost:8788/ar | grep -i 'content-language'

# both watch pages and media
curl -sSI http://localhost:8788/watch/<slug>
curl -sSI http://localhost:8788/ar/watch/<slug>
curl -sS  http://localhost:8788/ar/watch/<slug> | grep -oE 'hreflang="[^"]*" href="[^"]*"'
curl -sS  'http://localhost:8788/api/videos?difficulty=hard' | head

# discovery surfaces
curl -sS  http://localhost:8788/sitemap.xml | grep -E '<loc>|hreflang='
curl -sS  http://localhost:8788/ar/feed.xml | head -20
curl -sS  http://localhost:8788/catalog.json | grep -E '"lang"|"url"'
curl -sS  http://localhost:8788/llms.txt | grep -n 'المقاطع العربية'
curl -sS  http://localhost:8788/ar/watch/<slug>/transcript.txt | head
```

Also verify: the home top-bar language switch, the switch above the like controls on a
reel, the difficulty switcher and sort, RTL mirroring (top bar/grid/footer and flipped
arrows), and that the Arabic page uses Arabic titles/descriptions/transcripts while
difficulty, tags and counters are shared. In the studio, confirm the library row shows
the difficulty badge and `EN`/`AR` readiness pills.

## Troubleshooting

- **Arabic watch page 404s** — add the Arabic title and video in the Arabic tab. The
  English page remains live.
- **Upload fails after a media upload** — retry the save; the studio reuses the
  uploaded R2 object instead of uploading it twice.
- **Old media URLs** — `/media/video/<id>` still works as English. New URLs carry
  `/en/` or `/ar/`.
- **Language keeps switching back** — the viewer's manual choice is stored in
  `localStorage` under `cusp:lang`; clear it to return to browser/time-zone detection.
- **Sitemap/feed not updating** — these derive from D1 at request time; check that the
  case is `published`, has a title and video for that language, and redeploy/restart
  the worker after content or code changes.

## Reference Files

- `site/shared/types.ts` — `PublicVideo`, `AdminVideo`, `VideoDraftPayload`.
- `site/shared/locales.ts` — locale metadata, `/ar` path helpers, `x-default` copy.
- `site/worker/videos.ts` — bilingual queries, validation, media key resolution.
- `site/worker/index.ts` — document metadata, sitemap, feeds, language routes.
- `site/worker/seo.ts` — hreflang, JSON-LD, static fallbacks, llms/catalog/feed.
- `site/src/i18n/index.tsx` — browser/time-zone detection and language provider.
- `site/src/components/LanguageSwitch.tsx` — top-bar and watch-page switch.
- `site/src/pages/HomePage.tsx` — vertically scrolling library, difficulty/tag/search/sort URL state.
- `site/src/lib/difficulty.ts` — localized Basic/Medium/Advanced label mapping.
- `site/src/styles/home.css` — sticky top bar, library grid and footer (normal page scroll).
- `site/src/admin/VideoEditor.tsx` — English/Arabic tabs and upload pipeline.
- `site/migrations/0003_bilingual.sql` — Arabic columns.
- `site/migrations/0004_difficulty.sql` — difficulty column and index.
