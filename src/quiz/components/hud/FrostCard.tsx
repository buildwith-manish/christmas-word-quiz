import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {glassPanel, ref, type QuizTheme} from '../../theme';
import {secondsAt} from './shared';

export interface FrostCardProps {
  theme: QuizTheme;
  children?: React.ReactNode;
  /** With `at` it drives a rise-in. Omit `frame` for a static card. */
  frame?: number;
  /** Seconds. */
  at?: number;
  /** Level accent: tints the glass ring. */
  accent?: string;
  /** Reference units. */
  width?: number;
  height?: number;
  padding?: number;
  /** Corner radius, reference units. Default: the theme's card radius. */
  radius?: number;
  style?: React.CSSProperties;
}

/** The glass base surface for cards and banners. */
export const FrostCard: React.FC<FrostCardProps> = ({theme, children, frame, at = 0, accent, width, height, padding = 16, radius, style}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const p = frame === undefined ? 1 : Math.min(1, iosSpring(secondsAt(theme, frame) - at, SPRING.GENTLE));
  return (
    <div
      style={{
        ...glassPanel(theme, radius ?? theme.quiz.radius.card, {accent}),
        width: width === undefined ? undefined : r(width),
        height: height === undefined ? undefined : r(height),
        padding: r(padding),
        opacity: p,
        transform: `translateY(${(1 - p) * r(13)}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
