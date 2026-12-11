# video-tools — vertical Reel pipeline

Repo-local Playwright + ffmpeg tooling that turns an animated OrthoSim scenario into an
Instagram-Reels-ready 1080×1920 video, a timed narration transcript, and — through OpenRouter
TTS — an automated voice-over and burned-in captions.

Nothing heavy is installed on the main disk: dependencies, Chromium and the ffmpeg binary all
live inside this folder and the repo's pnpm store.

```
video-tools/
├── make-reel.mjs          one command: render → narrate
├── render-reel.mjs        render the silent picture + transcript
├── narrate-openrouter.mjs OpenRouter TTS → mix audio → burn captions (default)
├── narrate-reel.mjs       legacy Concat TTS narrator
├── concat-mcp.mjs         legacy stdio MCP bridge for Concat
├── dsh-mcp-bundle/        one-patch DSH bundle that registers the bridge
├── lib/
│   ├── studio.mjs         browser driver (cinema mode, presets, 9:16 framing, frame export)
│   ├── ffmpeg.mjs         frame pipe → watermark → H.264
│   ├── plan.mjs           reel-plan validation + timeline compilation
│   ├── transcript.mjs     transcript.md / .srt / .ass / .timeline.json
│   ├── lock.mjs           cross-process output lock (+ legacy Concat TTS lock)
│   ├── wav.mjs            WAV duration helper
│   └── concat.mjs         legacy Concat local JSON-RPC client
├── watermark/             two baked-in layers + regenerator
└── browsers/              Playwright Chromium (git-ignored)
```

Reel plans live outside the tool, in `reels/<scenario-id>.reel.mjs`. Renders land in
`recordings/<scenario-id>/`.

## One-time install

```bash
cd video-tools
pnpm install
pnpm run install:browsers     # Chromium into video-tools/browsers (not ~/Library)
```

## Render the picture

```bash
npm run reel:check -- deep-bite-tad-anterior-intrusion   # validate plan + narration pacing
npm run reel -- deep-bite-tad-anterior-intrusion         # render
```

Every render starts a **private** Vite studio on a free port and shuts it down afterwards, so
concurrent renders never share (or kill) each other's server. Pass `--base-url <url>` (or
`REEL_BASE_URL`) to reuse an existing studio, plus `--out`, `--no-watermark` or `--quality` if
needed.

Output:

```
recordings/<id>/<id>-reel.mp4             1080×1920 · 30 fps · H.264 High · faststart · silent
recordings/<id>/<id>-reel.transcript.md   narration script with exact timecodes
recordings/<id>/<id>-reel.srt             caption-sized cues for editors
recordings/<id>/<id>-reel.timeline.json   shots + cues, machine readable
```

## Narrate (voice-over + captions)

The narrator uses **OpenRouter** TTS. Put the API key in a git-ignored `openrouter.local` at the
repo root (the bare key, or `OPENROUTER_API_KEY=...`), or export `OPENROUTER_API_KEY`. Then:

```bash
npm run reel:narrate -- deep-bite-tad-anterior-intrusion
```

The plan pins the voice:

```js
tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
```

What it does:

1. Requests every narration line from `/api/v1/audio/speech`, saving one clip per cue to
   `recordings/<id>/voice/cue-NN.wav`.
2. Trims the lead-in only (−50 dB) so each line starts exactly on its timecode; keeps the raw
   tail and resamples to 24 kHz mono.
3. Re-times the caption file to the actual speech and burns it as ASS (real 1080×1920 pixel
   geometry, 44 px Arial, above Instagram's bottom UI).
4. Mixes the lines over the silent reel with the verdict stings, loudness-normalises to −16 LUFS
   and encodes `recordings/<id>/<id>-final.mp4` with AAC stereo audio.

Options: `--model <id>`, `--voice <id>`, `--format <mp3|pcm>`, `--instructions <text>`,
`--no-captions`, `--out <path>`, `--check-key`. The `tts` block in the plan is the permanent
record; use flags only for experiments. Always pin `voice` — a provider asked for a line without
a voice ID may choose a different speaker per request.

**Voice presets.** HeyGen Voice Turbo publishes 24 IDs: `nadine`, `tabitha`, `bram`, `gareth`,
`noelle`, `meredith`, `sabrina`, `lucian`, `weston`, `vincent`, `soren`, `elowen`, `jocelyn`,
`marielle`, `corinne`, `kieran`, `hugh`, `ewan`, `jonah`, `iona`, `cecily`, `simon`, `felicity`,
`rory`. The default `hugh` is a fixed male narrator. Fish Audio S3 Pro is also available
(`fish-audio/s3-pro:free`) with `format: 'mp3'`, but only with a pinned Fish voice ID.

**Concurrency.** Narrations take `recordings/<id>/.reel.lock`; two runs for the same scenario
queue, while different scenarios run in parallel (there is no shared local speech engine). A plan
must be named after its scenario (`reels/<id>.reel.mjs`) and its `scenario` must be that id; the
loader rejects a mismatch before capturing anything.

Both steps in one go: `npm run reel:full -- <scenario-id>`.

## Legacy: Concat narration

The Concat desktop narrator is kept for old cases only: `npm run reel:narrate:concat` runs
`narrate-reel.mjs` against the Concat app. Do not use it for new work; the default narrator is
OpenRouter and needs no local app. The `concat-mcp.mjs` bridge and `dsh-mcp-bundle/` are
likewise legacy.

## How a frame is produced

The old approach screen-recorded the page in real time (25 fps WebM, dropped frames, timing
drift). This pipeline is deterministic instead:

1. Playwright opens the studio, presses `H` for cinema mode and picks each camera angle with the
   number-key presets from `KEYBOARD_SHORTCUTS.md`.
2. For every frame it calls `scenarioEngine.seekTime(t)`, sets a mathematically fitted camera,
   renders the WebGL canvas (with the CSS backdrop baked in) and exports one JPEG.
3. Frames are piped straight into ffmpeg, which burns the watermark, fades from/to black and
   encodes H.264 — no intermediate video, no black-frame marker hunting, no 25→30 fps
   duplication.

Frame *n* is always at `n / fps` seconds, which is why the transcript timecodes and the burned
captions match the picture exactly.

## Watermark

Two layers composited by ffmpeg:

- `wm-tile.png` — a full-frame diagonal tiling of the author name at ~10 % opacity. It touches
  every corner of every frame, so cropping, zooming or letterboxing cannot remove it.
- `wm-sign.png` — a small signature that drifts along two slow sine paths in the top safe area,
  so a static crop/inpaint pass cannot lift it cleanly either.

Regenerate both (author name, type treatment) with:

```bash
pnpm run watermark            # python3 + Pillow; assets are committed
```

## Notes

- `recordings/`, `video-tools/browsers/` and `video-tools/.tmp/` are git-ignored.
- The tool never edits the 3D engine; it only drives the public `window.__ORTHO_SIM__` API.
- ffmpeg comes from `ffmpeg-static` (set `FFMPEG_PATH` to override), x264 preset via `X264_PRESET`
  and quality via `X264_CRF`.
- The OpenRouter key lives in the git-ignored `openrouter.local` at the repo root (or
  `OPENROUTER_API_KEY`). Never commit it. The legacy Concat narrator's scratch projects live
  outside the repo under `~/Movies/ConcatReels/`.
