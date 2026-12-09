import React from 'react';
import {SPRING, iosSpring} from '../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, mixHex, ref, textStyle, type QuizTheme} from '../theme';
import {Rings, type ScoreLevel} from './Rings';
import {clamp01, exitSpring, springIn, timeOf, type LevelRef} from './shared';

export type RankTier = {name: string; /** "min-max" or any short text. */ range: string};

export type ScoreboardProps = {
  theme: QuizTheme;
  frame: number;
  dur: number;
  level: LevelRef;
  /** `rings`: rings beside the tiers. `list`: one grouped glass list, rows drop in. */
  variant?: 'rings' | 'list';
  /** Best tier first. */
  ranks: RankTier[];
  /** Rings (variant `rings`). */
  levels?: ScoreLevel[];
  heading?: string;
  footer?: string;
  /** Seconds before the first (lowest) tier lights, and between tiers. */
  firstAt?: number;
  stepSec?: number;
};

/** Seconds from the start at which tier `i` (0 = best) lights: lowest first, best last. */
export const rankLitAt = (i: number, count: number, firstAt = 1.2, stepSec = 0.9): number => firstAt + (count - 1 - i) * stepSec;
/** Seconds from the start at which the last tier has lit and settled. */
export const scoreboardSettledAt = (count: number, firstAt = 1.2, stepSec = 0.9): number => rankLitAt(0, count, firstAt, stepSec) + 0.6;

/** Tier colour ramp across the theme's level accents, 0 = lowest tier, 1 = best. */
const ramp = (theme: QuizTheme, k: number): string => {
  const a = theme.quiz.levels.map((l) => l.accent);
  if (a.length === 1) return a[0];
  const x = clamp01(k) * (a.length - 1);
  const i = Math.min(a.length - 2, Math.floor(x));
  return mixHex(a[i], a[i + 1], x - i);
};

/** The final scoreboard: tiers all visible and dim, lit one by one from the lowest to the best, then held still. */
export const Scoreboard: React.FC<ScoreboardProps> = ({theme, frame, dur, level, variant = 'rings', ranks, levels = [], heading, footer, firstAt = 1.2, stepSec = 0.9}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const n = ranks.length;
  const panel = springIn(t, 0, SPRING.GENTLE);
  const out = exitSpring(t, dur);
  const portrait = theme.quiz.orientation === 'portrait';
  const tiers = (
    <div style={{flex: 1, minWidth: 0, width: '100%', alignSelf: 'stretch', display: 'flex', flexDirection: 'column', gap: variant === 'list' ? 0 : r(10)}}>
      {ranks.map((rank, i) => {
        const at = rankLitAt(i, n, firstAt, stepSec);
        const lit = t < at ? 0 : clamp01(iosSpring(t - at, SPRING.GENTLE));
        const emph = t < at ? 0 : lit * (1 - clamp01(iosSpring(t - (at + stepSec * 0.6), SPRING.SNAPPY)));
        const c = ramp(theme, 1 - i / Math.max(1, n - 1));
        const drop = variant === 'list' ? r(30) * (1 - lit) : 0;
        return (
          <div
            key={`${rank.name}-${i}`}
            style={{
              position: 'relative', flex: 1, minHeight: r(variant === 'list' ? 64 : 0), display: 'flex', alignItems: 'center', gap: r(14), padding: `0 ${r(18)}px`, overflow: 'hidden',
              borderRadius: variant === 'list' ? 0 : r(radius.md), border: variant === 'list' ? 'none' : `${r(2)}px solid color-mix(in srgb, ${c} ${8 + 70 * lit}%, transparent)`,
              borderTop: variant === 'list' && i > 0 ? `${r(1)}px solid ${color.hairline}` : undefined,
              transform: `translateY(${drop}px) scale(${1 + 0.025 * emph})`, opacity: variant === 'list' ? 0.35 + 0.65 * lit : 1,
            }}
          >
            {variant === 'rings' ? <div style={{position: 'absolute', inset: 0, background: `color-mix(in srgb, ${c} ${20 * lit}%, transparent)`}} /> : null}
            <div style={{position: 'relative', width: r(16), height: r(16), borderRadius: r(8), background: c, opacity: 0.3 + 0.7 * lit, flex: 'none'}} />
            <div style={{...textStyle(theme, 'body', {scale: 1.1}), position: 'relative', flex: 1, whiteSpace: 'nowrap', opacity: 0.45 + 0.55 * lit, fontWeight: 700}}>{rank.name}</div>
            <div style={{...textStyle(theme, 'counter', {scale: 1.2}), position: 'relative', color: c, opacity: 0.45 + 0.55 * lit}}>{rank.range}</div>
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
            ...glassPanel(theme, radius.card, {accent: lv.accent}), width: '100%', maxWidth: r(portrait ? 640 : 1000), height: '100%', maxHeight: r(portrait ? 900 : 560), padding: r(28),
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(20), opacity: clamp01(panel * 1.5), transform: `scale(${0.96 + 0.04 * panel})`,
          }}
        >
          {heading ? <div style={{...textStyle(theme, 'title'), alignSelf: 'flex-start'}}>{heading}</div> : null}
          <div style={{flex: 1, minHeight: 0, width: '100%', display: 'flex', flexDirection: portrait || variant === 'list' ? 'column' : 'row', alignItems: 'center', gap: r(28)}}>
            {variant === 'rings' && levels.length > 0 ? <Rings theme={theme} t={t} levels={levels} size={portrait ? 220 : 240} /> : null}
            {tiers}
          </div>
          {footer ? <div style={{...textStyle(theme, 'caption', {color: color.text.secondary, scale: 1.2}), alignSelf: 'flex-start'}}>{footer}</div> : null}
        </div>
      </div>
    </div>
  );
};
