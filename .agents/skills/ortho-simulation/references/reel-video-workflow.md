# Reels — turn a scenario into a vertical video

The second half of the studio pipeline: after a scenario has been authored and reviewed in
`src/scenarios/<id>.ts`, this workflow turns it into an **Instagram Reel** — 1080×1920, cinema
mode, no UI, watermarked — together with a **narration transcript** with exact timecodes, plus an
optional automated voice-over and burned captions.

Everything here is already installed in the repo. You do **not** install anything globally and
you do **not** modify `src/ortho/` to make a recording easier.

---

## 1. What a render produces

```
recordings/<scenario-id>/
├── <scenario-id>-reel.mp4            vertical Reel · H.264 · silent · watermarked
├── <scenario-id>-reel.transcript.md  narration script with exact timecodes  ← deliverable
├── <scenario-id>-reel.srt            the same narration split into caption cues
├── <scenario-id>-reel.timeline.json  shots + cues, machine readable
├── <scenario-id>-final.mp4           voice-over + burned captions (Concat step)
├── <scenario-id>-reel.ass            caption track burned into the final (real pixel geometry)
└── voice/cue-01.wav …                one TTS clip per narration line
```

Every timecode in the transcript is exact because the renderer produces a fixed number of
frames per shot (frame *n* is always at `n / fps` seconds).

The **silent** reel + transcript are the core deliverable: they are what the user reviews and
what any editor can be built from. The optional Concat step turns them into a finished
voice-over video without leaving the repo.

---

## 2. Preconditions

1. The scenario exists and passes its own gates:

   ```bash
   npm run typecheck
   npm run validate:scenarios
   ```

2. `video-tools/node_modules` and `video-tools/browsers` exist. If not (fresh clone):

   ```bash
   cd video-tools && pnpm install && pnpm run install:browsers
   ```

   Both stay on the repo volume — never install browsers or ffmpeg on the main disk.

3. A reel plan exists at `reels/<scenario-id>.reel.mjs`. Copy `reels/_template.reel.mjs` if not.

4. For the voice-over step only: the **Concat** app is running. It publishes its local API
   address + token in `~/Library/Application Support/app.concat.editor/automation.json`; the
   tool discovers them automatically. If Concat is closed, the picture step still works.

---

## 3. The workflow

```bash
# 1. validate the plan and the narration pacing (also prints the shot/word counts)
npm run reel:check -- <scenario-id>

# 2. render (~35 fps of capture, then one ffmpeg pass; a 90 s reel ≈ 80 s)
npm run reel -- <scenario-id>

# 3. optional: voice-over + burned captions via Concat's local Kokoro TTS
npm run reel:narrate -- <scenario-id>
```

Or all three in one shot (skips step 1): `npm run reel:full -- <scenario-id>`.

The render commands reuse a studio already running on `http://localhost:5173`, otherwise they
start Vite themselves and shut it down at the end. Never leave a stray dev server running for
this — the tool handles it.

Optional flags: `--out <path>`, `--no-watermark`, `--base-url <url>`, `--quality <0..1>`
for the picture; `--voice <n>`, `--no-captions`, `--out`, `--project` for the narration.

Then watch the result and iterate on the **plan** — never by hand-recording the screen. A plan
change plus a re-render takes about 80 seconds.

---

## 4. Writing the reel plan

A plan is a plain ES module. The full commented reference is `reels/_template.reel.mjs`; the
shipped example is `reels/deep-bite-tad-anterior-intrusion.reel.mjs`.

```js
export default {
  scenario: 'deep-bite-tad-anterior-intrusion', // meta.id of the scenario module
  title: 'Deep Bite — TAD Anterior Intrusion',
  fps: 30,
  width: 1080,      // fixed: 9:16 only
  height: 1920,
  narration: { model: 'kokoro-82m-v1.0', voice: 16 }, // optional: pins the TTS voice
  shots: [ /* ... */ ]
};
```

### Shot fields

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | recommended | stable identifier used in the storyboard table |
| `label` | recommended | human name for the transcript storyboard |
| `stage` | **yes** | 0-based stage index in the scenario |
| `at` | no (0) | seconds into that stage to hold / start from |
| `duration` | no | video seconds. Omit to auto-size. **For `morph`, this sets the speed**: 10 s over a 5 s stage = 50 % slow motion |
| `motion` | no (`still`) | `still` freezes one pose, `morph` animates the rest of the stage |
| `camera` | **yes** | preset + fit + framing (see below) |
| `display` | no | per-shot overrides: `forces`, `roots`, `gingiva` (0–100), `wisdom`, `brackets`, `wires`, `labels`, `theme` |
| `lines` | no | narration units: `{ at, text }`, `at` in seconds into the shot |

