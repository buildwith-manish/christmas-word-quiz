import React from 'react';
import {SPRING} from '../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';
import {Rings, countUp, type ScoreLevel} from './Rings';
import {clamp01, exitSpring, riseStyle, springIn, timeOf, type LevelRef} from './shared';

export type ScoreCardProps = {
  theme: QuizTheme;
  frame: number;
  dur: number;
  /** Level whose backdrop the card sits on. */
  level: LevelRef;
  /** `rings`: activity rings beside the counter and rows. `bars`: counter on top, one progress bar per level. */
  variant?: 'rings' | 'bars';
  levels: ScoreLevel[];
  /** Questions played so far and in the episode (the counter reads "played/total"). */
  played: number;
  total: number;
  /** Line shown with the card (the spoken line). */
  line?: string;
  heading?: string;
};

export const scoreCardMarks = () => ({ringsAt: 0.35, ringsLen: 0.9, text: 1.1});

/** Mid-episode score card. Numbers, level names and the line come from props (episode data). */
export const ScoreCard: React.FC<ScoreCardProps> = ({theme, frame, dur, level, variant = 'rings', levels, played, total, line, heading}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const m = scoreCardMarks();
  const panel = springIn(t, 0, SPRING.GENTLE);
  const out = exitSpring(t, dur);
  const lineP = springIn(t, m.text, SPRING.GENTLE);
  const count = countUp(t - m.ringsAt, m.ringsLen, played);
  const portrait = theme.quiz.orientation === 'portrait';
  const counter = (
    <div style={textStyle(theme, 'number', {scale: 0.55})}>
      {count}
      <span style={{color: color.text.secondary}}>/{total}</span>
    </div>
  );
  const rows = levels.map((l, i) => {
    const s = levelStyle(theme, l.level);
    const p = springIn(t, m.ringsAt + i * 0.12);
    return (
      <div key={`${l.level}-${i}`} style={{display: 'flex', alignItems: 'center', gap: r(12), ...riseStyle(p, r(8))}}>
        <div style={{width: r(14), height: r(14), borderRadius: r(7), background: s.accent, flex: 'none'}} />
        <span style={textStyle(theme, 'body', {color: color.text.secondary})}>{l.name ?? String(l.level)}</span>
        <span style={{...textStyle(theme, 'counter', {scale: 1.2}), marginLeft: 'auto'}}>{l.done}/{l.total}</span>
      </div>
    );
  });
  const bars = (
    <div style={{display: 'flex', flexDirection: 'column', gap: r(14), width: '100%'}}>
      {levels.map((l, i) => {
        const s = levelStyle(theme, l.level);
        const fill = (l.total > 0 ? clamp01(l.done / l.total) : 0) * clamp01((t - m.ringsAt - i * 0.12) / m.ringsLen);
        return (
          <div key={`${l.level}-${i}`}>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={textStyle(theme, 'label', {color: color.text.secondary})}>{l.name ?? String(l.level)}</span>
              <span style={textStyle(theme, 'counter', {scale: 1.2})}>{l.done}/{l.total}</span>
            </div>
            <div style={{height: r(12), borderRadius: r(6), background: color.fillStrong, marginTop: r(6)}}>
              <div style={{width: `${fill * 100}%`, height: '100%', borderRadius: r(6), background: s.accent}} />
            </div>
          </div>
        );
      })}
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      <div style={{position: 'absolute', left: r(L.safeX), right: r(L.safeX), top: r(L.content.top), bottom: r(L.safeBottom), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            ...glassPanel(theme, radius.card, {accent: lv.accent}),
            width: '100%', maxWidth: r(portrait ? 640 : 1000), padding: r(32), display: 'flex', flexDirection: portrait || variant === 'bars' ? 'column' : 'row', alignItems: 'center', gap: r(32),
            opacity: clamp01(panel * 1.5), transform: `scale(${0.94 + 0.06 * panel})`,
          }}
        >
          {variant === 'rings' ? <Rings theme={theme} t={t - m.ringsAt} levels={levels} fillSec={m.ringsLen} /> : null}
          <div style={{flex: 1, minWidth: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: r(16)}}>
            {heading ? <div style={textStyle(theme, 'label', {color: color.text.secondary})}>{heading}</div> : null}
            {counter}
            {variant === 'rings' ? rows : bars}
            {line ? <div style={{...textStyle(theme, 'body', {color: color.text.secondary, scale: 1.1}), ...riseStyle(lineP, r(10))}}>{line}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
};
