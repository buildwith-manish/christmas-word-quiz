import React from 'react';
import {ref, type QuizTheme} from '../../theme';

/** Our own drawn paths (24-unit box). The kit has no icon set, so these live here. No SF Symbols, no Apple glyphs. */
const PATHS = {
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16zM10 20.5a2 2 0 0 0 4 0',
} as const;

export type StrokeIconName = keyof typeof PATHS;

export interface StrokeIconProps {
  theme: QuizTheme;
  name: StrokeIconName;
  /** Reference units. */
  size: number;
  color?: string;
}

/** Thin rounded outline icon. Static: a pure function of its props. */
export const StrokeIcon: React.FC<StrokeIconProps> = ({theme, name, size, color}) => (
  <svg viewBox="0 0 24 24" width={ref(theme.canvas, size)} height={ref(theme.canvas, size)} style={{display: 'block', overflow: 'visible'}}>
    <path d={PATHS[name]} fill="none" stroke={color ?? theme.quiz.color.text.primary} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
