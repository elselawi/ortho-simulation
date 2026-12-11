#!/usr/bin/env python3
"""Case-only explanatory overlays; run after npm run reel:full -- resin-pad-torque-finishing.
Uses the plan's shot durations, leaves original renderer/narrator outputs untouched,
and copies audio bit-for-bit. No 3D engine changes or extra TTS requests.
"""
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True
from generate_diagrams import font_path

ROOT = Path(__file__).resolve().parents[3]
ASSETS = Path(__file__).resolve().parent
ID = 'resin-pad-torque-finishing'
OUT = ROOT / 'recordings' / ID
PLAN = ROOT / 'reels' / f'{ID}.reel.mjs'
plan = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f'import p from {json.dumps(PLAN.as_uri())}; console.log(JSON.stringify(p));'], text=True))
NAVY = '#0b1628'
WHITE = '#f4f7fc'
MUTED = '#b2c3d9'
CYAN = '#70deff'
AMBER = '#ffc466'


def make_card(shot):
    im = Image.new('RGBA', (1080, 1920))
    d = ImageDraw.Draw(im)
    def text(y, line, size=42, color=WHITE, bold=True):
        f = ImageFont.truetype(font_path(bold), size)
        assert d.textbbox((0,0), line, font=f)[2] <= 940, line
        d.text((80,y), line, font=f, fill=color)
    def panel(y=240, bottom=650):
        d.rounded_rectangle((40,y,1040,bottom), radius=28, fill=NAVY, outline='#2a405c', width=2)
    sid = shot['id']
    if sid in ['apical-load','apical-seat','coronal-seat']:
        name = 'coronal.png' if sid == 'coronal-seat' else 'apical.png'
        im.alpha_composite(Image.open(ASSETS/name).convert('RGBA'), (40,200))
    elif sid == 'engage-wire':
        panel(220,680)
        text(255,'RECTANGULAR FINISHING WIRE',42)
        text(325,'0.018" slot:  0.017" × 0.025"',40,CYAN)
        text(395,'0.022" slot:  0.019" × 0.025"',40,CYAN)
        text(475,'TMA OR STAINLESS STEEL',38,AMBER)
        text(550,'Near-full-size does not mean zero slot play.',32,MUTED,False)
        text(605,'Shown in 3D: 0.019" × 0.025" SS / 0.022" slot',28,MUTED,False)
    elif sid == 'hook':
        panel(260,640)
        text(295,'ONE INCISOR. NO WIRE BEND.',45)
        text(375,'A  UPRIGHT CENTRAL INCISOR',38,AMBER)
        text(450,'Needed: root lingual / crown labial',39,CYAN)
        text(540,'Change the resin beneath the bracket pad.',32,MUTED,False)
    elif sid in ['move-a','move-b']:
        a = sid == 'move-a'
        panel(240,630)
        text(280,'A  APICAL RESIN' if a else 'B  CORONAL RESIN',43,AMBER)
        text(365,'ROOT LINGUAL' if a else 'ROOT LABIAL',48,CYAN)
        text(435,'CROWN LABIAL' if a else 'CROWN LINGUAL',48,CYAN)
        text(535,'Illustrative movement - not a force prediction',31,MUTED,False)
        text(580,'Target: upper right central incisor',29,MUTED,False)
    elif sid == 'compare-b':
        panel(240,650)
        text(285,'B  SEPARATE EXAMPLE',45,AMBER)
        text(370,'OPPOSITE ROOT DIRECTION',42)
        text(450,'Needed: root labial / crown lingual',38,CYAN)
        text(545,'Independent comparison - not treatment reversal',30,MUTED,False)
    elif sid == 'result-a':
        panel(240,650)
        text(285,'A  INCLINATION CORRECTED',43,CYAN)
        text(375,'WIRE STIFFNESS  +  SLOT PLAY',36)
        text(435,'LIGATION  +  PERIODONTAL SUPPORT',36)
        text(545,'Direction illustrated; response is patient-specific.',30,MUTED,False)
    elif sid == 'result-b':
        panel(240,650)
        text(280,'SET THE ANGLE BEFORE CURING',41,AMBER)
        text(365,'Load the chosen half of the pad.',36)
        text(420,'Seat the opposite edge firmly flush.',36)
        text(475,'Follow the adhesive curing instructions.',36)
        text(560,'Recheck root position within the alveolar envelope.',29,MUTED,False)
    elif sid == 'inout':
        panel(240,650)
        text(280,'DO NOT FORGET IN-OUT',45,AMBER)
        text(370,'Added resin increases bracket stand-off.',36)
        text(435,'At a fixed wire path, the tooth tends',36,CYAN)
        text(485,'to sit slightly more lingually.',36,CYAN)
        text(565,'Secondary shift explained, not quantified in 3D.',30,MUTED,False)
    else:
        panel(240,690)
        text(280,'CHOOSE THE RAISED HALF',43)
        text(370,'APICAL: ROOT LINGUAL',40,CYAN)
        text(440,'CORONAL: ROOT LABIAL',40,AMBER)
        text(540,'Change the pad angle.',44)
        text(600,'Keep the wire unbent.',44)
    return im


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    concat = ['ffconcat version 1.0']
    for s in plan['shots']:
        p = OUT / f'overlay-{s["id"]}.png'
        card = make_card(s)
        card.save(p)
        concat += [f"file '{p.as_posix()}'", f'duration {s["duration"]}']
        probe = OUT/'probes'/f'{s["id"]}.jpg'
        if probe.exists():
            bg = Image.open(probe).convert('RGBA')
            bg.alpha_composite(card)
            bg.convert('RGB').save(OUT/'probes'/f'{s["id"]}-explained.jpg', quality=95)
    concat.append(f"file '{p.as_posix()}'")
    manifest = OUT/'overlays.ffconcat'
    manifest.write_text('\n'.join(concat)+'\n')
    if '--preview-only' in sys.argv:
        print('Created overlays and composited probe previews.')
        raise SystemExit(0)
    # Use the same bundled ffmpeg as the workspace renderer.
    ffmpeg = subprocess.check_output(['node','--input-type=module','-e',"import {ffmpegBinary} from './video-tools/lib/ffmpeg.mjs'; console.log(ffmpegBinary());"],cwd=ROOT,text=True).strip()
    for source, target in [('final','explained'),('reel','explained-silent')]:
        inp = OUT/f'{ID}-{source}.mp4'
        dest = OUT/f'{ID}-{target}.mp4'
        if not inp.exists():
            print('Not rendered yet:', inp.name)
            continue
        subprocess.run([ffmpeg,'-y','-hide_banner','-loglevel','warning','-i',str(inp),'-f','concat','-safe','0','-i',str(manifest),'-filter_complex','[1:v]fps=30,format=rgba[card];[0:v][card]overlay=0:0:eof_action=repeat:format=auto,format=yuv420p[out]','-map','[out]','-map','0:a?','-c:v','libx264','-preset','fast','-crf','18','-c:a','copy','-t',str(sum(s['duration'] for s in plan['shots'])),'-movflags','+faststart',str(dest)],check=True)
        print('Wrote',dest)
    original = (OUT/f'{ID}-reel.transcript.md').read_text()
    script = original[original.index('## Narration script'):]
    delivery = f'''# Resin-Pad Torque — Companion Transcript

**Video:** [{ID}-explained.mp4](<{ID}-explained.mp4>)  
**Format:** 1080 × 1920 · 30 fps · 105 seconds · narrated, captioned

The timecodes below use the same clock as the delivered video and subtitles.
Examples A and B are independent comparisons, not consecutive corrections of one patient.
The 3D model renders differential resin beneath the tilted bracket; the enlarged side-view
schematics exaggerate thickness for clarity. Tooth movements illustrate direction, not a
calculated force dose or biological prediction.

## On-screen wire and clinical notes

- Near-full-size rectangular TMA or stainless steel: 0.017 × 0.025 inch in a 0.018 slot,
  or 0.019 × 0.025 inch in a 0.022 slot; these are not zero-clearance combinations.
- Apical resin / coronal edge flush → slot coronally → root lingual, crown labial.
- Coronal resin / apical edge flush → slot apically → root labial, crown lingual.
- Set the pad angle before curing; follow the adhesive instructions and check root limits.
- At a fixed wire path, added resin tends to seat the tooth slightly more lingually;
  reassess in-out. The amount of this secondary shift is not predicted by the animation.

'''+script
    (OUT/f'{ID}-transcript.md').write_text(delivery)
