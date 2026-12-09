import React from 'react';
import {iosEase} from '../../kit/motion';
import {IosBackground, levelStyle, type QuizTheme} from '../theme';
import {clamp01, timeOf, type LevelRef} from './shared';

export type WipeVariant = 'circle' | 'sweep' | 'curtain';

export type WipeProps = {
  theme: QuizTheme;
  frame: number;
  /** Length of the wipe, seconds. */
  dur: number;
  fromLevel: LevelRef;
  toLevel: LevelRef;
  /** `circle` (iris), `sweep` (skewed edge, left to right) or `curtain` (opens from the centre). */
  variant?: WipeVariant;
  /** Drawn on the old backdrop (the round that is leaving). */
  under?: React.ReactNode;
  /** Drawn on the new backdrop, clipped to the part the wipe has revealed (the incoming screen). */
  over?: React.ReactNode;
};

/** Skew of the sweep edge, percent of the width. */
const SWEEP_SKEW = 12;
/** Circle radius at p = 1, percent of the reference radius (large enough to cover the corners). */
const CIRCLE_MAX = 80;

/** Clip path of the revealed (new) layer at progress `p` (0..1). Pure. */
export const wipeClip = (variant: WipeVariant, p: number): string => {
  if (variant === 'sweep') {
    const e = -SWEEP_SKEW + p * (100 + 2 * SWEEP_SKEW);
    return `polygon(0 0, ${e + SWEEP_SKEW}% 0, ${e - SWEEP_SKEW}% 100%, 0 100%)`;
  }
  if (variant === 'curtain') return `inset(0 ${50 - 50 * p}% 0 ${50 - 50 * p}%)`;
  return `circle(${CIRCLE_MAX * p}% at 50% 50%)`;
};

/** Wipe progress 0..1 at `t` seconds (kit ease, settled exactly at `dur`). */
export const wipeProgress = (t: number, dur: number): number => (dur <= 0 ? 1 : iosEase(clamp01(t / dur)));

/** Sound/voice marks, seconds from the start: the whoosh at 0, the reveal done at `dur`. */
export const wipeMarks = (dur: number) => ({whoosh: 0, done: dur});

/** The colour wipe between screens: the next level's backdrop grows over the old one. All content comes from props. */
export const Wipe: React.FC<WipeProps> = ({theme, frame, dur, fromLevel, toLevel, variant = 'circle', under, over}) => {
  const p = wipeProgress(timeOf(theme, frame), dur);
  const a = levelStyle(theme, fromLevel);
  const b = levelStyle(theme, toLevel);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <IosBackground theme={theme} accent={a.accent} background={a.background} frame={frame} />
      {under}
      <div style={{position: 'absolute', inset: 0, clipPath: wipeClip(variant, p)}}>
        <IosBackground theme={theme} accent={b.accent} background={b.background} frame={frame} />
        {over}
      </div>
    </div>
  );
};
