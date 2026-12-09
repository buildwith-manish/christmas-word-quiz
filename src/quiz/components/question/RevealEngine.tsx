import React from 'react';
import type {QuizTheme} from '../../theme';
import {ChoiceChip} from './ChoiceChip';
import {REVEAL_DEFAULTS, optionStatesAt, type OptionState, type RevealMode, type RevealTimings} from './reveal';
import {px, useSeconds} from './common';

export interface RevealEngineProps {
  theme: QuizTheme;
  /** Option texts, from the episode file. */
  options: readonly string[];
  /** Index of the correct option. */
  answer: number;
  /** Scene clock in seconds. Omit to use the current frame. */
  t?: number;
  /** Second the reveal starts (the start of the hold). */
  from: number;
  mode: RevealMode;
  accent?: string;
  /** Second the chips entered. Default: 0 (the scene starts with the question). */
  enterAt?: number;
  /** Seconds between chip entrances. Default: the theme's tight stagger. */
  staggerSec?: number;
  timings?: Partial<RevealTimings>;
  gap?: number;
  chipHeight?: number;
  width?: number;
  letters?: string;
  /** Custom renderer for the states, in place of the default chip list. */
  children?: (states: OptionState[]) => React.ReactNode;
}

/** The answer chips and their reveal: frozen hold, wrong options grey out (one by one, or together), the correct one lights up and pops. */
export const RevealEngine: React.FC<RevealEngineProps> = ({theme, options, answer, t: tProp, from, mode, accent, enterAt = 0, staggerSec, timings, gap = 14, chipHeight = 88, width, letters, children}) => {
  const t = useSeconds(theme, tProp);
  const tm = {...REVEAL_DEFAULTS, ...timings};
  const states = optionStatesAt(options.length, answer, t - from, mode, tm);
  if (children) return <>{children(states)}</>;
  const step = staggerSec ?? theme.motion.stagger.tight;
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: px(theme, gap), width: width === undefined ? '100%' : px(theme, width)}}>
      {states.map((s) => (
        <ChoiceChip
          key={s.index}
          theme={theme}
          index={s.index}
          text={options[s.index]}
          state={s.chipState === 'greyed' ? 'idle' : s.chipState}
          grey={s.phase === 'eliminated' ? 1 : s.phase === 'eliminating' ? s.elim : 0}
          highlight={s.highlight}
          t={t}
          enterAt={enterAt + s.index * step}
          stateAt={s.chipState === 'correct' ? from + s.stateAt : undefined}
          accent={accent}
          letters={letters}
          height={chipHeight}
        />
      ))}
    </div>
  );
};
