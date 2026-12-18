#!/usr/bin/env python3
"""Regenerate isolated, conceptual RGBA teaching panels (Pillow only)."""
from pathlib import Path
import math
import os
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
S = 3
W, H = 940, 440
NAVY = '#101f35'
WHITE = '#edf6ff'
MUTED = '#b6c8db'
CYAN = '#58dfed'
AMBER = '#ffc26b'
EDGE = '#395573'

def font(size, bold=False):
    name = 'Arial Bold.ttf' if bold else 'Arial.ttf'
    candidates = [os.environ.get('PANEL_FONT', ''), f'/System/Library/Fonts/Supplemental/{name}',
                  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']
    path = next((p for p in candidates if p and Path(p).is_file()), None)
    if not path:
        raise RuntimeError('Set PANEL_FONT to a TrueType font path')
    return ImageFont.truetype(path, size * S)

def panel(title):
    im = Image.new('RGBA', (W*S, H*S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((2*S, 2*S, (W-2)*S, (H-2)*S), radius=25*S,
                        fill=NAVY, outline=EDGE, width=2*S)
    text(d, (30, 23), title, 30, CYAN, True)
    return im, d

def text(d, xy, value, size=28, color=WHITE, bold=False, anchor=None):
    assert size >= 28
    d.text(tuple(v*S for v in xy), value, font=font(size, bold), fill=color, anchor=anchor)

def line(d, pts, fill=WHITE, width=3):
    d.line([(x*S, y*S) for x, y in pts], fill=fill, width=width*S, joint='curve')

def rect(d, box, fill, outline=None, width=3):
    d.rectangle(tuple(v*S for v in box), fill=fill, outline=outline, width=width*S)

def ellipse(d, box, fill, outline=None, width=2):
    d.ellipse(tuple(v*S for v in box), fill=fill, outline=outline, width=width*S)

def arrow(d, start, end, color=AMBER, width=4, head=13):
    line(d, [start, end], color, width)
    ang = math.atan2(end[1]-start[1], end[0]-start[0])
    pts = [end, (end[0]-head*math.cos(ang-.48), end[1]-head*math.sin(ang-.48)),
           (end[0]-head*math.cos(ang+.48), end[1]-head*math.sin(ang+.48))]
    d.polygon([(x*S, y*S) for x, y in pts], fill=color)

def save(im, name):
    im.resize((W, H), Image.Resampling.LANCZOS).save(HERE / name)

def geometry():
    im, d = panel('WIRE CROSS-SECTION')
    rect(d, (77, 103, 420, 319), '#293c52', EDGE, 3)
    rect(d, (96, 121, 402, 301), '#091321', MUTED, 3)
    # Rectangular wire: depth is larger than its vertical dimension.
    rect(d, (139, 128, 359, 295), '#337888', CYAN, 4)
    line(d, [(449, 128), (449, 295)], AMBER, 3)
    line(d, [(439, 128), (459, 128)], AMBER, 3)
    line(d, [(439, 295), (459, 295)], AMBER, 3)
    text(d, (481, 192), '0.019 in vertical', 31, AMBER, True)
    line(d, [(139, 338), (359, 338)], CYAN)
    line(d, [(139, 328), (139, 348)], CYAN)
    line(d, [(359, 328), (359, 348)], CYAN)
    text(d, (249, 351), '0.025 in depth', 30, CYAN, True, 'mt')
    text(d, (481, 245), 'Shown slot: 0.022 in', 29, WHITE, True)
    text(d, (481, 290), 'Common slot heights:', 29, MUTED)
    text(d, (481, 326), '0.018 / 0.022 in', 31, WHITE, True)
    text(d, (470, 402), 'Schematic - not to scale', 28, MUTED, False, 'mm')
    save(im, 'geometry.png')

def play():
    im, d = panel('SLOT PLAY → CONTACT → COUPLE')
    text(d, (470, 77), 'Engage beyond play; detail torque when needed', 28, MUTED, False, 'mm')
    for cx in (245, 695):
        rect(d, (cx-166, 110, cx+166, 300), '#293c52', EDGE, 3)
        rect(d, (cx-151, 125, cx+151, 285), '#091321', MUTED, 3)
    rect(d, (130, 145, 360, 265), '#337888', CYAN, 4)
    # Rotate a 230 x 120 wire until its opposing corners touch the slot walls.
    theta = math.asin(160/math.hypot(230, 120))-math.atan2(120, 230)
    pts = [(695+x*math.cos(theta)-y*math.sin(theta), 205+x*math.sin(theta)+y*math.cos(theta))
           for x, y in [(-115,-60),(115,-60),(115,60),(-115,60)]]
    d.polygon([(x*S,y*S) for x,y in pts], fill='#337888', outline=CYAN, width=4*S)
    for x,y in (pts[0],pts[2]):
        ellipse(d, (x-8,y-8,x+8,y+8), AMBER)
    arrow(d, (390, 145), (390, 126), AMBER, head=8)
    arrow(d, (390, 265), (390, 284), AMBER, head=8)
    text(d, (245, 324), 'Clearance before', 29, WHITE, True, 'mt')
    text(d, (245, 360), 'contact', 29, WHITE, True, 'mt')
    text(d, (695, 324), 'Opposing contacts', 29, AMBER, True, 'mt')
    text(d, (695, 360), 'create a couple', 29, AMBER, True, 'mt')
    text(d, (470, 407), 'Conceptual 0.019 × 0.025 wire in a 0.022-in slot', 28, MUTED, False, 'mm')
    save(im, 'play.png')

def tooth(d, cx, top=112, rootbottom=328, color='#dce8f2'):
    pts = [(cx-42,top),(cx+42,top),(cx+46,top+69),(cx+26,top+105),
           (cx+13,rootbottom-31),(cx,rootbottom),(cx-13,rootbottom-31),
           (cx-26,top+105),(cx-46,top+69)]
    d.polygon([(x*S,y*S) for x,y in pts], fill=color)
    line(d, [(cx-40,top+85),(cx+40,top+85)], '#8a9baa', 2)
    rect(d, (cx-16,top+42,cx+16,top+64), '#637a92', CYAN, 2)

def mechanics():
    im, d = panel('CONTROL REQUIRES A FORCE SYSTEM')
    tooth(d, 210)
    tooth(d, 650)
    arrow(d, (225,165), (343,165), CYAN, 5)
    arrow(d, (665,165), (790,165), CYAN, 5)
    text(d, (298, 127), 'Force', 28, CYAN, True, 'mm')
    text(d, (761, 127), 'Force', 28, CYAN, True, 'mm')
    # Crown force to screen-right tends to tip the crown clockwise about CR.
    # The explicit counter-moment below is counter-clockwise (screen coordinates).
    pts = [(650+68*math.cos(a), 245+68*math.sin(a))
           for a in [math.radians(30-i*270/70) for i in range(71)]]
    line(d, pts, AMBER, 5)
    arrow(d, pts[-2], pts[-1], AMBER, 5, 15)
    for cx in (210,650):
        ellipse(d, (cx-6,239,cx+6,251), NAVY, CYAN, 2)
    text(d, (764, 255), 'Counter-', 28, AMBER, True)
    text(d, (764, 288), 'moment', 28, AMBER, True)
    text(d, (235, 348), 'Single crown force', 29, WHITE, True, 'mt')
    text(d, (672, 348), 'Force + counter-moment', 29, WHITE, True, 'mt')
    text(d, (470, 405), 'Movement depends on moment-to-force balance', 30, MUTED, False, 'mm')
    save(im, 'mechanics.png')

def biology():
    im, d = panel('PDL RESPONSE TO RIGHTWARD DISPLACEMENT')
    # Fixed socket with a tooth shifted slightly to the right: thinner right PDL.
    rect(d, (376,103,560,336), '#2d4055', EDGE, 2)
    d.rounded_rectangle((399*S,110*S,537*S,329*S), radius=40*S, fill='#081423')
    d.rounded_rectangle((407*S,125*S,440*S,305*S), radius=12*S, fill='#275e71')
    d.rounded_rectangle((507*S,125*S,529*S,305*S), radius=9*S, fill='#9b6c42')
    pts = [(441,108),(498,108),(509,158),(503,236),(485,307),(477,320),(463,307),(446,236),(435,158)]
    d.polygon([(x*S,y*S) for x,y in pts], fill='#dce8f2')
    arrow(d, (442,83), (520,83), WHITE, 4, 12)
    for yy in (158,205,252):
        ellipse(d, (411,yy-5,421,yy+5), CYAN)
        ellipse(d, (514,yy-5,526,yy+5), AMBER)
    line(d, [(417,203),(341,203),(341,157),(300,157)], CYAN)
    line(d, [(525,203),(595,203),(595,157),(628,157)], AMBER)
    text(d, (31, 128), 'Tension:', 30, CYAN, True)
    text(d, (31, 168), 'apposition favored', 29, WHITE)
    text(d, (31, 232), 'osteoblast', 29, CYAN)
    text(d, (630, 128), 'Compression:', 30, AMBER, True)
    text(d, (630, 168), 'resorption favored', 29, WHITE)
    text(d, (630, 232), 'osteoclast', 29, AMBER)
    text(d, (470, 356), 'Periodontal ligament (PDL)', 28, MUTED, False, 'mm')
    text(d, (470, 406), 'Conceptual tissue response', 30, WHITE, True, 'mm')
    save(im, 'biology.png')

if __name__ == '__main__':
    geometry()
    play()
    mechanics()
    biology()
    print('Generated geometry.png, play.png, mechanics.png, biology.png (940 × 440 RGBA)')
