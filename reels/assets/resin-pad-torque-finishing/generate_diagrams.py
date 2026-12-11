#!/usr/bin/env python3
"""Render two 1000x560 teaching overlays; writes beside this source only.

Run: python3 reels/assets/resin-pad-torque-finishing/generate_diagrams.py
Requires Pillow. Uses Arial on macOS, DejaVu Sans on Linux, or supplied
ORTHO_FONT_REGULAR / ORTHO_FONT_BOLD environment paths.

Geometry is intentionally exaggerated, not an anatomical or force simulation.
Upper incisor sagittal section: apical up, coronal down, labial right.
The amber wedge vanishes at the firmly seated opposite pad edge. The slot
channel is perpendicular to the pad and therefore slopes coronally with an
apically thick wedge, and apically with a coronally thick wedge. Text describes
intended torque response to wire engagement; it is not an applied root force.
"""
from pathlib import Path
import math
import os
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
W, H, SS = 1000, 560, 3
NAVY = '#0B1628'
PANEL = '#101F34'
BORDER = '#2A405C'
WHITE = '#F4F7FC'
MUTED = '#B2C3D9'
AMBER = '#FFC466'
RESIN = '#D68A23'
CYAN = '#70DEFF'
GREEN = '#82E2BA'
ENAMEL = '#E8EEF2'


