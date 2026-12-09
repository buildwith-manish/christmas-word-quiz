import React from 'react';
import {ref, textStyle, type QuizTheme} from '../../theme';
import {FrostCard} from './FrostCard';
import {presence, secondsAt} from './shared';

export interface DidYouKnowCardProps {
  theme: QuizTheme;
  frame: number;
  /** The card text (episode file). */
  text: string;
  /** Seconds the card springs in. */
  at: number;
  /** Seconds on screen including the spring-out. */
  dur: number;
  /** Seconds the spring-out takes at the end of `dur`. */
  outSec: number;
  accent?: string;
  /** Top-left corner, reference units. Keep it inside the safe box. */
  left: number;
  top: number;
  width?: number;
  /** Small caps label above the text. Nothing is drawn if omitted. */
  label?: string;
  /** Takes another card's place: rises a little instead of sliding sideways. */
  swap?: boolean;
}

/** Card that springs in, holds, springs out. Draws nothing outside [at, at + dur). */
export const DidYouKnowCard: React.FC<DidYouKnowCardProps> = ({theme, frame, text, at, dur, outSec, accent, left, top, width = 373, label, swap = false}) => {
  const t = secondsAt(theme, frame);
  if (t < at || t >= at + dur) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const p = presence(t, at, dur, outSec);
  const {color, radius} = theme.quiz;
  return (
    <div
      style={{
        position: 'absolute',
        left: r(left),
        top: r(top),
        opacity: Math.min(1, p),
        transform: swap ? `translateY(${(1 - p) * r(6)}px) scale(${0.985 + 0.015 * p})` : `translateX(${(1 - p) * r(18)}px) scale(${0.94 + 0.06 * p})`,
      }}
    >
      <FrostCard theme={theme} accent={accent} width={width} padding={15} radius={radius.lg}>
        {label !== undefined && <div style={textStyle(theme, 'label', {color: accent ?? color.text.secondary, scale: 0.7})}>{label}</div>}
        <div style={{...textStyle(theme, 'body'), marginTop: label !== undefined ? r(5) : 0}}>{text}</div>
      </FrostCard>
    </div>
  );
};
