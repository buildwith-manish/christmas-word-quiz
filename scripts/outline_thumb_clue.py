#!/usr/bin/env python3
"""White sticker border around a transparent cutout. Usage: outline_thumb_clue.py in_cutout.png out_outline.png [border_fraction=0.016]
border = fraction of the picture width, drawn as a smooth round outline (needs Pillow)."""
import sys
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
frac = float(sys.argv[3]) if len(sys.argv) > 3 else 0.016
im = Image.open(src).convert("RGBA")
px = max(2, round(max(im.size) * frac))
pad = px * 2 + 6
cv = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
cv.paste(im, (pad, pad))
a = cv.split()[3]
mask = a.filter(ImageFilter.GaussianBlur(px / 2.63)).point(lambda v: 255 if v > 8 else 0).filter(ImageFilter.GaussianBlur(1.4))
white = Image.new("RGBA", cv.size, (255, 255, 255, 255))
white.putalpha(mask)
out = Image.alpha_composite(white, cv)
out.save(dst)
print(dst, out.size, "border", px, "px")
