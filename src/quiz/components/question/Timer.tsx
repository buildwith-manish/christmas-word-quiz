import React from 'react';
import {AbsoluteFill} from 'remotion';
import {enter, leave} from '../../../kit/motion';
import {glassPanel, mixHex, textStyle, type QuizTheme} from '../../theme';
import {clamp01, ease, fitFont, measureWidth, mix, motionStyle, px, spring, useSeconds} from './common';
import {DEFAULT_URGENT_SEC, PILL, digitStart, pillPlan, timerMath} from './timerMath';

export type TimerVariant = 'ring' | 'island' | 'bar' | 'pill' | 'number';

/** What every timer variant takes. Times are seconds on the scene clock; sizes are 1280x720 reference units. */
export interface TimerBaseProps {
  theme: QuizTheme;
  /** Scene clock in seconds. Omit to use the current frame. */
  t?: number;
  /** Second the clock starts. Nothing runs before it. */
  start: number;
  /** Clock length in seconds. */
  duration: number;
  /** Level accent (levelStyle(...).accent). The last `urgentSec` seconds blend to the theme's alert colour. */
  accent: string;
  /** Last this-many seconds are urgent. Engine `urgentSec`. */
  urgentSec?: number;
  /** Before `start` the box stays (empty) so the layout does not move. Set false to render nothing instead. */
  holdSpace?: boolean;
}

const urgentColor = (theme: QuizTheme, accent: string, urgentElapsed: number, urgent: boolean): string =>
  urgent ? mix(theme.quiz.color.alertSoft, ease(urgentElapsed, 0, 0.2), accent) : accent;

/** Digit change: the old digit rises and blurs out while the new one rises in, both on the kit's enter/leave. */
const Digits: React.FC<{theme: QuizTheme; t: number; start: number; duration: number; seconds: number; urgentSec: number; color: (d: number) => string; style: React.CSSProperties; box: React.CSSProperties}> = ({theme, t, start, duration, seconds, urgentSec, color, style, box}) => {
  const total = Math.round(duration);
  const at = digitStart(start, duration, seconds);
  const swap = seconds < total;
  const now = swap ? enter(t, at, theme.motion.spring.SNAPPY, theme.canvas.fps) : null;
  const prev = swap ? leave(t, at, theme.motion.spring.SNAPPY, theme.canvas.fps) : null;
  const showPrev = prev !== null && t - at < 0.4;
  void urgentSec;
  return (
    <>
      {showPrev && prev ? <div style={{...box, ...style, color: color(seconds + 1), ...motionStyle(theme, {...prev, y: prev.y * 0.7})}}>{seconds + 1}</div> : null}
      <div style={{...box, ...style, color: color(seconds), ...(now ? motionStyle(theme, now) : null)}}>{seconds}</div>
    </>
  );
};

/* ------------------------------------------------------------------ ring */

export interface TimerRingProps extends TimerBaseProps {
  /** Outer diameter, reference units. */
  size: number;
  digits?: 'center' | 'below' | 'none';
  /** 'drain' (us-states: the arc shrinks) or 'fill' (nfl: the arc grows). */
  direction?: 'drain' | 'fill';
  /** Second the get-ready entrance starts (disc, ring, digit stagger in; the arc sweeps round before `start`). */
  readyAt?: number;
  /** Seconds between the end of the clock and the moment the timer has dissolved. 0 keeps it. */
  dissolveSec?: number;
}

