import React from 'react';
import {SPRING, iosSpring, staggerDelay} from '../../../kit/motion';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';
import {secondsAt} from './shared';

export interface LivesPillProps {
  theme: QuizTheme;
  frame: number;
  /** Number of hearts drawn. From the episode file. */
  count: number;
  /** Label text, e.g. "3 HEARTS" or "BONUS". From the episode file. */
  label: string;
  /** Seconds of the one-time spring-in. Omit for a settled, non-animated pill. */
  at?: number;
  /** Position from the frame's left/top edge, reference units. Default: the safe corner. */
  left?: number;
  top?: number;
  /** Smaller pill (44 high) for round screens. */
  compact?: boolean;
  /** Level accent tint. */
  accent?: string;
  /** Heart colour. Default: the theme's red. */
  heartColor?: string;
}

const Heart: React.FC<{size: number; fill: string}> = ({size, fill}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{display: 'block', overflow: 'visible'}}>
    <path d="M20 35 C5 25 4 12 11.5 9.5 C16 8 19 11 20 14 C21 11 24 8 28.5 9.5 C36 12 35 25 20 35 Z" fill={fill} />
  </svg>
);

/** Frosted pill with drawn hearts and a label. It springs in once, then never moves or changes. Our own drawn hearts. */
export const LivesPill: React.FC<LivesPillProps> = ({theme, frame, count, label, at, left, top, compact = false, accent, heartColor}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const t = secondsAt(theme, frame);
  const k = compact ? 0.69 : 1;
  const animate = at !== undefined;
  const pill = animate ? Math.min(1, iosSpring(t - (at as number), SPRING.GENTLE)) : 1;
  const {color, radius, space} = theme.quiz;
  const x = left ?? 64;
  const y = top ?? 48;
  return (
    <div
      style={{
        position: 'absolute',
        left: r(x),
        top: r(y),
        display: 'flex',
        alignItems: 'center',
        gap: r(14 * k),
        ...glassPanel(theme, radius.pill, {accent, depth: 0.4}),
        padding: `${r(space.sm + 2 * k)}px ${r(24 * k)}px ${r(space.sm + 2 * k)}px ${r(18 * k)}px`,
        height: r(compact ? 44 : 64),
        opacity: pill,
        transform: `translateY(${(1 - pill) * r(-22)}px) scale(${0.9 + 0.1 * pill})`,
        transformOrigin: 'left top',
      }}
    >
      <div style={{display: 'flex', gap: r(4)}}>
        {Array.from({length: count}, (_, i) => {
          const p = animate ? Math.min(1, iosSpring(t - ((at as number) + 0.1 + staggerDelay(i, theme.motion.stagger.base)), SPRING.GENTLE)) : 1;
          return (
            <div key={i} style={{opacity: p, transform: `scale(${0.4 + 0.6 * p})`}}>
              <Heart size={r(33 * k)} fill={heartColor ?? color.red} />
            </div>
          );
        })}
      </div>
      <span style={{...textStyle(theme, 'label', {scale: 1}), opacity: 0.9, whiteSpace: 'nowrap'}}>{label}</span>
    </div>
  );
};
