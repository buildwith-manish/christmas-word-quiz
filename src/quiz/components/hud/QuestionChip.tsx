import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {glassPanel, layoutOf, ref, textStyle, type QuizTheme} from '../../theme';
import {secondsAt} from './shared';

export interface QuestionChipProps {
  theme: QuizTheme;
  frame: number;
  /** 1-based question number. */
  number: number;
  total: number;
  /** Level name shown in capitals ("Easy"). */
  levelName: string;
  /** Stars for the level: 1 easy, 2 medium, 3 hard. */
  stars: number;
  /** Second the chip springs in. */
  at?: number;
  /** Size of the whole chip, from its top-left corner. */
  scale?: number;
}

const STAR = 'M12 1.8l2.9 6.5 7.1.7-5.3 4.8 1.5 7-6.2-3.6-6.2 3.6 1.5-7L2 9l7.1-.7z';

/** Top-left glass chip: the level (stars and name) and the question number ("Q 7 / 50"). */
export const QuestionChip: React.FC<QuestionChipProps> = ({theme, frame, number, total, levelName, stars, at = 0.05, scale = 1}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const L = layoutOf(theme);
  const t = secondsAt(theme, frame);
  const enter = iosSpring(t - at, SPRING.SNAPPY, {bounce: 0.12});
  const {color, radius} = theme.quiz;
  return (
    <div
      style={{
        position: 'absolute',
        left: r(L.safeX),
        top: r(L.content.top),
        height: r(L.hudH),
        display: 'flex',
        alignItems: 'center',
        gap: r(14),
        padding: `0 ${r(20)}px 0 ${r(18)}px`,
        opacity: Math.min(1, enter * 1.5),
        transform: `translateY(${(1 - enter) * -r(18)}px) scale(${(0.92 + 0.08 * enter) * scale})`,
        transformOrigin: 'top left',
        filter: enter < 1 ? `blur(${Math.max(0, 1 - enter) * r(6)}px)` : undefined,
        ...glassPanel(theme, radius.xl, {depth: 0.4}),
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: r(3)}}>
        {Array.from({length: stars}, (_, i) => (
          <svg key={i} width={r(17)} height={r(17)} viewBox="0 0 24 24" style={{display: 'block'}}>
            <path d={STAR} fill={color.gold} />
          </svg>
        ))}
      </div>
      <span style={{...textStyle(theme, 'caption', {scale: 0.9}), color: color.text.secondary, whiteSpace: 'nowrap'}}>{levelName}</span>
      <div style={{width: r(1.5), height: r(22), background: color.hairline}} />
      <div style={{...textStyle(theme, 'counter', {scale: 1.125}), whiteSpace: 'nowrap'}}>
        {`Q ${number}`}
        <span style={{color: color.text.secondary}}> / {total}</span>
      </div>
    </div>
  );
};