export const TimerRing: React.FC<TimerRingProps> = ({theme, t: tProp, start, duration, accent, size, urgentSec = DEFAULT_URGENT_SEC, digits = 'center', direction = 'drain', readyAt, dissolveSec = 0, holdSpace = true}) => {
  const t = useSeconds(theme, tProp);
  const m = timerMath(t, start, duration, urgentSec);
  const {color: C} = theme.quiz;
  const d = px(theme, size);
  const stroke = d * 0.075;
  const r = (d - stroke) / 2;
  const c = d / 2;
  const len = 2 * Math.PI * r;
  const stagger = theme.motion.stagger.base;

  const rise = (s: number) => (readyAt === undefined ? 1 : clamp01(spring(theme, t, s, 'SNAPPY') * 1.4));
  const discA = rise(readyAt ?? 0);
  const digitA = rise((readyAt ?? 0) + stagger);
  const ringA = rise((readyAt ?? 0) + 2 * stagger);
  const sweepFrom = (readyAt ?? 0) + 2 * stagger;
  const sweep = readyAt === undefined || t >= start ? 1 : ease(t, sweepFrom, Math.max(1 / theme.canvas.fps, start - sweepFrom));
  const frac = Math.min(direction === 'drain' ? m.remaining : m.fill, sweep);
  const color = urgentColor(theme, accent, m.urgentElapsed, m.urgent);
  const dissolve = dissolveSec > 0 && t > start + duration ? ease(t, start + duration, dissolveSec) : 0;
  const scale = (1 + 0.04 * m.pulse) * (1 + 0.04 * dissolve);

  if (!m.started && readyAt === undefined) return holdSpace ? <div style={{width: d, height: d}} /> : null;
  if (readyAt !== undefined && t < readyAt) return holdSpace ? <div style={{width: d, height: d}} /> : null;

  const headA = (360 * frac * Math.PI) / 180;
  const discD = d - 2 * stroke - d * 0.06;
  const digitPx = d * 0.4;
  const box: React.CSSProperties = {position: 'absolute', left: 0, width: d, height: digitPx, display: 'flex', alignItems: 'center', justifyContent: 'center', top: digits === 'below' ? d + d * 0.06 : c - digitPx / 2};
  const digitStyle = {...textStyle(theme, 'number'), fontSize: digitPx, lineHeight: 1};
  const ticks = Array.from({length: Math.max(1, Math.round(duration))}, (_, i) => i + 1);
  const ticksN = ticks.length;
  const tickStep = Math.ceil(ticksN / 12);

  return (
    <div style={{position: 'relative', width: d, height: d, opacity: 1 - dissolve, transform: `scale(${scale})`}}>
      {digits === 'center' ? <div style={{position: 'absolute', left: c - discD / 2, top: c - discD / 2, width: discD, height: discD, opacity: discA, ...glassPanel(theme, 999, {depth: 0.5})}} /> : null}
      <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: ringA}}>
        <circle cx={c} cy={c} r={r} fill="none" stroke={C.fill} strokeWidth={stroke} />
        {ticks
          .filter((k) => k % tickStep === 0 || k === ticksN)
          .map((k) => {
            const a = ((360 - (k * 360) / ticksN) * Math.PI) / 180;
            const r1 = r - stroke / 2 - d * 0.02;
            const r2 = r1 - d * 0.035;
            const dim = 1 - 0.6 * ease(t, start + (direction === 'drain' ? k : duration - k) - 0.2, 0.2);
            return <line key={k} x1={c + r1 * Math.sin(a)} y1={c - r1 * Math.cos(a)} x2={c + r2 * Math.sin(a)} y2={c - r2 * Math.cos(a)} stroke={C.text.hint} strokeWidth={px(theme, 1.5)} strokeLinecap="round" opacity={dim} />;
          })}
        <g transform={`rotate(-90 ${c} ${c})`}>
          <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - frac)} opacity={frac > 0 ? 1 : 0} />
        </g>
        {frac > 0 ? <circle cx={c + r * Math.sin(headA)} cy={c - r * Math.cos(headA)} r={stroke * 0.75} fill={color} /> : null}
      </svg>
      {digits !== 'none' ? (
        <div style={{position: 'absolute', inset: 0, opacity: digitA}}>
          <Digits theme={theme} t={t} start={start} duration={duration} seconds={m.seconds} urgentSec={urgentSec} color={(n) => (n <= urgentSec ? C.alertSoft : C.text.primary)} style={digitStyle} box={box} />
        </div>
      ) : null}
    </div>
  );
};

/* ---------------------------------------------------------------- island */

export interface TimerIslandProps extends TimerBaseProps {
  /** Pill width, reference units. Height is 0.3 x width. */
  size: number;
  digits?: boolean;
}

