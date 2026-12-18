import React from 'react';
import {mulberry32} from './motion';

const COLORS = ['#f2c35a', '#ffe7a8', '#fff1d6', '#e8566f', '#9ad6b0'];
const N = 36;
const PARTS = (() => {
  const r = mulberry32(2026);
  return Array.from({length: N}, (_, i) => {
    const a = r() * Math.PI * 2;
    return {
      a,
      speed: 380 + r() * 520,
      size: 8 + r() * 14,
      rot: r() * 360,
      spin: (r() - 0.5) * 540,
      col: COLORS[i % COLORS.length],
      kind: i % 3,
      life: 1.3 + r() * 0.7,
    };
  });
})();

const sparkle = (s: number) => `M0 ${-s} Q${s * 0.16} ${-s * 0.16} ${s} 0 Q${s * 0.16} ${s * 0.16} 0 ${s} Q${-s * 0.16} ${s * 0.16} ${-s} 0 Q${-s * 0.16} ${-s * 0.16} 0 ${-s}Z`;

/** A small sparkle burst: drag + gentle gravity, fades out. Pure function of `tau` (seconds since the burst). */
export const Confetti: React.FC<{x: number; y: number; tau: number; width: number; height: number; scale?: number}> = ({x, y, tau, width, height, scale = 1}) => {
  if (tau < 0 || tau > 2.2) return null;
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {PARTS.map((p, i) => {
        if (tau > p.life) return null;
        const drag = 3.2;
        const d = (1 - Math.exp(-drag * tau)) / drag;
        const px = x + Math.cos(p.a) * p.speed * d * scale;
        const py = y + Math.sin(p.a) * p.speed * d * 0.8 * scale + 0.5 * 520 * tau * tau * scale;
        const fade = 1 - Math.pow(tau / p.life, 2);
        const s = p.size * scale * (0.6 + 0.4 * fade);
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${p.rot + p.spin * tau})`} opacity={fade}>
            {p.kind === 0 ? <path d={sparkle(s)} fill={p.col} /> : p.kind === 1 ? <circle r={s * 0.4} fill={p.col} /> : <rect x={-s * 0.3} y={-s * 0.5} width={s * 0.6} height={s} rx={s * 0.15} fill={p.col} />}
          </g>
        );
      })}
    </svg>
  );
};
