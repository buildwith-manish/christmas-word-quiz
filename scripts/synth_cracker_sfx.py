#!/usr/bin/env python3
"""Synthesizes the two Christmas-cracker sounds for the Would You Rather video (no samples, original):
  public/sfx/cracker-strain.wav  3.4 s of a ribbon creaking tighter, rising to its peak at the very end
  public/sfx/cracker-bang.wav    1.2 s: a sharp crack, a low thump, then a crackle of confetti
Run from the repo root: python3 scripts/synth_cracker_sfx.py
"""
import wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def save(path, x):
    x = x / max(1e-9, np.max(np.abs(x))) * 0.88
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


def lowpass(x, a):
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def bang():
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    hp = noise - lowpass(noise, 0.08)
    crack = hp * np.exp(-t / 0.012)
    body = lowpass(noise, 0.25) * np.exp(-t / 0.07) * 0.8
    f = 45 + 95 * np.exp(-t / 0.05)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13) * 0.9
    tail = np.zeros(n)
    for _ in range(140):
        at = int((0.05 + rng.random() ** 1.6 * 0.9) * SR)
        ln = int(0.004 * SR)
        if at + ln < n:
            tail[at:at + ln] += (rng.standard_normal(ln) * np.hanning(ln)) * (0.10 + rng.random() * 0.18)
    tail = (tail - lowpass(tail, 0.1)) * 1.0
    x = crack * 1.0 + body + thump + tail
    x[:48] *= np.linspace(0, 1, 48)
    return x


def strain():
    dur = 3.4
    n = int(dur * SR)
    t = np.arange(n) / SR
    k = t / dur
    f = 150 * (1 + 3.3 * k ** 2) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    grit = lowpass(rng.standard_normal(n), 0.2) * (0.3 + 0.7 * k)
    amp = (k ** 2.2) * (1 + 0.35 * k * np.sin(2 * np.pi * 13 * t))
    x = (tone * 0.5 + grit * 0.6) * amp
    x[-960:] *= np.linspace(1, 0, 960)
    return x


if __name__ == '__main__':
    save('public/sfx/cracker-bang.wav', bang())
    save('public/sfx/cracker-strain.wav', strain())
    print('wrote public/sfx/cracker-bang.wav and cracker-strain.wav')
