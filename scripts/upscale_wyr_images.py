#!/usr/bin/env python3
"""Plan, stage, or gather sharded WYR image upscales. Run from repo root."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import shutil
import tempfile
from PIL import Image, ImageDraw

ROOT = Path.cwd()
DIRECTORY = ROOT / 'public/wyr'
REPORT = ROOT / 'docs/wyr-upscale-report.md'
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


def sha256(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def plan():
    episode = json.loads((ROOT / 'episodes/christmas-wyr.json').read_text())
    expected = {f"{q['id']}_{chr(97+i)}.png" for q in episode['questions'] for i, _ in enumerate(q['options'])}
    missing = sorted(name for name in expected if not (DIRECTORY / name).is_file())
    if missing:
        raise SystemExit('Missing source images: ' + ', '.join(missing))
    files = sorted(DIRECTORY.glob('*.png'))
    if not files:
        raise SystemExit('No choice PNGs found')
    result = []
    for path in files:
        size, mode = inspect(path)
        goal = target(path.name)
        needs = size[0] < goal[0] or size[1] < goal[1]
        if not needs and size != goal:
            raise SystemExit(f'{path.name}: {size} is not target {goal}, but cannot be touched under the skip rule')
        result.append({'name': path.name, 'before': list(size), 'after': list(goal),
                       'mode': mode, 'upscaled': needs, 'source_sha256': sha256(path)})
    return result


def show(rows):
    print('| File | Before | After | Action |', flush=True)
    print('|---|---:|---:|---|', flush=True)
    for r in rows:
        print(f"| {r['name']} | {r['before'][0]}×{r['before'][1]} | {r['after'][0]}×{r['after'][1]} | {'upscaled' if r['upscaled'] else 'skipped'} |", flush=True)


def cover(im, size):
    w, h = im.size
    ratio = max(size[0] / w, size[1] / h)
    resized = im.resize((math.ceil(w * ratio), math.ceil(h * ratio)), Image.Resampling.LANCZOS)
    x, y = (resized.width - size[0]) // 2, (resized.height - size[1]) // 2
    return resized.crop((x, y, x + size[0], y + size[1]))


def process(im, model):
    import numpy as np
    import torch
    rgb = np.asarray(im.convert('RGB'), dtype=np.uint8)
    h, w = rgb.shape[:2]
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
                out[y*4:y*4+hh, x*4:x*4+ww] = piece.mul(255).round().byte().numpy()
    return Image.fromarray(out, 'RGB')


def comparison(before, after, name, folder):
    folder.mkdir(parents=True, exist_ok=True)
    old, new = cover(before.convert('RGB'), after.size), after.convert('RGB')
    x, y = (new.width-512)//2, (new.height-384)//2
    box = (x, y, x+512, y+384)
    canvas = Image.new('RGB', (1024, 414), 'white')
    canvas.paste(old.crop(box), (0, 30)); canvas.paste(new.crop(box), (512, 30))
    d = ImageDraw.Draw(canvas)
    d.text((8, 8), 'Before (Lanczos preview)', fill='black')
    d.text((520, 8), 'After (Real-ESRGAN)', fill='black')
    canvas.save(folder / (Path(name).stem + '-comparison.png'))


def save_atomic_png(im, path, goal, mode):
    path.parent.mkdir(parents=True, exist_ok=True)
    name = None
    try:
        with tempfile.NamedTemporaryFile(prefix='.'+path.name+'.', suffix='.tmp', dir=path.parent, delete=False) as tmp:
            name = tmp.name
            im.save(tmp, format='PNG', optimize=True)
            tmp.flush(); os.fsync(tmp.fileno())
        if inspect(Path(name)) != (tuple(goal), mode):
            raise ValueError(f'{path}: PNG verification failed')
        os.replace(name, path)
    finally:
        if name and os.path.exists(name): os.unlink(name)


def stage(rows, index, folder, weights):
    selected = [r for r in rows if r['upscaled']]
    model = None
    if selected:
        if not weights or not weights.is_file(): raise SystemExit('Weights required for upscaling')
        import torch
        from spandrel import ImageModelDescriptor, ModelLoader
        torch.set_num_threads(min(4, os.cpu_count() or 1))
        model = ModelLoader().load_from_file(str(weights))
        if not isinstance(model, ImageModelDescriptor) or model.scale != 4:
            raise SystemExit('Expected a 4x image model')
        model.to('cpu').eval()
    folder.mkdir(parents=True, exist_ok=True)
    for r in selected:
        print('Upscaling', r['name'], flush=True)
        with Image.open(DIRECTORY / r['name']) as source:
            source.load(); before = source.copy()
        result = cover(process(before, model), r['after'])
        if r['mode'] == 'RGBA':
            w, h = r['before']
            alpha = before.getchannel('A').resize((w*4, h*4), Image.Resampling.LANCZOS)
            result.putalpha(cover(alpha, r['after']))
        comparison(before, result, r['name'], folder / 'comparisons')
        save_atomic_png(result, folder / 'images' / r['name'], r['after'], r['mode'])
    (folder / f'summary-{index:02}.json').write_text(json.dumps(rows, indent=2)+'\n')


def gather(current, folder, count):
    rows = []
    for i in range(count):
        file = folder / f'summary-{i:02}.json'
        if not file.is_file(): raise SystemExit(f'Missing shard summary {file}')
        rows.extend(json.loads(file.read_text()))
    rows.sort(key=lambda r:r['name'])
    if rows != current: raise SystemExit('Branch image inputs changed or shard summaries do not match; refusing to replace files')
    for r in rows:
        if r['upscaled']:
            staged = folder / 'images' / r['name']
            if not staged.is_file() or inspect(staged) != (tuple(r['after']), r['mode']):
                raise SystemExit(f"Missing or invalid shard output: {r['name']}")
    for r in rows:
        if r['upscaled']:
            path = DIRECTORY / r['name']
            # Stage in the destination directory and verify before atomic replacement.
            with Image.open(folder / 'images' / r['name']) as im:
                im.load(); save_atomic_png(im, path, r['after'], r['mode'])
    for r in rows:
        if inspect(DIRECTORY / r['name']) != (tuple(r['after']), r['mode']):
            raise SystemExit('Final validation failed: ' + r['name'])
    changed = sum(r['upscaled'] for r in rows)
    if changed:
        lines = ['# WYR image upscale report', '', '| File | Before | After | Action |', '|---|---:|---:|---|']
        lines += [f"| {r['name']} | {r['before'][0]}×{r['before'][1]} | {r['after'][0]}×{r['after'][1]} | {'upscaled' if r['upscaled'] else 'skipped'} |" for r in rows]
        REPORT.parent.mkdir(parents=True, exist_ok=True)
        REPORT.write_text('\n'.join(lines)+'\n', encoding='utf-8')
    comparisons = sorted((folder / 'comparisons').glob('*.png')) if (folder / 'comparisons').exists() else []
    dest = Path(os.environ.get('RUNNER_TEMP', '/tmp')) / 'wyr-final-comparisons'
    for p in comparisons[:3]:
        dest.mkdir(parents=True, exist_ok=True); shutil.copy2(p, dest / p.name)
    show(rows)
    print(f'Validated {len(rows)} PNGs; {changed} upscaled.')


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--mode', choices=['plan', 'stage', 'gather', 'verify'], required=True)
    p.add_argument('--shard-count', type=int, default=40)
    p.add_argument('--shard-index', type=int, default=0)
    p.add_argument('--folder', type=Path)
    p.add_argument('--weights', type=Path)
    args = p.parse_args()
    if args.shard_count < 1 or not 0 <= args.shard_index < args.shard_count:
        raise SystemExit('Invalid shard')
    rows = plan()
    if args.mode == 'verify':
        show(rows)
        if any(r['upscaled'] for r in rows): raise SystemExit('Some PNGs remain undersized')
        print(f'Validated {len(rows)} PNGs.')
        return
    if args.mode == 'gather':
        if not args.folder: raise SystemExit('--folder required')
        gather(rows, args.folder, args.shard_count)
        return
    selected = [r for i, r in enumerate(rows) if i % args.shard_count == args.shard_index]
    show(selected)
    if args.mode == 'plan':
        if os.environ.get('GITHUB_OUTPUT'):
            with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
                f.write('has_work=' + str(any(r['upscaled'] for r in selected)).lower() + '\n')
        return
    if not args.folder: raise SystemExit('--folder required')
    stage(selected, args.shard_index, args.folder, args.weights)


if __name__ == '__main__': main()
