import type {CSSProperties} from 'react';
import {ref} from './units';
import type {QuizTheme} from './types';

/** All role names of a theme (base roles plus the variant's own). */
export const roleNames = (theme: QuizTheme): string[] => Object.keys(theme.quiz.type);

/**
 * CSS for a text role: family, size (reference units -> screen px), weight, line height, tracking, tabular figures.
 * Throws with the valid names for an unknown role. No component sets a weight or size of its own.
 * @example <div style={textStyle(theme, 'title', {color: theme.quiz.color.text.primary})}>...</div>
 */
export const textStyle = (theme: QuizTheme, role: string, opts: {color?: string; scale?: number} = {}): CSSProperties => {
  const r = theme.quiz.type[role];
  if (!r) throw new Error(`textStyle: unknown role "${role}" in variant "${theme.quiz.variant}". Roles: ${roleNames(theme).join(', ')}`);
  return {
    fontFamily: r.font === 'number' ? theme.quiz.font.number : theme.quiz.font.text,
    fontSize: ref(theme.canvas, r.size * (opts.scale ?? 1)),
    fontWeight: r.weight,
    lineHeight: r.lineHeight,
    letterSpacing: `${r.tracking}em`,
    textTransform: r.upper ? 'uppercase' : 'none',
    color: opts.color ?? theme.quiz.color.text.primary,
    margin: 0,
    ...(r.tabular ? {fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum" 1'} : {}),
  };
};
