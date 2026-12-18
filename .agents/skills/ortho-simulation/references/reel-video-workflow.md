# Reels — turn a scenario into a vertical video

The second half of the studio pipeline: after a scenario has been authored and reviewed in
`src/scenarios/<id>.ts`, this workflow turns it into an **Instagram Reel** — 1080×1920, cinema
mode, no UI, watermarked — together with a **narration transcript** with exact timecodes, plus an
automated voice-over and burned captions.

Everything here is already implemented in the repo. You do **not** install anything globally and
you do **not** modify `src/ortho/` to make a recording easier.

---

## 1. What a render produces

```
recordings/<scenario-id>/
├── <scenario-id>-reel.mp4            vertical Reel · H.264 · silent · watermarked
├── <scenario-id>-reel.transcript.md  narration script with exact timecodes  ← deliverable
├── <scenario-id>-reel.srt            the same narration split into caption cues
├── <scenario-id>-reel.timeline.json  shots + cues, machine readable
├── <scenario-id>-final.mp4           voice-over + burned captions (Fish Audio TTS; HeyGen fallback)
├── <scenario-id>-reel.ass            caption track burned into the final (real pixel geometry)
└── voice/cue-01.wav …                one TTS clip per narration line
```

Every timecode in the transcript is exact because the renderer produces a fixed number of
frames per shot (frame *n* is always at `n / fps` seconds).

The **silent** reel + transcript are the core deliverable: they are what the user reviews and
what any editor can be built from. The Fish Audio TTS step (`npm run reel:narrate`) turns
them into a finished voice-over video without leaving the repo. OpenRouter/HeyGen remains the
fallback when Fish Audio is unavailable.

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

3. A reel plan exists at `reels/<scenario-id>.reel.mjs`, and its `scenario` field is **exactly**
   the same id. Copy `reels/_template.reel.mjs` if not; the renderer rejects a plan whose file
   name and `scenario` disagree (see “One plan, one scenario” below).

4. For the voice-over step: a Fish Audio API key in `fish.local` at the repo root (git-ignored).
   The file holds either the bare key or `FISH_API_KEY=...`; the environment variable wins when
   both are set. The default model is `s3-pro-free`, the pinned voice is
   `d66f7b7c41464e968598bc2f7ba65987`, and the format is mp3. Verify with
   `npm run reel:narrate -- <scenario-id> --check-key`.
   The OpenRouter/HeyGen fallback uses `openrouter.local` or `OPENROUTER_API_KEY` and is selected
   with `--provider openrouter` (or `tts.provider: 'openrouter'`). A missing Fish key falls back
   automatically only if an OpenRouter key exists; a runtime Fish failure stops the run and must be
   re-run explicitly with the fallback so the voice never changes mid-reel.

---

## 3. The workflow

### Readiness gate — before starting a browser or render

1. Finish the scenario module and pass both scenario gates first. `reel:check` opens a real studio;
   it is not a plan-only syntax check. Starting it before the module exists loads the baseline and
   fails with “Loaded scenario class-i-baseline instead of …”. Stop that failed job/private studio
   rather than leaving it alive while authoring continues.
2. If scenario and reel authoring run in parallel, agree on one id and a stage table: **index, id,
   duration, endpoint pose, wire/auxiliary state, comparison versus longitudinal movement**. The
   scenario author must send a file-ready signal before the integrator launches `reel:check`.
3. Verify the Fish Audio key via `--check-key` without printing the secret. Keep the pinned voice.
   Use `--provider openrouter --check-key` only when testing the HeyGen fallback.
4. Probe every risky shot with Appendix A before the full render: floating/schematic specimens,
   unsupported posterior spans, bypass wires, tight close-ups and any view change during an
   explanation. Reproduce the previous-shot seed pose; metadata alone cannot prove visibility.

```bash
# 1. validate the plan and the narration pacing (also prints the shot/word counts)
npm run reel:check -- <scenario-id>

# 2. render (~35 fps of capture, then one ffmpeg pass; a 90 s reel ≈ 80 s)
npm run reel -- <scenario-id>

# 3. voice-over + burned captions via Fish Audio (one pinned voice per plan; HeyGen fallback)
npm run reel:narrate -- <scenario-id>
```

Or all three in one shot (skips step 1): `npm run reel:full -- <scenario-id>`.

Every render starts **its own** Vite studio on a free port and shuts it down at the end; pass
`--base-url <url>` (or `REEL_BASE_URL`) to reuse an existing server instead. A private port matters
when several agents render at once: a shared dev server can be shut down by whichever render
finishes first, mid-capture in the other. Never leave a stray dev server running for this — the
tool handles it.

Optional flags: `--out <path>`, `--no-watermark`, `--base-url <url>`, `--quality <0..1>`
for the picture; `--provider fish|openrouter`, `--voice <id>`, `--model <id>`,
`--format <mp3|pcm>`, `--instructions <text>`, `--no-captions`, `--out`, `--check-key` for the
narration. The plan's `tts` block is the permanent record; flags are for experiments.

Arabic reels do **not** use the narrator's ASS caption burn. Follow
`references/arabic-narration-and-captions.md`: narrate with `--no-captions`, then overlay RTL
captions with `video-tools/arabic-captions.py`.

Then watch the result and iterate on the **plan** — never by hand-recording the screen. A plan
change plus a re-render takes about 80 seconds.

---

## 4. Writing the reel plan

A plan is a plain ES module. The full commented reference is `reels/_template.reel.mjs`; a
complete Fish Audio example (with an Arabic variant) is
`reels/canine-hook-elastic-rotation-tie.reel.mjs`.

### One plan, one scenario — concurrent agents

Several agents may author and render **different** cases at the same time. The pipeline isolates
them per scenario; the rules below are what make that safe:

- The plan file **must** be `reels/<scenario-id>.reel.mjs` and its `scenario` must be that same
  id. The loader rejects a mismatch before any capture. A plan copied from another case and left
  pointing at the old id would otherwise render that case and overwrite its `recordings/<id>/`
  video, voice and timeline.
- Every render/narration holds `recordings/<id>/.reel.lock` for its whole run. Different
  scenarios use different locks and never wait on each other; two runs for the *same* scenario
  queue instead of interleaving frames/audio.
- The plan's `tts` block pins **one provider voice**. Every cue is generated with that same
  voice ID; never leave `voice` to the provider default — some models choose a different speaker
  per request, which makes one reel sound like several people.
- Each cue is one Fish Audio request (or one OpenRouter request when the HeyGen fallback is
  selected) written to `recordings/<id>/voice/cue-NN.wav`. The cue text and index come from the
  rendered timeline, so a line cannot drift onto another case.
- Capture pages block Vite's HMR socket, so another agent's scenario edit cannot reload the page
  mid-take.

**Translation variants.** For the same case in another language, keep the primary plan at
`reels/<id>.reel.mjs` and add the secondary plan under
`reels/variants/<id>.<locale>.reel.mjs`. Run the secondary plan with its path **and**
`--variant <locale>` for both rendering and narration:

