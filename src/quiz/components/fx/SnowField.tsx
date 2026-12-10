import React from 'react';
import {layoutOf, type QuizTheme} from '../../theme';
import {lerp, mulberry32} from './rand';

export interface SnowLayer {
  count: number;
  /** Flake radius range, reference units. */
  size: readonly [number, number];
  /** Fall speed range, reference units per second. */
  speed: readonly [number, number];
  opacity: readonly [number, number];
  /** Side-to-side sway, reference units. */
  sway: number;
}

/** Small, slow, faint flakes: they sit behind the scene and read as depth. */
export const FAR_SNOW: readonly SnowLayer[] = [
  {count: 64, size: [1.1, 2.2], speed: [12, 22], opacity: [0.22, 0.5], sway: 9},
  {count: 30, size: [2.2, 3.8], speed: [24, 40], opacity: [0.35, 0.65], sway: 16},
];

/** A few big soft flakes that drift across the front of the scene. */
export const NEAR_SNOW: readonly SnowLayer[] = [{count: 9, size: [5, 8.5], speed: [52, 84], opacity: [0.28, 0.5], sway: 28}];

export interface SnowFieldProps {
  theme: QuizTheme;
  /** Scene clock, seconds. */
  t: number;
  layers?: readonly SnowLayer[];
  seed?: number;
  /** Sideways wind, reference units per second. */
  wind?: number;
  opacity?: number;
}

/**
 * Falling snow drawn in one SVG. Every flake is a pure function of `t` and the seed (no Math.random), so any frame can
 * be rendered on its own and a still equals the video.
 */
export const SnowField: React.FC<SnowFieldProps> = ({theme, t, layers = FAR_SNOW, seed = 11, wind = 5, opacity = 1}) => {
  const {w, h} = layoutOf(theme).frame;
  const flakes = React.useMemo(() => {
    const out: {x0: number; y0: number; r: number; speed: number; alpha: number; phase: number; sway: number; span: number}[] = [];
    layers.forEach((layer, li) => {
      const rnd = mulberry32(seed * 1000 + li * 97);
      for (let i = 0; i < layer.count; i++) {
        const r = lerp(layer.size[0], layer.size[1], rnd());
        out.push({
          x0: rnd() * w,
          y0: rnd() * (h + 4 * r),
          r,
          speed: lerp(layer.speed[0], layer.speed[1], rnd()),
          alpha: lerp(layer.opacity[0], layer.opacity[1], rnd()),
          phase: rnd() * Math.PI * 2,
          sway: layer.sway * (0.6 + 0.8 * rnd()),
          span: h + 4 * r,
        });
      }
    });
    return out;
  }, [layers, seed, w, h]);

  const gradId = `snow-${seed}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity}}>
      <defs>
        <radialGradient id={gradId}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      {flakes.map((f, i) => {
        const y = ((f.y0 + f.speed * t) % f.span) - 2 * f.r;
        const x = (((f.x0 + wind * t + f.sway * Math.sin(t * 0.6 + f.phase)) % w) + w) % w;
        return <circle key={i} cx={x} cy={y} r={f.r} fill={`url(#${gradId})`} opacity={f.alpha} />;
      })}
    </svg>
  );
};
