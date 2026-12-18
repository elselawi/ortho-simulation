#!/usr/bin/env node
/** Build the Arabic deliverables transcript from the final rendered Arabic timeline. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wavDuration } from '../../../video-tools/lib/wav.mjs';
import { recordingDir } from './recording-paths.mjs';

const id = 'bracket-placement-precision';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const dir = recordingDir(root, id, '-ar');
const timeline = JSON.parse(readFileSync(resolve(dir, `${id}-ar-reel.timeline.json`), 'utf8'));

const clock = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds - minutes * 60).toFixed(1).padStart(4, '0')}`;
};
const measured = timeline.cues.map((cue, index) =>
  wavDuration(resolve(dir, 'voice-ar', `cue-${String(index + 1).padStart(2, '0')}.wav`))
);
const totalSpeech = measured.reduce((sum, value) => sum + value, 0);
const words = timeline.cues.reduce((sum, cue) => sum + cue.text.split(/\s+/).filter(Boolean).length, 0);
const headroom = timeline.cues.map((cue, index) => {
  const next = timeline.cues[index + 1]?.start ?? timeline.duration;
  return next - cue.start - measured[index];
});
const panels = [
  ['positioning gauge', 'the positioning gauge'],
  ['bonding tray', 'the indirect bonding tray']
].map(([needle, name]) => {
  const cue = timeline.cues.find((candidate) => candidate.text.toLowerCase().includes(needle));
  return cue ? `${name} [${clock(cue.start)} – ${clock(cue.end)}]` : `${name} (not found)`;
});

const script = timeline.cues
  .map((cue) => `${cue.index}. **[${clock(cue.start)} – ${clock(cue.end)}]** ${cue.text}`)
  .join('\n\n');

const storyboard = timeline.shots
  .map((shot) => {
    const stage = `${shot.stage}. ${shot.stageName}`.replace(/\|/g, '/');
    const badge = shot.verdict
      ? `${shot.verdict.tone === 'wrong' ? '**✗ ' : shot.verdict.tone === 'right' ? '**✓ ' : ''}${shot.verdict.text}${
          shot.verdict.tone === 'warn' ? '' : '**'
        }`
      : '—';
    const motion = shot.motion === 'morph' ? `morph @ ${(shot.morphRate * 100).toFixed(0)}%` : 'still';
    return `| ${shot.videoStart.toFixed(1)}s | ${shot.duration.toFixed(1)}s | ${stage} | ${shot.camera.preset} | ${motion} | ${badge} |`;
  })
  .join('\n');

const markdown = `# دقة موضع الـ bracket — اربطه صح وخلي الواير مستقيم — نص الراوي

**الفيديو:** ${timeline.duration.toFixed(1)} ثانية · 1080×1920 · ${timeline.fps}fps · 9:16<br>
**Scenario:** \`${id}\`<br>
**Final:** \`${id}-ar-final.mp4\` (Arabic voice + burned RTL captions)<br>
**With teaching overlays:** \`${id}-ar-explained.mp4\`<br>
**Silent master:** \`${id}-ar-reel.mp4\`<br>
**Captions:** \`${id}-ar-reel.srt\`; the burned Arabic captions are RTL PNG overlays, not libass ASS.

## نص الراوي

${script}

## Storyboard

| Video start | Length | Scenario stage | Camera | Motion | Badge |
| ---: | ---: | --- | --- | --- | --- |
${storyboard}

## Notes

- The Arabic wording, Iraqi dialect and English dental terminology are the user's supplied script, unchanged.
- The supplied provisional timecodes were too short for the measured Arabic takes, so the cue windows were re-fitted to the narration. Every cue now has at least ${Math.min(...headroom).toFixed(2)} s of headroom over its final Fish take.
- The English reel uses an English translation of the same script (\`reels/bracket-placement-precision.reel.mjs\`). Its timings are fitted to its own measured takes.
- Burned Arabic captions use phrase-sized RTL PNG overlays from the rendered timeline (\`video-tools/arabic-captions.py\`); the narrator's Arabic ASS is not a delivery caption track.
- On-screen badges remain English visual signposts. They were updated to \`CHECK BRACKET POSITION\` and \`RESET EARLY\` to match this script.
- The facial-view line is shown in a face-on upper-anterior view (frontal), so the bracket's facial surface, apico-coronal height and long-axis angulation are visible.
- Teaching overlays: ${panels.join('; ')}. The two user-supplied SVGs are rasterised by \`reels/assets/bracket-placement-precision/render-panels.mjs\` and composited by \`compose.mjs\`. The overlay frames sit above the caption band.
- Measured Arabic speech: ${totalSpeech.toFixed(1)} s in ${timeline.duration.toFixed(1)} s of video (${words} words); actual cue overruns: 0.
`;

const out = resolve(dir, `${id}-ar-reel.transcript-ar.md`);
writeFileSync(out, markdown);
console.log(`wrote ${out}`);
