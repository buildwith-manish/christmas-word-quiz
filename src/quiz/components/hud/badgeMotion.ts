import {iosSpring} from '../../../kit/motion';
import {BADGE_TIMING} from './scoreMath';
import {clamp01} from './shared';

export interface BadgeMotion {
  logo: {opacity: number; scale: number};
  /** One entry per word, top to bottom: opacity and the share of BADGE_SLIDE still to travel (1 hidden, 0 home). */
  words: {opacity: number; offset: number}[];
}

const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);

/**
 * Brand badge entrance as a pure function of time in seconds. The logo comes in alone (spring, small scale-up), then
 * the words slide out one after another. Layout never moves: the word space is reserved from the first frame.
 */
export const badgeMotion = (t: number, since = 0, wordCount = 2): BadgeMotion => {
  const T = BADGE_TIMING;
  const lk = t - since - T.logoDelay;
  const logo = {opacity: easeOut((clamp01(lk / T.logoLen)) * 2.2), scale: 0.82 + 0.18 * iosSpring(lk, T.logoLen)};
  const words = Array.from({length: wordCount}, (_, i) => {
    const e = t - since - (T.logoDelay + T.textAfterLogo + i * T.lineStagger);
    return {opacity: easeOut(clamp01(e / T.textLen) * 1.6), offset: 1 - iosSpring(e, T.textLen)};
  });
  return {logo, words};
};
