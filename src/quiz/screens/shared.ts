import {SPRING, iosSpring} from '../../kit/motion';
import type {QuizTheme} from '../theme';

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Render frame -> seconds on the theme's canvas clock. */
export const timeOf = (theme: QuizTheme, frame: number): number => frame / theme.canvas.fps;

/** Seconds every screen takes to leave, and the response of its exit spring. */
export const SCREEN_OUT_SEC = 0.4;

/** 0..1 spring in at `at` seconds (critically damped). */
export const springIn = (t: number, at: number, response: number = SPRING.SMOOTH): number => (t < at ? 0 : iosSpring(t - at, response));

/** 0..1 presence of a screen: springs in at `at`, springs out so it has settled when `dur` ends. */
export const screenPresence = (t: number, at: number, dur: number, outSec: number = SCREEN_OUT_SEC): number =>
  springIn(t, at) * (1 - (t < at + dur - outSec ? 0 : iosSpring(t - (at + dur - outSec), outSec * 0.6)));

/** Rise-in style: opacity and a small upward slide, `rise` in screen px. */
export const riseStyle = (p: number, rise: number) => ({opacity: clamp01(p), transform: `translateY(${rise * (1 - clamp01(p))}px)`});

/** Level reference: id or 0-based index, as the theme's `levelStyle` takes it. */
export type LevelRef = string | number;

/** 0..1 spring-out that starts `outSec` before `dur` and has settled when `dur` ends. 0 before it starts. */
export const exitSpring = (t: number, dur: number, outSec: number = SCREEN_OUT_SEC): number =>
  t < dur - outSec ? 0 : iosSpring(t - (dur - outSec), outSec * 0.6);
