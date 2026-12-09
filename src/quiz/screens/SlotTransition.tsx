import React from 'react';
import {iosEase} from '../../kit/motion';
import type {QuizTheme} from '../theme';
import {clamp01, timeOf} from './shared';

export type SlotTransitionProps = {
  theme: QuizTheme;
  frame: number;
  /** Length of the slot, seconds. The exit ends exactly here. */
  dur: number;
  /** Seconds to fade in (default 0.15) and to settle out (default 0.3). */
  inSec?: number;
  outSec?: number;
  /** Scale reached at the end of the exit (default 0.985). */
  outScale?: number;
  children?: React.ReactNode;
};

/** Slot-local second at which the exit (and its sound) starts. */
export const slotTransitionCue = (dur: number, outSec = 0.3): number => Math.max(0, dur - outSec);

/** Soft handover between two slots: fades in, then fades out while settling back a little. Never changes the slot length. */
export const SlotTransition: React.FC<SlotTransitionProps> = ({theme, frame, dur, inSec = 0.15, outSec = 0.3, outScale = 0.985, children}) => {
  const t = timeOf(theme, frame);
  const fadeIn = iosEase(clamp01(t / inSec));
  const out = iosEase(clamp01((t - slotTransitionCue(dur, outSec)) / outSec));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fadeIn * (1 - out), transform: `scale(${1 - (1 - outScale) * out})`, transformOrigin: '50% 50%'}}>
      {children}
    </div>
  );
};
