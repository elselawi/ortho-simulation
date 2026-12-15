# Arabic Narration & RTL Captions

Use this reference when the user supplies **their own Arabic transcript** after an English reel
is already finished, or when the reel itself is Arabic. It is deliberately separate from
`reel-video-workflow.md`: the visual direction, shot grammar and general narration rules do not
change. Only the script, the TTS language and the caption path change.

---

## 1. The usual flow: English first, Arabic second

The common request is:

1. Build the scenario, shots and English narration.
2. Render, narrate and review the English reel normally.
3. The user sends **their own Arabic transcript**, usually as 14 numbered lines with timecodes.
4. Replace the plan's `lines[].text` with the user's Arabic, keep the same shot structure,
   regenerate the audio and captions, and deliver a second final video.

Treat the user's Arabic as the **source of truth**, not as something to re-translate. They may
write in Iraqi/Gulf/Levantine/Egyptian dialect rather than Modern Standard Arabic. Preserve the
dialect, the rhythm and the specific clinical wording. Do not "improve" it into MSA unless they
ask.

- Fix only **obvious** spelling errors (for example `menial side` → `mesial side`, or `دروان` →
  `دوران`), and say what you changed.
- If a word is clinically ambiguous (`معدة` vs `معدن`, `Class II` vs `Class 2`), ask before
  changing it. The difference between "stomach" and "metal" cannot be guessed from the sentence.
- Keep **dental jargon in English** exactly as the user asks: `Class One`, `Class Two`, `mesial`,
  `distal`, `labial`, `palatal`, `gingival`, `O-ring`, `ligature`, `wire`, `slot`, `bracket`,
  `crown`, `canine`, `molar`, `elastic`, `hook`, `anti-rotation couple`, `arch form`, `spin`,
  `sliding`, `rotation`, `center of resistance`. Arabic carries the grammar and connectives.
- Do not silently "fix" their clinical claims by changing the wording. If the translation says
  something inaccurate, flag it and let the user decide.

---

## 2. Provider, model and voice

Arabic uses the same default narrator settings as English:

```js
tts: {
  provider: 'fish',
  model: 's3-pro-free',
  voice: 'd66f7b7c41464e968598bc2f7ba65987',
  format: 'mp3'
}
```

- Key: `fish.local` at the repo root (bare key) or `FISH_API_KEY`.
- The Fish request sends the model in the `model` header and the voice as `reference_id`.
- Direct Fish `s3-pro-free` accepts Arabic. It is not a translation service: translate first, then
  synthesize.
- The same pinned voice is used for every cue. Never leave the voice to the provider default.
- OpenRouter/HeyGen is the fallback (`provider: 'openrouter'`, `--provider openrouter`); it is a
  different voice and should not be mixed into an Arabic Fish reel mid-run.
- A missing Fish key falls back automatically only if an OpenRouter key exists. A runtime Fish
  failure (bad key, 402, 403) stops the run; re-run explicitly with the fallback rather than
  mixing a second voice.

Arabic takes can be **slower** than English word-count estimates. Measure, do not assume.

---

## 3. Timings: measure the Arabic before you trust the table

For each long or technical line, synthesize it once with the pinned voice and measure the raw
duration:

```bash
# one line, same model/voice as the plan
curl -sS -o /tmp/line.mp3 https://api.fish.audio/v1/tts \
  -H "Authorization: Bearer $(tr -d '\r\n' < fish.local)" \
  -H "Content-Type: application/json" \
  -H "model: s3-pro-free" \
  -d '{"text":"…","reference_id":"d66f7b7c41464e968598bc2f7ba65987","format":"mp3"}'

ffmpeg -hide_banner -i /tmp/line.mp3 2>&1 | grep Duration
```

The narrator's actual window is from the cue start to the **next cue start** (last cue: video
end). If the raw line is longer than that window, the reel will overlap speech. Fix it before the
full render:

- Move the **next** `lines[].at` later inside the same shot, or
- Extend the shot duration (the final still is the safest shot to lengthen), or
- Shorten the Arabic line by asking the user, not by rewriting it yourself.

After changing `at` or a shot duration, **re-render the silent master** so the timeline, transcript
and captions use the new clock. The narrator re-times the SRT from the rendered timeline; a plan
edit alone does not update a timeline that was already rendered.

Practical numbers from an Iraqi-Arabic reel:

| Line | Raw Fish duration | Original window | Change |
| --- | ---: | ---: | --- |
| 12-word line | 4.91 s | 4.6 s | moved the next cue +0.8 s |
| 14-word line | 7.05 s | 4.8 s | extended the final shot by 2.5 s |

The English word budget (`words / 2.4 + 0.35`) is only a lower bound. For Arabic, plan with the
measured take plus roughly half a second of air.

Voice-gate behaviour: Fish's pinned voice can still put an individual emphatic line in a higher
register. The narrator redraws outliers; if four redraws fail, change the line's opening or ask
the user; do not pitch-shift or time-stretch the audio.

---

## 4. The RTL caption problem

The repo's `ffmpeg-static` / libass build does **not** reorder right-to-left text (no FriBiDi in
the build). Arabic text in an ASS file can look shaped but is laid out in logical left-to-right
order: the first word appears on the left and the sentence reads backwards. Do not ship an ASS
burn for Arabic, and do not rely on `drawtext` shaping.

The working path is a **PNG caption overlay**:

1. Render/narrate the reel with `--no-captions`:

   ```bash
   npm run reel:narrate -- <scenario-id> --no-captions
   ```

   This writes the Arabic audio, the re-timed SRT and a no-caption `<id>-final.mp4`. It also
   writes an ASS file, but that ASS is **not** Arabic-safe; delete it or ignore it.

2. Shape and bidi-order the text with `arabic-reshaper` + `python-bidi`, draw transparent
   1080×1920 PNGs with Pillow, and overlay them at the cue times:

   ```bash
   python3 video-tools/arabic-captions.py \
     --timeline recordings/<id>/<id>-reel.timeline.json \
     --video recordings/<id>/<id>-final-nocaps.mp4 \
     --out recordings/<id>/<id>-final.mp4 \
     --workdir recordings/<id>/captions-ar \
     --duration <seconds> \
     --ffmpeg "$(node -e "console.log(require('./video-tools/node_modules/ffmpeg-static'))")"
   ```

   Prerequisites, installed inside the repo (git-ignored):

   ```bash
   python3 -m pip install --target video-tools/.tmp/pylibs arabic-reshaper python-bidi
   ```

3. The script uses Arial (`/System/Library/Fonts/Supplemental/Arial Bold.ttf`) because it has both
   Arabic and Latin glyphs. Geeza Pro and `.SF Arabic` have Arabic but no Latin in this build, so
   English dental terms render as tofu boxes. Verify the font before changing it.

4. It wraps **logical** lines, then shapes/bidi-orders each line separately, so the Arabic line
   order stays top-to-bottom correct. It glues `الـ` to the following English term with a
   non-breaking space to avoid a dangling article at a line end.

5. The overlay is a chain of `overlay=0:0:enable='between(t,start,end)'` filters; the audio is
   copied, never re-mixed. Always verify the first and last caption and one long middle caption.

The `--timeline` mode uses the full narration sentences from the rendered timeline. Prefer it over
the SRT chunks for Arabic: the SRT splits at character boundaries and can break a phrase or a
term (`ligature / wire`) across cues. The SRT remains a deliverable for editors; the burned
captions use the full lines.

If the user wants the on-screen verdict badges in Arabic too, translate the plan's `tag.text` and
re-render the silent master. Keep badges ≤ 24 characters; the renderer uppercases and strips
punctuation. Otherwise leave them in English and say so in the transcript note.

---

## 5. Deliverables and checks

For an Arabic reel, deliver:

- `<id>-final.mp4` — Arabic Fish audio + burned RTL Arabic captions
- `<id>-reel.mp4` — silent master (or English master if the user wants both)
- `<id>-reel.transcript-ar.md` — Arabic narrative with timecodes; keep the technical metadata in
  English where useful
- `<id>-reel.srt` — re-timed Arabic subtitle file (editors with bidi support can use it)
- The plan and scenario

Checks:

- [ ] The Arabic text is the user's text; any spelling fix is listed in the reply.
- [ ] Every line satisfies `measured_duration + 0.5 ≤ next cue start − cue start`.
- [ ] The narrator reports **zero** cue overruns and the voice gate passes (or the user accepts a
      documented exception).
- [ ] The final video's first, middle and last Arabic captions read right-to-left, words in the
      correct order, English terms in the correct order.
- [ ] No tofu boxes, no clipped glyphs, no caption over the badge/watermark.
- [ ] Audio is around −16 LUFS with true peak below −1 dBFS; the voice starts on each cue.
- [ ] The transcript and SRT use the same final timecodes; the SRT is re-timed to the actual take.
- [ ] Do not deliver the narrator's Arabic `.ass`; it is the backwards libass version.

---

## 6. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Arabic caption reads left-to-right / first word on the left | Do not use ASS. Use `video-tools/arabic-captions.py` (reshaper + bidi + PNG overlay). |
| Arabic letters look disconnected | The text is not shaped. Apply `arabic_reshaper.reshape()` before `get_display()`, then draw the visual string with Pillow. |
| English dental terms appear as boxes | The font lacks Latin. Use Arial; Geeza Pro / SF Arabic are Arabic-only in this build. |
| A line ends with `الـ` dangling | The wrapper must treat `الـ` + following term as one token (non-breaking space / `chr(160)`). |
| `ligature / wire` split across SRT cues | Use the timeline full line for burned captions; keep the SRT for editors. |
| Arabic line overruns the cue | Measure the raw Fish mp3; move the next cue later or extend the shot; re-render the timeline. Do not tail-trim or speed up. |
| Voice gate flags one Arabic line | Redraw; if it persists, change the opening wording or ask the user. Do not mix voices. |
| Fish 401/402/403 | Check `fish.local` / `FISH_API_KEY`; re-run with `--provider openrouter` only as the documented fallback. |
| `No Fish Audio key ... no OpenRouter key` | Provide one of the keys, or the fallback cannot start. |
| Final has English captions under Arabic audio | You narrated without `--no-captions`; re-run the no-caption narration and overlay. |

---

## 7. One-line changes after delivery

If the user asks to change one Arabic line:

1. Edit that `lines[].text` in the **plan**.
2. Re-render the silent master if the timing/caption text must change in the timeline (a text-only
   change still needs a fresh timeline if the narrator reads the timeline; re-rendering is the
   clean path).
3. Re-narrate with `--no-captions`; check overruns and the voice gate.
4. Re-run `video-tools/arabic-captions.py` from the new timeline.
5. Update `transcript-ar.md`, the SRT (narrator), and re-check the changed frame.