### Camera

```js
camera: {
  preset: 'frontal',      // keyboard preset 1–8 (see table)
  fit: 'arch',            // arch | anterior | upperAnterior | lowerAnterior |
                          // upperLeft | upperRight | lowerLeft | lowerRight | ['11','21',…]
  margin: 0.92,           // how much of the frame WIDTH the fitted anatomy may fill
  centerY: 0.46,          // 0 = top, 0.5 = middle, 1 = bottom
  orbit: [-4, 2],         // optional yaw sweep in degrees
  zoom: [1.06, 1.0]       // optional dolly: <1 moves closer, >1 moves back
}
```

**How the fitting works.** The renderer measures the world-space bounding box of the requested
teeth (or the whole model) and solves for the camera distance that puts that box inside the 9:16
frame at `margin` of its width, then shifts the target so the box centre lands at `centerY`.
Nothing is hand-tuned per resolution, so the same plan renders identically tomorrow.

Rules of thumb for 9:16:

- `margin: 0.90–0.94` for wide/contextual shots — the model becomes a band across the middle,
  leaving empty dark space above and below where captions live.
- `margin: 0.75–0.85` with `fit: 'anterior'` or a quadrant for close-ups.
- Keep `centerY` at `0.44–0.47`. Below that, the model fights the caption zone.
- Never put the model at `margin > 1` — teeth get cut at the frame edge.
- `zoom` and `orbit` sweep from first to last frame with an ease; small values only
  (`±5°`, `0.95–1.08`). These are what make a still shot feel alive.

### Camera presets (identical to the number keys)

| Key | Preset | Use it for |
| --- | --- | --- |
| `1` | `frontal` | the presenting problem, overbite, final occlusion |
| `2` | `threeQuarterRight` | mechanics close-ups, depth, "hero" angle |
| `3` | `threeQuarterLeft` | mirror of 2 |
| `4` | `rightBuccal` | posterior / molar relationship only — brief |
| `5` | `leftBuccal` | mirror of 4 |
| `6` | `upperOcclusal` | upper crowding, rotations, arch form |
| `7` | `lowerOcclusal` | lower crowding, Curve of Spee |
| `8` | `overjet` | sagittal relationship: overjet, protrusion, profile |

The renderer presses these keys for real (cinema mode `H` first), then applies the fitted
distance — so the angle always comes from the documented shortcuts.

---

## 5. Clinical shot grammar

This is where reels succeed or fail. Each shot must *show the thing the narration says*.

| What the viewer must see | Best shot |
| --- | --- |
| The presenting overbite | `frontal` + `fit: 'anterior'`, `margin ~0.78` |
| Whole-arch context | `frontal` + `fit: 'arch'` |
| Overjet / protrusion | `overjet` + `fit: 'arch'`, or `threeQuarterRight` + `fit: 'upperAnterior'` |
| Lower crowding / Curve of Spee | `lowerOcclusal` + `fit: 'arch'` |
| Upper crowding / rotations | `upperOcclusal` + `fit: 'arch'` |
| Force mechanics (TAD, hook, chain, coil) | `threeQuarterRight` + quadrant fit (`upperRight`), `display.forces: true` |
| Mid-treatment change | re-use the *same* framing as the before-shot and use `motion: 'morph'` |
| Final occlusion | `frontal` + `fit: 'arch'`, slow `orbit` |

### Pitfalls this workflow exists to prevent

- **Do not park a whole stage in a full buccal view.** A lateral view is a poor way to show a
  deep bite, a deep overjet or anterior coupling: the incisal relationship collapses into a thin
  edge-on strip. Buccal is for molar/posterior relationships and should stay under ~3 s.
- **Do not record the setup work.** Cinema mode, no UI, no dropdown clicks, no cursor.
- **Do not show a change without a fixed camera.** If the overbite shrinks, the camera must not
  move; keep `orbit`/`zoom` at `[0, 0]`/`[1, 1]` for morph shots.
- **Do not cut mid-morph.** Let a morph shot run to the end of the stage so the transition reads.
- **Do not make the model fill the frame vertically by cropping it.** In 9:16 the arch is a
  horizontal band; the empty space is the caption area, not a mistake.
