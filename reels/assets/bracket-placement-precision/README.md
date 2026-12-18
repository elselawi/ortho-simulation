# Bracket-placement precision teaching panels

The two SVGs in this folder are the user-supplied artwork for the reel
`bracket-placement-precision`:

- `positioning-gauge.svg` — Boone bracket positioning gauge, 3.5 / 4.0 / 4.5 / 5.0 mm.
- `indirect-bonding-tray.svg` — digital indirect bonding tray with embedded brackets.

They are rasterised into transparent 1080×1920-ready cards (`positioning-gauge.png`,
`indirect-bonding-tray.png`) by `render-panels.mjs`, then composited onto the finished,
captioned reel by `compose.mjs`. The PNGs are **distribution assets required by the compositor**;
keep them with the SVGs rather than ignoring them. `render-panels.mjs` is only for regenerating
them after artwork or font changes.

## Run

```sh
# Optional: regenerate the distribution PNGs after artwork/font changes.
# node reels/assets/bracket-placement-precision/render-panels.mjs
node reels/assets/bracket-placement-precision/compose.mjs --lang en   # → <id>-explained.mp4
node reels/assets/bracket-placement-precision/compose.mjs --lang ar   # → <id>-ar-explained.mp4
node reels/assets/bracket-placement-precision/compose.mjs --lang en --dry-run
```

## How the timing is chosen

`compose.mjs` reads the rendered timeline and finds the single narration cue whose text
contains `positioning gauge` and the single cue containing `bonding tray`. The gauge card is
shown for the gauge cue's full window; the tray is shown for the tray cue's window, which ends
where the closing cue begins. Re-rendering/re-timing the narration therefore moves the panels
automatically — no hard-coded seconds.

Both cards sit above the caption band (bottom edge ≈ 1440 px on the 1080×1920 frame):

| Panel | Size | Position | Overlay window |
| --- | --- | --- | --- |
| Positioning gauge | 500 × 492 | x 290, y 942 | cue containing "positioning gauge" |
| Indirect bonding tray | 460 × 414 | x 310, y 1026 | cue containing "bonding tray" |

The source final video is left untouched; the composited copy is written alongside it.
