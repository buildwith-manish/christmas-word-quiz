import React from 'react';
import {iosEase} from '../../../kit/motion';
import {ref, textStyle, type QuizTheme} from '../../theme';
import {pointsPillMath} from './scoreMath';
import {clamp01, popSpring, secondsAt} from './shared';

export interface PointsPillProps {
  theme: QuizTheme;
  frame: number;
  /** Start second of each slot. The pill drops at each one. */
  starts: readonly number[];
  /** Second where the last slot ends. */
  end: number;
  /** Number shown at each slot. Default counts down from `starts.length`. */
  values?: readonly number[];
  /** Colour of the number, pips and progress line. Default: primary text. */
  accent?: string;
  /** Colour on the last slot. Default: the theme's alert colour. */
  lastAccent?: string;
  width?: number;
  height?: number;
  /** Seconds between pulses on the last slot. */
  pulsePeriod?: number;
}

/** Dynamic-island morph on every drop: swells over GROW seconds, then the pop spring settles it with a small overshoot. */
export const PILL_MORPH = {growSec: 0.1, wide: 0.14, tall: 0.1, settleSec: 0.4} as const;

/** Dynamic-island-style pill: number swap, drop motion, pips and a progress line over the slot. */
export const PointsPill: React.FC<PointsPillProps> = ({theme, frame, starts, end, values, accent: accentProp, lastAccent, width = 200, height = 72, pulsePeriod = 1}) => {
  const t = secondsAt(theme, frame);
  const m = pointsPillMath(t, starts, end, pulsePeriod, PILL_MORPH.growSec + PILL_MORPH.settleSec);
  if (!m.live) return null;
  const k = (n: number) => ref(theme.canvas, n);
  const {color} = theme.quiz;
  const w = k(width);
  const h = k(height);
  const accent = m.last ? lastAccent ?? color.alert : accentProp ?? color.text.primary;
  const now = values?.[m.idx] ?? m.n - m.idx;
  const before = m.idx > 0 ? values?.[m.idx - 1] ?? m.n - m.idx + 1 : undefined;
  const startT = starts[m.idx];
  const q = popSpring(t - startT);
  const swap = clamp01(q);
  const grow = m.idx > 0 ? iosEase(clamp01((t - startT) / PILL_MORPH.growSec)) : 0;
  const settle = m.idx > 0 ? popSpring(t - (startT + PILL_MORPH.growSec)) : 1;
  const swell = grow * (1 - settle);
  const enter = m.idx === 0 ? 0.7 + 0.3 * q : 1;
  const pulseScale = 1 + 0.06 * m.pulse;
  const sx = enter * (1 + PILL_MORPH.wide * swell) * pulseScale;
  const sy = enter * (1 + PILL_MORPH.tall * swell) * pulseScale;
  const rise = h * 0.7;
  const digit: React.CSSProperties = {
    ...textStyle(theme, 'counter', {color: accent}),
    fontSize: Math.min(textStyle(theme, 'counter').fontSize as number * 1.4, h * 0.62),
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
  return (
    <div style={{position: 'relative', width: w, height: h, flex: 'none'}}>
      <div
        style={{
          boxSizing: 'border-box',
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: w * sx,
          height: h * sy,
          transform: 'translate(-50%, -50%)',
          borderRadius: (h * sy) / 2,
          background: color.black,
          border: `${k(1)}px solid ${color.hairline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: `0 ${h * 0.36}px`,
          opacity: m.idx === 0 ? clamp01(swap * 2) : 1,
          overflow: 'hidden',
        }}
      >
        <div style={{display: 'flex', gap: k(6), alignItems: 'center'}}>
          {starts.map((_, i) => (
            <div key={i} style={{width: k(10), height: k(10), borderRadius: '50%', background: i <= m.idx ? accent : color.fillStrong}} />
          ))}
        </div>
        <div style={{position: 'relative', width: h * 0.8, height: h, flex: 'none'}}>
          {before !== undefined && swap < 1 && <div style={{...digit, transform: `translateY(${-swap * rise}px)`, opacity: 1 - swap}}>{before}</div>}
          <div style={{...digit, transform: `translateY(${m.idx > 0 ? (1 - swap) * rise : 0}px)`, opacity: m.idx > 0 ? swap : 1}}>{now}</div>
        </div>
        <div style={{position: 'absolute', left: h * 0.36, right: h * 0.36, bottom: k(8), height: k(4), borderRadius: k(2), background: color.fillStrong}}>
          <div style={{width: `${m.fill * 100}%`, height: '100%', borderRadius: k(2), background: accent}} />
        </div>
      </div>
    </div>
  );
};
