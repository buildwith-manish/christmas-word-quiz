import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {glassPanel, layoutOf, ref, textStyle, type QuizTheme} from '../../theme';
import {equalParts, ringFills} from './scoreMath';
import {secondsAt} from './shared';

export interface ScoreHudProps {
  theme: QuizTheme;
  frame: number;
  score: number;
  total: number;
  /** Previous score, to tween from (starts at `at`, seconds). */
  from?: number;
  at?: number;
  /** Items per ring; default: `total` split equally across the rings. */
  ringTotals?: readonly number[];
  /** Ring colours, outermost first. Default: the theme's level accents. */
  ringColors?: readonly string[];
  side?: 'left' | 'right';
  scale?: number;
}

const RING_W = 6;
const SIZE = 70;

/** "n / total" counter in a top corner with activity rings. The scene decides what the numbers mean. */
export const ScoreHud: React.FC<ScoreHudProps> = ({theme, frame, score, total, from, at = 0, ringTotals, ringColors, side = 'right', scale = 1}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const L = layoutOf(theme);
  const t = secondsAt(theme, frame);
  const shown = from !== undefined ? from + (score - from) * iosSpring(t - at, SPRING.SNAPPY) : score;
  const colors = ringColors ?? theme.quiz.levels.map((l) => l.accent);
  const count = ringTotals?.length ?? Math.min(3, colors.length);
  const fills = ringFills(shown, ringTotals ?? equalParts(total, count));
  const rings = fills.map((f, i) => {
    const rad = SIZE / 2 - RING_W / 2 - i * (RING_W + 2);
    const c = 2 * Math.PI * rad;
    const col = colors[i % colors.length];
    return (
      <g key={i} transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={rad} fill="none" stroke={col} strokeOpacity={0.22} strokeWidth={RING_W} />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={rad} fill="none" stroke={col} strokeWidth={RING_W} strokeLinecap="round" strokeDasharray={`${c * f} ${c}`} />
      </g>
    );
  });
  const {color, radius} = theme.quiz;
  return (
    <div
      style={{
        position: 'absolute',
        ...(side === 'left' ? {left: r(L.safeX)} : {right: r(L.safeX)}),
        top: r(L.content.top),
        transform: `scale(${scale})`,
        transformOrigin: side === 'left' ? 'top left' : 'top right',
        display: 'flex',
        alignItems: 'center',
        gap: r(15),
        padding: `${r(10)}px ${r(20)}px ${r(10)}px ${r(11)}px`,
        ...glassPanel(theme, radius.xl, {depth: 0.4}),
      }}
    >
      <svg width={r(SIZE)} height={r(SIZE)} viewBox={`0 0 ${SIZE} ${SIZE}`}>{rings}</svg>
      <div style={{...textStyle(theme, 'counter', {scale: 1.125}), whiteSpace: 'nowrap'}}>
        {Math.round(shown)}
        <span style={{color: color.text.secondary}}> / {total}</span>
      </div>
    </div>
  );
};
