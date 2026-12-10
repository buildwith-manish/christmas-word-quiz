import React from 'react';
import {SPRING, iosSpring, staggerDelay} from '../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';
import {SfxTrack, type SfxEvent} from '../sound/SfxTrack';
import {clamp01, exitSpring, riseStyle, springIn, timeOf, type LevelRef} from './shared';

export type HookNotification = {appName: string; title: string; body: string; timeLabel: string; icon?: string};

export type HookProps = {
  theme: QuizTheme;
  /** Local render frame (0 at the start of the hook). */
  frame: number;
  /** Length of the hook, seconds. */
  dur: number;
  level: LevelRef;
  /** `lock`: blurred wallpaper with a notification banner, then the title. `title`: the title lockup alone. */
  variant?: 'lock' | 'title';
  title: string;
  subtitle?: string;
  /** Small label over the title (season, episode). */
  eyebrow?: string;
  /** Fact chips under the title ("30 cards", "150 points"). */
  facts?: string[];
  /** Required for the `lock` variant. */
  notification?: HookNotification;
  /** Seconds the banner is up before the title takes over (lock variant). Default 1. */
  lockSec?: number;
  /** Emoji clue tiles that pop in under the title, staggered, with a slow float. */
  tiles?: string[];
};

/** Beats in seconds from the hook start, for sound and voice cues. */
export const hookMarks = (lockSec = 1, variant: 'lock' | 'title' = 'lock') => {
  const lead = variant === 'lock' ? lockSec : 0;
  return {bannerIn: variant === 'lock' ? 0.133 : -1, bannerOut: lead - 0.2, title: lead, subtitle: lead + 0.15, facts: lead + 0.35};
};

/** The hook: first seconds of a video. Pure function of `frame`; every string comes from props. */
export const Hook: React.FC<HookProps> = ({theme, frame, dur, level, variant = 'lock', title, subtitle, eyebrow, facts = [], notification, lockSec = 1, tiles = []}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius, glass} = theme.quiz;
  const m = hookMarks(lockSec, variant);
  const out = exitSpring(t, dur);
  const tp = springIn(t, m.title, SPRING.GENTLE);
  const sp = springIn(t, m.subtitle, SPRING.GENTLE);
  const showBanner = variant === 'lock' && notification && t < lockSec;
  const bannerIn = iosSpring(t - m.bannerIn, SPRING.GENTLE);
  const bannerOut = clamp01((t - m.bannerOut) / 0.2);
  const bannerW = Math.min(523, L.content.w);
  const PENTA = [1, 1.122, 1.26, 1.498];
  const sounds: SfxEvent[] = [
    ...(variant === 'lock' && notification ? [{sfx: 'notif', at: m.bannerIn, volume: 0.5} as SfxEvent, {sfx: 'swoosh-soft', at: m.bannerOut, volume: 0.22} as SfxEvent] : []),
    {sfx: 'taptic', at: m.title, volume: 0.4},
    ...tiles.map((_, i): SfxEvent => ({sfx: 'tink', at: m.title + 0.2 + staggerDelay(i, theme.motion.stagger.tight), volume: 0.3, rate: PENTA[i % 4]})),
    ...facts.map((_, i): SfxEvent => ({sfx: 'tink', at: m.facts + staggerDelay(i, theme.motion.stagger.tight), volume: 0.2, rate: 1.5 * PENTA[i % 4]})),
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out, overflow: 'hidden'}}>
      <SfxTrack events={sounds} fps={theme.canvas.fps} />
      <div style={{position: 'absolute', inset: 0, filter: variant === 'lock' ? `blur(${r(glass.blur * 0.6 * (1 - clamp01(tp * 1.5)))}px)` : undefined}}>
        <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      </div>
      {showBanner && notification ? (
        <div
          style={{
            ...glassPanel(theme, radius.xl),
            position: 'absolute', left: '50%', top: r(L.safeTop), width: r(bannerW), marginLeft: -r(bannerW) / 2,
            display: 'flex', alignItems: 'center', gap: r(13), padding: r(13),
            transform: `translateY(${-r(133) * (1 - bannerIn) - r(133) * bannerOut}px)`,
          }}
        >
          <div style={{width: r(47), height: r(47), flex: 'none', borderRadius: r(radius.md), background: lv.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r(28)}}>{notification.icon}</div>
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={textStyle(theme, 'label', {color: color.text.secondary, scale: 0.6})}>{notification.appName}</span>
              <span style={textStyle(theme, 'caption', {color: color.text.secondary})}>{notification.timeLabel}</span>
            </div>
            <div style={{...textStyle(theme, 'body'), fontWeight: 700, marginTop: r(3)}}>{notification.title}</div>
            <div style={{...textStyle(theme, 'caption', {color: color.text.secondary, scale: 1.2}), marginTop: r(2)}}>{notification.body}</div>
          </div>
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute', left: r(L.safeX), right: r(L.safeX), top: r(L.content.top), bottom: r(L.safeBottom),
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: r(16), textAlign: 'center',
        }}
      >
        {eyebrow ? <div style={{...textStyle(theme, 'label', {color: lv.accent}), ...riseStyle(tp, r(16))}}>{eyebrow}</div> : null}
        <div style={{...textStyle(theme, 'hero'), ...riseStyle(tp, r(24))}}>{title}</div>
        {subtitle ? <div style={{...textStyle(theme, 'body', {color: color.text.secondary, scale: 1.2}), ...riseStyle(sp, r(20))}}>{subtitle}</div> : null}
        {tiles.length > 0 ? (
          <div style={{display: 'flex', gap: r(16), justifyContent: 'center', marginTop: r(8)}}>
            {tiles.map((e, i) => {
              const p = iosSpring(t - (m.title + 0.2 + staggerDelay(i, theme.motion.stagger.tight)), SPRING.GENTLE);
              const float = Math.sin(t * 2.2 + i * 1.3) * r(4) * clamp01(p);
              return (
                <div key={`${e}-${i}`} style={{...glassPanel(theme, radius.xl, {accent: lv.accent, depth: 0.6}), width: r(120), height: r(120), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r(64), opacity: clamp01(p), transform: `translateY(${float + r(24) * (1 - clamp01(p))}px) scale(${0.6 + 0.4 * p})`}}>
                  {e}
                </div>
              );
            })}
          </div>
        ) : null}
        {facts.length > 0 ? (
          <div style={{display: 'flex', gap: r(12), flexWrap: 'wrap', justifyContent: 'center', marginTop: r(12)}}>
            {facts.map((f, i) => {
              const p = springIn(t, m.facts + staggerDelay(i, theme.motion.stagger.tight));
              return (
                <div key={`${f}-${i}`} style={{...glassPanel(theme, radius.pill, {accent: lv.accent, depth: 0.4}), padding: `${r(8)}px ${r(18)}px`, ...riseStyle(p, r(12))}}>
                  <span style={textStyle(theme, 'label')}>{f}</span>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};
