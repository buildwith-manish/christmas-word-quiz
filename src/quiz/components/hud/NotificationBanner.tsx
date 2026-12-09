import React from 'react';
import {iosSpring} from '../../../kit/motion';
import {layoutOf, ref, textStyle, type QuizTheme} from '../../theme';
import {FrostCard} from './FrostCard';
import {secondsAt} from './shared';

export interface NotificationBannerProps {
  theme: QuizTheme;
  frame: number;
  title: string;
  /** Seconds the banner starts to slide in. */
  at: number;
  /** Spring response of the slide, seconds. */
  slideSec: number;
  accent?: string;
  width?: number;
  height?: number;
  /** Blur radius of the title, reference units. Default 0 (readable). */
  blur?: number;
}

/** Banner that slides down from above the top edge to the safe margin and stays until unmounted. */
export const NotificationBanner: React.FC<NotificationBannerProps> = ({theme, frame, title, at, slideSec, accent, width = 373, height = 59, blur = 0}) => {
  const t = secondsAt(theme, frame);
  if (t < at) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const L = layoutOf(theme);
  const p = iosSpring(t - at, slideSec, {bounce: 0.15});
  const {color, radius} = theme.quiz;
  return (
    <div style={{position: 'absolute', left: r((L.frame.w - width) / 2), top: r(L.safeTop), transform: `translateY(${-(1 - p) * r(L.safeTop + height + 11)}px)`}}>
      <FrostCard theme={theme} width={width} height={height} padding={0} radius={radius.lg} style={{display: 'flex', alignItems: 'center', gap: r(11), paddingLeft: r(13)}}>
        <div style={{width: r(32), height: r(32), borderRadius: r(radius.md), background: accent ?? color.text.primary, flex: 'none'}} />
        <div style={{...textStyle(theme, 'body'), fontWeight: 600, filter: blur > 0 ? `blur(${r(blur)}px)` : undefined}}>{title}</div>
      </FrostCard>
    </div>
  );
};
