#!/usr/bin/env python3
"""Synthesizes the quiz sound effects into public/sfx/*.wav (48 kHz, 16-bit).

Everything is generated from sine waves and seeded noise, so the files are original (no sample libraries, no
licences to track) and the run is deterministic: the same script gives the same bytes.

    python3 scripts/synth_sfx.py            # writes public/sfx/
    python3 scripts/synth_sfx.py out_dir    # writes elsewhere

Needs numpy only.
"""
import math
import pathlib
import sys
import wave

import numpy as np

SR = 48000
RNG = np.random.default_rng(20261210)


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def fade(x, in_ms=2.0, out_ms=15.0):
    n_in = max(1, int(SR * in_ms / 1000))
    n_out = max(1, int(SR * out_ms / 1000))
    x = x.copy()
    x[:n_in] *= np.linspace(0, 1, n_in)
    x[-n_out:] *= np.linspace(1, 0, n_out)
    return x


def bell(freq, sec, decay=1.4, partials=None, attack_ms=1.5):
    """Struck-metal tone: inharmonic partials, each decaying faster the higher it sits."""
    partials = partials or [(1.0, 1.0, 1.0), (2.76, 0.45, 0.62), (5.40, 0.22, 0.38), (8.93, 0.10, 0.22)]
    t = t_axis(sec)
    out = np.zeros_like(t)
    for ratio, amp, dscale in partials:
        out += amp * np.sin(2 * math.pi * freq * ratio * t) * np.exp(-t / (decay * dscale))
    n_att = max(1, int(SR * attack_ms / 1000))
    out[:n_att] *= np.linspace(0, 1, n_att)
    return out


def place(buf, sound, at_sec, gain=1.0):
    i = int(at_sec * SR)
    end = min(len(buf), i + len(sound))
    if end > i:
        buf[i:end] += sound[: end - i] * gain


def norm(x, peak_db=-3.0):
    p = np.max(np.abs(x)) or 1.0
    return x * (10 ** (peak_db / 20) / p)


def bandpass_noise(sec, f0, f1, q=3.0, seed_offset=0):
    """White noise through a state-variable band-pass whose centre sweeps f0 -> f1."""
    n = int(sec * SR)
    noise = np.random.default_rng(777 + seed_offset).standard_normal(n)
    out = np.zeros(n)
    low = band = 0.0
    for i in range(n):
        f = f0 * (f1 / f0) ** (i / n)
        g = 2 * math.sin(math.pi * f / SR)
        high = noise[i] - low - band / q
        band += g * high
        low += g * band
        out[i] = band
    return out


def whoosh():
    sec = 0.55
    x = bandpass_noise(sec, 260, 3800, q=2.2)
    t = t_axis(sec)
    env = np.minimum(1, t / 0.2) ** 1.6 * np.exp(-np.maximum(0, t - 0.2) / 0.11)
    return fade(norm(x * env, -7.0), 4, 60)


def pop():
    sec = 0.28
    t = t_axis(sec)
    freq = 150 + 470 * np.exp(-t / 0.035)
    phase = 2 * math.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t / 0.06)
    click = RNG.standard_normal(len(t)) * np.exp(-t / 0.002) * 0.25
    sparkle = np.sin(2 * math.pi * 1760 * t) * np.exp(-t / 0.05) * 0.25
    return fade(norm(body + click + sparkle, -6.0), 1, 30)


def tick():
    sec = 0.12
    t = t_axis(sec)
    x = np.sin(2 * math.pi * 1900 * t) * np.exp(-t / 0.014) + 0.35 * np.sin(2 * math.pi * 3800 * t) * np.exp(-t / 0.008)
    x += RNG.standard_normal(len(t)) * np.exp(-t / 0.0015) * 0.2
    return fade(norm(x, -12.0), 0.5, 20)


def tick_urgent():
    sec = 0.18
    t = t_axis(sec)
    x = np.sin(2 * math.pi * 2600 * t) * np.exp(-t / 0.02) + 0.5 * np.sin(2 * math.pi * 5200 * t) * np.exp(-t / 0.011)
    x += 0.6 * np.sin(2 * math.pi * 330 * t) * np.exp(-t / 0.05)
    x += RNG.standard_normal(len(t)) * np.exp(-t / 0.002) * 0.25
    return fade(norm(x, -8.0), 0.5, 30)


