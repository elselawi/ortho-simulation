"""Generates the baked-in watermark layers used by the reel pipeline.

Two layers are composited by ffmpeg (see lib/ffmpeg.mjs):

  * wm-tile.png — a full-frame, very low-opacity diagonal tiling of the author name.
    It covers the whole frame at roughly constant density, so cropping, letterboxing or
    re-framing cannot remove it; the text crosses gingiva, enamel and background, so a
    content-aware fill would have to destroy the subject to erase it.

  * wm-sign.png — a small legible signature that ffmpeg drifts along two slow sine paths.
    A static corner crop / inpaint pass cannot lift it cleanly because it never sits still,
    and its position is not advertised at a fixed anchor.

Regenerate with:  python3 video-tools/watermark/make-watermark.py
Requires Pillow. The generated PNGs are committed, so this only needs to run when the
author name or the visual treatment changes.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
HERE = Path(__file__).resolve().parent
OUT = HERE
OUT.mkdir(exist_ok=True)

BOLD = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
NAME = "Ali A. Saleem"


def tracked(draw, xy, text, font, fill, spacing=0, center_x=None):
    """Draw text with letter-spacing; optionally centred on ``center_x``."""
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x, y = xy
    if center_x is not None:
        x = center_x - total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=font, fill=fill)
        x += w + spacing
    return total


# ── tiled layer ───────────────────────────────────────────────────────────────
tile_text = ImageFont.truetype(BOLD, 32)
pad = 28
probe = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
tw = int(probe.textlength(NAME, font=tile_text)) + pad * 2

stamp = Image.new("RGBA", (tw, 64), (0, 0, 0, 0))
sd = ImageDraw.Draw(stamp)
# soft dark underlay keeps the mark readable over light enamel and pale gingiva
tracked(sd, (pad + 1, 17), NAME, tile_text, (0, 0, 0, 34), spacing=1)
tracked(sd, (pad, 16), NAME, tile_text, (255, 255, 255, 27), spacing=1)
stamp = stamp.rotate(-30, expand=True, resample=Image.BICUBIC)

tile = Image.new("RGBA", (W, H), (0, 0, 0, 0))
step_x, step_y = 420, 268
row = 0
y = -step_y
while y < H + step_y:
    x = -step_x + (step_x // 2 if row % 2 else 0)
    while x < W + step_x:
        tile.alpha_composite(stamp, (int(x), int(y)))
        x += step_x
    y += step_y
    row += 1
tile.save(OUT / "wm-tile.png")

# ── signature layer (drifted by ffmpeg, parked in the top safe area) ──────────
sig_font = ImageFont.truetype(BOLD, 42)
measure = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
text_w = int(sum(measure.textlength(c, font=sig_font) for c in NAME) + 4 * (len(NAME) - 1))
canvas = Image.new("RGBA", (text_w + 60, 132), (0, 0, 0, 0))
d = ImageDraw.Draw(canvas)
tracked(d, (31, 63), NAME, sig_font, (0, 0, 0, 96), spacing=4)
tracked(d, (30, 61), NAME, sig_font, (255, 255, 255, 176), spacing=4)
# hairline rule under the name for a studio-signature feel
d.line([(30, 116), (30 + text_w, 116)], fill=(255, 255, 255, 88), width=1)
canvas.save(OUT / "wm-sign.png")

print("wrote", OUT / "wm-tile.png", tile.size, "and", OUT / "wm-sign.png", canvas.size)
