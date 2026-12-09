import {iosSpring, SPRING} from '../../../kit/motion';
import type {QuizTheme} from '../../theme';

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Render frame -> seconds on the theme's canvas clock. */
export const secondsAt = (theme: QuizTheme, frame: number): number => frame / theme.canvas.fps;

/** The pop spring: a small landing overshoot (about 4.6%) for chips, pills and badges. Time in seconds since the start. */
export const popSpring = (elapsed: number, response: number = SPRING.SNAPPY): number => iosSpring(elapsed, response, {bounce: 0.15});

/**
 * Presence of a card that springs in at `at`, holds, and springs out so it is gone at `at + dur`.
 * Seconds. 0 before `at` and after the exit, up to 1 while held.
 */
export const presence = (t: number, at: number, dur: number, outSec: number): number => {
  if (t < at || t >= at + dur) return 0;
  const enter = iosSpring(t - at, SPRING.SMOOTH);
  const exit = iosSpring(t - (at + dur - outSec), SPRING.SNAPPY);
  return enter * (1 - exit);
};

/** Fade in at `at`, optionally fade out ending at `outAt` (seconds). */
export const fadeWindow = (t: number, at: number, outAt: number | undefined, inSec: number, outSec: number): number => {
  const i = clamp01((t - at) / Math.max(1e-6, inSec));
  const o = outAt === undefined ? 1 : clamp01((outAt - t) / Math.max(1e-6, outSec));
  return Math.min(i, o);
};
