"""White sticker outline around a clue picture, for the thumbnail. Usage: make_thumb_stickers.py <in.png> <out.png> [outline_px]"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

src, dst = sys.argv[1], sys.argv[2]
r = int(sys.argv[3]) if len(sys.argv) > 3 else 16
pad = r + 8
im = Image.open(src).convert('RGBA')
canvas = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
canvas.paste(im, (pad, pad), im)
a = np.array(canvas)[..., 3] > 8
yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
disk = (xx ** 2 + yy ** 2) <= r * r
grown = ndi.binary_closing(ndi.binary_dilation(a, structure=disk), structure=np.ones((9, 9)))
grown = ndi.binary_fill_holes(grown)
soft = ndi.gaussian_filter(grown.astype(np.float32), 1.1)
white = np.zeros(canvas.size[::-1] + (4,), np.uint8)
white[..., :3] = 255
white[..., 3] = (soft * 255).astype(np.uint8)
out = Image.alpha_composite(Image.fromarray(white), canvas)
out.save(dst, optimize=True)
print(dst, out.size)
