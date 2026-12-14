#!/usr/bin/env python3
"""Upscale undersized WYR PNGs in place with Real-ESRGAN x4plus on CPU."""
import argparse
import json
import math
import os
from pathlib import Path
import tempfile

from PIL import Image, ImageDraw

ROOT = Path.cwd()
DIRECTORY = ROOT / 'public' / 'wyr'
REPORT = ROOT / 'docs' / 'wyr-upscale-report.md'
THREE = {'b1_a.png', 'b1_b.png', 'b1_c.png'}


def target(name):
    return (1424, 1232) if name in THREE else (2236, 1232)


def inspect(path):
    with Image.open(path) as im:
        if im.format != 'PNG':
            raise ValueError(f'{path}: not a PNG')
        im.verify()
    with Image.open(path) as im:
        im.load()
        if im.mode not in ('RGB', 'RGBA'):
            raise ValueError(f'{path}: expected RGB or RGBA, got {im.mode}')
        return im.size, im.mode


def cover(im, size):
    w, h = im.size
    ratio = max(size[0] / w, size[1] / h)
    resized = im.resize((math.ceil(w * ratio), math.ceil(h * ratio)), Image.Resampling.LANCZOS)
    x = (resized.width - size[0]) // 2
    y = (resized.height - size[1]) // 2
    return resized.crop((x, y, x + size[0], y + size[1]))


def process(im, model):
    import numpy as np
    import torch
    rgb = np.asarray(im.convert('RGB'), dtype=np.uint8)
    h, w = rgb.shape[:2]
    # Output buffer is byte-valued, limiting RAM versus a full float32 x4 tensor.
    out = np.empty((h * 4, w * 4, 3), dtype=np.uint8)
    tile, pad = 256, 32
    with torch.inference_mode():
        for y in range(0, h, tile):
            for x in range(0, w, tile):
                x0, y0 = max(0, x-pad), max(0, y-pad)
                x1, y1 = min(w, x+tile+pad), min(h, y+tile+pad)
                patch = np.ascontiguousarray(rgb[y0:y1, x0:x1].transpose(2, 0, 1))
                t = torch.from_numpy(patch).unsqueeze(0).float().div_(255)
                prediction = model(t).clamp_(0, 1)
                a, b = (y-y0)*4, (x-x0)*4
                hh, ww = min(tile, h-y)*4, min(tile, w-x)*4
                piece = prediction[0, :, a:a+hh, b:b+ww].permute(1, 2, 0)
                out[y*4:y*4+hh, x*4:x*4+ww] = (piece.mul(255).round().byte().numpy())
    return Image.fromarray(out, 'RGB')


def comparison(before, after, name, folder):
    folder.mkdir(parents=True, exist_ok=True)
    # Compare matching central areas after cover geometry, at the target pixel scale.
    old = cover(before.convert('RGB'), after.size)
    new = after.convert('RGB')
    x = (new.width - 512)//2
    y = (new.height - 384)//2
    box = (x, y, x+512, y+384)
    canvas = Image.new('RGB', (1024, 414), 'white')
    canvas.paste(old.crop(box), (0, 30)); canvas.paste(new.crop(box), (512, 30))
    draw = ImageDraw.Draw(canvas)
    draw.text((8, 8), 'Before (Lanczos preview)', fill='black')
    draw.text((520, 8), 'After (Real-ESRGAN)', fill='black')
    canvas.save(folder / (Path(name).stem + '-comparison.png'))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--weights', type=Path)
    parser.add_argument('--artifact-dir', type=Path, default=Path(os.environ.get('RUNNER_TEMP', '/tmp')) / 'wyr-comparisons')
    args = parser.parse_args()
    episode = json.loads((ROOT / 'episodes/christmas-wyr.json').read_text())
    expected = {f"{q['id']}_{chr(97+i)}.png" for q in episode['questions'] for i, _ in enumerate(q['options'])}
    missing = sorted(name for name in expected if not (DIRECTORY / name).is_file())
    if missing:
        raise SystemExit('Missing source images: ' + ', '.join(missing))
    files = sorted(DIRECTORY.glob('*.png'))
    if not files:
        raise SystemExit('No choice PNGs found')
    plan = []
    for path in files:
        size, mode = inspect(path)
        goal = target(path.name)
        needs = size[0] < goal[0] or size[1] < goal[1]
        # Non-undersized images must be left untouched, even if oversize.
        if not needs and size != goal:
            raise SystemExit(f'{path.name}: {size} is not target {goal}, but cannot be touched under the skip rule')
        plan.append((path, size, mode, goal, needs))
    print('| File | Before | After | Action |', flush=True)
    print('|---|---:|---:|---|', flush=True)
    for path, size, mode, goal, needs in plan:
        print(f'| {path.name} | {size[0]}×{size[1]} | {goal[0]}×{goal[1]} | {"upscaled" if needs else "skipped"} |', flush=True)
    if args.dry_run:
        print('Dry run: plan only; no files changed.')
        return
    model = None
    changed = sum(row[4] for row in plan)
    if changed:
        if not args.weights or not args.weights.is_file():
            raise SystemExit('Weights required for upscaling')
        import torch
        from spandrel import ImageModelDescriptor, ModelLoader
        torch.set_num_threads(min(4, os.cpu_count() or 1))
        model = ModelLoader().load_from_file(str(args.weights))
        if not isinstance(model, ImageModelDescriptor) or model.scale != 4:
            raise SystemExit('Expected a 4x image model')
        model.to('cpu').eval()
    comparisons = 0
    for path, old_size, mode, goal, needs in plan:
        if not needs:
            continue
        print(f'Upscaling {path.name} ...', flush=True)
        with Image.open(path) as source:
            source.load()
            before = source.copy()
        result = cover(process(before, model), goal)
        if mode == 'RGBA':
            # Scale alpha independently; alpha is not a color channel for the model.
            alpha = before.getchannel('A').resize((old_size[0]*4, old_size[1]*4), Image.Resampling.LANCZOS)
            result.putalpha(cover(alpha, goal))
        if comparisons < 3:
            comparison(before, result, path.name, args.artifact_dir)
            comparisons += 1
        temp_name = None
        try:
            with tempfile.NamedTemporaryFile(prefix='.' + path.name + '.', suffix='.tmp', dir=path.parent, delete=False) as temp:
                temp_name = temp.name
                result.save(temp, format='PNG', optimize=True)
                temp.flush()
                os.fsync(temp.fileno())
            if inspect(Path(temp_name)) != (goal, mode):
                raise ValueError(f'{path.name}: output verification failed')
            os.replace(temp_name, path)
        finally:
            if temp_name and os.path.exists(temp_name):
                os.unlink(temp_name)
    for path, _, mode, goal, _ in plan:
        if inspect(path) != (goal, mode):
            raise SystemExit(f'Final validation failed: {path.name}')
    # Preserve prior report on no-op runs, avoiding repeat commits.
    if changed:
        REPORT.parent.mkdir(parents=True, exist_ok=True)
        rows = ['# WYR image upscale report', '', '| File | Before | After | Action |', '|---|---:|---:|---|']
        rows += [f'| {p.name} | {s[0]}×{s[1]} | {g[0]}×{g[1]} | {"upscaled" if n else "skipped"} |' for p,s,m,g,n in plan]
        REPORT.write_text('\n'.join(rows) + '\n', encoding='utf-8')
    print(f'Validated {len(plan)} PNGs; {changed} upscaled.', flush=True)


if __name__ == '__main__':
    main()
