import type {CSSProperties} from 'react';
import {rgba} from '../../kit/tokens';
import {ref} from './units';
import type {QuizTheme} from './types';

export interface GlassOptions {
  /** Adds the faint accent ring (a second hairline in the accent colour). */
  accent?: string;
  /** Scales the shadow: 1 for cards, about 0.4 for small pills and chips. */
  depth?: number;
}

/**
 * The one glass panel: translucent white over the dark backdrop, a top highlight, backdrop blur, a hairline, a
 * directional rim light (two inset shadows), an optional accent ring and a soft large shadow. Material from us-states
 * src/states/look.ts. Static CSS, so a pure function of the theme. `radius` is in reference units; the result is in
 * screen px. Plain radii (no corner-shape), so a render never depends on browser support.
 * @example <div style={glassPanel(theme, theme.quiz.radius.card, {accent: level.accent})} />
 */
export const glassPanel = (theme: QuizTheme, radius: number, {accent, depth = 1}: GlassOptions = {}): CSSProperties => {
  const {glass: g, rim} = theme.quiz;
  const px = (n: number) => ref(theme.canvas, n);
  const blur = `blur(${px(g.blur)}px) saturate(${g.saturate})`;
  return {
    background: `linear-gradient(180deg, rgba(255,255,255,${g.highlight}) 0%, rgba(255,255,255,0) ${g.highlightEnd * 100}%), rgba(255,255,255,${g.fill})`,
    borderRadius: Math.min(px(radius), 99999),
    backdropFilter: blur,
    WebkitBackdropFilter: blur,
    border: `${px(1)}px solid rgba(255,255,255,${g.borderAlpha})`,
    boxShadow: [
      `inset ${px(rim.width)}px ${px(rim.width)}px 0 rgba(255,255,255,${rim.start})`,
      `inset ${-px(rim.width)}px ${-px(rim.width)}px 0 rgba(255,255,255,${rim.end})`,
      accent ? `inset 0 0 0 ${px(1)}px ${rgba(accent, g.accentRing / 100)}` : undefined,
      `0 ${px(g.shadowY) * depth}px ${px(g.shadowBlur) * depth}px rgba(0,0,0,${g.shadowAlpha})`,
    ]
      .filter(Boolean)
      .join(', '),
    boxSizing: 'border-box',
  };
};
