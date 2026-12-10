# video-tools — vertical Reel pipeline

Repo-local Playwright + ffmpeg tooling that turns an animated OrthoSim scenario into an
Instagram-Reels-ready 1080×1920 video, a timed narration transcript, and — with the Concat
desktop app running — an automated voice-over and burned-in captions.

Nothing heavy is installed on the main disk: dependencies, Chromium and the ffmpeg binary all
live inside this folder and the repo's pnpm store.

```
video-tools/
├── make-reel.mjs          one command: render → narrate
├── render-reel.mjs        render the silent picture + transcript
├── narrate-reel.mjs       Concat TTS → mix audio → burn captions
├── concat-mcp.mjs         stdio MCP bridge for Concat (for agent tool use)
├── dsh-mcp-bundle/        one-patch DSH bundle that registers the bridge
├── lib/
│   ├── studio.mjs         browser driver (cinema mode, presets, 9:16 framing, frame export)
│   ├── ffmpeg.mjs         frame pipe → watermark → H.264
│   ├── plan.mjs           reel-plan validation + timeline compilation
│   ├── transcript.mjs     transcript.md / .srt / .ass / .timeline.json
│   ├── lock.mjs           cross-process output + Concat TTS locks
│   └── concat.mjs         Concat local JSON-RPC client + WAV helpers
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

Start the **Concat** app once (it exposes a local automation API on `127.0.0.1:7420`; the tool
reads the address and token from Concat's own `automation.json`). Then:

```bash
npm run reel:narrate -- deep-bite-tad-anterior-intrusion
```

What it does:

1. Synthesises every narration line with Concat's local Kokoro TTS (default `voice: 16`,
   `am_michael`) and saves them to `recordings/<id>/voice/cue-NN.wav`. Each scenario has its own
   Concat scratch project (`~/Movies/ConcatReels/orthosim-tts-<id>`), and each line is matched to
   its `speech.done` event by job id — never by “first new WAV”, which is how a concurrent
   narration could otherwise copy another case's line.
2. Trims lead-in/tail silence so each line starts exactly on its timecode.
3. Re-times the caption file to the actual speech and burns it as ASS (real 1080×1920 pixel
   geometry, 44 px Arial, 2 lines, above Instagram's bottom UI).
4. Mixes the lines over the silent reel, loudness-normalises to −16 LUFS and encodes
   `recordings/<id>/<id>-final.mp4` with AAC stereo audio.

Options: `--voice <n>`, `--model <id>`, `--no-captions`, `--out <path>`, `--project <path>`.
The voice can also be pinned per reel with `narration: { model, voice }` in the plan.

**Concurrency.** Concat can synthesise one line at a time, so every narration (and the optional
MCP bridge) queues on `~/Movies/ConcatReels/.orthosim-tts.lock`; concurrent runs targeting
different scenarios interleave lines safely. Renders/narrations also take
`recordings/<id>/.reel.lock`, so two runs for the same scenario queue instead of mixing frames,
voice clips and timelines. A reel plan must be named after its scenario
(`reels/<id>.reel.mjs`) and its `scenario` must be that id; the loader rejects a mismatch before
capturing anything.

### Voice index map (Kokoro-82M bundled with Concat)

`0` af_alloy · `1` af_aoede · `2` af_bella · `3` af_heart · `4` af_jessica · `5` af_kore ·
`6` af_nicole · `7` af_nova · `8` af_river · `9` af_sarah · `10` af_sky ·
`11` am_adam · `12` am_echo · `13` am_eric · `14` am_fenrir · `15` am_liam ·
`16` am_michael · `17` am_onyx · `18` am_puck · `19` am_santa

Both steps in one go: `npm run reel:full -- <scenario-id>`.

## Concat as MCP tools (optional)

Concat calls its endpoint an “MCP server”, but it is a raw TCP JSON-RPC socket with a custom
`auth` handshake — a standard MCP client cannot attach. `concat-mcp.mjs` bridges it to real stdio
MCP so agents get `mcp__concat__concat_status`, `concat_speech`, `concat_models`,
`concat_projects` and a `concat_call` escape hatch.

`dsh-mcp-bundle/` is a configuration-only bundle that registers it; install it with
`plugin_manager` using that absolute directory as the target (or **Plugins → Add plugin**).

This is a convenience for interactive agent use — the reel pipeline does **not** need it
(`narrate-reel.mjs` talks to the same socket directly).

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
- Concat can only write inside `/Users/<you>`; each scenario's scratch project lives at
  `~/Movies/ConcatReels/orthosim-tts-<id>` (override per run with `--project` or
  `CONCAT_TTS_PROJECT`, but keep it scenario-specific). Only the small WAVs live there — the
  deliverables stay in the repo.
