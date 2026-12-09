import React from 'react';
import {Img} from 'remotion';
import {enter} from '../../../kit/motion';
import {glassPanel, textStyle, type QuizTheme} from '../../theme';
import {ease, fitFont, mix, motionStyle, px, useSeconds} from './common';

export interface AnswerPictureProps {
  theme: QuizTheme;
  /** Resolved image URL, from the episode via the format. */
  src: string;
  /** Name under the picture. Omit both `name` and `detail` for the picture alone. */
  name?: string;
  detail?: string;
  appearAt: number;
  t?: number;
  /** Level accent: the soft light behind the card. */
  accent: string;
  /** Picture width, reference units. */
  width: number;
  /** Width / height of the picture. Default 3:2. */
  aspect?: number;
}

/** Fractions of the picture width. */
export const ANSWER_PICTURE = {radius: 0.05, boxGap: 0.035, boxHeight: 0.15, boxRadius: 0.04, nameSize: 0.46, nameFullChars: 14, boxDelaySec: 0.18, spotlightSec: 0.5, spotlightPercent: 14} as const;

/** Height share of the whole block (picture + gap + box) for a block of picture width 1. */
export const answerPictureHeightShare = (aspect: number, withCaption: boolean): number => 1 / aspect + (withCaption ? ANSWER_PICTURE.boxGap + ANSWER_PICTURE.boxHeight : 0);

/** The reveal picture on a rounded card with a hairline, a frosted caption box and a soft accent light behind (search-history AnswerPicture). */
export const AnswerPicture: React.FC<AnswerPictureProps> = ({theme, src, name, detail, appearAt, t: tProp, accent, width, aspect = 3 / 2}) => {
  const t = useSeconds(theme, tProp);
  const A = ANSWER_PICTURE;
  const {color: C} = theme.quiz;
  const S = px(theme, width);
  const H = S / aspect;
  const caption = name !== undefined || detail !== undefined;
  const boxTop = H + S * A.boxGap;
  const boxH = S * A.boxHeight;
  if (t < appearAt) return <div style={{width: S, height: caption ? boxTop + boxH : H}} />;

  const pic = enter(t, appearAt, theme.motion.spring.SMOOTH, theme.canvas.fps);
  const spot = ease(t, appearAt, A.spotlightSec);
  const box = enter(t, appearAt + A.boxDelaySec, theme.motion.spring.SNAPPY, theme.canvas.fps);
  const nameRole = theme.quiz.type.title;
  const nameMax = boxH * A.nameSize;
  const nameSize = fitFont(theme, name ?? '', S * 0.9, nameMax, nameRole.weight, nameRole.tracking);

  return (
    <div style={{position: 'relative', width: S, height: caption ? boxTop + boxH : H, opacity: pic.opacity}}>
      <div style={{position: 'absolute', left: -S * 0.1, top: -H * 0.1, width: S * 1.2, height: H * 1.2, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${mix(accent, (A.spotlightPercent * spot) / 100, 'transparent')}, transparent 70%)`, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: S, height: H, borderRadius: S * A.radius, overflow: 'hidden', boxSizing: 'border-box', border: `${px(theme, 1)}px solid ${C.fillStrong}`, boxShadow: `0 ${px(theme, 12)}px ${px(theme, 40)}px rgba(0,0,0,0.30)`, transform: motionStyle(theme, pic).transform, background: C.bgRaised}}>
        <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      {caption ? (
        <div style={{...glassPanel(theme, 0, {depth: 0.6}), borderRadius: S * A.boxRadius, position: 'absolute', left: 0, top: boxTop, width: S, height: boxH, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: nameSize * 0.5, padding: `0 ${S * 0.03}px`, opacity: box.opacity, transform: motionStyle(theme, box).transform}}>
          {name ? <div style={{...textStyle(theme, 'title'), fontSize: nameSize, lineHeight: 1, whiteSpace: 'nowrap'}}>{name}</div> : null}
          {detail ? <div style={{...textStyle(theme, 'body', {color: C.text.secondary}), fontSize: nameSize * 0.55, lineHeight: 1, whiteSpace: 'nowrap'}}>{detail}</div> : null}
        </div>
      ) : null}
    </div>
  );
};
