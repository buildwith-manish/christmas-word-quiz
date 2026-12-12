#!/usr/bin/env python3
"""Original background music bed -> public/music/christmas-bed.mp3 (+ src/quiz/sound/musicBed.json).

Everything is synthesized here (no samples, no existing tune): celesta-style bell lead, harp arpeggios, a warm pad, a
soft bass and sleigh bells, through a small reverb. Two 2-minute halves (C major, then D major with a different form),
76 bpm, 76 bars = exactly 240.000 s, and the reverb tail is wrapped onto the start so the file loops without a seam.

Needs numpy, scipy and ffmpeg. Run: python3 scripts/synth_music.py
"""
import json
import pathlib
import subprocess

import numpy as np
from scipy import signal

SR = 44100
BPM = 76
BEAT = 60.0 / BPM
BAR = 4 * BEAT
ROOT = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(2026)

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name: str) -> int:
    n = NOTE[name[0]]
    rest = name[1:]
    if rest[0] in '#b':
        n += 1 if rest[0] == '#' else -1
        rest = rest[1:]
    return 12 * (int(rest) + 1) + n


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- instruments (each returns a mono array)
def env_adsr(n, a, d, s, r, sr=SR):
    e = np.ones(n)
    na, nd, nr = int(a * sr), int(d * sr), int(r * sr)
    na = max(na, 1)
    e[:na] = np.linspace(0, 1, na)
    if nd:
        e[na:na + nd] = np.linspace(1, s, nd)[: max(0, min(nd, n - na))]
        e[na + nd:] = s
    if nr:
        nr = min(nr, n)
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def bell(f, sec=2.2, vel=1.0):
    """Celesta / music-box: soft FM with an inharmonic ratio, short bright attack, pitch-scaled decay."""
    n = int(sec * SR)
    t = np.arange(n) / SR
    dec = np.clip(2.4 - f / 700.0, 0.7, 2.2)
    idx = 1.6 * np.exp(-t / 0.18)
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 3.5 * t))
    y += 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (dec * 0.4))
    y *= np.exp(-t / dec)
    y[:64] *= np.linspace(0, 1, 64)
    return y * vel


def pluck(f, sec=1.6, vel=1.0):
    """Harp-like: a few harmonics with faster decay for the upper ones."""
    n = int(sec * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, 7):
        y += (1.0 / k ** 1.1) * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 0.4)) * np.exp(-t / (0.9 / k ** 0.8))
    y[:48] *= np.linspace(0, 1, 48)
    return y * vel


