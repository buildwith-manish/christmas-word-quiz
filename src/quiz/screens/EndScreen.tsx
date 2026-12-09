import React from 'react';
import {SPRING} from '../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';
import {clamp01, riseStyle, springIn, timeOf, type LevelRef} from './shared';

export type EndIcon = 'comment' | 'question' | 'list' | 'bell' | 'play';
export type EndLine = {text: string; /** Seconds from the start at which it appears (its voice slot). */ at: number; icon?: EndIcon};

export type EndScreenProps = {
  theme: QuizTheme;
  frame: number;
  /** Length of the end screen, seconds. */
  dur: number;
  level: LevelRef;
  /** `cards`: the lines as a stack of notification-style cards. `headline`: eyebrow, big headline, lines as plain text. */
  variant?: 'cards' | 'headline';
  eyebrow?: string;
  headline?: string;
  lines: EndLine[];
  /** Draw outlines where the platform's end-screen elements go (guides only). Default true. */
  slots?: boolean;
  slotLabel?: string;
  /** Seconds the slots appear at, and the fade to black at the end. */
  slotsAt?: number;
  fadeSec?: number;
};

const ICON_PATH: Record<EndIcon, string> = {
  comment: 'M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  question: 'M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8 M12 17h.01',
  list: 'M10 6h10M10 12h10M10 18h10M3.5 6l1.5 1.5L7.5 4.5M3.5 12l1.5 1.5 2.5-3M3.5 18l1.5 1.5 2.5-3',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21a2 2 0 0 0 4 0',
  play: 'M10.5 9.5l4 2.5-4 2.5z',
};
const ICON_ORDER: EndIcon[] = ['comment', 'question', 'list', 'bell', 'play'];

type Box = {x: number; y: number; w: number; h: number};

/** Where the platform's end-screen elements sit, in reference units. Always the bottom half; the top half is ours. */
export const endSlots = (theme: QuizTheme): {videoLeft: Box; videoRight: Box; subscribe: Box} => {
  const {w, h} = layoutOf(theme).frame;
  if (theme.quiz.orientation === 'landscape') {
    return {videoLeft: {x: 130, y: 400, w: 360, h: 202}, videoRight: {x: w - 130 - 360, y: 400, w: 360, h: 202}, subscribe: {x: w / 2 - 70, y: 431, w: 140, h: 140}};
  }
  const sw = 300;
  return {videoLeft: {x: w / 2 - sw - 12, y: h * 0.56, w: sw, h: 169}, videoRight: {x: w / 2 + 12, y: h * 0.56, w: sw, h: 169}, subscribe: {x: w / 2 - 70, y: h * 0.56 + 200, w: 140, h: 140}};
};

export const endScreenMarks = (dur: number, fadeSec = 1) => ({fade: Math.max(0, dur - fadeSec), end: dur});

/** The closing screen. Everything is drawn in the top half; the bottom half holds only the faint slot guides. */
export const EndScreen: React.FC<EndScreenProps> = ({theme, frame, dur, level, variant = 'cards', eyebrow, headline, lines, slots = true, slotLabel, slotsAt = 1.5, fadeSec = 1}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const m = endScreenMarks(dur, fadeSec);
  const fade = clamp01((t - m.fade) / Math.max(1e-6, m.end - m.fade));
  const sl = endSlots(theme);
  const slotP = springIn(t, slotsAt, SPRING.SNAPPY);
  const guide = (b: Box, round: boolean, label?: string) => (
    <div
      style={{
        position: 'absolute', left: r(b.x), top: r(b.y), width: r(b.w), height: r(b.h), boxSizing: 'border-box', borderRadius: round ? r(b.w / 2) : r(radius.md),
        border: `${r(1)}px solid ${color.hairline}`, opacity: slotP, transform: `scale(${0.96 + 0.04 * slotP})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {label ? <span style={textStyle(theme, 'caption', {color: color.text.hint})}>{label}</span> : null}
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      <div
        style={{
          position: 'absolute', left: r(L.safeX), right: r(L.safeX), top: r(L.content.top), height: r(L.frame.h / 2 - L.content.top - 12),
          display: 'flex', flexDirection: 'column', justifyContent: variant === 'headline' ? 'center' : 'flex-start', alignItems: variant === 'headline' ? 'center' : 'stretch',
          gap: r(10), textAlign: variant === 'headline' ? 'center' : 'left',
        }}
      >
        {eyebrow ? <div style={{...textStyle(theme, 'label', {color: lv.accent}), ...riseStyle(springIn(t, 0.1, SPRING.GENTLE), r(12))}}>{eyebrow}</div> : null}
        {headline ? <div style={{...textStyle(theme, 'title', {scale: variant === 'headline' ? 1.5 : 1}), ...riseStyle(springIn(t, 0.25, SPRING.GENTLE), r(20))}}>{headline}</div> : null}
        {lines.map((ln, i) => {
          const p = springIn(t, ln.at, SPRING.GENTLE);
          const icon = ln.icon ?? ICON_ORDER[i % ICON_ORDER.length];
          return variant === 'cards' ? (
            <div key={`${ln.text}-${i}`} style={{...glassPanel(theme, radius.xl, {accent: lv.accent, depth: 0.6}), display: 'flex', alignItems: 'center', gap: r(14), padding: `${r(8)}px ${r(14)}px`, ...riseStyle(p, r(14))}}>
              <div style={{flex: 'none', width: r(36), height: r(36), borderRadius: r(radius.md), background: lv.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg viewBox="0 0 24 24" width={r(22)} height={r(22)} fill="none" stroke={color.onAccent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={ICON_PATH[icon]} /></svg>
              </div>
              <div style={textStyle(theme, 'body')}>{ln.text}</div>
            </div>
          ) : (
            <div key={`${ln.text}-${i}`} style={{...textStyle(theme, 'body', {color: color.text.secondary, scale: 1.15}), ...riseStyle(p, r(12))}}>{ln.text}</div>
          );
        })}
      </div>
      {slots ? (
        <>
          {guide(sl.videoLeft, false, slotLabel)}
          {guide(sl.videoRight, false, slotLabel)}
          {guide(sl.subscribe, true)}
        </>
      ) : null}
      <div style={{position: 'absolute', inset: 0, background: color.black, opacity: fade, pointerEvents: 'none'}} />
    </div>
  );
};
