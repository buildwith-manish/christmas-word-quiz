import React from 'react';
import {glassPanel, textStyle, type QuizTheme} from '../../theme';
import {clamp01, mix, px, spring, useSeconds} from './common';

export type ChipState = 'idle' | 'tremble' | 'greyed' | 'correct';

export interface ChoiceChipProps {
  theme: QuizTheme;
  /** 0-based option index. The badge shows `letters[index]`. */
  index: number;
  text: string;
  state: ChipState;
  /** Scene clock in seconds. Omit to use the current frame. */
  t?: number;
  /** Second the chip starts entering. */
  enterAt: number;
  /** Second the current `state` began (tremble ramp, correct pop). Default: enterAt. */
  stateAt?: number;
  /** Level accent for the idle border and badge. */
  accent?: string;
  /** Colour of the correct answer. Default: the theme's positive colour. */
  highlightColor?: string;
  /** 0..1 glass -> solid highlight, fading fill, border, glow, badge and text together (RevealEngine `highlight`). Default: 1 when correct. */
  highlight?: number;
  /** 0..1 continuous grey-out, applied on this one element so a fade never hands over between wrappers. Default: 1 when greyed. */
  grey?: number;
  /** Badge letters. Default A, B, C, D, ... */
  letters?: string;
  /** Reference units. Width default fills the parent. */
  width?: number;
  height?: number;
}

/** Peak grey-out values, shared with the reveal maths. */
export const GREY = {opacity: 0.35, saturate: 0.2} as const;
export const CORRECT_SCALE = 1.06;
const TREMBLE_HZ = 7;

/** Glass answer chip: letter badge and text. Idle, tremble (a small deterministic shake), greyed, correct (solid highlight and a pop). */
export const ChoiceChip: React.FC<ChoiceChipProps> = ({theme, index, text, state, t: tProp, enterAt, stateAt, accent, highlightColor, highlight, grey, letters = 'ABCDEFGH', width, height = 88}) => {
  const t = useSeconds(theme, tProp);
  const {color: C, radius} = theme.quiz;
  const since = t - (stateAt ?? enterAt);
  const enterP = spring(theme, t, enterAt, 'SNAPPY');
  const pop = state === 'correct' ? spring(theme, t, stateAt ?? enterAt, 'SMOOTH', 0.15) : 0;
  const hi = highlightColor ?? C.positive;
  const role = theme.quiz.type.choice ? 'choice' : 'body';

  let dx = 0;
  let rot = 0;
  if (state === 'tremble') {
    const ramp = clamp01(since / (4 / 30));
    const a = t * Math.PI * 2 * TREMBLE_HZ;
    dx = Math.sin(a) * px(theme, 5) * ramp;
    rot = Math.sin(a * 1.3 + 1) * 0.35 * ramp;
  }

  const g = clamp01(grey ?? (state === 'greyed' ? 1 : 0));
  const h = clamp01(highlight ?? (state === 'correct' ? 1 : 0));
  const scale = 1 + (CORRECT_SCALE - 1) * pop;
  const idleBorder = accent ? mix(C.hairline, g, mix(accent, 0.33, 'transparent')) : C.hairline;
  const idleBadge = accent ? mix(C.fillStrong, g, mix(accent, 0.2, 'transparent')) : C.fillStrong;
  const idleBadgeInk = accent ? mix(C.text.primary, g, accent) : C.text.primary;
  const glass = glassPanel(theme, radius.lg, {depth: 0.6});
  const hPx = px(theme, height);
  const badge = hPx * 0.58;

  return (
    <div
      style={{
        ...glass,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: px(theme, 20),
        width: width === undefined ? '100%' : px(theme, width),
        height: hPx,
        padding: `0 ${px(theme, 24)}px 0 ${px(theme, 16)}px`,
        border: `${px(theme, 1.5)}px solid ${mix(hi, h, accent ? idleBorder : C.hairline)}`,
        boxShadow: `${glass.boxShadow}, 0 ${px(theme, 14)}px ${px(theme, 40)}px ${mix(hi, h * 0.33, 'transparent')}`,
        opacity: enterP * (1 - (1 - GREY.opacity) * g),
        filter: g > 0 ? `saturate(${1 - (1 - GREY.saturate) * g})` : undefined,
        transform: `translate(${dx}px, ${(1 - enterP) * px(theme, 18)}px) rotate(${rot}deg) scale(${scale})`,
        color: mix(C.onAccent, h, C.text.primary),
      }}
    >
      <div style={{position: 'absolute', inset: 0, borderRadius: 'inherit', background: `linear-gradient(160deg, ${hi}, ${mix(hi, 0.8, 'transparent')})`, opacity: h, pointerEvents: 'none'}} />
      <div style={{...textStyle(theme, role, {color: mix(hi, h, idleBadgeInk)}), position: 'relative', flex: 'none', width: badge, height: badge, borderRadius: px(theme, radius.md), display: 'flex', alignItems: 'center', justifyContent: 'center', background: mix(C.onAccent, h, idleBadge)}}>
        {letters[index] ?? ''}
      </div>
      <div style={{...textStyle(theme, role, {color: 'inherit'}), position: 'relative', flex: 1, minWidth: 0}}>{text}</div>
    </div>
  );
};
