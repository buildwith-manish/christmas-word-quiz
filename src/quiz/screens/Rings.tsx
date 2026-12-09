import React from 'react';
import {iosEase} from '../../kit/motion';
import {levelStyle, ref, type QuizTheme} from '../theme';
import {clamp01} from './shared';

/** One level's progress: which level (for colour), how many done, how many it has. */
export type ScoreLevel = {level: string | number; name?: string; done: number; total: number};

export type RingsProps = {
  theme: QuizTheme;
  /** Seconds since the rings started to fill. */
  t: number;
  levels: ScoreLevel[];
  /** Seconds one ring takes to fill, and the delay between rings. */
  fillSec?: number;
  staggerSec?: number;
  /** Box size, reference units. */
  size?: number;
};

/** Concentric activity rings, outermost first. Pure function of `t`. Colours from each level's accent. */
export const Rings: React.FC<RingsProps> = ({theme, t, levels, fillSec = 0.9, staggerSec = 0.18, size = 300}) => {
  const n = Math.max(1, levels.length);
  const stroke = Math.min(26, (size / 2 - 16) / (1.35 * n));
  const gap = stroke * 1.3;
  const outer = size / 2 - stroke / 2 - 4;
  const c = size / 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={ref(theme.canvas, size)} height={ref(theme.canvas, size)} style={{flex: 'none', display: 'block'}}>
      {levels.map((l, i) => {
        const r = outer - i * gap;
        if (r <= stroke) return null;
        const p = iosEase(clamp01((t - i * staggerSec) / fillSec));
        const fill = (l.total > 0 ? clamp01(l.done / l.total) : 0) * p;
        const circ = 2 * Math.PI * r;
        return (
          <g key={`${l.level}-${i}`} transform={`rotate(-90 ${c} ${c})`}>
            <circle cx={c} cy={c} r={r} fill="none" stroke={theme.quiz.color.fillStrong} strokeWidth={stroke} />
            {fill > 0 ? (
              <circle cx={c} cy={c} r={r} fill="none" stroke={levelStyle(theme, l.level).accent} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - fill)} />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

/** Whole number counted up from 0 to `to` as `t` runs 0..`sec` (eased). */
export const countUp = (t: number, sec: number, to: number): number => Math.round(to * iosEase(clamp01(t / Math.max(1e-6, sec))));
