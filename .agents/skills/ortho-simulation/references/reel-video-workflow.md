# Reels — turn a scenario into a vertical video

The second half of the studio pipeline: after a scenario has been authored and reviewed in
`src/scenarios/<id>.ts`, this workflow turns it into an **Instagram Reel** — 1080×1920, cinema
mode, no UI, watermarked — together with a **narration transcript** with exact timecodes, plus an
optional automated voice-over and burned captions.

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

3. A reel plan exists at `reels/<scenario-id>.reel.mjs`, and its `scenario` field is **exactly**
   the same id. Copy `reels/_template.reel.mjs` if not; the renderer rejects a plan whose file
   name and `scenario` disagree (see “One plan, one scenario” below).

4. For the voice-over step only: the **Concat** app is running. It publishes its local API
   address + token in `~/Library/Application Support/app.concat.editor/automation.json`; the
   tool discovers them automatically. If Concat is closed, the picture step still works.
   The voice-over step also needs **user-level write access to `~/Movies/ConcatReels/`** (Concat
   refuses any project path outside the home directory) and a **fresh automation session** — a
   stale one makes the narrator hang silently. Check the session with the health probe in §7
   before you start; the write access is proven by the narrate run itself.

   Concat synthesises **one line at a time**, so every narration process (and the optional MCP
   bridge) queues on `~/Movies/ConcatReels/.orthosim-tts.lock`. That is expected, even when the
   runs target different scenarios; the queue is what keeps each line assigned to the right reel.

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

Every render starts **its own** Vite studio on a free port and shuts it down at the end; pass
`--base-url <url>` (or `REEL_BASE_URL`) to reuse an existing server instead. A private port matters
when several agents render at once: a shared dev server can be shut down by whichever render
finishes first, mid-capture in the other. Never leave a stray dev server running for this — the
tool handles it.

Optional flags: `--out <path>`, `--no-watermark`, `--base-url <url>`, `--quality <0..1>`
for the picture; `--voice <n>`, `--model <id>`, `--no-captions`, `--out`, `--project` for the
narration.

Then watch the result and iterate on the **plan** — never by hand-recording the screen. A plan
change plus a re-render takes about 80 seconds.

---

## 4. Writing the reel plan

A plan is a plain ES module. The full commented reference is `reels/_template.reel.mjs`; the
shipped example is `reels/deep-bite-tad-anterior-intrusion.reel.mjs`.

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
- Every narration gets its own Concat project
  `~/Movies/ConcatReels/orthosim-tts-<scenario-id>` and serialises its speech through
  `~/Movies/ConcatReels/.orthosim-tts.lock`.
- Each `speech.speak` is matched to its own `speech.done` event by job id — never by “first new
  WAV in the folder”.
- Capture pages block Vite's HMR socket, so another agent's scenario edit cannot reload the page
  mid-take.

Do **not** point `CONCAT_TTS_PROJECT` at one shared project for concurrent runs; that reintroduces
the cross-talk the per-scenario projects prevent.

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
- Name the mechanism, then the effect: *"Each chain runs from the screw head to the wire …
 pulling up and back."*
- The picture already carries the credits watermark, so the voice-over does not need to say the
  author's name.
- Don't use too many academic vocabulary, while theses videos aren't intended for the layperson
  they are intended for clinicians, not academics, so keep the vocabulary professional yet not
  too complicated. It's ok to use common dental vocabularly such as posterior, anterior, mesial
  distal, tooth names, naming auxillaries, tooth anatomy..etc.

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
   pixel geometry — 44 px Arial, auto-wrapped, 300 px above the bottom edge so Instagram's UI does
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
- **Never tail-trim the TTS.** Trim the lead-in at −50 dB only, keep the raw TTS tail, and pad at
  most 0.05 s. Both the old two-sided −45 dB trim and the later 0.04 s tail window clipped final
  phonemes on some sentences; do not reintroduce any tail trim. If a natural tail overruns a cue
  window, move the next line or shorten the text — never the audio tail.
- Concat writes only inside `/Users/<you>`, so its scratch project lives at
  `~/Movies/ConcatReels/orthosim-tts-<scenario-id>` — **one project per scenario**. Only the WAVs
  live there; every deliverable stays in `recordings/`. **Do not redirect it into the repo** —
  Concat rejects it outright:
  `project.create: /Volumes/... is outside where this API writes (/Users/ali) (refused)`.
  A single shared project (`orthosim-tts`) is exactly what lets concurrent narrations delete or
  copy each other's WAVs; do not use one.
- A project can exist on disk while Concat has it **closed**, and `speech.speak` then fails with
  `… is not open - open it first (notOpen)` even though auth succeeded. The client reopens it with
  `project.open` (idempotent) before speaking, so a restart of Concat no longer breaks the run.
