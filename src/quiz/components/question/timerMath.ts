/**
 * Timer maths. Pure, in seconds. `t` is the scene clock, `start` the second the clock starts, `duration` its length.
 * From nfl-quiz timerMath.ts (ticks / 30 -> seconds); the urgent window is an input (engine `urgentSec`, default 3).
 */
export const DEFAULT_URGENT_SEC = 3;
/** One urgent pulse lasts this long at the start of each remaining second (10 ticks of 30). */
export const PULSE_SEC = 1 / 3;

export interface TimerState {
  started: boolean;
  ended: boolean;
  elapsed: number;
  left: number;
  /** 0 -> 1 over the clock (a filling bar). */
  fill: number;
  /** 1 -> 0 over the clock (a draining ring). */
  remaining: number;
  /** Whole seconds left, rounded up: 6, 5, ... 1, then 0 at the end. */
  seconds: number;
  urgent: boolean;
  /** Seconds since the urgent window opened (0 before it). */
  urgentElapsed: number;
  /** 1 at the start of each urgent second, easing to 0 within PULSE_SEC. */
  pulse: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const timerMath = (t: number, start: number, duration: number, urgentSec: number = DEFAULT_URGENT_SEC): TimerState => {
  const started = t >= start;
  const elapsed = clamp(t - start, 0, Math.max(0, duration));
  const left = Math.max(0, duration - elapsed);
  const fill = duration > 0 ? elapsed / duration : 1;
  const seconds = Math.max(0, Math.ceil(left - 1e-9));
  const urgent = started && left <= urgentSec + 1e-9;
  const urgentElapsed = urgent ? Math.max(0, elapsed - (duration - urgentSec)) : 0;
  const inSecond = urgentElapsed % 1;
  const pulse = urgent && left > 0 ? Math.pow(Math.max(0, 1 - inSecond / PULSE_SEC), 2) : 0;
  return {started, ended: started && left <= 0, elapsed, left, fill, remaining: 1 - fill, seconds, urgent, urgentElapsed, pulse};
};

/** The second at which the digit `d` (seconds left) first shows. */
export const digitStart = (start: number, duration: number, d: number): number => start + duration - d;

/** Segmented timer plan (christmas TimerToPill, ticks / 30). Throws on an impossible plan. */
export interface PillPlan {
  segments: number;
  stepSec: number;
  /** Second at which each segment starts to fill. */
  fills: number[];
  /** The bar is full here and flashes. */
  full: number;
  flash: {from: number; to: number};
  morph: {from: number; to: number};
}

export const PILL = {fillSec: 4 / 30, flashSec: 9 / 30, morphSec: 14 / 30, titleDelaySec: 3 / 30, titleSec: 8 / 30, maxSegments: 12} as const;

export const pillPlan = (start: number, duration: number, segments: number, morphAt?: number): PillPlan => {
  if (!Number.isInteger(segments) || segments < 1 || segments > PILL.maxSegments) throw new Error(`pillPlan: ${segments} segments, expected 1..${PILL.maxSegments}`);
  if (!(duration > 0)) throw new Error(`pillPlan: duration ${duration} must be above 0`);
  const stepSec = duration / segments;
  const fills = Array.from({length: segments}, (_, i) => start + i * stepSec);
  const full = start + duration;
  const from = morphAt ?? full + PILL.flashSec;
  if (from < full - 1e-9) throw new Error(`pillPlan: morphAt ${from} is before the bar is full (${full})`);
  return {segments, stepSec, fills, full, flash: {from: full, to: full + PILL.flashSec}, morph: {from, to: from + PILL.morphSec}};
};
