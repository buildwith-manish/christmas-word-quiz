import type {CSSProperties} from 'react';
import {useCurrentFrame} from 'remotion';
import {fitText, measureText} from '@remotion/layout-utils';
import {iosEase, iosSpring, enterStyle, type EnterState} from '../../../kit/motion';
import {unit} from '../../../kit/tokens';
import {ref, type QuizTheme} from '../../theme';

/** Shared helpers of the question parts. Everything is a pure function of `t` (seconds on the scene's clock) and the theme. */

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Seconds on the clock: the prop when a parent drives it, else the current frame. Call it on every render, never conditionally. */
export const useSeconds = (theme: QuizTheme, t?: number): number => {
  const frame = useCurrentFrame();
  return t ?? frame / theme.canvas.fps;
};

/** Reference units -> screen px. */
export const px = (theme: QuizTheme, units: number): number => ref(theme.canvas, units);

export type SpringKind = keyof QuizTheme['motion']['spring'];

/** 0..1 iOS spring that starts at `start` seconds; its response time comes from the theme's motion tokens. */
export const spring = (theme: QuizTheme, t: number, start: number, kind: SpringKind = 'SMOOTH', bounce?: number): number =>
  iosSpring(t - start, theme.motion.spring[kind], bounce === undefined ? undefined : {bounce});

/** 0..1 iOS ease over a fixed duration that starts at `start` seconds. */
export const ease = (t: number, start: number, durationSec: number): number => (durationSec <= 0 ? (t >= start ? 1 : 0) : iosEase(clamp01((t - start) / durationSec)));

/** Kit `enter`/`leave` state -> CSS, with the 1080-based kit px scaled to this canvas. */
export const motionStyle = (theme: QuizTheme, s: EnterState): CSSProperties => {
  const k = unit(theme);
  return enterStyle({...s, y: s.y * k, blur: s.blur * k});
};

/**
 * Largest font size in screen px, at most `maxPx`, at which `text` fits `widthPx` on one line. Measures the real font
 * through @remotion/layout-utils, so the fonts must be loaded (KitFontGate). Pure for a given font.
 */
export const fitFont = (theme: QuizTheme, text: string, widthPx: number, maxPx: number, weight: number, tracking = 0): number => {
  if (!text || widthPx <= 0) return maxPx;
  const {fontSize} = fitText({text, withinWidth: widthPx, fontFamily: theme.quiz.font.text, fontWeight: weight, letterSpacing: `${tracking}em`});
  return Math.min(maxPx, fontSize);
};

/** `a` over `b` by `p` (0..1), as CSS, so any colour string works. */
export const mix = (a: string, p: number, b: string): string => `color-mix(in srgb, ${a} ${(clamp01(p) * 100).toFixed(2)}%, ${b})`;

/** Width in screen px of `text` on one line at `fontSize`. Needs the fonts loaded. */
export const measureWidth = (theme: QuizTheme, text: string, fontSize: number, weight: number, tracking = 0): number =>
  text ? measureText({text, fontFamily: theme.quiz.font.text, fontWeight: weight, fontSize, letterSpacing: `${tracking}em`}).width : 0;

/** 0..1 iOS ease over `durationSec` from `start` (a window). Alias of `ease` for readability at call sites. */
export const easeWindow = ease;