```bash
npm run reel -- reels/variants/<id>.<locale>.reel.mjs --variant <locale>
npm run reel:narrate -- reels/variants/<id>.<locale>.reel.mjs --variant <locale>
```

The flag is what isolates the outputs: `recordings/<id>/<id>-<locale>-reel.{mp4,srt}` and
`…-reel.{timeline.json,transcript.md}`, plus `<id>-<locale>-final.mp4` and `voice-<locale>/`,
leaving the primary files and voice untouched. Never run the secondary plan without the flag.
The secondary plan may import the primary plan and override only its title, lines and durations so
the two languages cannot drift apart. The top-level plan still has to be named after its scenario.

```js
export default {
  scenario: 'deep-bite-tad-anterior-intrusion', // meta.id of the scenario module
  title: 'Deep Bite — TAD Anterior Intrusion',
  fps: 30,
  width: 1080,      // fixed: 9:16 only
  height: 1920,
  // Voice-over defaults to Fish Audio. Pin one voice — never leave it to the provider default.
  // This is the same pinned Fish voice for every new reel.
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },
  // Fallback (only when Fish is unavailable):
  // tts: { provider: 'openrouter', model: 'heygen/heygen-voice-1-turbo:free',
  //        voice: 'hugh', format: 'pcm' },
  shots: [ /* ... */ ]
};
```

### Shot fields

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | recommended | unique stable identifier used in the storyboard table |
| `label` | recommended | human name for the transcript storyboard |
| `stage` | **yes** | 0-based stage index in the scenario |
| `at` | no (0) | seconds into that stage to hold / start from |
| `duration` | no | video seconds; must be `> 0.5`. Omit to auto-size. **For `morph`, this sets the speed**: 10 s over a 5 s stage = 50 % slow motion |
| `motion` | no (`still`) | `still` freezes one pose, `morph` animates the rest of the stage |
| `camera` | **yes** | preset + fit + framing (see below) |
| `display` | no | per-shot overrides: `forces`, `roots`, `gingiva` (0–100), `wisdom`, `brackets`, `wires`, `labels`, `theme`, `separation` (mm, 0 = occluded) |
| `tag` | no | verdict badge: `{ text, tone }` with `tone: 'warn' \| 'wrong' \| 'right'` (`warn` is the default; see "Verdicts") |
| `lines` | no | narration units: `{ at, text }`; `at` is seconds into the shot, must strictly increase, and must be `< duration − 0.05` |

### Stage time — what `at` actually shows

`stage` + `at` do not address an isolated pose. Every stage interpolates **from the previous
stage's end pose to its own end pose**, so the time you pick decides which boundary you see:

- `at: 0` is the incoming boundary — the pose the *previous* stage finished on, i.e. the problem
  this stage is about to change. Good for a "before" still, wrong for a "result".
- `at ≈ duration − 0.1` (e.g. `5.1` on a 5.2 s stage) is the stage's finished result.
- `at` must be strictly below `duration − 0.01`, or the plan is rejected.
- `motion: 'still'` freezes one pose for the whole shot. It never animates, so a still of a
  changing stage has to pick its boundary deliberately.

The pattern the shipped plans follow:

| Shot | `stage` | `at` | `motion` | Why |
| --- | --- | --- | --- | --- |
| the problem | 0 | 0 | still | stage 0 is static |
| mechanics in place | N | 0.1–0.2 | still | the set-up, before it works |
| watch it happen | N | 0 | morph | animates the rest of stage N |
| hold on the result | N | duration − 0.1 | still | the endpoint, framed exactly |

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

Three properties of that box decide most framing problems:

- **It hides nothing.** `fit` only chooses a camera distance and a target. Every other tooth, both
  gingivae, the palate and the opposite arch stay in the picture — so a tight `fit` crops *into the
  model* instead of isolating the teeth you asked for. This is the single most common cause of a
  close-up that is 60 % gum.
- **A tooth focus measures crowns + brackets**, and adds roots only when the shot sets
  `display.roots: true`; `fit: 'arch'` measures the whole visible model. So `centerY` usually refers
  to the crown cluster, not the whole tooth.
- **It is bounded by the widest projected dimension.** In a 9:16 frame a wide subject is
  width-bound, which is exactly why an arch renders as a horizontal band.

Rules of thumb for 9:16:

- `margin: 0.90–0.94` for wide/contextual shots — the model becomes a band across the middle,
  leaving empty dark space above and below where captions live.
- `margin: 0.84–0.92` for close-ups **on a preset that isolates the subject** (`upperOcclusal` /
  `lowerOcclusal`, see the preset table below). Tightening `margin` on a preset that shows both
  arches just buys you more gum.
- `margin ≤ 0.86` whenever the pose the fit is solved on is **not** the pose the shot shows —
  i.e. you skipped stages (see "Framing follows the previous shot").
- Keep `centerY` at `0.44–0.47`. Below that, the model fights the caption zone.
- Never put the model at `margin > 1` — teeth get cut at the frame edge.
- `zoom` and `orbit` sweep from first to last frame with an ease; small values only
  (`±5°`, `0.95–1.08`). These are what make a still shot feel alive.

### Specimens and off-arch subjects — fit the subject, not just the teeth

`fit: 'upperAnterior'` measures those teeth, not a detached specimen beside a premolar. Whole-arch
fit is broader but does not guarantee the specimen is included or legible; fitting happens before
seeking the new shot. A ¾ camera may hide a buccally offset object behind gingiva even when an
occlusal view exposes it. Check **each** shot where the narrator refers to the object, not only its
introduction. The viewer should identify the bend/attachment in the first second at phone size.

Use a probe to choose the owning preset and margin; do not solve visibility by making the entire
arch so small that the teaching subject becomes a few pixels. If existing camera controls cannot
show it clearly, simplify the comparison or state the visualization limit instead of shipping an
obscured stand-in. A schematic detached specimen is an explicit exception to the no-floating-
**appliance** rule: label it as detached/schematic in narration or visible text, keep it outside
enamel, and never imply it is delivering force to teeth.

### Morph speed

A `morph` shot always spans **the rest of the stage**; `duration` only sets the playback rate:

```
rate = (stage.duration − at) / duration          # outside 0.2–3.0 you get a warning
```

- Aim for **rate ≈ 0.55** — a 5.2 s stage stretched over 9 s of video. Slow enough to read a 15°
  rotation, fast enough to hold attention.
- Under ~0.35 it reads as a screensaver; over ~1.2 it reads as a jump cut.
- A morph runs to the end of its stage. Never trim it short and cut to a later stage: the change
  *is* the content.

### Lingual bands — separate the arches