/** A black pill with a small ring and the seconds (nfl-quiz `island`; drawn from shapes, no device art). */
export const TimerIsland: React.FC<TimerIslandProps> = ({theme, t: tProp, start, duration, accent, size, urgentSec = DEFAULT_URGENT_SEC, digits = true, holdSpace = true}) => {
  const t = useSeconds(theme, tProp);
  const m = timerMath(t, start, duration, urgentSec);
  const {color: C} = theme.quiz;
  const w = px(theme, size);
  const h = w * 0.3;
  if (!m.started) return holdSpace ? <div style={{width: w, height: h}} /> : null;
  const color = urgentColor(theme, accent, m.urgentElapsed, m.urgent);
  const ringD = h * 0.62;
  const R = 44;
  const L = 2 * Math.PI * R;
  return (
    <div style={{boxSizing: 'border-box', width: w, height: h, borderRadius: h / 2, background: C.black, border: `${px(theme, 1)}px solid ${C.hairline}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${h * 0.22}px`, transform: `scale(${1 + 0.09 * m.pulse})`}}>
      <svg width={ringD} height={ringD} viewBox="0 0 100 100" style={{flex: 'none', transform: 'rotate(-90deg)'}}>
        <circle cx={50} cy={50} r={R} fill="none" stroke={C.fillStrong} strokeWidth={8} />
        <circle cx={50} cy={50} r={R} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * m.fill} />
      </svg>
      {digits ? <div style={{...textStyle(theme, 'counter', {color: m.urgent ? C.alertSoft : C.text.primary}), fontSize: h * 0.5, lineHeight: 1}}>{m.seconds}</div> : null}
    </div>
  );
};

/* ------------------------------------------------------------------- bar */

export interface TimerBarProps extends TimerBaseProps {
  /** Whole width, reference units (the number sits at the right inside it). */
  width: number;
  direction?: 'drain' | 'fill';
}

/** A slim bar that drains over the clock with the seconds beside it (search-history TimerBar). Quiet: no pulse, no glow. */
export const TimerBar: React.FC<TimerBarProps> = ({theme, t: tProp, start, duration, accent, width, urgentSec = DEFAULT_URGENT_SEC, direction = 'drain', holdSpace = true}) => {
  const t = useSeconds(theme, tProp);
  const m = timerMath(t, start, duration, urgentSec);
  const {color: C} = theme.quiz;
  const W = px(theme, width);
  const barH = W * 0.022;
  const numW = W * 0.09;
  const gap = W * 0.025;
  const H = Math.max(barH, W * 0.07);
  if (!m.started) return holdSpace ? <div style={{width: W, height: H}} /> : null;
  const color = m.urgent ? C.alert : accent;
  const share = direction === 'drain' ? m.remaining : m.fill;
  return (
    <div style={{width: W, height: H, display: 'flex', alignItems: 'center', gap}}>
      <div style={{width: W - numW - gap, height: barH, borderRadius: barH / 2, background: C.fillStrong, overflow: 'hidden'}}>
        <div style={{width: `${share * 100}%`, height: '100%', borderRadius: barH / 2, background: color}} />
      </div>
      <div style={{...textStyle(theme, 'counter', {color: m.urgent ? C.alert : C.text.secondary, scale: (W * 0.05) / px(theme, theme.quiz.type.counter.size)}), width: numW, textAlign: 'right'}}>{m.seconds}</div>
    </div>
  );
};

/* ---------------------------------------------------------------- number */

export interface TimerNumberProps extends TimerBaseProps {
  /** Pill size, reference units. */
  width?: number;
  height?: number;
  /** Seconds the pill springs in before `start`. */
  leadSec?: number;
}

/** Plain glass pill with tabular seconds and a thin progress line; only the line turns alert (dontsay CountdownNumber). */
export const TimerNumber: React.FC<TimerNumberProps> = ({theme, t: tProp, start, duration, accent, width = 150, height = 56, leadSec = 0.2, urgentSec = DEFAULT_URGENT_SEC}) => {
  const t = useSeconds(theme, tProp);
  const m = timerMath(t, start, duration, urgentSec);
  const {color: C} = theme.quiz;
  const inP = clamp01(spring(theme, t, start - leadSec, 'SNAPPY'));
  const tone = mixHex(accent, C.alert, m.urgent ? ease(m.urgentElapsed, 0, 0.2) : 0);
  const shown = m.started ? m.seconds : Math.ceil(duration);
  const since = t >= start + duration ? t - (start + duration) : m.elapsed % 1;
  const swap = t >= start + duration || m.elapsed >= 1 ? ease(since, 0, 0.2) : 1;
  const num: React.CSSProperties = {gridArea: '1 / 1', ...textStyle(theme, 'counter', {scale: 1.1}), textAlign: 'center'};
  return (
    <div style={{...glassPanel(theme, height / 2, {accent, depth: 0.4}), position: 'relative', width: px(theme, width), height: px(theme, height), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, inP * 1.4), transform: `translateY(${(1 - inP) * -px(theme, 16)}px) scale(${0.86 + 0.14 * inP})`, transformOrigin: '50% 0%'}}>
      <div style={{display: 'grid', marginTop: -px(theme, 4)}}>
        {swap < 1 ? <div style={{...num, opacity: 1 - swap}}>{shown + 1}</div> : null}
        <div style={{...num, opacity: swap}}>{shown}</div>
      </div>
      <div style={{position: 'absolute', left: px(theme, 22), right: px(theme, 22), bottom: px(theme, 7), height: px(theme, 4), borderRadius: px(theme, 4), background: C.fillStrong, overflow: 'hidden'}}>
        <div style={{width: `${m.fill * 100}%`, height: '100%', borderRadius: px(theme, 4), background: tone}} />
      </div>
    </div>
  );
};

