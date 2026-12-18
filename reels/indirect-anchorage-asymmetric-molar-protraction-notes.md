# Indirect Anchorage — Asymmetric Molar Protraction — bilingual delivery notes

## Versions

| | English translation | Arabic source |
| --- | --- | --- |
| Plan | `reels/indirect-anchorage-asymmetric-molar-protraction.reel.mjs` | `reels/variants/indirect-anchorage-asymmetric-molar-protraction.ar.reel.mjs` |
| Silent master | `…-reel.mp4` | `…-ar-reel.mp4` |
| Final (voice + captions) | `…-final.mp4` (English ASS captions) | `…-ar-final.mp4` (RTL PNG caption overlays) |
| Transcript | `…-reel.transcript.md` | `…-ar-reel.transcript.md` |
| Editor captions | `…-reel.srt` | `…-ar-reel.srt` |

Both versions are **138.2 s**, 30 fps, 1080×1920. They share the same 16-shot board.

## Script

- The Arabic narration is the user-supplied script, 13 lines in the supplied order. Edits are
  limited to the obvious slip `molar protection` → `molar protraction` in line 4 and the
  user's own follow-up changes: line 6 `أمنة` → `safe`, line 7 `second premolar` →
  `second molar`, line 11 `ويه` → `مع`.
- The English narration is the translation of the same Arabic script (not the older English
  narration that used to sit on this scenario).
- The user's provisional timecodes (0:00.4 → 1:49.0) correspond to the old 109.0 s board. The
  measured Fish Arabic takes total 105.9 s raw, so they cannot fit that board with air. The
  board was refitted: every line starts 0.4 s into its shot and has at least 0.5 s of measured
  headroom before the next cue. The new timecodes are in the transcripts.
- Kept as written: "mesial tipping of the premolar". Note that under the distal pull the
  premolars drift distally; the wording was left untouched because it is the user's script.

## Scenario changes for the tandem beats

`src/scenarios/indirect-anchorage-asymmetric-molar-protraction.ts` now has 10 stages (was 6):

| # | Stage | What it adds |
| --- | --- | --- |
| 0 | Initial Presentation | unchanged |
| 1 | The Direct Trap | unchanged |
| 2 | Editorial Reset | unchanged |
| 3 | Mini-Implant | TAD 43/44 only; 0.016x0.022 NiTi working wires |
| 4 | Indirect Splint | ligature-wire splint TAD → 44 → 43, short steel tie on 43, 0.019x0.025 SS wires |
| 5 | Anchored Chain | 150 g chain 43 hook → 47 button (no 45 anchor); 47 moves, 48 holds |
| 6 | Third-Molar Chain | chain extended to 48; both molars move, residual tip/rotation remain |
| 7 | Tandem Setup | lingual buttons bonded to 44, 47, 48; buccal chain lifted for the view |
| 8 | Tandem Mechanics | buccal + lingual chains together; matched vectors; 47 → 9.8, 48 → 8.8, rotation/tip back to 0 |
| 9 | Bone-Borne Finish | appliances removed, passive 0.019x0.025 SS, space closed, midline coincident |

The mid-stage chain matches the revised script: canine → second molar. The earlier
"second premolar" anchor was removed from the chain after the script change; the chain now
spans directly from 43's bracket hook to the 47 button (and, at the third-molar step,
on to 48). The short steel canine tie is represented by a `ligatureWire` `short` tie; the
0.018x0.025 size minimum from the narration is represented by the 0.019x0.025" SS working wire.

## New shots around the tandem beats

- `tandem-buttons` (102.6–106.1): bands-off view, lingual buttons on 44, 47, 48, badge
  `ADD THE LINGUAL PAIR`, orbit −22° so the lingual surfaces are visible.
- `tandem-forces` (106.1–118.6): both chains installed; cyan buccal + green lingual vectors,
  orange distal reaction shared by the splinted 43/44 anchor.
- `tandem-morph` (118.6–129.7): fixed-camera morph to the bodily endpoint.

## Gates

- `npm run typecheck` and `npm run validate:scenarios` pass; 0 warnings.
- `npm run reel:check` passes for both plans (no pacing warnings).
- Narrator: 0 cue overruns; voice gate passed (English round 3, Arabic round 2); minimum
  measured headroom 1.23 s (English) / 0.58 s (Arabic).
- Arabic captions: `video-tools/arabic-captions.py` RTL PNG overlay from the rendered timeline;
  the narrator's Arabic `.ass` was deleted (not RTL-safe). Checked first, middle and last captions.
- Loudness: English −16.1 LUFS / true peak −2.8 dBFS; Arabic −16.4 LUFS / true peak −2.5 dBFS.
