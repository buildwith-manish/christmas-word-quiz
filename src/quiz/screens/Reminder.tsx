import React from 'react';
import {SPRING, iosSpring} from '../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';
import {SCREEN_OUT_SEC, clamp01, type LevelRef} from './shared';

export type ReminderProps = {
  theme: QuizTheme;
  frame: number;
  /** Length of the reminder, seconds. */
  dur: number;
  level: LevelRef;
  /** `pill`: a glass pill that rises over the round. `banner`: a wide banner dropping from the top. */
  variant?: 'pill' | 'banner';
  text: string;
  /** Short leading glyph text (an emoji or a letter). Optional. */
  lead?: string;
  /** Draw the level backdrop (default false: the reminder normally lies over the round's own screen). */
  backdrop?: boolean;
  /** Seconds the exit rests before it starts (so the pill is still visible at the end of its hold). */
  restSec?: number;
};

export const reminderMarks = (dur: number, restSec = 0.3) => ({in: 0, out: Math.max(0, dur - SCREEN_OUT_SEC - restSec)});

/** The subscribe reminder. The text is the format's copy, passed in; nothing is written here. */
export const Reminder: React.FC<ReminderProps> = ({theme, frame, dur, level, variant = 'pill', text, lead, backdrop = false, restSec = 0.3}) => {
  const t = frame / theme.canvas.fps;
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const m = reminderMarks(dur, restSec);
  const inP = iosSpring(t, SPRING.SMOOTH);
  const outP = t < m.out ? 0 : clamp01(iosSpring(t - m.out, SCREEN_OUT_SEC * 0.6));
  const opacity = Math.min(1, inP * 1.4) * (1 - outP);
  const banner = variant === 'banner';
  const w = Math.min(banner ? 640 : 520, L.content.w);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {backdrop ? <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} /> : null}
      <div
        style={{
          ...glassPanel(theme, banner ? theme.quiz.radius.xl : theme.quiz.radius.pill, {accent: lv.accent}),
          position: 'absolute', left: '50%', width: r(w), marginLeft: -r(w) / 2, top: r(banner ? L.safeTop : L.frame.h * 0.42),
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: r(12), padding: `${r(14)}px ${r(20)}px`, boxSizing: 'border-box', opacity,
          transform: `translateY(${banner ? -r(120) * (1 - inP) - r(120) * outP : r(14) * (1 - inP)}px) scale(${(0.96 + 0.04 * inP) * (1 - 0.06 * outP)})`,
        }}
      >
        {lead ? <span style={textStyle(theme, 'body', {scale: 1.2})}>{lead}</span> : null}
        <span style={{...textStyle(theme, 'body', {scale: 1.1}), fontWeight: 600, whiteSpace: banner ? 'normal' : 'nowrap'}}>{text}</span>
      </div>
    </div>
  );
};
