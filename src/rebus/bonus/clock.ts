import type {BonusType} from '../../data/bonus';
import {clamp01} from '../motion';

/** "BONUS ROUND n of 5" ribbon card before every round. */
export const BONUS_CARD_SEC = 2.2;
/** Every round opens with 1.5 s of intro and closes with a 0.8 s exit. */
export const INTRO_SEC = 1.5;
export const EXIT_SEC = 0.8;

/** A round's clock in seconds from the start of the round itself (the ribbon card is not part of it). */
export interface BonusClock {
  playStart: number;
  playSec: number;
  playEnd: number;
  reveal: number;
  confetti: number;
  exit: number;
  dur: number;
}

const make = (playSec: number, dur: number, confettiAfterReveal = 0.5): BonusClock => {
  const playStart = INTRO_SEC;
  const playEnd = playStart + playSec;
  const reveal = playEnd + 0.1;
  return {playStart, playSec, playEnd, reveal, confetti: reveal + confettiAfterReveal, exit: dur - EXIT_SEC, dur};
};

/** All durations are multiples of 0.5 s, so they land on whole frames at 30 and 60 fps. */
export const CLOCKS: Record<BonusType, BonusClock> = {
  'blur-rush': make(6, 13),
  'missing-picture': make(5, 12.5, 0.65),
  'odd-one-out': make(6, 13, 0.55),
  // Tiles spring home, then the picture pops in, then the confetti fires.
  'scramble-rush': make(6, 13, 1.5),
  // Five flashes of 1.5 s; the words come in one by one before the confetti.
  'rapid-fire': make(7.5, 13.5, 1.8),
};

/** Length of the whole bonus segment: ribbon card plus round. */
export const bonusSegmentSec = (type: BonusType): number => BONUS_CARD_SEC + CLOCKS[type].dur;

/** The pulse a countdown tick leaves on the ring: 1 right at the tick, decaying in about half a second. */
export const tickPulse = (t: number, playEnd: number): number => {
  let best = 0;
  for (let n = 3; n >= 1; n--) {
    const tau = t - (playEnd - n);
    if (tau >= 0 && tau < 0.6) best = Math.max(best, Math.exp(-tau * 8));
  }
  return best;
};

/** Remaining play time: `rem` goes 1 -> 0 across the play window, `sec` is the same in seconds. */
export const remainingAt = (t: number, c: BonusClock): {rem: number; sec: number} => {
  const rem = clamp01(1 - (t - c.playStart) / c.playSec);
  return {rem, sec: rem * c.playSec};
};