A band from a buccal upper anchor to a **lingual** lower button must cross the occlusion. Because the
elastic mesh is a straight span, it will read as passing through the lower crowns in an occlusal
close-up. For those shots set `display: { separation: 8–10 }` (mm): the upper arch lifts and the
lower arch drops, the band spans the open bite, and the button is exposed. Keep the separation on
every shot of the same sequence (it is a cutaway, not a stage pose), and state it in the shot
`label`. Pair it with a 3/4 shot of the same sequence so the viewer also sees both arches in place.

### Framing follows the previous shot

The renderer presses the camera preset and solves the fit **before** it seeks the scenario, then
captures the whole shot with that one solved framing. So the pose it fits is the last frame of the
*previous* shot — not the shot's own first frame.

Two consequences to design around:

- A `still` that shows a stage's result is fitted on whatever pose the reel rested on before it.
  Put it **immediately after that stage's morph** (the morph ends on the same pose) and the fit is
  exact. Jumping across stages leaves the fit stale — keep `margin ≤ 0.86` so a few millimetres of
  drift cannot push a tooth out of frame.
- The first shot of a sequence after a big movement is fitted on the pose *before* the movement.
  Either open a new sequence with it or give it margin to breathe.

### Camera presets (identical to the number keys)

| Key | Preset | Use it for |
| --- | --- | --- |
| `1` | `frontal` | the presenting problem, overbite, final occlusion |
| `2` | `threeQuarterRight` | buccal hardware that stands off the gum (TAD, hook, chain), depth, "hero" angle |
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

### Three non-negotiables before you compose a shot

These three failures are cheap to make and expensive to miss. They override framing taste.

1. **If you add it, show it.** A button, cleat, TAD, hook, coil, chain or elastic is the subject of
   the shot that introduces it. Never name it in the narration — or badge it on screen — while the
   attachment is hidden behind a crown, buried under the band, or off-frame. Rotate the camera
   (`lowerOcclusal` + `orbit`), push in, or give a bonded attachment its own **bands-off** step so
   the bare button/TAD is the whole subject before the elastic goes on. If the viewer cannot point
   at it in the first second of the shot, the shot has failed. An auxiliary must also keep its
   tooth: a preset that hides an arch (e.g. `lowerOcclusal` hides the upper teeth) can leave an
   upper attachment floating in empty space. Do not invent an upper attachment just to route a
   band — anchor it on a tooth that is visible in that view, or change the view.
2. **Nothing may pass through a tooth.** Elastics and wires are straight spans; a span that crosses
   the bite is not collision-routed. A band from a buccal upper anchor to a lingual lower button
   will visibly pass through a lower crown, and a cross-arch band across the occlusal table will
   pass through the molar. Treat enamel intersections as a rendering error, never a detail. In
   order of preference: anchor both ends on the **same surface** (e.g. an upper first-molar lingual
   button to the lower molar lingual button for a cross-arch band); open the bite for that sequence
   with `display: { separation: 8–10 }` (a display-only cutaway — keep it on every shot of the
   sequence and state it in the label); or choose a camera where the span genuinely crosses the
   interarch space. Never ship the shot and hope a badge explains it.
3. **Never rely on one view.** The core change needs a **shot set**: one view that demonstrates the
   **problem**, one that demonstrates the **solution** (the attachment, appliance or vector), and
   one that demonstrates the **movement/result**. Pair a 3/4 buccal view — both arches, the buccal
   hardware, the interarch relationship — with an occlusal close-up for the lingual attachment, the
   rotation or the arch form. Re-use the same framing for the before/after of a movement, but add
   the complementary angle. Open on the teeth the story is about: a molar reel that starts on the
   incisors has not started.

| What the viewer must see | Best shot |
| --- | --- |
| The presenting overbite | `frontal` + `fit: 'anterior'`, `margin ~0.78` |
| Whole-arch context | `frontal` + `fit: 'arch'` |
| Overjet / protrusion | `overjet` + `fit: 'arch'`, or `threeQuarterRight` + `fit: 'upperAnterior'` |
| Lower crowding / Curve of Spee | `lowerOcclusal` + `fit: 'arch'` |
| Upper crowding / rotations | `upperOcclusal` + `fit: 'arch'` or `'upperAnterior'` |
| A blocked-out / rotated single tooth | `upperOcclusal` + `fit: 'upperAnterior'` — the contralateral tooth is the built-in control |
| Labial hardware above the gum (TAD, hook, chain, cantilever) | `threeQuarterRight` + quadrant fit (`upperRight`), `display.forces: true` |
| Wire-borne appliance along the arch (coil, power chain, TPA, retainer) | `upperOcclusal` + `fit: 'upperAnterior'` or `'upperRight'` |
| Mid-treatment change | re-use the *same* framing as the before-shot and use `motion: 'morph'` |
| Final occlusion | `frontal` + `fit: 'arch'`, slow `orbit` |

### What each preset can actually frame

| Preset | Sees | Close-up viability |
| --- | --- | --- |
| `upperOcclusal` / `lowerOcclusal` | one arch only — the app hides the opposite arch (its iTero-style behaviour) | **best**: a tight fit isolates the arch instead of cropping into the mouth |
| `frontal` | both arches, labial surfaces | good for symmetry and labial hardware; the lower incisors cover the upper gingival third |
| `threeQuarterRight/Left` | the whole mouth | only for subjects that stand proud of the gingiva (TAD, hook, chain). A tight fit on tooth positions is a wall of gum |
| `rightBuccal` / `leftBuccal` | the whole mouth edge-on | molar relationship only, and briefly |
| `overjet` | sagittal profile | overjet/AP only; anterior coupling collapses into an edge strip |

The rule underneath all of this: **rotations, arch form and space are occlusal facts; symmetry and
labial brackets are frontal facts; ¾ is for buccal hardware that sticks out of the gum.** If the
thing you need to show is a rotation or a space, a ¾ close-up cannot show it — you get gum and the
opposite arch.

### Verdicts — say it is wrong, then say it is right

A teaching reel that only *describes* a bad technique sounds like it is recommending it. Every
failed attempt needs three signals at once — the narrator says the verdict, the screen shows it,
the mix hears it — and the correction needs a signpost:

| Beat | Narration | On screen | In the mix |
| --- | --- | --- | --- |
| the temptation | "The tempting move is …" | amber `THE TEMPTING MOVE` | soft single note |
| the verdict | "That is not how to open space: …" | red `NOT THE WAY TO DO IT` | descending sting |
| the near miss | "… but the wire underneath still flexes." | red `STILL NOT THE FIX` | descending sting |
| the hinge | "Here is the correct way to solve this." | green `THE CORRECT WAY` | rising sting |
| the result | "The same sixty grams now slides the teeth apart." | — | — |

A tagged shot is one extra field — nothing else in the plan changes:

```js
{
  id: 'trap-result',                          // the verdict on the failed attempt
  label: 'Verdict — not the way to open space',
  stage: 1,
  at: 5.1,
  duration: 8,
  camera: { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.86, orbit: [-2, 2] },
  tag: { text: 'NOT THE WAY TO DO IT', tone: 'wrong' },
  lines: [
    { at: 0.4, text: 'That is not how to open space: the coil turned the teeth instead of moving them.' }
  ]
}
```

