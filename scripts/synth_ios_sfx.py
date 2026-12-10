#!/usr/bin/env python3
"""iOS-style UI sounds -> public/sfx/*.wav (original, synthesized; needs numpy). Run: python3 scripts/synth_ios_sfx.py"""
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from synth_sfx import SR, bandpass_noise, bell, fade, norm, place, t_axis, write_wav  # noqa: E402

GLASS = [(1.0, 1.0, 1.0), (2.0, 0.28, 0.5), (3.01, 0.12, 0.3)]  # soft glassy partials, near-harmonic


def notif():
    """Tri-tone style: three quick glass notes (E5, G5, C6)."""
    buf = np.zeros(int(1.0 * SR))
    for i, f in enumerate([659.3, 783.99, 1046.5]):
        place(buf, bell(f, 0.7, decay=0.5, partials=GLASS), 0.11 * i, 1.0 - 0.12 * i)
    return fade(norm(buf, -8.0), 2, 120)


def tink():
    """Picker / keyboard tick: tiny bright glass tap."""
    t = t_axis(0.09)
    x = np.sin(2 * math.pi * 2800 * t) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * math.pi * 5600 * t) * np.exp(-t / 0.006)
    return fade(norm(x, -9.0), 0.5, 20)


def taptic():
    """Haptic-style thud: low sine burst with a soft click."""
    t = t_axis(0.14)
    x = np.sin(2 * math.pi * (70 + 60 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.035)
    x += np.random.default_rng(5).standard_normal(len(t)) * np.exp(-t / 0.002) * 0.15
    return fade(norm(x, -6.0), 0.5, 30)


def swoosh_soft():
    """Mail 'sent' style: short airy rising sweep."""
    sec = 0.4
    x = bandpass_noise(sec, 500, 5200, q=1.6, seed_offset=3)
    t = t_axis(sec)
    env = np.sin(np.pi * np.minimum(1, t / sec)) ** 2
    return fade(norm(x * env, -11.0), 6, 80)


def success():
    """Apple Pay style: two ascending glass notes (G5 -> D6) with a long tail."""
    buf = np.zeros(int(1.3 * SR))
    place(buf, bell(784.0, 0.9, decay=0.8, partials=GLASS), 0.0, 0.8)
    place(buf, bell(1174.7, 1.1, decay=1.0, partials=GLASS), 0.1, 1.0)
    return fade(norm(buf, -7.0), 2, 200)


def main():
    out = pathlib.Path(__file__).resolve().parent.parent / "public" / "sfx"
    for name, fn in {"notif": notif, "tink": tink, "taptic": taptic, "swoosh-soft": swoosh_soft, "success": success}.items():
        data = fn()
        write_wav(out / f"{name}.wav", data)
        print(f"{name}.wav {len(data) / SR:.2f}s")


if __name__ == "__main__":
    main()