- The narrator clears this scenario's stale `speech-*.wav` files and stale
  `recordings/<id>/voice/cue-*.wav` before speaking, so the step needs **user-level write access to
  `~/Movies/ConcatReels/`**. Under a workspace-only sandbox it dies with
  `EPERM ... .orthosim-tts.lock` (or `speech-*.wav`) before any TTS runs — that is a permissions
  failure, not a Concat failure.
- Concat allows **one speech generation at a time**. The narrator takes
  `~/Movies/ConcatReels/.orthosim-tts.lock` for every line and releases it as soon as that line's
  `speech.done` arrives. Concurrent narrations therefore interleave *lines*, never jobs. If you
  see `a speech generation is already running`, another client bypassed the lock (usually an
  ad-hoc `speech.speak` or an old tool version) — wait for it or cancel it in Concat.
- Each `speech.speak` reply carries a job id; the matching `speech.done` event carries the exact
  file. The narrator uses that mapping, so a WAV from another run can never be copied into this
  case even though all projects share one Concat process.
- `--no-captions` renders the voice-over without burning text (useful if the user will style
  captions in their own editor).

### Why narration cannot jump between reels

A narrated reel is a mix of N independent TTS clips placed at N cue times. The only thing that
keeps the clips attached to the right case is the job id:

1. The narrator asks Concat for one line and receives `{ job: 'j123' }`.
2. Concat later emits `speech.done { job: 'j123', file: '/…/speech-….wav' }`.
3. The narrator copies **that** file to `recordings/<id>/voice/cue-NN.wav`.

The old implementation instead snapshotted the project's `audio/` folder and took “the first WAV
that appeared”. With two narrations running, the first new file could belong to the other case —
so a line from reel B landed in reel A (and B could lose its own line because Concat rejected the
second simultaneous job). The current pipeline removes both halves of that race: per-scenario
projects + per-line TTS lock + job-id file mapping.

If a line still sounds like it belongs to another case, check in this order:

1. `reels/<id>.reel.mjs` — does its `scenario` equal the file name? (The loader now rejects a
   mismatch, but an old timeline/`voice/` directory can survive a rename.)
2. `CONCAT_TTS_PROJECT` — unset it, or make it scenario-specific. One shared project defeats the
   isolation.
3. `~/Movies/ConcatReels/.orthosim-tts.lock` — is a stale lock left by a killed run? The next
   process reclaims it automatically; if it does not, delete the file.
4. Re-run `npm run reel:narrate -- <id>`: it clears stale `voice/cue-*.wav` and regenerates the
   captions, so the deliverable is rebuilt from the plan, not from old audio.

### If the voice-over hangs

`speech.speak` returns a job id rather than audio, so the narrator waits for the matching
`speech.done`. `auth` now has a 15 s timeout and each speech job has a hard timeout (it is
cancelled when it expires), so a stale session fails with a message instead of hanging forever.
If another automation client still holds a session — a previous run that was killed mid-flight,
or the Concat UI busy exporting — the socket connects and then the job never completes; the
narrator reports the job timeout and exits.

Diagnose in this order:

1. Step output. **Never pipe these commands through `tail` while debugging** — the CLI writes
   progress with a carriage return and `tail` buffers to exit, so a healthy render and a hung one
   look identical. Redirect instead: `npm run reel:narrate -- <id> > /tmp/reel.log 2>&1`.
2. `recordings/<id>/voice/` — created *immediately* before the first cue. No directory after a
   minute means it hung on `auth` or `project.create`, not on speech synthesis.
3. `~/Movies/ConcatReels/orthosim-tts-<id>/audio/` — no fresh `speech-*.wav` means TTS never ran
   for this scenario. Also check whether `~/Movies/ConcatReels/.orthosim-tts.lock` is held by
   another live narration (the run prints `waiting for Concat speech engine…`).

Kill the run, wait a second, and ping the socket with a hard timeout. If `auth` answers in a few
milliseconds the app is healthy and the session was stale: just run it again.

```js
// node /tmp/concat-ping.mjs   — run it from the repo root, no edits needed
const { ConcatClient, concatEndpoint } = await import(
  `${process.cwd()}/video-tools/lib/concat.mjs`
);
const client = await ConcatClient.connect({ ...concatEndpoint(), timeoutMs: 4000 });
const models = await Promise.race([
  client.call('models.list', {}),
  new Promise((_, r) => setTimeout(() => r(new Error('models.list timed out')), 8000))
]);
console.log('auth ok ·', models.speech.length, 'speech models');
process.exit(0);
```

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
- [ ] Every "result" still sits **immediately after** the morph of its own stage, so it is both
      framed and continuous (see "Framing follows the previous shot").
