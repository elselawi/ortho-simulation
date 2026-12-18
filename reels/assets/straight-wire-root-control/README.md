# Straight-wire root-control teaching panels

From the repository root:

```sh
# Optional: regenerate the distribution PNGs after artwork/font changes.
# python3 reels/assets/straight-wire-root-control/generate.py
npm run reel:check -- straight-wire-root-control
npm run reel:full -- straight-wire-root-control
node reels/assets/straight-wire-root-control/compose.mjs --dry-run
node reels/assets/straight-wire-root-control/compose.mjs
node reels/assets/straight-wire-root-control/qa.mjs
```

Use a Python with Pillow (the DSH bundled Python is suitable). Font defaults to system Arial;
`PANEL_FONT=/absolute/font.ttf` can supply another TrueType font.

The four PNGs are **940 × 440 RGBA** with transparent rounded corners, designed for a
1080 × 1920 reel at **x=70, y=1060**. Their bottom is y=1500: leave captions at y≈1550
and the main tooth subject at y≈850. Every text size is at least 28 px.
These PNGs are **distribution assets required by `compose.mjs`**; keep them with the source
generator rather than ignoring them. `generate.py` is only for regenerating them after artwork
or font changes.

The compositor reads the generated `recordings/straight-wire-root-control/straight-wire-root-control-reel.timeline.json`
and requires the unique shot IDs `slot-geometry`, `slot-play`, `translation`, `biology`.
Each panel covers its shot's full half-open `[videoStart, videoStart + duration)` interval. Input is the
narrated/captioned `straight-wire-root-control-final.mp4`; output is the separate
`straight-wire-root-control-explained.mp4`. It uses the repository's `ffmpegBinary()` helper,
H.264 CRF 18 / yuv420p and unchanged copied audio. The script does not render or narrate.
The quality gate expects the render/narration log at `recordings/straight-wire-root-control/render.log`;
redirect `reel:full` there when running the commands above. It checks actual WAV cue durations,
voice-gate clearance, timeline/script agreement and final-video loudness/peak, and extracts
full-resolution frames for visual review. The still-image inspection remains a separate step.

## Conceptual scope

- Geometry is an end-on rectangular wire/slot schematic, **not to scale**. A 0.019-in
  vertical dimension is smaller than a 0.022-in slot; a 0.019 × 0.025 wire is not
  compatible with a 0.018-in slot. The two common nominal slot heights are reference
  labels, not a claim that this wire fits both.
- Play compares clearance with opposing corner contact; no exact clinical engagement
  angle is claimed (real tolerances, edge bevel and ligation change it).
- Crown force is rightward. Its clockwise tipping tendency about a rootward CR is
  opposed by a counter-clockwise moment. The curved moment symbol represents a moment,
  **not an extra root force**, and neither diagram prescribes a clinical dose or promises
  translation without an appropriate moment-to-force balance.
- Biology is a conceptual section under small rightward displacement: compression right,
  tension left. Resorption/apposition are favored tendencies, not a stress solver or
  deterministic instantaneous biological prediction.
