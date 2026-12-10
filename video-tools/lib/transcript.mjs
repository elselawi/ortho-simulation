/**
 * Transcript generation: turns the compiled reel timeline into
 *   - `<name>.transcript.md` — the narration script a voice model reads, with exact timecodes
 *   - `<name>.srt`          — the same narration pre-split into caption-sized cues
 *   - `<name>.timeline.json`— machine-readable shots + cues
 *
 * Timecodes are exact because the renderer produces a fixed number of frames per shot.
 */

const MAX_CAPTION_CHARS = 72;
const MAX_LINE_CHARS = 36;

export function clock(seconds) {
  const total = Math.max(0, seconds);
  const m = Math.floor(total / 60);
  const s = total - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

export function srtClock(seconds) {
  const total = Math.max(0, seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total - h * 3600) / 60);
  const s = Math.floor(total - h * 3600 - m * 60);
  const ms = Math.round((total - Math.floor(total)) * 1000);
  const msClamped = ms === 1000 ? 999 : ms;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(msClamped).padStart(3, '0')}`;
}

function wrapCaption(text, maxChars = MAX_LINE_CHARS) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (!line) line = word;
    else if ((line + ' ' + word).length <= maxChars) line += ' ' + word;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.join('\n');
}

/** Split a narration line into caption-sized chunks, preferring sentence/clause boundaries. */
export function splitCaptions(text) {
  const clauses = text
    .split(/(?<=[.!?;:,])\s+/)
    .flatMap((clause) => {
      if (clause.length <= MAX_CAPTION_CHARS) return [clause];
      // Split an over-long clause into BALANCED parts, otherwise the tail can end up as a
      // one-word caption ("embrasure.") that flashes on screen by itself.
      const words = clause.split(/\s+/);
      const parts = Math.ceil(clause.length / MAX_CAPTION_CHARS);
      const target = clause.length / parts;
      const out = [];
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        const canBreak = current.length >= target && out.length < parts - 1;
        if (current && (canBreak || candidate.length > MAX_CAPTION_CHARS)) {
          out.push(current);
          current = word;
        } else {
          current = candidate;
        }
      }
      if (current) out.push(current);
      return out;
    });

  // Merge tiny trailing clauses back together when they still fit.
  const chunks = [];
  for (const clause of clauses) {
    const last = chunks[chunks.length - 1];
    if (last && (last + ' ' + clause).length <= MAX_CAPTION_CHARS) chunks[chunks.length - 1] = last + ' ' + clause;
    else chunks.push(clause);
  }
  return chunks;
}

/** Distribute a cue's time window across its caption chunks by character weight. */
export function captionCues(cues) {
  const out = [];
  for (const cue of cues) {
    const chunks = splitCaptions(cue.text);
    const weights = chunks.map((c) => c.length + 3);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let cursor = cue.start;
    chunks.forEach((chunk, i) => {
      const span = ((cue.end - cue.start) * weights[i]) / totalWeight;
      const start = cursor;
      const end = i === chunks.length - 1 ? cue.end : Math.min(cue.end, cursor + span);
      out.push({ text: chunk, start, end });
      cursor = end;
    });
  }
  return out;
}

export function buildSrt(cues) {
  const captions = captionCues(cues);
  return captions
    .map((c, i) => `${i + 1}\n${srtClock(c.start)} --> ${srtClock(c.end)}\n${wrapCaption(c.text)}\n`)
    .join('\n');
}

function assClock(seconds) {
  const total = Math.max(0, seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total - h * 3600) / 60);
  const s = Math.floor(total - h * 3600 - m * 60);
  const cs = Math.round((total - Math.floor(total)) * 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

/**
 * Burn-in caption track as ASS with an explicit pixel canvas. SRT through libass silently uses
 * a 288-unit script resolution, which makes any sane font size render enormous — writing ASS
 * ourselves keeps the caption geometry in real 1080×1920 pixels.
 */
export function buildAss(cues, { width = 1080, height = 1920, fontSize = 44, marginV = 300 } = {}) {
  const captions = captionCues(cues);
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Arial,${fontSize},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,3,0,2,80,80,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;

  const events = captions.map((caption) => {
    // Let libass balance the line break against the real 1080 px margins.
    return `Dialogue: 0,${assClock(caption.start)},${assClock(caption.end)},Caption,,0,0,0,,${caption.text}`;
  });

  return `${header}\n${events.join('\n')}\n`;
}

export function buildTranscript(timeline, cues, { videoFile, srtFile }) {
  const words = cues.reduce((n, c) => n + c.words, 0);
  const speech = cues.reduce((n, c) => n + (c.words / 2.4 + 0.35), 0);
  const duty = Math.round((speech / timeline.duration) * 100);
  const shots = timeline.shots;

  const shotRows = shots
    .map((s) => {
      const stage = `${s.stage}. ${s.stageName}`.replace(/\|/g, '/');
      const motion = s.motion === 'morph' ? `morph @ ${(s.rate * 100).toFixed(0)}%` : 'still';
      const verdict = s.tag
        ? `${s.tag.tone === 'wrong' ? '**✗ ' : s.tag.tone === 'right' ? '**✓ ' : ''}${s.tag.text}${
            s.tag.tone === 'warn' ? '' : '**'
          }`
        : '—';
      return `| ${s.startVideo.toFixed(1)}s | ${s.duration.toFixed(1)}s | ${stage} | ${s.camera.preset} | ${motion} | ${verdict} |`;
    })
    .join('\n');

  const script = cues
    .map((c) => `${c.index}. **[${clock(c.start)} – ${clock(c.end)}]** ${c.text}`)
    .join('\n\n');

  return `# ${timeline.title} — narration transcript

