import React from 'react';
import {Img, staticFile} from 'remotion';
import {ref, type QuizTheme} from '../../theme';
import {badgeMotion} from './badgeMotion';
import {BADGE_SLIDE} from './scoreMath';
import {secondsAt} from './shared';

/** public/ path of the channel's still bulb mark (see docs/progress/5B-hud.md for provenance). */
export const BRAND_LOGO = 'brand/quiz-matrix-bulb.png';

const LOOK = {logo: 1.1, overhang: 0.14, gap: 0.14, font: 0.32, line: 1.12, tracking: '0.18em', opacity: 0.92, disc: 0.94} as const;

export interface QuizMatrixBadgeProps {
  theme: QuizTheme;
  frame: number;
  /** Seconds at which the badge first appears (the entrance plays from here). */
  since?: number;
  /** Badge height, reference units (use the HUD pill height so they line up). */
  height: number;
  /** The two words, stacked. From the episode file or the channel config. */
  quiz: string;
  matrix: string;
  /** public/ path of the still logo. Default BRAND_LOGO. */
  logo?: string;
}

/**
 * Channel watermark: still bulb on a frosted disc, two words stacked on its right. The logo appears alone, then each
 * word slides out of it. The word space is reserved from the first frame, so nothing shifts. It does not position itself.
 */
export const QuizMatrixBadge: React.FC<QuizMatrixBadgeProps> = ({theme, frame, since = 0, height, quiz, matrix, logo = BRAND_LOGO}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const h = r(height);
  const m = badgeMotion(secondsAt(theme, frame), since, 2);
  const size = h * LOOK.logo;
  const inset = ((1 - LOOK.disc) / 2) * size;
  const {color} = theme.quiz;
  const word = (text: string, i: number, weight: 600 | 500, c: string) => (
    <span style={{display: 'block', fontWeight: weight, color: c, opacity: m.words[i].opacity, transform: `translateX(${-m.words[i].offset * r(BADGE_SLIDE)}px)`}}>{text}</span>
  );
  return (
    <div
      style={{
        height: h,
        display: 'flex',
        alignItems: 'center',
        gap: h * LOOK.gap,
        opacity: LOOK.opacity,
        fontFamily: theme.quiz.font.text,
        fontSize: h * LOOK.font,
        lineHeight: LOOK.line,
        letterSpacing: LOOK.tracking,
        whiteSpace: 'pre',
        pointerEvents: 'none',
      }}
    >
      <div style={{position: 'relative', width: size, height: size, margin: `${-size * LOOK.overhang}px 0`, flex: 'none', opacity: m.logo.opacity, transform: `scale(${m.logo.scale})`}}>
        <div
          style={{
            position: 'absolute',
            inset,
            borderRadius: '50%',
            boxSizing: 'border-box',
            background: 'radial-gradient(circle at 30% 24%, rgba(255,255,255,0.30), rgba(255,255,255,0.11) 55%, rgba(255,255,255,0.05))',
            border: `${r(1)}px solid rgba(255,255,255,0.30)`,
            boxShadow: `inset 0 ${r(2)}px ${r(1.5)}px rgba(255,255,255,0.40), inset 0 ${-r(4)}px ${r(10)}px rgba(255,255,255,0.05)`,
          }}
        />
        <Img src={staticFile(logo)} style={{position: 'absolute', inset: 0, width: size, height: size}} />
      </div>
      <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {word(quiz, 0, 600, color.text.primary)}
        {word(matrix, 1, 500, color.text.secondary)}
      </div>
    </div>
  );
};
