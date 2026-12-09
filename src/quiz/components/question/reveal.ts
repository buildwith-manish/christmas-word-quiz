import {iosSpring} from '../../../kit/motion';
import {CORRECT_SCALE, GREY, type ChipState} from './ChoiceChip';

/**
 * Reveal maths (gta6 RevealEngine, ticks / 30 -> seconds). Pure. Seconds are measured from the START of the reveal, which
 * is the start of the hold: the hold is part of the engine.
 *   hold   `holdSec`, options frozen
 *   full   wrong options grey out one at a time, `gapSec` apart (overlapping), then the correct one expands
 *   fast   the wrong options fade together over `fadeSec`, then the correct one expands
 */
export type RevealMode = 'full' | 'fast';

export interface RevealTimings {
  /** Frozen options before anything moves. Engine `holdSec`. */
  holdSec: number;
  /** full: start-to-start gap between wrong options. */
  gapSec: number;
  /** full: one option's grey-out length (longer than the gap: they overlap). */
  greySec: number;
  /** fast: all wrong options together. */
  fadeSec: number;
  expandSec: number;
  /** The correct expand starts no earlier than this after the hold (the reveal clip lead). */
  clipLeadSec: number;
  /** full: colour fade of the correct option. */
  highlightSec: number;
  /** fast: colour fade length and its start after the hold. */
  fastHighlightSec: number;
  fastHighlightStartSec: number;
  /** Peak response of the correct pop (kit spring `response`). */
  popResponse: number;
}

/** Defaults from gta6 timing.ts. A format or episode may override any of them. */
export const REVEAL_DEFAULTS: Readonly<RevealTimings> = Object.freeze({
  holdSec: 0.3,
  gapSec: 0.15,
  greySec: 0.3,
  fadeSec: 0.5,
  expandSec: 0.4,
  clipLeadSec: 0.6,
  highlightSec: 0.3,
  fastHighlightSec: 0.6,
  fastHighlightStartSec: 0.1,
  popResponse: 0.5,
});

export type OptionPhase = 'hold' | 'idle' | 'eliminating' | 'eliminated' | 'expanding' | 'correct';

export interface OptionState {
  index: number;
  correct: boolean;
  phase: OptionPhase;
  chipState: ChipState;
  /** Seconds from the reveal start at which the chip's current state began. */
  stateAt: number;
  /** 0..1 elimination of a wrong option. Pass as ChoiceChip `grey`. */
  elim: number;
  /** 0..1 colour fade of the correct option. Pass as ChoiceChip `highlight`. */
  highlight: number;
  /** 0..1 pop of the correct option. */
  expand: number;
  scale: number;
  opacity: number;
  saturate: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const EPS = 1e-9;
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/** Length of the elimination after the hold. `wrongCount` defaults to 3 (four options). */
export const eliminationSec = (mode: RevealMode, tm: RevealTimings = REVEAL_DEFAULTS, wrongCount = 3): number => (mode === 'full' ? Math.max(0, wrongCount - 1) * tm.gapSec + tm.greySec : tm.fadeSec);
/** Seconds from the reveal start until the correct option starts to expand. */
export const expandStartSec = (mode: RevealMode, tm: RevealTimings = REVEAL_DEFAULTS, wrongCount = 3): number => tm.holdSec + Math.max(eliminationSec(mode, tm, wrongCount), tm.clipLeadSec);
/** Seconds from the reveal start until the reveal voice clip starts: the end of the hold. */
export const revealClipStartSec = (tm: RevealTimings = REVEAL_DEFAULTS): number => tm.holdSec;
/** Seconds from the reveal start until the correct option has finished expanding. */
export const revealEndSec = (mode: RevealMode, tm: RevealTimings = REVEAL_DEFAULTS, wrongCount = 3): number => expandStartSec(mode, tm, wrongCount) + tm.expandSec;

/**
 * Per-option state `sec` seconds after the reveal start (negative counts as 0). `optionCount` options, `answer` the
 * index of the correct one. Works for any number of options (the original had four).
 */
export const optionStatesAt = (optionCount: number, answer: number, sec: number, mode: RevealMode, tm: RevealTimings = REVEAL_DEFAULTS): OptionState[] => {
  if (!Number.isInteger(answer) || answer < 0 || answer >= optionCount) throw new Error(`optionStatesAt: answer ${answer} is not one of ${optionCount} options`);
  const t = Math.max(0, sec);
  const wrong = Array.from({length: optionCount}, (_, i) => i).filter((i) => i !== answer);
  const expandAt = expandStartSec(mode, tm, wrong.length);
  const fullElim = eliminationSec(mode, tm, wrong.length);

  return Array.from({length: optionCount}, (_, index) => {
    const correct = index === answer;
    const idle: OptionState = {index, correct, phase: 'idle', chipState: 'idle', stateAt: 0, elim: 0, highlight: 0, expand: 0, scale: 1, opacity: 1, saturate: 1};
    if (t < tm.holdSec) return {...idle, phase: 'hold'};

    if (correct) {
      const p = (t - expandAt) / tm.expandSec;
      const hlSec = mode === 'fast' ? tm.fastHighlightSec : tm.highlightSec;
      const hlFrom = mode === 'fast' ? tm.holdSec + tm.fastHighlightStartSec : Math.max(tm.holdSec + fullElim, expandAt - tm.highlightSec);
      const highlight = smooth((t - hlFrom) / hlSec);
      if (p <= 0) return {...idle, highlight};
      const expand = iosSpring(t - expandAt, tm.popResponse, {bounce: 0.15});
      return {...idle, phase: p < 1 - EPS ? 'expanding' : 'correct', chipState: 'correct', stateAt: expandAt, expand, scale: 1 + (CORRECT_SCALE - 1) * expand, highlight};
    }

    const k = wrong.indexOf(index);
    const startSec = mode === 'full' ? tm.holdSec + k * tm.gapSec : tm.holdSec;
    const len = mode === 'full' ? tm.greySec : tm.fadeSec;
    const raw = (t - startSec) / len;
    if (raw <= 0) return idle;
    const elim = smooth(raw);
    const done = raw >= 1 - EPS;
    return {...idle, phase: done ? 'eliminated' : 'eliminating', chipState: done ? 'greyed' : 'idle', stateAt: done ? startSec + len : 0, elim, opacity: 1 - (1 - GREY.opacity) * elim, saturate: 1 - (1 - GREY.saturate) * elim};
  });
};