**Reel:** ${timeline.duration.toFixed(1)}s · ${timeline.width}×${timeline.height} · ${timeline.fps} fps · 9:16
**Scenario:** \`${timeline.scenario}\`
**Video:** \`${videoFile}\`
**Captions:** \`${srtFile}\`

## How to use this file

- Each numbered line below is **one TTS unit**. Read them in order; the timecode is where the line must start in the finished video.
- The picture is delivered silent. \`npm run reel:narrate -- <scenario>\` generates this voice-over automatically into \`<scenario>-final.mp4\`; doing it by hand means one clip per line, dropped at the given timecode, then mixed.
- \`${srtFile.split('/').pop()}\` already contains the same narration split into caption-sized cues, timed to the same clock — import it directly into your editor.
- A **Verdict** in the storyboard is an on-screen badge burned into the picture, with a matching
  sound sting under the voice. Wrong attempts are labelled as wrong on screen, in the audio and in
  the narration — never merely described as if they were the technique.
- Speech budget: **${words} spoken words in ${timeline.duration.toFixed(0)}s** (≈${duty}% of the runtime at 2.4 words/s), leaving room to breathe.

## Narration script

${script}

## Storyboard

| Video start | Length | Scenario stage | Camera | Motion | Verdict |
| ---: | ---: | --- | --- | --- | --- |
${shotRows}

## Timing notes

- Every shot starts on an exact frame (${timeline.fps} fps), so timecodes are stable across renders.
- Re-render after any plan change: \`npm run reel -- ${timeline.scenario}\` — the transcript is regenerated with it.
`;
}

export function buildTimelineJson(timeline, cues, extra = {}) {
  return {
    generatedAt: new Date().toISOString(),
    scenario: timeline.scenario,
    title: timeline.title,
    width: timeline.width,
    height: timeline.height,
    fps: timeline.fps,
    duration: Number(timeline.duration.toFixed(3)),
    totalFrames: timeline.totalFrames,
    ...extra,
    tags: (timeline.tags ?? []).map((t) => ({
      text: t.text,
      tone: t.tone,
      start: Number(t.start.toFixed(3)),
      end: Number(t.end.toFixed(3))
    })),
    shots: timeline.shots.map((s) => ({
      id: s.id,
      label: s.label,
      stage: s.stage,
      stageId: s.stageId,
      stageName: s.stageName,
      videoStart: Number(s.startVideo.toFixed(3)),
      duration: Number(s.duration.toFixed(3)),
      frames: s.frames,
      motion: s.motion,
      morphRate: s.rate ? Number(s.rate.toFixed(3)) : null,
      camera: { preset: s.camera.preset, margin: s.camera.margin, centerY: s.camera.centerY },
      verdict: s.tag ? { text: s.tag.text, tone: s.tag.tone } : null,
      lines: s.lines.map((l) => ({ text: l.text, at: l.at }))
    })),
    cues: cues.map((c) => ({
      index: c.index,
      shotId: c.shotId,
      start: Number(c.start.toFixed(3)),
      end: Number(c.end.toFixed(3)),
      text: c.text
    }))
  };
}