def time_up():
    sec = 0.9
    t = t_axis(sec)
    freq = 52 + 70 * np.exp(-t / 0.08)
    thud = np.sin(2 * math.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.18)
    dull = bell(392.0, sec, decay=0.5, partials=[(1.0, 1.0, 1.0), (2.0, 0.4, 0.6), (3.0, 0.2, 0.4)]) * 0.55
    return fade(norm(thud + dull, -6.0), 1, 120)


def chime():
    sec = 2.6
    x = bell(1318.5, sec, decay=1.5) + 0.55 * bell(1976.0, sec, decay=1.2) + 0.3 * bell(2637.0, sec, decay=0.9)
    # slight stereo width from a short Haas delay
    left = x
    right = np.concatenate([np.zeros(int(0.011 * SR)), x])[: len(x)] * 0.92
    st = np.stack([left, right], axis=1)
    return fade_stereo(norm_stereo(st, -5.0), 1, 250)


def jingle(sec=0.7):
    """Sleigh-bell shake: a quick run of small bright metal hits."""
    buf = np.zeros(int(sec * SR))
    hits = [0.0, 0.045, 0.09, 0.14, 0.2, 0.26, 0.33, 0.41]
    for k, at in enumerate(hits):
        t = t_axis(0.22)
        hit = np.zeros_like(t)
        for f, a in [(4200, 1.0), (5330, 0.8), (6180, 0.6), (7420, 0.45), (8900, 0.3)]:
            f_j = f * (1 + 0.012 * RNG.standard_normal())
            hit += a * np.sin(2 * math.pi * f_j * t) * np.exp(-t / (0.035 + 0.01 * RNG.random()))
        place(buf, hit, at, gain=(0.55 + 0.45 * RNG.random()) * (1 - 0.06 * k))
    return buf


def reveal():
    sec = 3.2
    buf = np.zeros(int(sec * SR))
    # rising bell arpeggio C6 E6 G6 C7 over a warm G4 bed
    for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        place(buf, bell(f, 2.4, decay=1.3), 0.0 + i * 0.085, gain=0.7)
    place(buf, bell(392.0, 2.8, decay=1.9, partials=[(1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.25, 0.5)]), 0.0, gain=0.5)
    place(buf, jingle(), 0.18, gain=0.32)
    # air: soft high noise swell on the flash
    air = bandpass_noise(1.1, 3000, 9000, q=1.4, seed_offset=3)
    t = t_axis(1.1)
    air *= np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.25) / 0.3)
    place(buf, air, 0.0, gain=0.08 / (np.max(np.abs(air)) or 1))
    left = buf
    right = np.concatenate([np.zeros(int(0.013 * SR)), buf])[: len(buf)] * 0.94
    st = np.stack([left, right], axis=1)
    return fade_stereo(norm_stereo(st, -4.0), 1, 400)


def norm_stereo(x, peak_db):
    p = np.max(np.abs(x)) or 1.0
    return x * (10 ** (peak_db / 20) / p)


def fade_stereo(x, in_ms, out_ms):
    return np.stack([fade(x[:, 0], in_ms, out_ms), fade(x[:, 1], in_ms, out_ms)], axis=1)


def write_wav(path, data):
    data = np.clip(data, -1, 1)
    pcm = (data * 32767).astype("<i2")
    channels = 1 if pcm.ndim == 1 else pcm.shape[1]
    with wave.open(str(path), "wb") as w:
        w.setnchannels(channels)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "public" / "sfx"
    out.mkdir(parents=True, exist_ok=True)
    sounds = {
        "whoosh": whoosh(),
        "pop": pop(),
        "tick": tick(),
        "tick-urgent": tick_urgent(),
        "time-up": time_up(),
        "chime": chime(),
        "reveal": reveal(),
    }
    for name, data in sounds.items():
        write_wav(out / f"{name}.wav", data)
        print(f"{name}.wav  {len(data) / SR:.2f}s  peak {np.max(np.abs(data)):.2f}")


if __name__ == "__main__":
    main()
