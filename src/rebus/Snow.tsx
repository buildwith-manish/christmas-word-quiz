import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {mulberry32} from './motion';

interface Layer {
  count: number;
  size: [number, number];
  speed: [number, number];
  alpha: [number, number];
  sway: number;
  seed: number;
  soft: boolean;
}

/** Three parallax layers: far = tiny and slow, mid, near = big soft flakes that drift faster. */
const LAYERS: Layer[] = [
  {count: 80, size: [1.2, 2.4], speed: [18, 30], alpha: [0.25, 0.5], sway: 10, seed: 3, soft: false},
  {count: 44, size: [2.6, 4.6], speed: [38, 62], alpha: [0.4, 0.7], sway: 22, seed: 5, soft: false},
  {count: 12, size: [8, 15], speed: [80, 130], alpha: [0.18, 0.34], sway: 46, seed: 9, soft: true},
];

const FLAKES = LAYERS.map((L) => {
  const r = mulberry32(L.seed);
  return Array.from({length: L.count}, () => ({
    x: r(),
    y: r(),
    s: L.size[0] + r() * (L.size[1] - L.size[0]),
    v: L.speed[0] + r() * (L.speed[1] - L.speed[0]),
    a: L.alpha[0] + r() * (L.alpha[1] - L.alpha[0]),
    ph: r() * 6.28,
    f: 0.25 + r() * 0.45,
  }));
});

/** Slow snowfall. Every flake is a pure function of time, so any frame renders on its own. */
export const Snow: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const k = Math.max(width, height) / 1920;
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="rb-soft-flake">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {LAYERS.map((L, li) =>
        FLAKES[li].map((f, i) => {
          const r = f.s * k;
          const span = height + r * 4;
          const y = ((f.y * span + f.v * k * t) % span) - r * 2;
          const x = f.x * width + Math.sin(t * f.f + f.ph) * L.sway * k + t * 6 * (li + 1) * 0.5;
          const xw = ((x % (width + 40)) + width + 40) % (width + 40) - 20;
          return L.soft ? (
            <circle key={`${li}-${i}`} cx={xw} cy={y} r={r * 1.6} fill="url(#rb-soft-flake)" opacity={f.a} />
          ) : (
            <circle key={`${li}-${i}`} cx={xw} cy={y} r={r} fill="#fff" opacity={f.a} />
          );
        }),
      )}
    </svg>
  );
};
