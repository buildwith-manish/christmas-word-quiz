import React from 'react';
import {enter, leave} from '../../../kit/motion';
import {glassPanel, textStyle, type QuizTheme} from '../../theme';
import {fitFont, motionStyle, px, useSeconds} from './common';

/** One extra line under the title: an optional small label and the text. Both come from the episode file. */
export interface AnswerLine {
  label?: string;
  text: string;
  /** Second the line shows (when it is spoken). Default: the card's `appearAt`. */
  at?: number;
}

export interface AnswerCardProps {
  theme: QuizTheme;
  /** The answer, e.g. a name. */
  title: string;
  /** Second the title shows. Default: `appearAt`. */
  titleAt?: number;
  /** Small chip above the title (a state key, a year). */
  badge?: string;
  /** Lines under the title. Their space is reserved from the first frame, so the card never jumps. */
  lines?: readonly AnswerLine[];
  /** Second the card settles in. */
  appearAt: number;
  /** Second the card leaves. */
  exitAt?: number;
  t?: number;
  accent?: string;
  /** Card width, reference units. */
  width: number;
}

/**
 * The text answer card (search-history AnswerCard and us-states AnswerCard in one): a frosted card that settles in on the
 * kit's enter, a badge, the answer in bold, and lines that appear when they are spoken. Text is fitted to the card with the
 * real font (never wraps). Nothing is hard-coded: the label words belong to the lines.
 */
export const AnswerCard: React.FC<AnswerCardProps> = ({theme, title, titleAt, badge, lines = [], appearAt, exitAt, t: tProp, accent, width}) => {
  const t = useSeconds(theme, tProp);
  const {color: C, radius, space} = theme.quiz;
  const W = px(theme, width);
  const padX = px(theme, space.xl + 16);
  const padY = px(theme, space.xl + 16);
  const inner = W - 2 * padX;
  const stagger = theme.motion.stagger.tight;
  const titleRole = theme.quiz.type.hero;
  const titleSize = fitFont(theme, title, inner, px(theme, titleRole.size), titleRole.weight, titleRole.tracking);
  const lineRole = theme.quiz.type.title;
  const lineSize = px(theme, lineRole.size * 0.6);

  const card = enter(t, appearAt, theme.motion.spring.SMOOTH, theme.canvas.fps);
  const chip = enter(t, appearAt + stagger, theme.motion.spring.SNAPPY, theme.canvas.fps);
  const titleIn = enter(t, titleAt ?? appearAt, theme.motion.spring.SNAPPY, theme.canvas.fps);
  const out = exitAt === undefined ? null : leave(t, exitAt, theme.motion.spring.SMOOTH, theme.canvas.fps);
  const opacity = card.opacity * (out ? out.opacity : 1);
  const lineHeight = lineSize * 1.3;

  return (
    <div style={{...glassPanel(theme, radius.card, {accent}), width: W, padding: `${padY}px ${padX}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: px(theme, space.md + 8), opacity, transform: `${motionStyle(theme, card).transform ?? ''} ${out ? motionStyle(theme, out).transform ?? '' : ''}`}}>
      {badge ? <div style={{...textStyle(theme, 'label', {color: accent ?? C.text.secondary, scale: 0.9}), background: C.fillStrong, borderRadius: px(theme, 999), padding: `${px(theme, 4)}px ${px(theme, 22)}px`, whiteSpace: 'nowrap', opacity: chip.opacity, transform: motionStyle(theme, chip).transform}}>{badge}</div> : null}
      <div style={{...textStyle(theme, 'hero'), fontSize: titleSize, whiteSpace: 'nowrap', opacity: titleIn.opacity, transform: motionStyle(theme, titleIn).transform}}>{title}</div>
      {lines.map((l, i) => {
        const e = enter(t, l.at ?? appearAt, theme.motion.spring.SNAPPY, theme.canvas.fps);
        const text = l.label ? `${l.label}  ${l.text}` : l.text;
        const size = fitFont(theme, text, inner, lineSize, lineRole.weight);
        return (
          <div key={i} style={{width: '100%', height: lineHeight, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: e.opacity, transform: motionStyle(theme, e).transform}}>
            {l.label ? <span style={{...textStyle(theme, 'label', {color: C.text.secondary}), fontSize: size * 0.6, marginRight: size * 0.4}}>{l.label}</span> : null}
            <span style={{...textStyle(theme, 'body'), fontSize: size}}>{l.text}</span>
          </div>
        );
      })}
    </div>
  );
};
