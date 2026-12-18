# Micro-eyelet lower-incisor rotation — bilingual reel notes

## Source and current revision

The Arabic transcript was supplied by the user and then amended at the user's request:

- `نكدر` → `نقدر`, `كدرنا` → `قدرنا`, `نعبرو` → `نجتازو`, `ثم نشك` → `ثم ندخل`.
- The wire is spoken and captioned as **12** (the everyday orthodontic shorthand for 0.012 inch).
- The lower arch has **no rectangular base wire** during the eyelet phase. A single continuous
  12 NiTi lower archwire runs through every bracket from 47 to 37, threads through the 31 eyelet
  and is shaped with a **labial bow on the mesial side** and a **lingual bow on the distal side**.
- The plan now shows a full lower-occlusal shot so the continuity is explicit, a close-up of the
  threaded bow with the light-force overlay, and a clean close-up morph of the derotation.
- The upper SS arch is retained only as background context and is out of frame in the 12-wire
  close-ups.
- Earlier obvious spelling corrections remain: `eyelit` → `eyelet`, `علدخول` → `عالدخول`.
- `الي يمو عليه` is kept verbatim; the English cue translates it as "the incisor it needs to
  engage."

The Arabic primary plan is `reels/micro-eyelet-incisor-derotation.reel.mjs`. The English variant
is `reels/variants/micro-eyelet-incisor-derotation.en.reel.mjs`; it inherits the shot board and
overrides language, lines, durations and title.

## Shot / stage contract

1. **Severe rotation** — 31 is at 55°, unbracketed. No lower archwire is engaged. The upper
   0.019 × 0.025 SS arch remains as background. (stage 0)
2. **No wire engagement** — the smallest main-wire engagement is refused; this is a conceptual
   risk, not a material-failure solver. (stage 0)
3. **Deflection limit** — narration explains that forced deflection can cause permanent
   deformation. (stage 0)
4. **The solution** — a micro-eyelet is bonded on the labial surface. (stage 1)
5. **Continuous 12 NiTi arch** — one `wireTie` auxiliary runs from 47 through every lower
   bracket to 37, skipping the unbracketed 31 and threading through its eyelet. Span control
   points bow the wire labially on the mesial side and lingually on the distal side. A nominal
   25 g arrow is illustrative. (stage 2)
6. **Light and continuous** — close-up of the same threaded S-bend with the schematic force
   overlay.
7. **Rotation unwinds** — prescribed 55° → 18°; eyelet and continuous arch remain. The morph is
   shown without the force overlay so the bows stay visible. (stage 3)
8. **Clearance achieved** — eyelet and 12 NiTi arch removed; a real bracket is bonded on 31 with
   18° residual rotation on a light full 0.014-inch NiTi lower arch. (stage 4)
9. **Bracket ready** — residual pose and real bracket inspected before finishing.
10. **Steel ligature finish** — a stainless-steel figure-8 ligature seats on 31 and the last 18°
    is prescribed to 0°. (stage 5)
11. **Alternatives** — labial and lingual buttons with opposing forces are narrated and badged,
    but are not installed. (stage 6 endpoint)
12. **Rule** — no bracket or wire where the tooth cannot tolerate it; no wire deflection that
    causes permanent damage.
13. **Common in crowding** — final aligned arches as closing context.

All poses, force arrows and wire paths are prescribed teaching geometry, not a strain, plasticity,
force-equilibrium or biological-rate solver. The 25 g arrow is nominal, is not a solved resultant
of the two arms of the threaded arch, and is intentionally off in the derotation morph.

## Engine / DSL additions

- `wireTie` accepts ordered `through` anchors. With every bracket slot plus the eyelet, it forms a
  continuous threaded lower arch; the main lower archwire is disabled before the bracket stage.
- `threadInset` pulls only named attachment through-points back along their local normal (0.37 mm
  for the eyelet ring centre) while leaving bracket-slot control points on their sites.
- Added a reusable **span anchor**: `{ between: [anchorA, anchorB], t, buccalOffset, occlusalOffset }`.
  It interpolates between two live anchors and offsets along their averaged labial/buccal normal.
  This is how the mesial labial bow and distal lingual bow are defined so they follow the eyelet
  and adjacent brackets through the rotation. Resolution and validator support were added, and the
  anchor reference catalog documents the form.
- The visible wire radius is 0.18 mm (true 0.012-inch radius ≈ 0.152 mm). The slight visual
  thickening keeps the wire legible on the 9:16 screen. The badge says "NiTi TIE"; the voice and
  captions state 12.
- The earlier force vector now targets the 32 bracket slot (no lower base wire exists to anchor a
  `wireBetween` reference). It is a schematic single indicator, not a solved resultant.

## Text and caption handling

- Long sentences were split into separate TTS cues at natural clause boundaries for pacing:
  lines 7, 8 and the final "all methods" sentence. No clinical wording was changed.
- The English alternative line is "Other options exist, such as one labial button and one lingual
  button, pulled with opposing forces." It was shortened from a longer phrase to keep the Fish
  register inside the voice-consistency gate; the meaning is unchanged.
- Arabic captions use the RTL PNG overlay (`video-tools/arabic-captions.py`); the narrator's
  unsafe Arabic libass `.ass` file was removed. English captions use the narrator ASS path.
- Both languages use the same pinned Fish Audio voice, model and format.

## Files and naming

- All media paths below are under `recordings/micro-eyelet-incisor-derotation/`.
- Arabic primary (render and narrate without `--variant`): `micro-eyelet-incisor-derotation-final.mp4`,
  `micro-eyelet-incisor-derotation-reel.mp4`, `micro-eyelet-incisor-derotation-reel.timeline.json`,
  `micro-eyelet-incisor-derotation-reel.transcript.md`, `micro-eyelet-incisor-derotation-reel.srt`,
  and `voice/`.
- English variant (render and narrate with `--variant en`): `micro-eyelet-incisor-derotation-en-final.mp4`,
  `micro-eyelet-incisor-derotation-en-reel.mp4`, `micro-eyelet-incisor-derotation-en-reel.timeline.json`,
  `micro-eyelet-incisor-derotation-en-reel.transcript.md`, `micro-eyelet-incisor-derotation-en-reel.srt`,
  and `voice-en/`.
- QA: `recordings/micro-eyelet-incisor-derotation/qa/` with full-arch and bow close-ups,
  scenario stills, cue timing, ebur128 reports and `media-qa.txt`.

## Review (measured)

- Scenario and reel gates: `npm run check`, both `reel:check` plans, and the Vite build pass.
- The approved Fish takes were kept after the final picture re-render; the audio tracks and
  remuxed voice timings are unchanged. Both Fish voice gates passed and there are no cue overruns.
- Arabic: 106.6 s, 14 cues, 193 spoken words, minimum next-cue air 0.495 s; −16.1 LUFS integrated,
  −2.4 dBFS true peak.
- English: 113.9 s, 13 cues, 233 spoken words, minimum next-cue air 1.457 s; −16.0 LUFS integrated,
  −1.5 dBFS true peak.
- Final full-arch, bow-detail, eyelet, bracket, ligature and closing frames were inspected at full
  resolution. Arabic captions read right-to-left with Latin dental terms in the correct order; no
  clipped glyphs, tofu boxes, caption/badge overlap, or captions over the incisor field. English
  ASS captions use the project's standard short-phrase chunking.
- Audio timing and loudness were checked computationally; this is not a claimed listening review.
