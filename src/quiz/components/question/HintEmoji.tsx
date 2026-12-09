import React from 'react';
import {enter} from '../../../kit/motion';
import {glassPanel, type QuizTheme} from '../../theme';
import {motionStyle, px, useSeconds} from './common';

export interface HintEmojiProps {
  theme: QuizTheme;
  /** The glyphs, from the episode file. One tile each. */
  emoji: readonly string[];
  /** Second the first tile pops in; the next ones follow one stagger later. */
  from: number;
  t?: number;
  /** Tile edge, reference units. */
  size: number;
  /** Seconds between tiles. Default: the theme's base stagger. */
  staggerSec?: number;
  /** Colour emoji face. Must be loaded by the format; see docs/progress/5A-question.md. */
  fontFamily?: string;
}

/** Emoji in frosted tiles that settle in one after the other on the kit's enter (search-history HintEmoji). Neutral tiles. */
export const HintEmoji: React.FC<HintEmojiProps> = ({theme, emoji, from, t: tProp, size, staggerSec, fontFamily = '"Noto Color Emoji", sans-serif'}) => {
  const t = useSeconds(theme, tProp);
  const S = px(theme, size);
  const step = staggerSec ?? theme.motion.stagger.base;
  return (
    <div style={{display: 'flex', gap: S * 0.3, fontFamily}}>
      {emoji.map((e, i) => {
        const s = enter(t, from + i * step, theme.motion.spring.SNAPPY, theme.canvas.fps);
        return (
          <div key={i} style={{...glassPanel(theme, size * 0.24, {depth: 0.5}), width: S, height: S, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: S * 0.56, lineHeight: 1, color: theme.quiz.color.text.primary, ...motionStyle(theme, s)}}>
            {e}
          </div>
        );
      })}
    </div>
  );
};
