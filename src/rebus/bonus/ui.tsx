import React from 'react';
import {Img, staticFile} from 'remotion';
import {ANSWER_IMAGE} from '../../data/answerImages';
import {DISPLAY, RB, UI} from '../theme';

/** Gold gradient text, the same fill AnswerText uses. */
export const goldText: React.CSSProperties = {
  color: RB.gold,
  backgroundImage: `linear-gradient(180deg, ${RB.goldPale} 0%, ${RB.gold} 48%, ${RB.goldDeep} 100%)`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

export interface GlassCardProps {
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  /** Colour of the 3 px inner rim (gold by default). */
  rim?: string;
  /** Soft outer glow colour. */
  glow?: string;
  z?: number;
  children?: React.ReactNode;
}

/** Frosted glass card with a gold rim, centred on (x, y). Overflow stays visible so badges can sit on the corners. */
export const GlassCard: React.FC<GlassCardProps> = ({x, y, w, h, radius = 40, scale = 1, rotate = 0, opacity = 1, rim = 'rgba(242,195,90,0.6)', glow, z, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      borderRadius: radius,
      opacity,
      zIndex: z,
      transform: `rotate(${rotate}deg) scale(${scale})`,
      background: 'linear-gradient(160deg, rgba(255,241,214,0.22) 0%, rgba(255,241,214,0.08) 100%), rgba(7,31,25,0.5)',
      boxShadow: `inset 0 0 0 3px ${rim}, inset 0 2px 0 rgba(255,255,255,0.18), 0 30px 64px rgba(0,0,0,0.42)${glow ? `, 0 0 70px ${glow}` : ''}`,
      backdropFilter: 'blur(18px) saturate(150%)',
      willChange: 'transform',
    }}
  >
    {children}
  </div>
);

/** An answer picture (public/christmas/answers) by question id, cover-fitted into w x h. */
export const AnswerPic: React.FC<{id: number; w: number; h: number; radius?: number; style?: React.CSSProperties}> = ({id, w, h, radius = 0, style}) => (
  <Img src={staticFile(ANSWER_IMAGE[id])} style={{width: w, height: h, objectFit: 'cover', borderRadius: radius, display: 'block', ...style}} />
);

/** A glass pill holding one line of gold display text, centred on x. Used for the answer word and captions. */
export const GoldPill: React.FC<{text: string; x: number; y: number; width: number; size: number; p: number}> = ({text, x, y, width, size, p}) => (
  <div style={{position: 'absolute', left: x - width / 2, width, top: y - size * 0.95, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 18}px) scale(${0.94 + 0.06 * p})`}}>
    <div
      style={{
        height: size * 1.9,
        padding: `0 ${size * 0.7}px`,
        display: 'flex',
        alignItems: 'center',
        borderRadius: size * 0.95,
        background: 'rgba(7,31,25,0.62)',
        boxShadow: 'inset 0 0 0 3px rgba(242,195,90,0.7), 0 16px 36px rgba(0,0,0,0.35)',
        backdropFilter: 'blur(14px)',
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        ...goldText,
      }}
    >
      {text}
    </div>
  </div>
);

/** A small glass pill with one line of text (cream by default, gold when `gold`), centred on (x, y). */
export const CaptionPill: React.FC<{text: string; x: number; y: number; size: number; p: number; gold?: boolean}> = ({text, x, y, size, p, gold = false}) => (
  <div style={{position: 'absolute', left: x - 600, width: 1200, top: y - size * 0.9, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})`}}>
    <div
      style={{
        height: size * 1.8,
        padding: `0 ${size * 0.7}px`,
        display: 'flex',
        alignItems: 'center',
        borderRadius: size * 0.9,
        background: 'rgba(7,31,25,0.66)',
        boxShadow: `inset 0 0 0 2px rgba(242,195,90,${gold ? 0.7 : 0.5}), 0 12px 28px rgba(0,0,0,0.32)`,
        backdropFilter: 'blur(14px)',
        fontFamily: UI,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        color: gold ? RB.gold : RB.cream,
      }}
    >
      {text}
    </div>
  </div>
);
