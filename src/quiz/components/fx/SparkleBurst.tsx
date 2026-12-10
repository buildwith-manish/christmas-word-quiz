import React from 'react';
import {iosEase} from '../../../kit/motion';
import {layoutOf, type QuizTheme} from '../../theme';
import {SPARKLE_PATH, clamp01, easeOutCubic, lerp, mulberry32} from './rand';

export interface SparkleBurstProps {
  theme: QuizTheme;
  /** Scene clock, seconds. */
  t: number;
  /** Second the burst starts. */
  at: number;
  /** Where it starts, reference units on the 1280 x 720 frame. */
  origin: {x: number; y: number};
  count?: number;
  seed?: number;
  /** Sparkle colours. Default: the theme's gold, white and a little red and green. */
  colors?: readonly string[];
  /** Distance range the sparkles travel, reference units. */
  reach?: readonly [number, number];
  lifeSec?: number;
}

export interface Sparkle {
  x: number;
  y: number;
  size: number;
  rotation: number;
  opacity: number;
  color: string;
  dot: boolean;
}

/** State of every sparkle at second `t`. Pure: exported so a test can check that the same inputs give the same frame. */
export const sparkleStates = (t: number, at: number, origin: {x: number; y: number}, count: number, seed: number, colors: readonly string[], reach: readonly [number, number], lifeSec: number): Sparkle[] => {
  const rnd = mulberry32(seed);
  const out: Sparkle[] = [];
  for (let i = 0; i < count; i++) {
    // a mostly upward fan, with some falling back
    const angle = -Math.PI / 2 + (rnd() - 0.5) * Math.PI * 1.7;
    const dist = lerp(reach[0], reach[1], Math.pow(rnd(), 0.7));
    const delay = rnd() * 0.2;
    const life = lifeSec * (0.7 + 0.5 * rnd());
    const size = lerp(9, 24, Math.pow(rnd(), 2));
    const spin = rnd() * 90;
    const color = colors[Math.floor(rnd() * colors.length)];
    const dot = rnd() < 0.3;
    const age = t - at - delay;
    if (age < 0 || age > life) continue;
    const u = age / life;
    const travel = easeOutCubic(Math.min(1, u * 1.35));
    const pop = u < 0.22 ? iosEase(u / 0.22) : 1 - Math.pow((u - 0.22) / 0.78, 1.4);
    out.push({
      x: origin.x + Math.cos(angle) * dist * travel,
      y: origin.y + Math.sin(angle) * dist * travel + 70 * u * u,
      size: size * clamp01(pop),
      rotation: spin + 140 * u,
      opacity: 1 - u * u,
      color,
      dot,
    });
  }
  return out;
};

/** A burst of gold, white, red and green sparkles. Pure in `t` and `seed`. */
export const SparkleBurst: React.FC<SparkleBurstProps> = ({theme, t, at, origin, count = 28, seed = 7, colors, reach = [90, 300], lifeSec = 1.3}) => {
  const {w, h} = layoutOf(theme).frame;
  const {color} = theme.quiz;
  const palette = colors ?? [color.gold, color.gold, '#FFFFFF', '#FFF3D6', color.red, color.green];
  if (t < at || t > at + lifeSec * 1.2 + 0.25) return null;
  const sparkles = sparkleStates(t, at, origin, count, seed, palette, reach, lifeSec);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      {sparkles.map((s, i) =>
        s.dot ? (
          <circle key={i} cx={s.x} cy={s.y} r={s.size / 5} fill={s.color} opacity={s.opacity} />
        ) : (
          <g key={i} transform={`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.rotation.toFixed(1)}) scale(${(s.size / 24).toFixed(3)})`} opacity={s.opacity}>
            <g transform="scale(1.9)">
              <path d={SPARKLE_PATH} transform="translate(-12 -12)" fill={s.color} opacity={0.22} />
            </g>
            <path d={SPARKLE_PATH} transform="translate(-12 -12)" fill={s.color} />
          </g>
        ),
      )}
    </svg>
  );
};
