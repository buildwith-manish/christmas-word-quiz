import React from 'react';
import {iosSpring, SPRING} from '../../../kit/motion';
import {glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../../theme';
import {clamp01, secondsAt} from './shared';

/** Length of the one-shot animation, seconds. */
export const LOCK_NOTIFICATION_SEC = 1;
/** Beats in seconds from `at`: backdrop fades in, banner springs down, banner and backdrop leave. */
export const LOCK_BEATS = {backdropIn: 0, bannerIn: 0.133, bannerOut: 0.8, end: LOCK_NOTIFICATION_SEC} as const;

export const lockNotificationEnd = (at: number): number => at + LOCK_NOTIFICATION_SEC;

export interface LockNotificationProps {
  theme: QuizTheme;
  frame: number;
  /** Seconds. */
  at: number;
  appName: string;
  title: string;
  body: string;
  timeLabel: string;
  /** Level id or index (backdrop and icon colour). */
  level: string | number;
  /** What sits blurred behind the banner. */
  children?: React.ReactNode;
}

/** Lock-screen style banner over a blurred backdrop. One-shot, driven only by `t - at`. Renders nothing outside its window. */
export const LockNotification: React.FC<LockNotificationProps> = ({theme, frame, at, appName, title, body, timeLabel, level, children}) => {
  const now = secondsAt(theme, frame);
  const t = now - at;
  if (t < 0 || t > LOCK_NOTIFICATION_SEC) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const L = layoutOf(theme);
  const lv = levelStyle(theme, level);
  const {color, radius} = theme.quiz;
  const backdropIn = clamp01((t - LOCK_BEATS.backdropIn) / 0.2);
  const out = clamp01((LOCK_BEATS.end - t) / (LOCK_BEATS.end - LOCK_BEATS.bannerOut));
  const rise = iosSpring(t - LOCK_BEATS.bannerIn, SPRING.GENTLE);
  const slideOut = 1 - out;
  const bannerW = Math.min(523, L.content.w);
  return (
    <div style={{position: 'absolute', inset: 0, background: lv.background, opacity: Math.min(backdropIn, out)}}>
      <div style={{position: 'absolute', inset: 0, filter: `blur(${r(theme.quiz.glass.blur * 0.6)}px) brightness(0.8)`}}>{children}</div>
      <div
        style={{
          ...glassPanel(theme, radius.xl),
          position: 'absolute',
          left: '50%',
          top: r(L.safeTop),
          width: r(bannerW),
          marginLeft: -r(bannerW) / 2,
          display: 'flex',
          alignItems: 'center',
          gap: r(13),
          padding: r(13),
          transform: `translateY(${-r(133) * (1 - rise) - r(133) * slideOut}px)`,
        }}
      >
        <div style={{width: r(47), height: r(47), flex: 'none', borderRadius: r(radius.md), background: lv.accent}} />
        <div style={{flex: 1, minWidth: 0}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <span style={textStyle(theme, 'label', {color: color.text.secondary, scale: 0.6})}>{appName}</span>
            <span style={textStyle(theme, 'caption', {color: color.text.secondary})}>{timeLabel}</span>
          </div>
          <div style={{...textStyle(theme, 'body', {scale: 1}), fontWeight: 700, marginTop: r(3)}}>{title}</div>
          <div style={{...textStyle(theme, 'caption', {color: color.text.secondary, scale: 1.2}), marginTop: r(2)}}>{body}</div>
        </div>
      </div>
    </div>
  );
};
