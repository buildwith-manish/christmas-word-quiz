"""
Make every clue picture LOOK the same size. The generated pictures are all about 443 px on their long side, but a thin
flag or a tall boy looks much smaller than a compact gift box. Each picture is rescaled about its centre so that a
perceived size P = gm^0.85 x long^0.15 (gm = bbox geometric mean = sqrt(w x h)) is the same for all of them (bounding box, not ink mass),
then centred on its 512 x 512 canvas. Pictures that would grow past MAX_LONG keep MAX_LONG instead.

Usage: normalize_clues.py [--dry-run] <dir-or-file> ...        (safe to run again: a normalized picture stays as it is)
"""
import sys, glob, os
import numpy as np
from PIL import Image

TARGET_P = 350.0    # perceived size every picture is brought to
MAX_LONG = 498      # long side limit on the 512 canvas
MIN_LONG = 250
THRESH = 40         # alpha above this counts as picture (ignores soft shadows)


def measure(a):
    ys, xs = np.where(a > THRESH)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    w, h = x1 - x0, y1 - y0
    return x0, y0, w, h


def normalize(path, dry=False):
    im = Image.open(path).convert('RGBA')
    a = np.array(im)[..., 3]
    x0, y0, w, h = measure(a)
    long_side = max(w, h)
    p = np.sqrt(w * h) ** 0.85 * long_side ** 0.15
    s = TARGET_P / p
    s = min(s, MAX_LONG / long_side)
    s = max(s, MIN_LONG / long_side)
    if dry:
        return p, s, w, h
    crop = im.crop((x0, y0, x0 + w, y0 + h))
    nw, nh = max(1, round(w * s)), max(1, round(h * s))
    crop = crop.resize((nw, nh), Image.LANCZOS)
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    out.paste(crop, ((im.width - nw) // 2, (im.height - nh) // 2), crop)
    out.save(path, optimize=True)
    return p, s, w, h


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a != '--dry-run']
    dry = '--dry-run' in sys.argv
    files = []
    for a in args:
        files += sorted(glob.glob(os.path.join(a, '*.png'))) if os.path.isdir(a) else [a]
    for f in files:
        p, s, w, h = normalize(f, dry)
        print(f'{os.path.basename(f):16s} bbox {w}x{h}  P {p:5.0f}  scale {s:.2f}')
