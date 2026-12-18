# Bracket Placement Precision — bilingual delivery notes

## Versions

| | English | Arabic |
| --- | --- | --- |
| Plan | `reels/bracket-placement-precision.reel.mjs` | `reels/variants/bracket-placement-precision.ar.reel.mjs` |
| Silent master | `recordings/bracket-placement-precision/bracket-placement-precision-reel.mp4` | `…-ar-reel.mp4` |
| Final (voice + captions) | `…-final.mp4` (English ASS captions) | `…-ar-final.mp4` (RTL PNG caption overlays) |
| With teaching overlays | `…-explained.mp4` | `…-ar-explained.mp4` |
| Transcript | `…-reel.transcript.md` | `…-ar-reel.transcript-ar.md` |
| Editor captions | `…-reel.srt` | `…-ar-reel.srt` |

Durations: English **115.6 s** (239 words, 93.4 s of speech), Arabic **129.9 s**
(266 words, 110.5 s of speech). English speech fits its windows; Arabic speech fits its windows.

## Script

- The Arabic wording, Iraqi dialect and English dental terms are the user's supplied script,
  unchanged.
- The English narration is a faithful translation of the same script; it uses the same 12-shot
  structure and camera plan.
- The user's provisional timecodes (0:00.4–0:07.0, …) were too short for the measured Arabic takes.
  The cue windows were re-fitted: every line now has ≥ 0.75 s of headroom beyond its final take,
  and the planning estimate (`words / 2.4 + 0.35`) also passes. The new timecodes are in the
  transcripts.

## Teaching overlays (user-supplied SVGs)

The two user-supplied SVGs are stored in `reels/assets/bracket-placement-precision/` and rasterised
into transparent cards by `render-panels.mjs`. `compose.mjs` finds the cue whose text contains
`positioning gauge` / `bonding tray` in the rendered timeline, so the panels follow any re-timing.

| Panel | English window | Arabic window |
| --- | --- | --- |
| Positioning gauge | 32.1–37.6 s | 32.6–39.4 s |
| Indirect bonding tray | 100.3–107.1 s | 113.6–120.7 s |

The panels are composited after captions, sit above the caption band (bottom edge ≈ 1440 px), and
are disabled at the cue end. They are in the `-explained.mp4` versions; the plain `-final.mp4`
versions carry no panel overlay.

## Visual changes tied to the new script

- The early radiographic badge is now `CHECK BRACKET POSITION` (amber) and the hinge badge is
  `RESET EARLY` (green); `BENT WIRE` (red) is unchanged.
- Shot labels in the transcripts were updated to describe the new narration's beats (centering and
  long-axis angulation, gauge, occlusal/facial views, adhesive, early repositioning, indirect tray).
- The facial-view line now shows a face-on upper-anterior view (`frontal` + `upperAnterior`) so the
  bracket's facial surface, apico-coronal height and long-axis angulation are actually visible. The
  earlier occlusal close-up was the only shot the user flagged after review.
- Only the picture was re-rendered for this fix. The approved English and Arabic Fish takes, their
  cue timings, captions and loudness were preserved; the existing audio tracks were re-attached to
  the new silent masters.

## Gates

Run from the repository root:

```bash
set -e
set -o pipefail
mkdir -p recordings/bracket-placement-precision
# Optional: regenerate the distribution PNGs after artwork/font changes.
# node reels/assets/bracket-placement-precision/render-panels.mjs
npm run reel -- reels/bracket-placement-precision.reel.mjs 2>&1 | tee recordings/bracket-placement-precision/render.log
npm run reel:narrate -- reels/bracket-placement-precision.reel.mjs 2>&1 | tee -a recordings/bracket-placement-precision/render.log
node reels/assets/bracket-placement-precision/compose.mjs --lang en
node reels/assets/bracket-placement-precision/qa.mjs --lang en

npm run reel -- reels/variants/bracket-placement-precision.ar.reel.mjs --variant ar 2>&1 | tee recordings/bracket-placement-precision/render-ar.log
npm run reel:narrate -- reels/variants/bracket-placement-precision.ar.reel.mjs --variant ar \
  --no-captions --out recordings/bracket-placement-precision/bracket-placement-precision-ar-final-nocaps.mp4 \
  2>&1 | tee -a recordings/bracket-placement-precision/render-ar.log
# RTL caption overlay from the rendered timeline (see the Arabic reference)
python3 video-tools/arabic-captions.py \
  --timeline recordings/bracket-placement-precision/bracket-placement-precision-ar-reel.timeline.json \
  --video recordings/bracket-placement-precision/bracket-placement-precision-ar-final-nocaps.mp4 \
  --out recordings/bracket-placement-precision/bracket-placement-precision-ar-final.mp4 \
  --workdir recordings/bracket-placement-precision/captions-ar --duration 129.9 \
  --ffmpeg "$(node -e "console.log(require('./video-tools/node_modules/ffmpeg-static'))")"
node reels/assets/bracket-placement-precision/compose.mjs --lang ar
node reels/assets/bracket-placement-precision/qa.mjs --lang ar
node reels/assets/bracket-placement-precision/transcript-ar.mjs
```

The canonical input directory is `recordings/bracket-placement-precision` (without a leading
underscore), matching the renderer and narrator. The asset scripts use that directory for new
runs and create/read the logs above there. For existing local review artifacts only, they fall
back to `recordings/_bracket-placement-precision` when the requested timeline is present there;
that ignored directory is not a documented output destination and is not committed.

Final QA: English — min cue headroom 0.667 s, loudness −16.0 LUFS, true peak −2.1 dBFS;
Arabic — min cue headroom 0.748 s, loudness −16.2 LUFS, true peak −1.5 dBFS. Zero actual cue
overruns, zero unresolved voice-gate warnings, voice gate passed in both languages, decoded frame
counts match the timelines. The narrator's Arabic `.ass` was removed because it is not RTL-safe;
the Arabic deliverable captions are the PNG overlays burned into `…-ar-final.mp4`.