/** Soft alert vignette that beats once per urgent second (dontsay EdgeBeat). Full-screen: mount it over the scene. */
export const UrgentEdge: React.FC<Pick<TimerBaseProps, 'theme' | 't' | 'start' | 'duration' | 'urgentSec'> & {peak?: number}> = ({theme, t: tProp, start, duration, urgentSec = DEFAULT_URGENT_SEC, peak = 0.57}) => {
  const t = useSeconds(theme, tProp);
  const m = timerMath(t, start, duration, urgentSec);
  const on = m.urgent && m.left > 0;
  const inSecond = m.urgentElapsed % 1;
  const rise = 4 / 30;
  const beat = inSecond < rise ? ease(inSecond, 0, rise) : 1 - ease(inSecond, rise, 1 - rise);
  const a = on ? peak * beat * ease(m.urgentElapsed, 0, 8 / 30) * ease(m.left, 0, 0.2) : 0;
  const mask = 'radial-gradient(ellipse farthest-corner at 50% 50%, black 70%, rgba(0,0,0,0.5) 100%)';
  return <AbsoluteFill style={{pointerEvents: 'none', opacity: a, background: `radial-gradient(ellipse closest-side at 50% 50%, transparent 58%, ${mix(theme.quiz.color.alert, 0.9, 'transparent')} 100%)`, WebkitMaskImage: mask, maskImage: mask}} />;
};

/* ------------------------------------------------------------------ pill */

export interface TimerPillProps extends TimerBaseProps {
  /** Number of segments (1..12). Each fills in duration / segments seconds. */
  segments: number;
  /** The title the bar morphs into: from the episode file. */
  title: string;
  /** Second the bar morphs into the title pill. Default: when the full-bar flash ends. */
  morphAt?: number;
  /** Segment colours, one per segment. Default: accent blending to the theme's alert colour. */
  colors?: readonly string[];
  /** Capsule size, reference units. */
  width?: number;
  height?: number;
  /** The title pill never grows wider than this (reference units). */
  maxWidth?: number;
  /** A band of light that sweeps across the title: `progress` 0..1 (outside 0..1 shows no band). */
  shine?: {progress: number; color: string};
  /** Soft coloured glow around the pill once the title is shown: `amount` 0..1. */
  glow?: {color: string; amount: number};
}

/** Text painted with a moving band of light: `p` 0..1 sweeps the band from left of the word to right of it. */
const shineStyle = (base: string, light: string, p: number): React.CSSProperties => {
  const c = -25 + 150 * p;
  return {
    backgroundImage: `linear-gradient(100deg, ${base} ${c - 16}%, ${light} ${c}%, ${base} ${c + 16}%)`,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
  };
};