- **Do not invent new camera presets or edit the engine.** Everything can be framed with
  presets + `fit` + `margin` + `zoom`. If a view genuinely cannot be framed, say so instead of
  patching `src/ortho/`.

---

## 6. Narration rules (the transcript is a deliverable)

Each `lines[]` entry is one TTS unit and one narration beat. Write for a calm clinical narrator.

- **One sentence per line**, 10–20 words. Break long thoughts into a second `{ at }` entry.
- **Spell numbers and units out loud**: `four-point-three millimetres`, `eighty grams`,
  `ten degrees`, `point two two slot` — not `4.3 mm`, `80 g`, `10°`.
- Avoid symbols, abbreviations and diacritics that TTS mangles. Write `T-A-D` or, better,
  `mini-implant`; write `Class One`, not `Class I`.
- Present tense, no stage directions, no "as you can see", no "this video shows".
- Name the mechanism, then the effect: *"Each chain runs from the screw head to the wire …
  eighty grams, pulling up and back."*
- The transcript already carries the credits watermark, so the voice-over does not need to say
  the author's name.

### Pacing budget

The checker assumes **2.4 words/second** plus 0.35 s of air per line and warns when a line
overflows its window:

```
window = next line's `at` (or shot end) − this line's `at`
needed ≈ words / 2.4 + 0.35
```

Practical targets:

| Shot type | Length | Narration |
| --- | --- | --- |
| hook (still, wide) | 7–9 s | 1 line, 12–16 words |
| diagnosis close-up (still) | 6–8 s | 1 line, 12–16 words |
| mechanics close-up (still) | 9–11 s | 1–2 lines |
| morph (treatment change) | 8–12 s | 1 line |
| final hold | 6–8 s | 1 line |

A 10–13 shot reel lands at **75–95 s** — long enough for narration, short enough to hold
attention. Aim for **150–220 spoken words** total.

---

## 7. Voice-over + captions (Concat)

`npm run reel:narrate -- <scenario-id>` automates exactly what the user used to do by hand:

1. Each narration line is synthesised by **Concat's local Kokoro TTS** and copied to
   `recordings/<id>/voice/cue-NN.wav`.
2. Lead-in and tail silence are trimmed so a line starts on its timecode instead of drifting in.
3. The caption file is re-timed to the **actual** speech and burned as ASS with real 1080×1920
   pixel geometry — 44 px Arial, two lines, 300 px above the bottom edge so Instagram's UI does
   not cover it.
4. The clips are mixed over the silent reel at their cue timecodes, loudness-normalised to
   −16 LUFS, and encoded with AAC stereo into `<id>-final.mp4`.

**Voices** (Kokoro index, set with `--voice` or `narration.voice` in the plan):

| Index | Voice | Index | Voice |
| --- | --- | --- | --- |
| 0 | af_alloy | 11 | am_adam |
| 1 | af_aoede | 12 | am_echo |
| 2 | af_bella | 13 | am_eric |
| 3 | af_heart | 14 | am_fenrir |
| 4 | af_jessica | 15 | am_liam |
| 5 | af_kore | **16** | **am_michael** (default) |
| 6 | af_nicole | 17 | am_onyx |
| 7 | af_nova | 18 | am_puck |
| 8 | af_river | 19 | am_santa |
| 9 | af_sarah | | |
| 10 | af_sky | | |

Rules:

- Keep `narration: { model: 'kokoro-82m-v1.0', voice: 16 }` in the plan so re-renders keep the
  same voice. Change it per case if the tone calls for a different narrator, but stay consistent
  across a series.
- If the tool reports `cue N speaks for Xs but only Ys is free`, fix the plan (shorten the line or
  widen the shot) — do not time-stretch the audio by hand.
- Concat writes only inside `/Users/<you>`, so its scratch project lives at
  `~/Movies/ConcatReels/orthosim-tts` (`CONCAT_TTS_PROJECT` overrides). Only the WAVs live there;
  every deliverable stays in `recordings/`.
- `--no-captions` renders the voice-over without burning text (useful if the user will style
  captions in their own editor).

### Driving Concat directly (optional MCP bridge)

Concat’s “MCP server” on `127.0.0.1:7420` is not actually MCP — it is an auth-first, raw TCP
JSON-RPC socket with custom methods and no `initialize`/`tools/list`. `video-tools/lib/concat.mjs`
speaks it, and `video-tools/concat-mcp.mjs` bridges it to stdio MCP for agent tool use:

| Tool | Use |
| --- | --- |
| `mcp__concat__concat_status` | is Concat up, which speech models are downloaded |
| `mcp__concat__concat_speech` | one-off line → WAV + duration |
| `mcp__concat__concat_models` / `concat_projects` | inspect the app |
| `mcp__concat__concat_call` | any other method (`export.run`, `captions.*`, `edit.apply`, …) |

Register it with the configuration-only bundle in `video-tools/dsh-mcp-bundle/`
(`plugin_manager action: install_bundle`, target = that absolute directory, or **Plugins → Add
plugin**). Installing it changes the DSH profile for every session, so only do it when the user
asks for agent-level Concat tools. This is a convenience, **not** a dependency:
`npm run reel:narrate` uses the same socket directly and works without any MCP registration.

---

## 8. Review checklist before delivery

- [ ] `npm run reel:check -- <id>` reports **plan OK** (zero pacing warnings).
- [ ] First 2 seconds already show the clinical problem — no intro, no logo, no rotation gimmick.
- [ ] No shot sits on a full buccal view for more than ~3 s.
- [ ] Every morph shot holds one fixed camera for its whole length.
- [ ] Close-ups actually read on a phone: the relevant teeth/auxiliary are centred and not clipped.
- [ ] Watermark tile and signature are visible but do not cover the caption zone (top signature,
      model band at `centerY ≈ 0.46`).
- [ ] Transcript timecodes line up with the shots when you scrub the video.
- [ ] If narrated: the voice starts exactly on each cue, no line is cut off, captions are legible
      and clear of Instagram's bottom UI, and the mix peaks below −1 dB.
- [ ] Deliver the **video + transcript.md + srt** (plus `<id>-final.mp4` when narrated), and state
      the duration and spoken word count.

---

## 9. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No reel plan for "x"` | create `reels/x.reel.mjs` from `reels/_template.reel.mjs` |
| `stage N does not exist` | the scenario has fewer stages — count `stages[]` in the scenario file |
| `"at" … outside stage N` | `at` must be less than that stage's `duration` |
| pacing warning | shorten the line or lengthen `duration` |
| studio failed to start | free port 5173 (`lsof -nP -iTCP:5173`) or pass `--base-url` |
| `watermark layers missing` | `cd video-tools && pnpm run watermark` (needs Python + Pillow) |
| Playwright browser not found | `cd video-tools && pnpm run install:browsers` |
| framing clipped at the edges | lower `margin` (e.g. 0.92 → 0.85) or use a tighter `fit` |
| model too small / too much air | raise `margin`, or use `fit: 'anterior'` |
| morph looks too fast | raise the shot `duration` (it slows the stage playback) |
| black background | the tool paints the CSS gradient into the scene automatically; a custom `theme` needs a matching entry in `BACKDROPS` in `video-tools/lib/studio.mjs` |
| `Concat's automation file was not found` | open the Concat app, or set `CONCAT_ADDRESS`/`CONCAT_TOKEN` |
| `Concat did not produce audio` | Concat is busy or the Kokoro model was removed — check `models.list` / re-download in Concat |
| captions look enormous | you are burning an SRT directly; use the generated `.ass` (the narrator does this automatically) |
| captions hidden behind Instagram UI | raise `marginV` in `buildAss` (default 300 px from the bottom) |

---

## 10. File map

| Path | Role |
| --- | --- |
| `reels/<id>.reel.mjs` | the plan you author |
| `reels/_template.reel.mjs` | commented starting point |
| `video-tools/render-reel.mjs` | CLI: `npm run reel -- <id>` |
| `video-tools/narrate-reel.mjs` | CLI: `npm run reel:narrate -- <id>` |
| `video-tools/make-reel.mjs` | CLI: `npm run reel:full -- <id>` (both steps) |
| `video-tools/lib/concat.mjs` | Concat local API client (TTS only) |
| `video-tools/concat-mcp.mjs` | stdio MCP bridge for Concat (optional agent tools) |
| `video-tools/dsh-mcp-bundle/` | one-patch DSH bundle that registers the bridge |
| `video-tools/lib/plan.mjs` | validation, timing, pacing warnings |
| `video-tools/lib/studio.mjs` | Playwright driver: cinema mode, presets, 9:16 framing, frame export |
| `video-tools/lib/ffmpeg.mjs` | frame pipe → watermark → H.264 |
| `video-tools/lib/transcript.mjs` | transcript.md / .srt / .timeline.json |
| `video-tools/watermark/` | watermark layers + regenerator |
| `recordings/<id>/` | outputs (git-ignored) |

Implementation notes live in `video-tools/README.md`.