Omit `tag` entirely for neutral shots — a badge on every shot stops meaning anything.

**What the two passes do with it**

| | Picture pass (`npm run reel`) | Narrator pass (`npm run reel:narrate`) |
| --- | --- | --- |
| Badge | a `drawtext` plate burned over the shot, so the **silent master** carries it | — (already in the picture) |
| Sting | — | a synthesised WAV delayed to `tag.start + 0.18 s`, gain 0.42, mixed under the voice |

- **Colours:** `warn` `#d97706` (amber), `wrong` `#dc2626` (red), `right` `#16a34a` (green). White
  bold text on a 92 %-opaque plate, centred at y ≈ 300 px — below the drifting signature, far above
  the caption zone — auto-sized 30–52 px so longer labels still fit the 1080 px width.
- **Text rules:** uppercased and normalised to `A-Z 0-9 space -` because it is interpolated into an
  `ffmpeg drawtext` filter. Keep labels ≤ 24 characters; no punctuation that needs escaping.
- **Stings:** shaped sine pairs — `wrong` 330→247 Hz, `right` 523→784 Hz, `warn` a single 294 Hz
  note. They are written to `recordings/<id>/sfx/<tone>.wav` on every narrate run, so the repo needs
  no audio assets. Every tag fires its tone; there is no per-tag opt-out.
- **Feedback loop:** `npm run reel:check` prints the badge count, and the transcript storyboard
  gains a **Verdict** column with ✗ / ✓ markers, so the script and the picture cannot drift apart.

Rules:

- One badge per shot, spanning the whole shot. Do not stack a second graphic on the same beat.
- Do not label the temptation "wrong" before the viewer has seen it fail. The amber badge frames it
  as tempting, the red one judges it, and the hinge only comes once the failure is established.
- Give the hinge its own `lines[]` entry so the viewer hears the signpost *before* the technique
  arrives, not in the same breath as the instruction.
- A badge is not a substitute for the spoken verdict. If the narrator does not say it, the badge
  reads as decoration — say it, then show it.

### Pitfalls this workflow exists to prevent

- **Do not add an attachment whose tooth is hidden.** A `lowerOcclusal` shot hides the upper arch,
  but an upper auxiliary (button, hook, TAD) is not hidden with it and will float in space with its
  elastic attached. Keep every attachment on a visible supporting tooth in that shot; if the band
  must go to an upper tooth, use a view where that tooth is visible.
- **Do not badge a hidden auxiliary.** Naming a button in the narration while the button is behind
  the crown — or under the band — makes the reel look like it is hiding the very thing it sells.
  Rotate, push in, or take the band off first (see the three non-negotiables above).
- **Do not let a band pass through a crown.** A straight elastic span from a buccal anchor to a
  lingual button will cross a premolar/molar at the bite. Move both anchors to the same surface,
  use the `separation` cutaway, or move the camera. Enamel intersections are never acceptable.
- **Do not tell the whole story from one camera.** A single occlusal (or a single 3/4) cannot carry
  the problem, the solution and the movement at once. Build the shot set: problem → attachment →
  movement, with 3/4 and occlusal views complementing each other.
- **Do not open on the incisors when the story is about the molars.** The first two seconds must
  show the teeth the case is about, even if the overjet is the chief complaint — a 3/4 of both
  arches gives you the molars and the relationship in one frame.
- **Do not park a whole stage in a full buccal view.** A lateral view is a poor way to show a
  deep bite, a deep overjet or anterior coupling: the incisal relationship collapses into a thin
  edge-on strip. Buccal is for molar/posterior relationships and should stay under ~3 s.
- **Do not ask a ¾ close-up to show a tooth position.** `threeQuarterRight` + `fit: 'upperRight'`
  at `margin 0.85` fills the frame with gingiva and runs the arch off both edges: correct for a
  TAD or a chain, useless for a rotation or an opened space.
- **Do not trust an FDI-array close-up to compose on an occlusal view.** `fit: ['11','12','13']` is
  legal, but the box spans exactly those three crowns, so the camera dives in and the surrounding
  palate fills most of the frame. Canonical fits (`upperAnterior`, `upperRight`, `arch`) are
  centred and predictable. Array fits are fine on a frontal preset, where the box bias runs along
  the view axis.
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
- **Name the tooth, never number it.** Say "the upper right lateral incisor", "the central
  incisor", "the canine", "the first premolar" — never "tooth twelve", "eleven", "thirteen" or
  "the one-three". Spoken aloud a quadrant number is indistinguishable from a quantity, and it
  sounds like lab shorthand to a patient audience. Give laterality with a word ("upper right"),
  and drop the qualifier once the tooth is established ("the lateral"). This applies to the
  narration lines **and** to shot `label`s, which are read as prose in the transcript storyboard.

  | Scenario FDI | Say |
  | --- | --- |
  | `11` / `21` | the upper right / left central incisor |
  | `12` / `22` | the upper right / left lateral incisor |
  | `13` / `23` | the upper right / left canine |
  | `14` / `15` | the upper right first / second premolar |
  | `16`–`18` | the upper right first / second / third molar |
  | `24` / `25` | the upper left first / second premolar |
  | `26`–`28` | the upper left first / second / third molar |
  | `31`–`33`, `41`–`43` | the lower central incisor / lateral incisor / canine |
  | `34` / `35`, `44` / `45` | the lower first / second premolar |
  | `36`–`38`, `46`–`48` | the lower first / second / third molar |

- **Numbers shouldn't be spelled explicitly**: for example `four-point-three millimetres of positive torque`
  should just be replaced by positive root torque or palatal root torque,
  `ten degrees of clockwise rotation` should be just 10 degrees rotation...etc.
  we're presenting tips and tricks not presenting specific real cases.
  so the explanation should generalize an idea on similar situations.
- Avoid symbols, abbreviations and diacritics that TTS mangles. Write `T-A-D` or, better,
  `mini-implant`; write `Class One`, not `Class I`.
- Present tense, no stage directions, no "as you can see", no "this video shows".
- **No disclaimers in the narration.** Never say the animation is schematic, illustrative, "not a
  biological prediction", "not a patient-specific case", or any similar hedge. The scenario metadata
  and the teaching framing carry that; the spoken lines state the mechanism and the clinical point
  directly. If a visual genuinely cannot show something faithfully, fix the shot instead of talking
  around it — or state the one real clinical fact plainly ("the overlay and base share the slot")
  without a blanket disclaimer wrapped around it.
- Name the mechanism, then the effect: *"Each chain runs from the screw head to the wire …
 pulling up and back."*
- The picture already carries the credits watermark, so the voice-over does not need to say the
  author's name.
- Don't use too many academic vocabulary, while theses videos aren't intended for the layperson
  they are intended for clinicians, not academics, so keep the vocabulary professional yet not
  too complicated. It's ok to use common dental vocabularly such as posterior, anterior, mesial
  distal, tooth names, naming auxillaries, tooth anatomy..etc.

