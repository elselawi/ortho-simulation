#!/usr/bin/env python3
"""Burn correctly shaped RTL Arabic captions onto a narrated reel.

Why this exists
---------------
The repo's ``ffmpeg-static``/libass build has no FriBiDi bidi reordering. Arabic ASS/SRT
text therefore renders in logical LTR order (backwards) even when the glyphs look connected.
This tool bypasses libass for Arabic captions:

1. Read the rendered timeline (preferred) or a re-timed SRT.
2. Shape Arabic with ``arabic-reshaper`` and resolve bidirectional order with ``python-bidi``.
3. Draw transparent 1080x1920 PNG captions with Pillow + Arial (has Arabic + Latin glyphs).
4. Overlay each cue on the no-caption final with ffmpeg ``overlay`` + ``enable=between(...)``.

It keeps English dental terms in Latin script, wraps each cue on the visual width, and keeps
``الـ`` glued to the following English term with a non-breaking space.

Usage
-----
  python3 video-tools/arabic-captions.py \
    --timeline recordings/<id>/<id>-reel.timeline.json \
    --video recordings/<id>/<id>-final-nocaps.mp4 \
    --out recordings/<id>/<id>-final.mp4 \
    --workdir recordings/<id>/captions-ar \
    --duration 91.7 \
    --ffmpeg "$(node -e "console.log(require('./video-tools/node_modules/ffmpeg-static'))")"

Prerequisites (repo-local, git-ignored):
  python3 -m pip install --target video-tools/.tmp/pylibs arabic-reshaper python-bidi

The video must have been narrated with ``--no-captions`` first:
  npm run reel:narrate -- <id> --no-captions
"""

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

# Arabic shaping/bidi libraries are intentionally repo-local (video-tools/.tmp/pylibs) so no
# global Python install is touched. Override with ARABIC_CAPTION_LIBS if needed.
_LIB_DIR = Path(
    os.environ.get(
        'ARABIC_CAPTION_LIBS',
        str(Path(__file__).resolve().parent / '.tmp' / 'pylibs'),
    )
)
sys.path.insert(0, str(_LIB_DIR))

try:
    from PIL import Image, ImageDraw, ImageFont
    import arabic_reshaper
    from bidi.algorithm import get_display
except ImportError as exc:
    raise SystemExit(
        f'Missing Arabic caption dependency: {exc}.\n'
        'Install them inside the repo (git-ignored):\n'
        '  python3 -m pip install --target video-tools/.tmp/pylibs arabic-reshaper python-bidi\n'
        'Pillow is provided by the bundled Python distribution.'
    )

W, H = 1080, 1920
FONT_SIZE = 44
STROKE = 3
MAX_TEXT_WIDTH = 940
BOTTOM_Y = 1620  # 1920 - 300 px caption margin
SPACING = 8

TIME_RE = re.compile(
    r'(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})'
)


def secs(h, m, s, ms):
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000


def parse_srt(path):
    raw = Path(path).read_text(encoding='utf-8').strip()
    cues = []
    for block in re.split(r'\n\s*\n', raw):
        lines = block.splitlines()
        if len(lines) < 3:
            continue
        m = TIME_RE.search(lines[1])
        if not m:
            continue
        start = secs(*m.groups()[:4])
        end = secs(*m.groups()[4:])
        text = ' '.join(line.strip() for line in lines[2:] if line.strip())
        cues.append((start, end, text))
    return cues


def shape_line(text):
    # Every caption line belongs to an Arabic (RTL) paragraph, even when wrapping puts an
    # English dental term first. Auto base direction would read that whole line as LTR and
    # place the leading English term on the wrong side. Force RTL; embedded Latin runs keep
    # their own left-to-right word order.
    return get_display(arabic_reshaper.reshape(text), base_dir='R')


def wrap_logical(text, draw, font, max_width):
    # Keep the Arabic article glued to the following English dental term, so a line
    # break cannot leave a dangling "الـ" at the end of a caption line.
    prepared = text.replace('الـ ', 'الـ' + chr(160))
    words = prepared.split(' ')
    lines, cur = [], []
    for word in words:
        candidate = ' '.join(cur + [word])
        visual = shape_line(candidate)
        width = draw.textlength(visual, font=font) + STROKE * 2
        if width <= max_width or not cur:
            cur.append(word)
        else:
            lines.append(' '.join(cur))
            cur = [word]
    if cur:
        lines.append(' '.join(cur))
    return lines


def make_caption(text, font):
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    logical_lines = wrap_logical(text, draw, font, MAX_TEXT_WIDTH)
    visual = '\n'.join(shape_line(line) for line in logical_lines)
    bbox = draw.multiline_textbbox(
        (0, 0), visual, font=font, spacing=SPACING, stroke_width=STROKE, align='center'
    )
    x = W / 2 - (bbox[0] + bbox[2]) / 2
    y = BOTTOM_Y - bbox[3]
    draw.multiline_text(
        (x, y),
        visual,
        font=font,
        fill=(255, 255, 255, 255),
        spacing=SPACING,
        stroke_width=STROKE,
        stroke_fill=(0, 0, 0, 255),
        align='center',
    )
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--srt')
    ap.add_argument('--timeline')
    ap.add_argument('--video', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--workdir', required=True)
    ap.add_argument('--ffmpeg', required=True)
    ap.add_argument('--font', default='/System/Library/Fonts/Supplemental/Arial Bold.ttf')
    ap.add_argument('--duration', type=float, required=True)
    args = ap.parse_args()

    work = Path(args.workdir)
    work.mkdir(parents=True, exist_ok=True)
    for old in work.glob('cap-*.png'):
        old.unlink()

    font = ImageFont.truetype(args.font, FONT_SIZE)
    if args.timeline:
        data = json.loads(Path(args.timeline).read_text(encoding='utf-8'))
        cues = [(float(c['start']), float(c['end']), c['text']) for c in data['cues']]
    elif args.srt:
        cues = parse_srt(args.srt)
    else:
        raise SystemExit('pass --timeline or --srt')
    if not cues:
        raise SystemExit('no caption cues parsed')

    pngs = []
    for i, (start, end, text) in enumerate(cues, 1):
        png = work / f'cap-{i:02d}.png'
        make_caption(text, font).save(png)
        pngs.append((png, start, end))
        print(f'caption {i:02d}: {start:7.2f}-{end:7.2f}  {text}')

    inputs = ['-i', args.video]
    for png, _, _ in pngs:
        inputs += ['-loop', '1', '-framerate', '30', '-i', str(png)]

    chain = []
    prev = '0:v'
    for i, (_, start, end) in enumerate(pngs, 1):
        out = f'v{i}'
        chain.append(
            f"[{prev}][{i}:v]overlay=0:0:enable='between(t,{start:.3f},{end:.3f})'[{out}]"
        )
        prev = out

    cmd = [
        args.ffmpeg,
        '-hide_banner',
        '-y',
        '-loglevel',
        'error',
        *inputs,
        '-filter_complex',
        ';'.join(chain),
        '-map',
        f'[{prev}]',
        '-map',
        '0:a',
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '17',
        '-profile:v',
        'high',
        '-level',
        '4.2',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '30',
        '-c:a',
        'copy',
        '-movflags',
        '+faststart',
        '-map_metadata',
        '0',
        '-t',
        f'{args.duration:.3f}',
        args.out,
    ]
    print('overlaying', len(pngs), 'Arabic caption cues…')
    subprocess.run(cmd, check=True)
    print('wrote', args.out)


if __name__ == '__main__':
    main()
