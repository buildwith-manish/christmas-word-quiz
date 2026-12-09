import React from 'react';
import {ref, textStyle, type QuizTheme} from '../../theme';
import {FrostCard} from './FrostCard';
import {presence, secondsAt} from './shared';

export interface ReminderCardProps {
  theme: QuizTheme;
  frame: number;
  /** Seconds. */
  at: number;
  /** Seconds on screen including the spring-out. */
  dur: number;
  outSec: number;
  accent?: string;
  /** Centre-x and top, reference units. */
  x: number;
  top: number;
  width?: number;
  /** The prompt text (episode file). */
  text: string;
}

/** Prompt pill ("still counting?"): springs in, holds, springs out. */
export const ReminderCard: React.FC<ReminderCardProps> = ({theme, frame, at, dur, outSec, accent, x, top, width = 347, text}) => {
  const t = secondsAt(theme, frame);
  if (t < at || t >= at + dur) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const p = presence(t, at, dur, outSec);
  return (
    <div style={{position: 'absolute', left: r(x - width / 2), top: r(top), opacity: Math.min(1, p), transform: `scale(${0.9 + 0.1 * p})`}}>
      <FrostCard theme={theme} width={width} height={69} padding={0} radius={theme.quiz.radius.pill} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: r(13)}}>
        <span style={{width: r(11), height: r(11), borderRadius: '50%', background: accent ?? theme.quiz.color.text.secondary}} />
        <span style={{...textStyle(theme, 'body'), fontWeight: 600}}>{text}</span>
      </FrostCard>
    </div>
  );
};
