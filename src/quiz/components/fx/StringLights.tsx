import React from 'react';
import {iosSpring, SPRING} from '../../../kit/motion';
import {layoutOf, type QuizTheme} from '../../theme';
import {clamp01} from './rand';

export interface StringLightsProps {
  theme: QuizTheme;
  /** Scene clock, seconds. */
  t: number;
  /** Second the string drops in from above. */
  enterAt?: number;
  /** Second a bright pulse starts to run left to right along the string. Omit for no pulse. */
  sweepAt?: number;
  sweepSec?: number;
  opacity?: number;
}

const SWAGS = 6;
const BULBS_PER_SWAG = 5;
const ANCHOR_Y = -8;
const SAG = 20;

/** One swag of wire is a quadratic curve; this is the point at `u` (0..1) along it. */
const swagPoint = (x0: number, x1: number, u: number): {x: number; y: number} => {
  const mx = (x0 + x1) / 2;
  const cy = ANCHOR_Y + 2 * SAG;
  const k = 1 - u;
  return {x: k * k * x0 + 2 * k * u * mx + u * u * x1, y: k * k * ANCHOR_Y + 2 * k * u * cy + u * u * ANCHOR_Y};
};

/**
 * A string of festive lights across the top edge. The bulbs twinkle slowly; a pulse of light can run along the string
 * (the reveal uses it). It stays above the HUD row. Pure in `t`.
 */
export const StringLights: React.FC<StringLightsProps> = ({theme, t, enterAt = 0.1, sweepAt, sweepSec = 1.1, opacity = 1}) => {
  const {w, h} = layoutOf(theme).frame;
  const {color} = theme.quiz;
  const palette = [color.red, color.gold, color.green, '#FFF3D6'];
  const enter = iosSpring(t - enterAt, SPRING.SMOOTH, {bounce: 0.1});
  const front = sweepAt === undefined ? null : clamp01((t - sweepAt) / sweepSec) * (w + 320) - 160;
  const sweepAlive = sweepAt !== undefined && t >= sweepAt && t <= sweepAt + sweepSec + 0.9;

  const wire: string[] = [];
  const bulbs: {x: number; y: number; fill: string; light: number}[] = [];
  for (let s = 0; s < SWAGS; s++) {
    const x0 = (s * w) / SWAGS;
    const x1 = ((s + 1) * w) / SWAGS;
    wire.push(`${s === 0 ? 'M' : 'L'} ${x0.toFixed(2)} ${ANCHOR_Y} Q ${((x0 + x1) / 2).toFixed(2)} ${ANCHOR_Y + 2 * SAG} ${x1.toFixed(2)} ${ANCHOR_Y}`);
    for (let k = 0; k < BULBS_PER_SWAG; k++) {
      const idx = s * BULBS_PER_SWAG + k;
      const p = swagPoint(x0, x1, (k + 0.5) / BULBS_PER_SWAG);
      const twinkle = 0.62 + 0.2 * Math.sin(2 * Math.PI * 0.42 * t + idx * 1.7);
      const boost = sweepAlive && front !== null ? Math.exp(-Math.pow((p.x - front) / 120, 2)) : 0;
      bulbs.push({x: p.x, y: p.y, fill: palette[idx % palette.length], light: clamp01(twinkle + boost)});
    }
  }

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity, transform: `translateY(${-(1 - enter) * 44}px)`}}>
      <defs>
        {palette.map((c, i) => (
          <radialGradient id={`bulb-glow-${i}`} key={i}>
            <stop offset="0%" stopColor={c} stopOpacity="0.9" />
            <stop offset="100%" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <path d={wire.join(' ')} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={1.4} strokeLinecap="round" />
      {bulbs.map((b, i) => {
        const ci = i % palette.length;
        return (
          <g key={i} transform={`translate(${b.x.toFixed(2)} ${(b.y + 4).toFixed(2)})`}>
            <circle r={9 + 9 * b.light} fill={`url(#bulb-glow-${ci})`} opacity={0.22 + 0.6 * b.light} />
            <rect x={-1.6} y={-5} width={3.2} height={3} rx={0.8} fill="rgba(255,255,255,0.22)" />
            <ellipse cx={0} cy={0.5} rx={3} ry={4.3} fill={b.fill} opacity={0.4 + 0.6 * b.light} />
            <ellipse cx={-0.9} cy={-0.8} rx={0.9} ry={1.5} fill="#FFFFFF" opacity={0.35 * b.light} />
          </g>
        );
      })}
    </svg>
  );
};
