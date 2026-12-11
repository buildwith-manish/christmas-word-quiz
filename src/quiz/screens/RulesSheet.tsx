import React from 'react';
import {SPRING, staggerDelay} from '../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';
import {clamp01, exitSpring, riseStyle, springIn, timeOf, type LevelRef} from './shared';

export type RuleIcon = 'rule' | 'timer' | 'hearts' | 'points' | 'info';
export type RuleRow = {icon: RuleIcon; label: string; value: string};

export type RulesSheetProps = {
  theme: QuizTheme;
  frame: number;
  dur: number;
  level: LevelRef;
  /** `sheet`: slides up from the bottom over the dimmed screen. `card`: centred glass card. */
  variant?: 'sheet' | 'card';
  /** Small line over the heading ("Level 2"). */
  eyebrow?: string;
  heading: string;
  rows: RuleRow[];
  /** Line under the rows. */
  note?: string;
  /** Draw the backdrop (set false to lay the sheet over another screen). Default true. */
  backdrop?: boolean;
};

const ICON_PATH: Record<RuleIcon, string> = {
  rule: 'M5 8 H29 M10 17 H24 M14 26 H20',
  timer: 'M17 8 A11 11 0 1 0 17.01 8 M17 19 V12 M13 4 H21',
  hearts: 'M17 29 C4 20 5 8 12 8 C15 8 17 10 17 12 C17 10 19 8 22 8 C29 8 30 20 17 29 Z',
  points: 'M17 5 L21 13 L30 14 L23 20 L25 29 L17 24 L9 29 L11 20 L4 14 L13 13 Z',
  info: 'M17 15 V26 M17 8 V9',
};

const Glyph: React.FC<{theme: QuizTheme; icon: RuleIcon; accent: string}> = ({theme, icon, accent}) => {
  const r = (n: number) => ref(theme.canvas, n);
  return (
    <div style={{width: r(40), height: r(40), borderRadius: r(theme.quiz.radius.md), background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
      <svg width={r(24)} height={r(24)} viewBox="0 0 34 34" fill="none" stroke={theme.quiz.color.onAccent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d={ICON_PATH[icon]} />
      </svg>
    </div>
  );
};

/** The rules sheet. Rows and text come from the episode or the format; icons are plain strokes, no SF Symbols. */
export const RulesSheet: React.FC<RulesSheetProps> = ({theme, frame, dur, level, variant = 'sheet', eyebrow, heading, rows, note, backdrop = true}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const inP = springIn(t, 0, SPRING.SMOOTH);
  const out = exitSpring(t, dur);
  const presence = clamp01(inP) * (1 - out);
  const width = Math.min(variant === 'sheet' ? 840 : 520, L.content.w);
  const slide = variant === 'sheet' ? r(420) * ((1 - clamp01(inP)) + out) : 0;
  const scale = variant === 'card' ? 0.94 + 0.06 * presence : 1;
  const place: React.CSSProperties =
    variant === 'sheet'
      ? {left: 0, right: 0, bottom: r(L.safeBottom + 16), justifyContent: 'center'}
      : {left: 0, right: 0, top: r(L.content.top), bottom: r(L.safeBottom), alignItems: 'center', justifyContent: 'center'};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {backdrop ? <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} /> : null}
      <div style={{position: 'absolute', inset: 0, background: color.black, opacity: 0.45 * presence}} />
      <div style={{position: 'absolute', display: 'flex', ...place, transform: `translateY(${slide}px) scale(${scale})`, opacity: variant === 'card' ? presence : 1}}>
        <div style={{...glassPanel(theme, radius.card, {accent: lv.accent}), width: r(width), padding: `${r(20)}px 0 ${r(10)}px`}}>
          {variant === 'sheet' ? <div style={{width: r(44), height: r(5), borderRadius: r(3), background: color.text.hint, margin: `0 auto ${r(14)}px`}} /> : null}
          <div style={{padding: `0 ${r(24)}px ${r(10)}px`}}>
            {eyebrow ? <div style={textStyle(theme, 'label', {color: color.text.secondary})}>{eyebrow}</div> : null}
            <div style={textStyle(theme, 'title')}>{heading}</div>
          </div>
          {rows.map((row, i) => {
            const p = springIn(t, 0.15 + staggerDelay(i, theme.motion.stagger.tight));
            return (
              <div key={`${row.label}-${i}`} style={{display: 'flex', alignItems: 'center', gap: r(14), minHeight: r(56), padding: `${r(10)}px ${r(24)}px`, boxSizing: 'border-box', borderTop: `${r(1)}px solid ${color.hairline}`, ...riseStyle(p, r(10))}}>
                <Glyph theme={theme} icon={row.icon} accent={lv.accent} />
                <span style={{...textStyle(theme, 'body', {color: color.text.secondary}), flex: 'none', whiteSpace: 'nowrap'}}>{row.label}</span>
                <span style={{...textStyle(theme, 'body'), flex: 1, minWidth: 0, marginLeft: 'auto', textAlign: 'right', fontWeight: 700, lineHeight: 1.25}}>{row.value}</span>
              </div>
            );
          })}
          {note ? <div style={{...textStyle(theme, 'caption', {color: color.text.secondary, scale: 1.2}), padding: `${r(12)}px ${r(24)}px ${r(8)}px`, borderTop: `${r(1)}px solid ${color.hairline}`}}>{note}</div> : null}
        </div>
      </div>
    </div>
  );
};
export const rulesSheetMarks = () => ({in: 0, firstRow: 0.15});