def pad(f, sec, vel=1.0):
    """Warm pad: three slightly detuned voices, odd/even harmonics rolled off, slow attack and release."""
    n = int(sec * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for cents in (-7, 0, 6):
        ff = f * 2 ** (cents / 1200)
        for k in range(1, 7):
            y += (1.0 / k ** 1.6) * np.sin(2 * np.pi * ff * k * t + rng.uniform(0, 6.28))
    y *= 0.33 * env_adsr(n, 0.7, 0.3, 0.85, 1.1)
    return y * vel


def bass(f, sec, vel=1.0):
    n = int(sec * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.5)
    y *= env_adsr(n, 0.012, 0.25, 0.7, 0.35)
    return y * vel


_BELL_SOS = signal.butter(4, [5200, 10500], btype='band', fs=SR, output='sos')


def jingle(vel=1.0):
    """Tiny sleigh-bell shake: band-passed noise with a double hit."""
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    x = signal.sosfilt(_BELL_SOS, rng.standard_normal(n))
    e = np.exp(-t / 0.035) + 0.6 * np.exp(-np.clip(t - 0.045, 0, None) / 0.04) * (t > 0.045)
    return x * e * vel * 0.5


# ---------------------------------------------------------------- mixing helpers
class Stem:
    def __init__(self, total):
        self.l = np.zeros(total)
        self.r = np.zeros(total)

    def put(self, x, at_sec, gain=1.0, pan=0.0):
        i = int(round(at_sec * SR))
        if i >= len(self.l):
            return
        x = x[: len(self.l) - i]
        gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        self.l[i:i + len(x)] += x * gain * gl * 1.4142
        self.r[i:i + len(x)] += x * gain * gr * 1.4142


def reverb_ir(sec=2.6, damp=0.55):
    n = int(sec * SR)
    t = np.arange(n) / SR
    ir = []
    for _ in range(2):
        x = rng.standard_normal(n) * np.exp(-t / (sec / 5.5))
        sos = signal.butter(2, 5200 * damp * 2, btype='low', fs=SR, output='sos')
        x = signal.sosfilt(sos, x)
        x[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
        ir.append(x / np.sqrt((x ** 2).sum()))
    return ir


# ---------------------------------------------------------------- the composition
# chord -> (bass midi, pad voicing, arpeggio tones)
CH = {
    'C': (36, [48, 55, 60, 64], [60, 64, 67, 72]),
    'Am': (45, [57, 60, 64, 67], [57, 60, 64, 69]),
    'F': (41, [53, 57, 60, 64], [60, 65, 69, 72]),
    'G': (43, [55, 59, 62, 67], [59, 62, 67, 71]),
    'Em': (40, [52, 55, 59, 62], [59, 64, 67, 71]),
    'Dm': (38, [50, 53, 57, 60], [57, 62, 65, 69]),
}


def mel(text):
    """'G5:1,E5:.5,R:1' -> [(midi|None, beats)]"""
    out = []
    for tok in text.replace('\n', ' ').split(','):
        tok = tok.strip()
        if not tok:
            continue
        name, beats = tok.split(':')
        out.append((None if name == 'R' else midi(name), float(beats)))
    return out


# 8-bar phrases. Strong beats sit on chord tones; the rest are diatonic passing notes.
A1_CH = ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G']
A1_MEL = mel('G5:1,E5:.5,G5:.5,C6:2, A5:1.5,G5:.5,E5:2, F5:1,A5:1,C6:1,A5:1, B5:1.5,A5:.5,G5:2,'
             'C6:1,B5:.5,C6:.5,G5:2, E5:1,G5:1,B5:1,G5:1, A5:1,G5:.5,F5:.5,A5:1,C6:1, D6:1.5,B5:.5,G5:2')
A2_CH = ['C', 'Am', 'F', 'G', 'C', 'Em', ('F', 'G'), 'C']
A2_MEL = mel('G5:1,E5:.5,G5:.5,C6:2, A5:1.5,G5:.5,E5:2, F5:1,A5:1,C6:1,A5:1, B5:1.5,A5:.5,G5:2,'
             'E6:1,D6:.5,C6:.5,G5:2, E5:1,G5:1,B5:1,D6:1, A5:1,C6:1,B5:1,D6:1, C6:3,R:1')
B_CH = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'G']
B_MEL = mel('C6:1.5,B5:.5,A5:2, C6:1.5,A5:.5,F5:2, E5:1,G5:1,C6:2, B5:1,D6:1,B5:1,G5:1,'
            'A5:1,C6:1,E6:2, C6:1,A5:1,F5:1,A5:1, A5:1,F5:1,A5:1,C6:1, D6:2,B5:1,G5:1')


def render_half(stem_lead, stem_arp, stem_pad, stem_bass, stem_bells, t0, shift, form, dens):
    """Lay out one 38-bar half starting at t0 seconds, transposed by `shift` semitones."""
    bar = 0

    def at(b):
        return t0 + b * BAR

    def chords(ch, b0, arp=True, padv=True, bassv=True, arp_gain=1.0):
        for i, c in enumerate(ch):
            parts = c if isinstance(c, tuple) else (c,)
            for j, name in enumerate(parts):
                b_root, padn, arpn = CH[name]
                start = at(b0 + i) + j * (BAR / len(parts))
                dur = BAR / len(parts)
                if padv:
                    for k, m in enumerate(padn):
                        stem_pad.put(pad(hz(m + shift), dur + 0.6, 0.5), start, 0.55, pan=-0.4 + 0.27 * k)
                if bassv:
                    stem_bass.put(bass(hz(b_root + shift), dur * 0.95), start, 0.9)
                    if len(parts) == 1:
                        stem_bass.put(bass(hz(b_root + 7 + shift), BEAT * 1.6), start + 2 * BEAT, 0.45)
                if arp:
                    pat = [0, 1, 2, 3, 2, 1, 2, 1]
                    for s in range(int(round(dur / (BEAT / 2)))):
                        m = arpn[pat[s % 8]] + shift
                        a = 0.5 + 0.2 * (s % 2 == 0)
                        stem_arp.put(pluck(hz(m), 1.5, 1.0), start + s * BEAT / 2, 0.38 * dens * arp_gain * a, pan=-0.3 + 0.12 * (s % 5))

    def melody(m, b0, octave=0, gain=1.0):
        t = at(b0)
        for note, beats in m:
            if note is not None:
                f = hz(note + shift + 12 * octave)
                stem_lead.put(bell(f, 2.4), t, 0.55 * gain, pan=0.1)
                # a soft quiet echo a dotted-eighth later: classic shimmer
                stem_lead.put(bell(f, 1.6, 0.35), t + BEAT * 0.75, 0.3 * gain, pan=-0.35)
            t += beats * BEAT

    def shaker(b0, nbars, gain=1.0):
        for b in range(b0 * 8, (b0 + nbars) * 8):
            tt = t0 + b * BEAT / 2
            if b % 2 == 1:
                stem_bells.put(jingle(0.35 * gain), tt, 1.0, pan=0.5 if (b // 2) % 2 else -0.5)
            elif b % 8 == 0:
                stem_bells.put(jingle(0.55 * gain), tt, 1.0, pan=0.0)

    # intro: bell arpeggio over C Am F G, pad fades in
    chords(['C', 'Am', 'F', 'G'], 0, arp=True, padv=True, bassv=False, arp_gain=1.2)
    for i, c in enumerate(['C', 'Am', 'F', 'G']):
        for k, m in enumerate(CH[c][2]):
            stem_lead.put(bell(hz(m + 12 + shift), 2.2, 0.6), at(i) + k * BEAT, 0.3, pan=-0.4 + 0.27 * k)
    bar = 4
    for name in form:
        if name == 'A1':
            chords(A1_CH, bar); melody(A1_MEL, bar); shaker(bar, 8, 0.8)
        elif name == 'A2':
            chords(A2_CH, bar); melody(A2_MEL, bar, gain=1.0); shaker(bar, 8, 1.0)
        elif name == 'B':
            chords(B_CH, bar, arp_gain=1.15); melody(B_MEL, bar, gain=1.0); shaker(bar, 8, 1.1)
        elif name == 'A3':  # last pass: octave doubling for lift
            chords(A1_CH, bar, arp_gain=1.1); melody(A1_MEL, bar); melody(A1_MEL, bar, octave=1, gain=0.35); shaker(bar, 8, 1.0)
        bar += 8
    # tail: two soft bars on the tonic (the 38th bar) so the half closes warmly
    chords(['C', 'C'], bar - 0, arp=True, padv=True, bassv=True, arp_gain=0.7)
    stem_lead.put(bell(hz(72 + shift), 3.5, 0.8), at(bar), 0.4, pan=0.0)
    stem_lead.put(bell(hz(79 + shift), 3.5, 0.6), at(bar) + BEAT * 0.5, 0.3, pan=0.3)
    return bar + 2


def main():
    half_bars = 38
    total_sec = 2 * half_bars * BAR  # 76 bars at 76 bpm = 240.000 s
    assert abs(total_sec - 240.0) < 1e-6, total_sec
    n_total = int(round(total_sec * SR))
    tail = int(5.0 * SR)
    stems = {k: Stem(n_total + tail) for k in ('lead', 'arp', 'pad', 'bass', 'bells')}
    s = stems
    used1 = render_half(s['lead'], s['arp'], s['pad'], s['bass'], s['bells'], 0.0, 0, ['A1', 'A2', 'B', 'A3'], 1.0)
    # second half: D major, different order (B early), a little busier
    used2 = render_half(s['lead'], s['arp'], s['pad'], s['bass'], s['bells'], half_bars * BAR, 2, ['A1', 'B', 'A2', 'A3'], 1.1)
    assert used1 == half_bars and used2 == half_bars, (used1, used2)

    gains = {'lead': 1.0, 'arp': 0.85, 'pad': 0.5, 'bass': 0.5, 'bells': 0.55}
    dry_l = sum(s[k].l * gains[k] for k in s)
    dry_r = sum(s[k].r * gains[k] for k in s)
    ir_l, ir_r = reverb_ir()
    wet_l = signal.fftconvolve(dry_l, ir_l)[: len(dry_l)]
    wet_r = signal.fftconvolve(dry_r, ir_r)[: len(dry_r)]
    L = dry_l * 0.72 + wet_l * 0.55
    R = dry_r * 0.72 + wet_r * 0.55

    # wrap the tail onto the start so the loop is seamless
    for ch in (L, R):
        ch[:tail] += ch[n_total:n_total + tail]
    L, R = L[:n_total], R[:n_total]
    # tame the lows / harsh highs a little
    hp = signal.butter(2, 70, 'high', fs=SR, output='sos')
    lp = signal.butter(2, 11500, 'low', fs=SR, output='sos')
    L, R = (signal.sosfilt(lp, signal.sosfilt(hp, c)) for c in (L, R))
    # soft limiter, then peak-normalise
    peak = max(np.abs(L).max(), np.abs(R).max())
    L, R = L / peak, R / peak
    L, R = np.tanh(1.5 * L) / np.tanh(1.5), np.tanh(1.5 * R) / np.tanh(1.5)
    L, R = L * 0.89, R * 0.89

    pcm = (np.stack([L, R], 1) * 32767).astype('<i2')
    out_dir = ROOT / 'public' / 'music'
    out_dir.mkdir(parents=True, exist_ok=True)
    wav = out_dir / '_bed.wav'
    import wave
    with wave.open(str(wav), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    mp3 = out_dir / 'christmas-bed.mp3'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(wav), '-af', 'loudnorm=I=-20:TP=-2:LRA=7', '-ar', '44100',
                    '-c:a', 'libmp3lame', '-q:a', '2', str(mp3)], check=True)
    wav.unlink()
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)],
                               capture_output=True, text=True, check=True).stdout)
    meta = ROOT / 'src' / 'quiz' / 'sound' / 'musicBed.json'
    meta.write_text(json.dumps({'file': 'music/christmas-bed.mp3', 'sec': 240.0, 'note': 'written by scripts/synth_music.py'}, indent=2) + '\n')
    print(f'{mp3} {dur:.3f}s (mp3 incl. encoder padding) -> musicBed.json sec=240.0')


if __name__ == '__main__':
    main()