### Presenting the reel — one argument, not a list of facts

The narration is a short lecture, not a slideshow of captions. Before writing a single line,
write the argument of the reel in one sentence ("the prescription replaces the three bend
orders, but only a rectangular wire can express it") and make every shot serve that sentence.

- **Open on the case, not on the topic.** The first two seconds show the clinical problem; the
  thesis line lands right after it, so the viewer knows what question the video answers.
- **Build one spine and hang the shots on it:** problem → thesis → mechanism (one beat per
  order or per trap) → payoff → closing couplet. Each beat must advance the spine; a line that
  could be deleted without breaking the chain is decoration — cut it or merge it.
- **Announce, show, pay off.** Name a mechanism in words just before (or as) the picture shows
  it acting, and let the last shot restate the thesis in one short line.
- **Give a trap its three signals and its hinge.** The failed attempt is judged in words, on
  screen and in the mix (§5 Verdicts); the hinge line ("Here is the fix…") opens the next beat
  *before* the technique is described — never in the same breath as the failure.
- **End on the thesis, not on a summary.** The last two lines work as a couplet: the evidence
  ("One unbent rectangular wire delivered every ideal position.") and the verdict ("The
  prescription did the work.").
- **Write the whole script before timing it.** Draft the lines as continuous prose first, then
  split them into `lines[]` entries and solve the `at` values — splitting first is how staccato
  scripts happen.

### Flow — connect every sentence to the previous one

The narrator reads the lines in sequence, so the script must read as continuous prose when the
shot boundaries are ignored. The failure mode is staccato — a stack of subject-label sentences
("Second-order tip. Third-order torque.") that each restart the topic and force the listener to
re-orient on every cut.

- **The read-through test.** Strip the shot boundaries and read the lines back to back. If it
  sounds like bullet points, rewrite until each line is understandable *because of* the line
  before it.
- **Pick up a dangling thread.** Open a line with something the previous line established:
  "This arch still carries all three…", "On top of that, the canines tip mesially…", "Third
  order works the same way."
- **Connectives are cheap; restarting the subject is not.** Chain thoughts with "so / but /
  once / that is why / here is the fix". Do not open consecutive lines with the same
  grammatical subject ("The wire engages… The wire delivers…").
- **Shorthand is earned.** Introduce a term in full once ("the upper lateral incisors"), then
  you may say "the laterals". Never compress before the full form has been said.
- **Enumerations must mirror.** If the hook lists the three orders, the mechanism line may
  mirror them ("base thickness for prominence, angulated slots for tip, inclined walls for
  torque") — parallel structure is flow, not repetition.
- **One breath per line, one thought per pair.** A line is a TTS unit, but a thought may span
  two lines: "The fix is to seat a rectangular wire." → "Filling the slot loads the built-in
  tip couple, which uprights the canines and brings the roots parallel."
- **Pay off the callbacks.** A detail planted early ("at every visit", "three bends per tooth")
  should return at the finish ("hours at the bench become minutes"). The closing couplet earns
  the opening.
- **Budget for the flow.** Connected prose runs ~10 % longer than a label script; spend shot
  seconds on the connectives — do not compress them out to save time, and re-check pacing after
  any line change (the narrator measures real TTS, not the estimate).

**Before / after** (both from `reels/straight-wire-prescription.reel.mjs`):

| ❌ Staccato | ✅ Chained |
| --- | --- |
| "The canines tip mesially, and the centrals stand retroclined." · "Second-order tip. Third-order torque." | "On top of that, the canines tip mesially, and the central incisors lean back into the palate." |
| "Here is the fix: seat a rectangular wire into the angulated slots." · "The built-in tip couple uprights the canines and parallels the roots." | "The fix is to seat a rectangular wire." · "Filling the slot loads the built-in tip couple, which uprights the canines and brings the roots parallel." |

The shipped example of the chained style is `reels/straight-wire-prescription.reel.mjs`.

### Pacing budget

The checker assumes **2.4 words/second** plus 0.35 s of air per line and warns when a line
overflows its window:

```
window = next line's `at` (or shot end) − this line's `at`
needed ≈ words / 2.4 + 0.35
```

Do the arithmetic **before** writing the line, and design to the inequality

```
duration ≥ at + words / 2.4 + 0.5
```

The checker warns at `words / 2.4 + 0.35`; the extra 0.15 s is safety. It splits on whitespace
only, so `figure-eight` and `6.35` are one word each, and being one word over the window is already
a warning. A 15-word line needs 6.6 s under the checker (design for 6.8 s); a 19-word line needs
8.3 s (design for 8.4 s). Count with `wc -w`, never by eye — the difference between 14 and 15 words
is a full re-render.

**Estimate is not clearance.** The formula is only a lower-bound planning estimate. Technical
terms and natural TTS tails can exceed it: in the NiTi reel a line that passed `reel:check` spoke
for 8.76 seconds in an 8-second cue-to-cue window. For technical 15–20-word lines, start with
roughly 9–11-second shots (or shorten the sentence); leave about 0.5–1 second beyond the measured
take when revising. This is a planning buffer, not a guarantee about provider speech speed.

After narration, use actual WAV duration and the **next cue start** (last cue: video end) as the
hard window. A final MP4 and exit code 0 do not mean it fits: the current narrator logs overruns
but still mixes them, and captions may end before overlapping speech does. Treat every overrun
as a delivery blocker. Change the plan, rerun `reel:check`, render to regenerate the timeline,
then narrate again; changing the plan alone does not update a rendered timeline. Recheck actual
speech after every run because takes can vary. Never tail-trim or accelerate the audio to fit.

Practical targets:

| Shot type | Length | Narration |
| --- | --- | --- |
| hook (still, wide) | 7–9 s | 1 line, 12–16 words |
| diagnosis close-up (still) | 6–8 s | 1 line, 12–16 words |
| mechanics close-up (still) | 9–11 s | 1–2 lines |
| morph (treatment change) | 8–12 s | 1 line |
| final hold | 6–8 s | 1 line |

A 10–13 shot reel lands at **75–95 s** — long enough for narration, short enough to hold
attention. Aim for **150–220 spoken words** total. These are targets, not delivery gates: trim
redundant narration first, but allow a slightly longer reel rather than clipping speech to hit 95 s.

---

## 7. Voice-over + captions (Fish Audio; HeyGen fallback)

`npm run reel:narrate -- <scenario-id>` is the standard voice-over step. It needs no desktop app
and no local TTS engine.

### Default: direct Fish Audio

1. The key is read from `fish.local` at the repo root (git-ignored), or from `FISH_API_KEY` (the
   environment variable wins). The file may hold the bare key or `FISH_API_KEY=...`.
2. Each narration line is one request to Fish Audio's `/v1/tts` endpoint. The model travels in the
   `model` header (`s3-pro-free`) and the voice as `reference_id`; the response is mp3. The take is
   written to `recordings/<id>/voice/cue-NN.wav` after lead trim.
3. Only the lead-in is trimmed (−50 dB), so a line starts on its timecode; the raw TTS tail is
   kept. The clip is resampled to 24 kHz mono.
4. The caption file is re-timed to the **actual** speech and burned as ASS with real 1080×1920
   pixel geometry — 44 px Arial, auto-wrapped, 300 px above the bottom edge so Instagram's UI does
   not cover it. (English/default path; Arabic uses the PNG overlay in the Arabic subsection.)
5. The clips are mixed over the silent reel at their cue timecodes, the verdict stings are added,
   the mix is loudness-normalised to −16 LUFS, and the result is encoded with AAC stereo into
   `<id>-final.mp4`.

### Plan block — pin the Fish voice

```js
tts: {
  provider: 'fish',
  model: 's3-pro-free',
  voice: 'd66f7b7c41464e968598bc2f7ba65987',
  format: 'mp3'
},
```

- **Always pin `voice`.** This is the difference between a narrator and a panel. A model asked
  for a line without a voice ID may choose a different speaker per request; the reel then sounds
  like a different person reading every sentence. Keep this one Fish voice for every new reel.
- **The pinned voice is `d66f7b7c41464e968598bc2f7ba65987`**, model `s3-pro-free`, format `mp3`.
  Plans that omit `tts` inherit the same default; the template carries it explicitly.
- **Format is provider-specific.** Direct Fish Audio uses `mp3` (keep it); HeyGen serves `pcm` only
  (headerless 16-bit little-endian; the content-type publishes rate/channels). The narrator handles
  both; most providers reject `wav`.
- **A series keeps one `tts` block.** Change the voice per case only when the series calls for it;
  never leave `voice` unset.

### HeyGen fallback (OpenRouter)

OpenRouter/HeyGen is retained as the fallback, not the default. Select it in the plan:

```js
tts: {
  provider: 'openrouter',
  model: 'heygen/heygen-voice-1-turbo:free',
  voice: 'hugh',
  format: 'pcm'
},
```

or on the command line:

```bash
npm run reel:narrate -- <scenario-id> --provider openrouter
# shorthand:
npm run reel:narrate:openrouter -- <scenario-id>
# explicit Fish:
npm run reel:narrate:fish -- <scenario-id>
```

- Key: `openrouter.local` at the repo root (or `OPENROUTER_API_KEY`).
- The key check is `npm run reel:narrate -- <id> --provider openrouter --check-key`.
- A missing Fish key falls back automatically to HeyGen **only** when an OpenRouter key exists,
  and the narrator logs the switch. A runtime Fish failure (401/402/403) stops the run; re-run with
  the explicit fallback rather than mixing voices mid-reel.
- Legacy `narration`-only plans and plans whose `tts.model` begins with `heygen/` or
  `fish-audio/` keep the old OpenRouter behavior for backward compatibility.
- HeyGen publishes 24 preset IDs: `nadine`, `tabitha`, `bram`, `gareth`, `noelle`, `meredith`,
  `sabrina`, `lucian`, `weston`, `vincent`, `soren`, `elowen`, `jocelyn`, `marielle`, `corinne`,
  `kieran`, `hugh`, `ewan`, `jonah`, `iona`, `cecily`, `simon`, `felicity`, `rory`. Use
  `--voice <id>` for a one-off experiment; write the chosen ID into `tts.voice` before the next
  run.

### Arabic reels

Arabic needs a different caption path. The repo's libass build does not reorder RTL text, so an
ASS burn puts the Arabic sentence backwards. For Arabic:

1. Narrate with `--no-captions` (the Fish take is still generated, the SRT is still re-timed).
2. Overlay RTL captions with `video-tools/arabic-captions.py` (Pillow + `arabic-reshaper` +
   `python-bidi` + Arial, then an ffmpeg `overlay` chain).
3. Read `references/arabic-narration-and-captions.md` for the full workflow, timing checks,
   English dental terms, font choice, and the one-line-change procedure.

### Rules

- If the tool reports `cue N speaks for Xs but only Ys is free`, fix the plan (shorten the line or
  widen the shot) — do not time-stretch the audio by hand.
- **Never tail-trim the TTS.** Trim the lead-in at −50 dB only, keep the raw TTS tail, and pad at
  most 0.05 s. Both the old two-sided −45 dB trim and the later 0.04 s tail window clipped final
  phonemes on some sentences; do not reintroduce any tail trim. If a natural tail overruns a cue
  window, move the next line or shorten the text — never the audio tail.
- `--check-key` reads the active provider key and makes one tiny TTS request without touching a
  recording. It defaults to Fish; use `--provider openrouter --check-key` for the fallback. Use it
  after editing `fish.local` / `openrouter.local` or changing the model.
- `--no-captions` renders the voice-over without burning text (required for the Arabic overlay
  path, and useful if the user will style captions in their own editor).
- The narrator holds `recordings/<id>/.reel.lock`. Different scenarios narrate in parallel (there
  is no shared local speech engine); two runs for the same scenario queue. The output lock is
  also why a failed run cannot leave a partial `final.mp4` at the deliverable path.
- **Do not call the Fish Audio or OpenRouter TTS endpoint from a hand-written script while a reel
  is narrating.** The narrator owns cue mapping, lead trim, caption re-timing and the mix.

### If a cue fails

Each cue is one HTTP request with a hard 180 s timeout and up to four attempts (retry on 429/5xx
and network errors; fail immediately on a 4xx such as a bad key or model). The run stops before
writing a new final MP4, so the previous deliverable is not replaced by a partial mix. Check the
key with `--check-key`, then the model/voice IDs, then the provider status page. A wrong
`format` for the model returns a 400 with the supported formats in the message.

---

## 8. Review checklist before delivery

- [ ] `npm run reel:check -- <id>` reports **plan OK** (zero pacing warnings).
- [ ] Narrator output has **zero actual cue-overrun warnings and no unresolved voice-gate warnings**;
      a successfully written MP4 is not enough. Confirm the rendered timeline matches the latest plan.
- [ ] Inspect a final-video contact sheet plus full-resolution risky frames, including each repeated
      view of the main subject. Check captions, subject visibility and meaningful before/after geometry.
      Still frames cannot verify speech endings or voice consistency: review those in playback too.
- [ ] Independent comparison cases are introduced audibly/visibly, not with a disclaimer sentence; a
      detached material specimen is labelled as such in on-screen text. No numerical strain or
      simulated crystal physics is implied by prescribed tooth displacement, and a detached specimen
      is not presented as an active appliance.

> Labelling a detached specimen is a factual caption, not a disclaimer — the narration itself still
> avoids hedging (§6).
- [ ] First 2 seconds already show the clinical problem — no intro, no logo, no rotation gimmick.
- [ ] No shot sits on a full buccal view for more than ~3 s.
- [ ] Every morph shot holds one fixed camera for its whole length.
- [ ] Every "result" still sits **immediately after** the morph of its own stage, so it is both
      framed and continuous (see "Framing follows the previous shot").
- [ ] Every narration line satisfies `duration ≥ at + words / 2.4 + 0.5`. For Arabic, use the
      **measured** Fish take plus ~0.5 s (see the Arabic reference); the English word estimate is
      only a lower bound.
- [ ] Every wrong attempt is judged three ways — spoken verdict, coloured `tag`, sound sting (the
      sting arrives with the narrator pass) — and the hinge line ("here is the correct way") lands
      *before* the technique is described.
- [ ] **Every** verdict badge is legible on a phone: UPPERCASE ≤ 24 chars, clear of the drifting
      signature above and the caption band below, gone at the next cut.
- [ ] Close-ups actually read on a phone: the relevant teeth/auxiliary are centred and not clipped,
      and the frame is not mostly gingiva.
- [ ] Every auxiliary the narration introduces is clearly visible in that shot; bonded attachments
      get a bands-off moment before the elastic goes on.
- [ ] No auxiliary floats unsupported: its supporting tooth is visible in the same shot (an upper
      attachment in a `lowerOcclusal` shot is the classic failure).
- [ ] No elastic or wire visibly crosses enamel; lingual spans use same-surface anchors, a
      `display.separation` cutaway, or a genuine interarch view.
- [ ] The reel uses a shot set, not one camera: the problem, the solution/attachment, and the
      movement/result are each shown; the opening shot shows the teeth the story is about.
- [ ] Watermark tile and signature are visible but do not cover the caption zone (top signature,
      model band at `centerY ≈ 0.46`).
- [ ] Transcript timecodes line up with the shots when you scrub the video.
- [ ] Every narration line ends cleanly — the raw TTS tail is preserved; there is no tail trim.
- [ ] The plan pins one `tts.voice`; every cue is the same speaker, not the provider's default voice.
- [ ] The Fish Audio key comes from `fish.local` / `FISH_API_KEY`; the HeyGen fallback key, if
      used, comes from `openrouter.local` / `OPENROUTER_API_KEY`. Neither key belongs in the repo.
- [ ] For Arabic: the user's transcript, the RTL caption overlay and the English dental terms
      follow `references/arabic-narration-and-captions.md`; do not ship the narrator's Arabic ASS.
- [ ] If narrated: the voice starts exactly on each cue, no line is cut off, captions are legible
      and clear of Instagram's bottom UI, and the mix peaks below −1 dB. Measure it, don't trust it:

      ```bash
      ffmpeg -hide_banner -i <id>-final.mp4 -af ebur128=peak=true -f null -   # −16 LUFS, peak ≤ −1 dBFS
      ffmpeg -hide_banner -ss 8.20 -t 0.4 -i <id>-final.mp4 -af volumedetect -f null -   # silence before a cue
      ffmpeg -hide_banner -ss 8.95 -t 0.5 -i <id>-final.mp4 -af volumedetect -f null -   # speech on the cue
      ```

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
| studio failed to start | the chosen `--base-url` is down/unreachable, or the private port was taken (the tool retries twice); drop `--base-url` to use a fresh private port |
| `watermark layers missing` | `cd video-tools && pnpm run watermark` (needs Python + Pillow) |
| Playwright browser not found | `cd video-tools && pnpm run install:browsers` |
| framing clipped at the edges | lower `margin` (e.g. 0.92 → 0.85) or use a tighter `fit` |
| model too small / too much air | raise `margin`, or use `fit: 'anterior'` |
| newly added auxiliary is barely visible | rotate the camera (`orbit`), push in, or take the band off for one step; a badge is not visibility |
| an auxiliary floats in space with its tooth hidden | its arch is hidden by the preset (e.g. an upper button in `lowerOcclusal`); move the anchor to a visible tooth in that view or record from a view where the tooth is visible |
| an elastic or wire visibly passes through a crown | move both anchors to the same surface, add a `display.separation` cutaway, or move the camera; never ship the intersection |
| the reel repeats one camera | build the problem → solution/attachment → movement shot set; pair a 3/4 of both arches with an occlusal close-up |
| the opening shot shows only the incisors | open on a 3/4 of both arches / the teeth the story is about, not the anterior close-up |
| morph looks too fast | raise the shot `duration` (it slows the stage playback) |
| black background | the tool paints the CSS gradient into the scene automatically; a custom `theme` needs a matching entry in `BACKDROPS` in `video-tools/lib/studio.mjs` |
| `No Fish Audio key` | put it in `fish.local` at the repo root (git-ignored) or set `FISH_API_KEY`; verify with `npm run reel:narrate -- <id> --check-key`. If an OpenRouter key exists, the narrator falls back to HeyGen automatically. |
| Fish `401` / `402` / `403` | check `fish.local` / `FISH_API_KEY`; re-run with `--provider openrouter` only as the documented fallback — do not mix voices mid-reel |
| `No OpenRouter API key` (fallback) | put it in `openrouter.local` or set `OPENROUTER_API_KEY`; verify with `--provider openrouter --check-key` |
| `404` / model not found | the free model slug may have changed; update `tts.model` from the model page |
| `response_format "wav" is not supported` / bad Fish format | set `tts.format` to `mp3` for direct Fish Audio or `pcm` for the HeyGen fallback; the error lists the supported formats |
| `429` / `5xx` from Fish Audio or OpenRouter | the narrator retries with backoff; if it still fails, wait and re-run — do not bypass the script |
| Arabic caption reads right-to-left backwards | libass has no bidi; use `video-tools/arabic-captions.py`, not the ASS burn (see the Arabic reference) |
| Arabic/Latin terms appear as boxes | use Arial in `arabic-captions.py`; Geeza Pro / SF Arabic lack Latin in this build |
| Arabic line overruns its cue | measure the raw Fish mp3, move the next cue later or extend the shot, re-render the timeline (Arabic reference §3) |
| `voice ... not available` | use the pinned Fish voice `d66f7b7c41464e968598bc2f7ba65987`; for the fallback use a HeyGen ID listed in §7 |
| every line sounds like a different person | the plan is missing `tts.voice`; pin one voice ID and re-run narrate |
| narration loses the final letter | a tail trim is still active; remove it (lead trim only) in `narrate-openrouter.mjs`; if the natural tail overruns, move the next line (§7) |
| `cue N speaks for ...` | shorten the line or widen the shot, then re-run narrate |
| captions look enormous | you are burning an SRT directly; use the generated `.ass` (the narrator does this automatically) |
| captions hidden behind Instagram UI | raise `marginV` in `buildAss` (default 300 px from the bottom) |
| `Timed out after … waiting for recordings/<id>` | another render/narration of the **same** scenario is still running (or died holding the lock). Check `lsof`/the pid in `recordings/<id>/.reel.lock`; delete the lock only if no such process is alive |
| render/narrate log shows nothing although the job is working | the output was piped through `tail`, which buffers to exit — redirect to a file instead |
| a `still` shows the *pre-treatment* pose | `at: 0` is the incoming stage boundary; use `at ≈ duration − 0.1` for a result |
| the close-up is mostly gingiva, arch running off both edges | you fitted a ¾ or frontal preset; only `upperOcclusal`/`lowerOcclusal` hide the other arch |
| teeth drift out of frame during a `morph` | framing was solved on the previous shot's pose — lower `margin` to ≤ 0.86 and keep `orbit`/`zoom` frozen |

---

## 10. File map

| Path | Role |
| --- | --- |
| `reels/<id>.reel.mjs` | the plan you author |
| `reels/_template.reel.mjs` | commented starting point (pins the Fish default voice) |
| `video-tools/render-reel.mjs` | CLI: `npm run reel -- <id>` |
| `video-tools/narrate-openrouter.mjs` | CLI: `npm run reel:narrate -- <id>` — Fish Audio TTS default, OpenRouter/HeyGen fallback |
| `video-tools/arabic-captions.py` | RTL Arabic caption overlay (Pillow + arabic-reshaper + bidi) |
| `references/arabic-narration-and-captions.md` | Arabic transcript, timing and RTL caption workflow |
| `video-tools/narrate-reel.mjs` | legacy Concat narrator (`npm run reel:narrate:concat`) |
| `video-tools/make-reel.mjs` | CLI: `npm run reel:full -- <id>` (both steps) |
| `video-tools/lib/wav.mjs` | WAV duration helper used by both narrators |
| `video-tools/lib/concat.mjs` | legacy Concat client (not used by the default narrator) |
| `video-tools/lib/lock.mjs` | cross-process output lock (the legacy Concat narrator also takes a TTS lock) |
| `video-tools/concat-mcp.mjs` / `dsh-mcp-bundle/` | optional, legacy Concat MCP bridge |
| `video-tools/lib/plan.mjs` | validation, timing, pacing warnings |
| `video-tools/lib/studio.mjs` | Playwright driver: cinema mode, presets, 9:16 framing, frame export |
| `video-tools/lib/ffmpeg.mjs` | frame pipe → watermark → verdict badges → H.264 |
| `video-tools/lib/transcript.mjs` | transcript.md / .srt / .ass / .timeline.json |
| `video-tools/watermark/` | watermark layers + regenerator |
| `fish.local` / `openrouter.local` | git-ignored API keys; Fish is the default, OpenRouter the fallback |
| `recordings/<id>/` | outputs (git-ignored); `.reel.lock` serialises same-scenario runs |

Implementation notes live in `video-tools/README.md`.

---

## Appendix A — settle the framing without re-rendering

A full render costs ~80–90 s, so a wrong close-up is an expensive lesson. Capture single stills
instead: the probe below reuses the same browser driver as the renderer and returns one JPEG per
candidate camera in about a second each.

It must reproduce the renderer's **order**: fit the camera on the pose the previous shot ended on,
*then* seek the pose you actually want to look at. Pass that previous pose as `seed`.

```js
// node /tmp/probe-frames.mjs <scenario-id> <out-dir> '<spec>' ['<spec>' …]
// spec = { id, stage, at, seed?, camera: { preset, fit, margin, centerY, orbit, zoom }, display? }
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const REPO = '/path/to/ortho-simulation';   // ← repo root
const BASE_URL = 'http://localhost:5173';   // ← a studio must be running (`npm run dev`)
const { openStudio } = await import(resolve(REPO, 'video-tools/lib/studio.mjs'));

const FOCUS = {
  arch: null,
  anterior: ['13','12','11','21','22','23','43','42','41','31','32','33'],
  upperAnterior: ['13','12','11','21','22','23'],
  lowerAnterior: ['43','42','41','31','32','33'],
  upperLeft: ['21','22','23','24','25','26'],
  upperRight: ['11','12','13','14','15','16'],
  lowerLeft: ['31','32','33','34','35','36'],
  lowerRight: ['41','42','43','44','45','46']
};
const DISPLAY = { forces: false, roots: false, gingiva: 100, wisdom: false,
                  brackets: true, wires: true, labels: false, theme: 'studio' };

const [scenarioId, outDir, ...specs] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const studio = await openStudio({ baseUrl: BASE_URL, scenarioId, width: 1080, height: 1920 });

try {
  const stages = await studio.stageTable();
  for (const raw of specs) {
    const { id, stage, at = 0, seed, camera, display } = JSON.parse(raw);
    const focus = typeof camera.fit === 'string' ? FOCUS[camera.fit] : camera.fit ?? null;
    const cam = {
      preset: camera.preset,
      focus,
      margin: camera.margin ?? 0.92,
      centerY: camera.centerY ?? 0.46,
      orbit: camera.orbit ?? [0, 0],
      zoom: camera.zoom ?? [1, 1]
    };
    const t = stages[stage].startTime + at;

    await studio.setDisplay({ ...DISPLAY, ...(display ?? {}) });
    await studio.setPreset(cam.preset);
    await studio.page.waitForTimeout(150);

    // 1. fit on the seed pose — exactly what the renderer does before its first frame
    await studio.page.evaluate(
      ({ tt }) => window.__ORTHO_SIM__.scenarioEngine.seekTime(tt, false),
      { tt: seed ?? t }
    );
    const framing = await studio.framing(cam);
    // 2. capture the pose you actually want, with the framing from step 1
    const target = framing.from.target;         // `from` = the start of the orbit/zoom sweep
    const dir = framing.from.dir;
    const dist = framing.from.dist * cam.zoom[0];
    const position = target.map((v, i) => v + dir[i] * dist);

    writeFileSync(resolve(outDir, `${id}.jpg`), await studio.capture(t, position, target, 0.92));
    console.log(`${id}: t=${t.toFixed(2)}s dist=${dist.toFixed(1)}`);
  }
} finally {
  await studio.close();
}
```

Name the specs `01`, `02`, … and compare them as one contact sheet. Shoot the preset that owns the
fact, plus one that does not, as a control — spec `03` below is the ¾ control that demonstrates why
an occlusal view wins for a rotation:

```bash
node /tmp/probe-frames.mjs open-coil-rotation-trap /tmp/probe \
  '{"id":"01","stage":1,"at":5.1,"camera":{"preset":"upperOcclusal","fit":"upperAnterior","margin":0.90}}' \
  '{"id":"02","stage":1,"at":5.1,"camera":{"preset":"upperOcclusal","fit":"upperRight","margin":0.86}}' \
  '{"id":"03","stage":1,"at":5.1,"camera":{"preset":"threeQuarterRight","fit":"upperRight","margin":0.85}}'

ffmpeg -y -i /tmp/probe/%02d.jpg -filter_complex "scale=270:480,tile=3x1" -frames:v 1 /tmp/probe/sheet.png
```

Then change one thing at a time — preset first, then `fit`, then `margin` — and only re-render when
a candidate clearly reads. Never commit the probe; it is a `/tmp` recipe, not part of the pipeline.