- [ ] Every narration line satisfies `duration ≥ at + words / 2.4 + 0.5`.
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
| `Concat's automation file was not found` | open the Concat app, or set `CONCAT_ADDRESS`/`CONCAT_TOKEN` |
| `Concat did not produce audio` | Concat is busy or the Kokoro model was removed — check `models.list` / re-download in Concat |
| captions look enormous | you are burning an SRT directly; use the generated `.ass` (the narrator does this automatically) |
| captions hidden behind Instagram UI | raise `marginV` in `buildAss` (default 300 px from the bottom) |
| `narrate` hangs with no output at all | check whether it is queued on `.orthosim-tts.lock` (another narration); otherwise a stale Concat automation session — kill it, ping `auth` with a 4 s timeout, re-run (§7 "If the voice-over hangs") |
| `no reply from Concat after 15s` on `auth` / `did not finish speech job …` | stale automation session or Concat busy exporting; ping `auth`, restart Concat if needed (§7) |
| narration loses the final letter | a tail trim is still active; remove it entirely (lead trim only) in `narrate-reel.mjs`; if the natural tail overruns a cue, move the next line (§7) |
| `speech.speak: … is not open - open it first (notOpen)` | the scratch project exists on disk but Concat has it closed; the client now reopens it — if it still fails, open the project once in Concat |
| `a speech generation is already running` | another client bypassed the TTS lock (ad-hoc `speech.speak` or an old tool version). Wait for it, cancel it in Concat, or re-run through `npm run reel:narrate` so it queues |
| narration line sounds like it belongs to another case | check the plan’s `scenario` vs its file name, and unset a shared `CONCAT_TTS_PROJECT`; then re-run narrate (§7 “Why narration cannot jump between reels”) |
| `waiting for Concat speech engine…` with no progress | normal under concurrency: another narration holds `.orthosim-tts.lock`. If the owner is dead, the lock is reclaimed automatically; otherwise wait |
| `Timed out after … waiting for recordings/<id>` | another render/narration of the **same** scenario is still running (or died holding the lock). Check `lsof`/the pid in `recordings/<id>/.reel.lock`; delete the lock only if no such process is alive |
| `project.create: … is outside where this API writes (/Users/ali)` | Concat only writes under the home directory; do not point `CONCAT_TTS_PROJECT` into the repo |
| `EPERM … speech-*.wav` or `.orthosim-tts.lock` under `~/Movies/ConcatReels` | the narrate step needs user-level write access to its scratch project and the TTS lock, not a repo-only sandbox |
| render/narrate log shows nothing although the job is working | the output was piped through `tail`, which buffers to exit — redirect to a file instead |
| a `still` shows the *pre-treatment* pose | `at: 0` is the incoming stage boundary; use `at ≈ duration − 0.1` for a result |
| the close-up is mostly gingiva, arch running off both edges | you fitted a ¾ or frontal preset; only `upperOcclusal`/`lowerOcclusal` hide the other arch |
| teeth drift out of frame during a `morph` | framing was solved on the previous shot's pose — lower `margin` to ≤ 0.86 and keep `orbit`/`zoom` frozen |

---

## 10. File map

| Path | Role |
| --- | --- |
| `reels/<id>.reel.mjs` | the plan you author |
| `reels/_template.reel.mjs` | commented starting point |
| `video-tools/render-reel.mjs` | CLI: `npm run reel -- <id>` |
| `video-tools/narrate-reel.mjs` | CLI: `npm run reel:narrate -- <id>` |
| `video-tools/make-reel.mjs` | CLI: `npm run reel:full -- <id>` (both steps) |
| `video-tools/lib/concat.mjs` | Concat local API client (TTS only; job-id → `speech.done` file mapping) |
| `video-tools/lib/lock.mjs` | cross-process output + Concat TTS locks |
| `video-tools/concat-mcp.mjs` | stdio MCP bridge for Concat (optional agent tools) |
| `video-tools/dsh-mcp-bundle/` | one-patch DSH bundle that registers the bridge |
| `video-tools/lib/plan.mjs` | validation, timing, pacing warnings |
| `video-tools/lib/studio.mjs` | Playwright driver: cinema mode, presets, 9:16 framing, frame export |
| `video-tools/lib/ffmpeg.mjs` | frame pipe → watermark → verdict badges → H.264 |
| `video-tools/lib/transcript.mjs` | transcript.md / .srt / .ass / .timeline.json |
| `video-tools/watermark/` | watermark layers + regenerator |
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