/** Segmented bar that flashes when full and morphs into the title pill (christmas TimerToPill). Backdrop blur is off: it is a small pill. */
export const TimerPill: React.FC<TimerPillProps> = ({theme, t: tProp, start, duration, accent, segments, title, morphAt, colors, width = 520, height = 44, maxWidth = 900, shine, glow}) => {
  const t = useSeconds(theme, tProp);
  const plan = pillPlan(start, duration, segments, morphAt);
  const {color: C} = theme.quiz;
  const capW = px(theme, width);
  const capH = px(theme, height);
  const titleSize = px(theme, theme.quiz.type.title.size * 0.7);
  const padX = px(theme, 32);
  const fit = fitFont(theme, title, px(theme, maxWidth) - 2 * padX, titleSize, theme.quiz.type.title.weight, theme.quiz.type.title.tracking);
  const textW = Math.min(px(theme, maxWidth) - 2 * padX, measureWidth(theme, title, fit, theme.quiz.type.title.weight, theme.quiz.type.title.tracking));
  const pillW = Math.max(capW, textW + 2 * padX);
  const pillH = Math.max(capH, fit * 1.9);

  const m = t < plan.morph.from ? 0 : spring(theme, t, plan.morph.from, 'SMOOTH', 0.1);
  const mc = clamp01(m);
  const w = capW + (pillW - capW) * m;
  const h = capH + (pillH - capH) * m;
  const fk = clamp01((t - plan.flash.from) / PILL.flashSec);
  const flash = t < plan.flash.from ? 0 : fk < 0.3 ? fk / 0.3 : 1 - (fk - 0.3) / 0.7;
  const barOpacity = 1 - clamp01(mc / 0.45);
  const titleK = ease(t, plan.morph.from + PILL.titleDelaySec, PILL.titleSec);
  const glass = glassPanel(theme, 999, {depth: 0.45});
  const {backdropFilter: _b, WebkitBackdropFilter: _w, ...flat} = glass as React.CSSProperties & {WebkitBackdropFilter?: string};
  void _b;
  void _w;
  const padSeg = px(theme, 6);
  const gap = px(theme, 6);
  const segW = (capW - 2 * padSeg - gap * (segments - 1)) / segments;
  const segH = capH - 2 * padSeg;

  return (
    <div style={{width: Math.max(capW, w), height: Math.max(capH, h), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{...flat, position: 'relative', width: w, height: h, transform: `scale(${1 + 0.018 * flash})`, boxShadow: `${flat.boxShadow}, 0 0 ${px(theme, 34 * flash)}px ${mix(accent, 0.55, 'transparent')}${glow && glow.amount > 0.001 ? `, 0 0 ${px(theme, 46 * glow.amount)}px ${mix(glow.color, 0.5 * glow.amount, 'transparent')}` : ''}`}}>
        <div style={{position: 'absolute', left: (w - capW) / 2, top: (h - capH) / 2, width: capW, height: capH, opacity: barOpacity, transform: `scaleX(${1 - 0.3 * mc})`}}>
          {Array.from({length: segments}, (_, i) => {
            const f = ease(t, plan.fills[i], PILL.fillSec);
            const col = colors?.[i] ?? mixHex(accent, C.alert, segments === 1 ? 0 : i / (segments - 1));
            const handOver = i + 1 < segments ? ease(t, plan.fills[i + 1], PILL.fillSec * 2) : 0;
            const glow = f * (1 - handOver);
            return (
              <div key={i} style={{position: 'absolute', left: padSeg + i * (segW + gap), top: padSeg, width: segW, height: segH, borderRadius: segH / 2, background: C.fill}}>
                {f > 0 ? <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${f * 100}%`, borderRadius: segH / 2, background: col, boxShadow: glow > 0.01 ? `0 0 ${px(theme, 12 * glow)}px ${col}` : undefined}} /> : null}
                {flash > 0 ? <div style={{position: 'absolute', inset: 0, borderRadius: segH / 2, background: C.text.primary, opacity: 0.8 * flash}} /> : null}
              </div>
            );
          })}
        </div>
        {titleK > 0 ? (
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: titleK, transform: `translateY(${px(theme, 6) * (1 - titleK)}px)`}}>
            <span style={{...textStyle(theme, 'title'), fontSize: fit, whiteSpace: 'nowrap', ...(shine && shine.progress > 0 && shine.progress < 1 ? shineStyle(C.text.primary, shine.color, shine.progress) : null)}}>{title}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};

/* ----------------------------------------------------------------- Timer */

export type TimerProps =
  | ({variant: 'ring'} & TimerRingProps)
  | ({variant: 'island'} & TimerIslandProps)
  | ({variant: 'bar'} & TimerBarProps)
  | ({variant: 'number'} & TimerNumberProps)
  | ({variant: 'pill'} & TimerPillProps);

/** One timer, five looks. Which one a format uses is the format's choice; the maths, urgent window and colours are shared. */
export const Timer: React.FC<TimerProps> = (props) => {
  switch (props.variant) {
    case 'ring':
      return <TimerRing {...props} />;
    case 'island':
      return <TimerIsland {...props} />;
    case 'bar':
      return <TimerBar {...props} />;
    case 'number':
      return <TimerNumber {...props} />;
    case 'pill':
      return <TimerPill {...props} />;
  }
};
