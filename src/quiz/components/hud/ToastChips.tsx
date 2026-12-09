import React from 'react';
import {glassPanel, layoutOf, ref, textStyle, type QuizTheme} from '../../theme';
import {iosEase, iosSpring, SPRING} from '../../../kit/motion';
import {clamp01, popSpring, secondsAt} from './shared';

export interface ToastTiming {
  frame: number;
  /** Seconds the chip starts to pop in. */
  at: number;
  /** Seconds on screen from `at`, including the exit. */
  dur: number;
  /** Seconds of the exit at the end of `dur`. */
  outSec: number;
}

export interface ToastChipProps extends ToastTiming {
  theme: QuizTheme;
  accent?: string;
  /** Max width in reference units. */
  maxWidth?: number;
  children: React.ReactNode;
}

/**
 * Toast chip: the pop spring drives the entrance; once settled it presses to 0.96 and the spring brings it back
 * (skipped if the slot is too short). The exit uses the snappy spring.
 */
export const ToastChip: React.FC<ToastChipProps> = ({theme, frame, at, dur, outSec, accent, maxWidth, children}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const t = secondsAt(theme, frame);
  const exitAt = at + dur - outSec;
  const exit = iosSpring(t - exitAt, SPRING.SNAPPY);
  if (t < at || exit >= 0.999) return null;
  const p = Math.max(0, popSpring(t - at)) * (1 - exit);
  if (p <= 0.001) return null;
  const settle = 0.4;
  const pressDown = 0.08;
  const pressAt = at + settle;
  const hasPress = pressAt + pressDown + settle <= exitAt;
  const down = iosEase(clamp01((t - pressAt) / pressDown));
  const back = popSpring(t - (pressAt + pressDown));
  const press = hasPress ? 1 - 0.04 * down * (1 - back) : 1;
  return (
    <div
      style={{
        ...glassPanel(theme, theme.quiz.radius.pill, {depth: 0.4}),
        display: 'inline-flex',
        alignItems: 'center',
        gap: r(10),
        maxWidth: maxWidth === undefined ? undefined : r(maxWidth),
        padding: `${r(10)}px ${r(18)}px ${r(10)}px ${r(14)}px`,
        opacity: clamp01(p),
        transform: `translateY(${r(-16) * (1 - p)}px) scale(${(0.7 + 0.3 * p) * press})`,
        transformOrigin: 'top center',
      }}
    >
      {accent ? <div style={{width: r(10), height: r(10), borderRadius: '50%', background: accent, flex: 'none'}} /> : null}
      {children}
    </div>
  );
};

/** The text of a chip: label role, scaled to chip size. */
export const chipText = (theme: QuizTheme): React.CSSProperties => ({...textStyle(theme, 'label', {scale: 0.85}), whiteSpace: 'nowrap'});

/** Centres a chip horizontally inside the safe box at `top` (reference units). */
export const ChipRow: React.FC<{theme: QuizTheme; top: number; children: React.ReactNode}> = ({theme, top, children}) => {
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  return (
    <div style={{position: 'absolute', left: r(L.content.left), width: r(L.content.w), top: r(top), display: 'flex', justifyContent: 'center'}}>
      {children}
    </div>
  );
};

export interface ChipLine {
  text: string;
  accent?: string;
}

export interface ChipStackProps extends ToastTiming {
  theme: QuizTheme;
  lines: readonly ChipLine[];
  /** Seconds between one chip and the next. */
  stagger: number;
  /** Top edge in reference units (centred across the safe box). Ignored when `box` is given. */
  top?: number;
  /** Centre the stack in this box (reference units) instead. */
  box?: {left: number; top: number; width: number; height: number};
}

/** Chips stacked in the centre, popping in one after another, leaving together. Lines come from the episode file. */
export const ChipStack: React.FC<ChipStackProps> = ({theme, lines, stagger, top, box, frame, at, dur, outSec}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const stack = (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(8)}}>
      {lines.map((l, i) => (
        <ToastChip key={`${i}-${l.text}`} theme={theme} frame={frame} at={at + i * stagger} dur={dur - i * stagger} outSec={outSec} accent={l.accent}>
          <div style={chipText(theme)}>{l.text}</div>
        </ToastChip>
      ))}
    </div>
  );
  if (box) {
    return (
      <div style={{position: 'absolute', left: r(box.left), top: r(box.top), width: r(box.width), height: r(box.height), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {stack}
      </div>
    );
  }
  return <ChipRow theme={theme} top={top ?? layoutOf(theme).content.top}>{stack}</ChipRow>;
};

export interface SourceLineProps {
  theme: QuizTheme;
  frame: number;
  at: number;
  /** Fade-in length, seconds. */
  inSec: number;
  top: number;
  /** The full line, e.g. "Source: <name>". Built by the scene from the episode file. Empty text throws. */
  text: string;
}

/** Small line under a reveal. Throws when the text is empty, so an episode can never ship without its source. */
export const SourceLine: React.FC<SourceLineProps> = ({theme, frame, at, inSec, top, text}) => {
  if (text.trim() === '') throw new Error('SourceLine: text is empty. Set the source in the episode file before rendering.');
  const o = clamp01((secondsAt(theme, frame) - at) / Math.max(1e-6, inSec));
  if (o <= 0) return null;
  return (
    <ChipRow theme={theme} top={top}>
      <div style={{...textStyle(theme, 'caption', {color: theme.quiz.color.text.secondary}), opacity: o, whiteSpace: 'nowrap'}}>{text}</div>
    </ChipRow>
  );
};