def font_path(bold):
    key = 'ORTHO_FONT_BOLD' if bold else 'ORTHO_FONT_REGULAR'
    candidates = [os.environ.get(key, ''),
                  '/System/Library/Fonts/Supplemental/Arial Bold.ttf' if bold else '/System/Library/Fonts/Supplemental/Arial.ttf',
                  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']
    for path in candidates:
        if path and Path(path).is_file():
            return path
    raise RuntimeError('Set ORTHO_FONT_REGULAR and ORTHO_FONT_BOLD to TrueType fonts.')


FONTS = {}

def render(apical):
    image = Image.new('RGBA', (W*SS, H*SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(image)

    def points(p):
        return [(round(x*SS), round(y*SS)) for x, y in p]

    def line(p, color, width=2):
        d.line(points(p), fill=color, width=round(width*SS), joint='curve')

    def poly(p, color, outline=None, width=2):
        d.polygon(points(p), fill=color)
        if outline:
            line(p + [p[0]], outline, width)

    def box(bounds, fill, radius=0, outline=None, width=1):
        bounds = tuple(round(v*SS) for v in bounds)
        d.rounded_rectangle(bounds, radius=round(radius*SS), fill=fill, outline=outline, width=round(width*SS))

    def text(x, y, value, size=26, color=WHITE, bold=False, anchor='lt'):
        key = (size, bold)
        if key not in FONTS:
            FONTS[key] = ImageFont.truetype(font_path(bold), round(size*SS))
        d.text((x*SS, y*SS), value, font=FONTS[key], fill=color, anchor=anchor)

    def dot(x, y, color, radius=5):
        d.ellipse(((x-radius)*SS, (y-radius)*SS, (x+radius)*SS, (y+radius)*SS), fill=color)

    def arrow(start, end, color, width=3, head=11):
        line([start, end], color, width)
        dx, dy = end[0]-start[0], end[1]-start[1]
        length = math.hypot(dx, dy)
        ux, uy = dx/length, dy/length
        poly([end, (end[0]-head*ux+head*.52*uy, end[1]-head*uy-head*.52*ux),
              (end[0]-head*ux-head*.52*uy, end[1]-head*uy+head*.52*ux)], color)

    box((1, 1, 999, 559), NAVY, 28, BORDER, 2)
    box((535, 133, 972, 489), PANEL, 18)
    letter = 'A' if apical else 'B'
    title = 'APICAL HALF RAISED' if apical else 'CORONAL HALF RAISED'
    text(32, 27, f'{letter}  {title}', 40, WHITE, True)
    text(34, 82, 'UPPER INCISOR  /  LABIAL BRACKET PAD  /  SAGITTAL SECTION', 23, MUTED)
    line([(33, 119), (967, 119)], BORDER, 2)

    # Orientation is outside the enlarged pad, never an applied-force overlay.
    text(35, 151, 'APICAL', 22, MUTED, True)
    arrow((78, 213), (78, 184), MUTED, 3, 9)
    text(34, 428, 'CORONAL', 22, MUTED, True)
    arrow((78, 382), (78, 413), MUTED, 3, 9)
    text(389, 383, 'LABIAL', 21, MUTED, True)
    arrow((473, 394), (510, 394), MUTED, 3, 9)

    # Flat enamel surface at x260, with no invented tooth/root force arrows.
    box((162, 165, 260, 407), ENAMEL, 10)
    box((243, 165, 260, 407), '#FFFFFF', 0)
    line([(260, 165), (260, 407)], '#FFFFFF', 4)
    for yy in range(181, 400, 19):
        line([(170, yy), (184, yy-10)], '#BDC9D2', 1.3)
    enamel_y = 137 if apical else 425
    text(157, enamel_y, 'ENAMEL', 22, WHITE, True)

    # Pad back runs from p0 to p1. Its labial normal gives the slot axis.
    if apical:
        p0, p1 = (355, 165), (260, 407)
        wedge = [(260, 165), p0, p1]
    else:
        p0, p1 = (260, 165), (355, 407)
        wedge = [p0, p1, (260, 407)]
    dx, dy = p1[0]-p0[0], p1[1]-p0[1]
    length = math.hypot(dx, dy)
    normal = (dy/length, -dx/length)

    def at(t, depth=0):
        return (p0[0]+dx*t+normal[0]*depth, p0[1]+dy*t+normal[1]*depth)

    poly(wedge, RESIN, AMBER, 3)
    # Short horizontal thickness witness at the thick end.
    thick_y = 188 if apical else 384
    thick_x = 346
    line([(267, thick_y), (thick_x, thick_y)], '#FFE4AE', 3)
    line([(267, thick_y-6), (267, thick_y+6)], '#FFE4AE', 2)
    line([(thick_x, thick_y-6), (thick_x, thick_y+6)], '#FFE4AE', 2)
    poly([at(0), at(0, 36), at(1, 36), at(1)], '#8794A6', '#D3DEEA', 2.5)
    line([at(.04, 9), at(.96, 9)], '#566477', 2)

    # Enlarged gray bracket body, with a clearly inclined cyan slot channel.
    poly([at(.30, 36), at(.30, 108), at(.70, 108), at(.70, 36)], '#A9B5C4', '#E4EAF2', 2)
    poly([at(.445, 36), at(.445, 112), at(.555, 112), at(.555, 36)], '#122D45', CYAN, 2.5)
    arrow(at(.5, 42), at(.5, 191), CYAN, 4, 13)
    label_pt = at(.78, 49)
    text(label_pt[0]+5, label_pt[1]+5, 'PAD', 21, MUTED, True)

    # The opposing edge is exactly seated against x260, not floating in resin.
    contact = p1 if apical else p0
    dot(*contact, NAVY, 10)
    dot(*contact, GREEN, 6)
    if apical:
        line([contact, (279, 441), (308, 441)], GREEN, 2.5)
        text(317, 422, 'CORONAL EDGE', 20, GREEN, True)
        text(317, 447, 'FLUSH', 30, GREEN, True)
    else:
        line([contact, (280, 146), (308, 146)], GREEN, 2.5)
        text(317, 136, 'APICAL EDGE', 20, GREEN, True)
        text(317, 161, 'FLUSH', 30, GREEN, True)

    # Large textual teaching summary stays readable at phone-video scale.
    resin_name = 'APICAL RESIN' if apical else 'CORONAL RESIN'
    text(557, 155, resin_name, 32, AMBER, True)
    text(558, 199, 'THICK AT TOP' if apical else 'THICK AT BOTTOM', 24, AMBER)
    line([(558, 239), (948, 239)], BORDER, 2)
    text(558, 257, 'SLOT TILTS', 24, MUTED, True)
    direction = 'CORONALLY' if apical else 'APICALLY'
    text(557, 292, direction, 33, CYAN, True)
    arrow((916, 320 if not apical else 294), (916, 294 if not apical else 320), CYAN, 3, 10)
    line([(558, 343), (948, 343)], BORDER, 2)
    text(558, 359, 'TORQUE RESPONSE*', 21, MUTED, True)
    text(557, 392, 'ROOT LINGUAL' if apical else 'ROOT LABIAL', 30, WHITE, True)
    text(557, 436, 'CROWN LABIAL' if apical else 'CROWN LINGUAL', 30, WHITE, True)

    text(34, 482, '*With wire engagement; movement, not root-applied forces.', 19, MUTED)
    line([(33, 514), (967, 514)], BORDER, 2)
    text(500, 529, 'ENLARGED SCHEMATIC - NOT TO SCALE', 22, WHITE, True, 'mt')
    result = image.resize((W, H), Image.Resampling.LANCZOS)
    target = OUT / ('apical.png' if apical else 'coronal.png')
    result.save(target, optimize=True)
    print(f'{target.name}: {result.size[0]}x{result.size[1]} {result.mode}')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    render(True)
    render(False)
