import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {BONUS_PROMPTS, BONUS_TITLES, type BonusType} from '../../data/bonus';
import {SfxTrack, type SfxEvent} from '../../quiz/sound/SfxTrack';
import {AnswerText} from '../AnswerText';
import {Confetti} from '../Confetti';
import type {Pt} from '../layout';
import {clamp01, lerp, spr, textSpring} from '../motion';
import {DISPLAY, RB, UI} from '../theme';
import {CLOCKS, remainingAt, tickPulse} from './clock';
import type {BonusLayout} from './layout';
import {BonusStar} from './Star';

const TitlePill: React.FC<{title: string; B: BonusLayout; t: number}> = ({title, B, t}) => {
  const p = textSpring(t, 0.1, 0.5);
  const k = B.k;
  return (
    <div style={{position: 'absolute', left: 0, width: B.w, top: B.titleY - 42 * k, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * -18}px) scale(${0.96 + 0.04 * p})`}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14 * k,
          height: 84 * k,
          padding: `0 ${36 * k}px 0 ${22 * k}px`,
          borderRadius: 42 * k,
          background: 'rgba(7,31,25,0.62)',
          boxShadow: 'inset 0 0 0 2px rgba(242,195,90,0.55), 0 14px 34px rgba(0,0,0,0.3)',
          backdropFilter: 'blur(14px)',
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: 46 * k,
          letterSpacing: '0.01em',
          color: RB.cream,
          whiteSpace: 'nowrap',
        }}
      >
        <BonusStar size={46 * k} />
        {title}
      </div>
    </div>
  );
};

export interface BonusFrameProps {
  type: BonusType;
  /** Seconds on the round's own clock. */
  t: number;
  B: BonusLayout;
  /** Round-specific sounds, on top of the shared tick / reveal / shimmer / exit set. */
  sfx?: readonly SfxEvent[];
  /** Reveal the answer as gold text where the prompt was, with a glow behind it. */
  answer?: {text: string; also?: string[]};
  /** Where the confetti bursts (default: the answer position). */
  burst?: Pt;
  children?: React.ReactNode;
}

/**
 * Shared wrapper for every bonus round: the exit (everything eases up and out together), title pill, prompt line,
 * timer ring, the shared sounds, and the reveal (glow, answer text, confetti). The round draws its pictures as children.
 */
export const BonusFrame: React.FC<BonusFrameProps> = ({type, t, B, sfx = [], answer, burst, children}) => {
  const {fps} = useVideoConfig();
  const c = CLOCKS[type];
  const ex = textSpring(t, c.exit, 0.55);
  const {rem, sec} = remainingAt(t, c);
  const promptP = textSpring(t, 1.1, 0.5) * (1 - textSpring(t, c.playEnd - 0.1, 0.4));
  const ringVis = textSpring(t, c.playStart - 0.25, 0.5) * (1 - textSpring(t, c.playEnd + 0.05, 0.4));
  const warm = clamp01(3 - sec);
  const ringCol = `rgb(${Math.round(lerp(242, 232, warm))},${Math.round(lerp(195, 98, warm))},${Math.round(lerp(90, 120, warm))})`;
  const pulse = tickPulse(t, c.playEnd);
  const r = B.ring.r;
  const size = (r + 18) * 2;
  const circ = 2 * Math.PI * r;
  const digit = sec > 0 ? Math.ceil(sec - 1e-6) : 0;
  const glowP = spr(t, c.reveal, 0.7);
  const at = burst ?? B.answer;
  const events: SfxEvent[] = [
    {sfx: 'tick', at: c.playEnd - 3, volume: 0.32},
    {sfx: 'tick', at: c.playEnd - 2, volume: 0.38},
    {sfx: 'tick-urgent', at: c.playEnd - 1, volume: 0.42},
    {sfx: 'tink', at: c.playEnd, volume: 0.4},
    {sfx: 'reveal-soft', at: c.reveal + 0.05, volume: 0.8},
    {sfx: 'shimmer', at: c.confetti, volume: 0.5},
    {sfx: 'swish', at: c.exit, volume: 0.3},
    ...sfx,
  ];
  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-26 * ex}px) scale(${1 + 0.02 * ex})`, filter: ex > 0.01 ? `blur(${ex * 8}px)` : undefined}}>
      <SfxTrack events={events} fps={fps} />
      {children}
      <TitlePill title={BONUS_TITLES[type]} B={B} t={t} />
      <div style={{position: 'absolute', left: 0, width: B.w, top: B.promptY - 30, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: B.portrait ? 42 : 46, color: RB.cream, opacity: promptP * 0.9, transform: `translateY(${(1 - promptP) * 12}px)`}}>
        {BONUS_PROMPTS[type]}
      </div>
      <svg width={size} height={size} style={{position: 'absolute', left: B.ring.x - size / 2, top: B.ring.y - size / 2, opacity: ringVis, transform: `scale(${1 + 0.06 * pulse})`, overflow: 'visible'}}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,241,214,0.16)" strokeWidth="9" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={ringCol} strokeWidth="9" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - rem)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        {digit > 0 ? (
          <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY} fontWeight={700} fontSize={r * 1.05} fill={RB.cream}>
            {digit}
          </text>
        ) : null}
      </svg>
      {answer ? (
        <>
          <div style={{position: 'absolute', left: B.answer.x - 520, top: B.answer.y - 120, width: 1040, height: 240, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(242,195,90,0.34) 0%, rgba(242,195,90,0) 68%)', opacity: glowP}} />
          {t >= c.reveal ? <AnswerText text={answer.text} t={t} start={c.reveal + 0.15} x={B.answer.x} y={B.answer.y} width={B.w} size={B.answer.size} also={answer.also} /> : null}
        </>
      ) : null}
      <Confetti x={at.x} y={at.y} tau={t - c.confetti} width={B.w} height={B.h} scale={B.portrait ? 0.9 : 1} />
    </AbsoluteFill>
  );
};
