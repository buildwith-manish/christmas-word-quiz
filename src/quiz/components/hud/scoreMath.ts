import {clamp01} from './shared';

/** Fill 0..1 of each ring for a shown score. Rings fill in sequence; `sizes` is the share of the total each one covers. */
export const ringFills = (shown: number, sizes: readonly number[]): number[] => {
  let start = 0;
  return sizes.map((s) => {
    const f = s <= 0 ? 0 : clamp01((shown - start) / s);
    start += s;
    return f;
  });
};

/** Split `total` into `n` equal parts (the default ring split). */
export const equalParts = (total: number, n: number): number[] => Array.from({length: n}, () => total / n);

/** Consecutive dots with the same colour form one group. */
export interface DotGroup {
  start: number;
  length: number;
}
export const dotGroups = (total: number, colorOf: (i: number) => string): DotGroup[] => {
  const groups: DotGroup[] = [];
  for (let i = 0; i < total; i++) {
    const last = groups[groups.length - 1];
    if (last && colorOf(i) === colorOf(i - 1)) last.length++;
    else groups.push({start: i, length: 1});
  }
  return groups;
};

/** Where the points pill stands at time `t` (seconds). `starts` are the start seconds of each slot, `end` the end of the last. */
export const pointsPillMath = (t: number, starts: readonly number[], end: number, pulsePeriod: number, settle: number) => {
  const n = starts.length;
  let idx = -1;
  for (let i = 0; i < n; i++) if (t >= starts[i]) idx = i;
  const live = idx >= 0 && t < end;
  const slotFrom = idx >= 0 ? starts[idx] : 0;
  const slotTo = idx >= 0 && idx < n - 1 ? starts[idx + 1] : end;
  const since = idx >= 0 ? t - slotFrom : 0;
  const fill = idx >= 0 ? clamp01((t - slotFrom) / Math.max(1e-6, slotTo - slotFrom)) : 0;
  const last = n > 0 && idx === n - 1;
  // pulse once per period on the last slot, after the drop has settled
  const ps = since - settle;
  const pulse = last && ps >= 0 ? Math.pow(Math.max(0, 1 - (ps % pulsePeriod) / (pulsePeriod / 3)), 2) : 0;
  return {n, idx, live, since, fill, last, pulse};
};

/** Entrance of the brand badge (seconds after `since`): the logo alone, then each word in turn. Pure. */
export const BADGE_TIMING = {logoDelay: 0.2, logoLen: 0.5, textAfterLogo: 0.7, lineStagger: 0.13, textLen: 0.62} as const;
/** Distance the words travel while sliding out, reference units. */
export const BADGE_SLIDE = 12;
