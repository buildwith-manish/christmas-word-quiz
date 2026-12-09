import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';
import {fadeWindow, popSpring, secondsAt} from './shared';

export interface StatusPillProps {
  theme: QuizTheme;
  frame: number;
  /** Seconds. */
  at: number;
  /** Second at which the pill has finished fading out (omit to stay). */
  outAt?: number;
  /** Border and dot colour. */
  tint: string;
  /** Fill the pill with a faint tint and colour the text with it (a "spoiler" style badge). */
  filled?: boolean;
  icon?: 'dot' | 'bolt' | 'none';
  /** Leading emphasised part, e.g. a count. */
  lead?: string;
  text: string;
}

/** Small glass pill that rises in and (optionally) out: streaks, badges, notes. All text comes from props. */
export const StatusPill: React.FC<StatusPillProps> = ({theme, frame, at, outAt, tint, filled = false, icon = 'dot', lead, text}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const t = secondsAt(theme, frame);
  const p = popSpring(t - at);
  const {color, radius} = theme.quiz;
  const base = glassPanel(theme, radius.pill, {depth: 0.4});
  return (
    <div
      style={{
        ...base,
        display: 'inline-flex',
        alignItems: 'center',
        gap: r(9),
        padding: `${r(9)}px ${r(20)}px`,
        border: `${r(1)}px solid ${tint}`,
        background: filled ? `color-mix(in srgb, ${tint} 15%, transparent)` : base.background,
        ...textStyle(theme, 'label', {color: filled ? tint : color.text.primary, scale: 0.85}),
        whiteSpace: 'nowrap',
        opacity: fadeWindow(t, at, outAt, 0.1, 0.13),
        transform: `translateY(${r(16) * (1 - p)}px) scale(${0.9 + 0.1 * p})`,
      }}
    >
      {icon === 'dot' && <span style={{width: r(11), height: r(11), borderRadius: '50%', background: tint, flex: 'none'}} />}
      {icon === 'bolt' && (
        <svg width={r(17)} height={r(23)} viewBox="0 0 26 34" style={{flex: 'none'}}>
          <path d="M15 0 L0 20 H11 L9 34 L26 12 H15 Z" fill={tint} />
        </svg>
      )}
      <span>
        {lead !== undefined && <span style={textStyle(theme, 'counter', {scale: 0.85})}>{lead} </span>}
        {text}
      </span>
    </div>
  );
};

