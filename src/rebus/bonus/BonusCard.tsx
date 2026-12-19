import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {BONUS_COUNT, BONUS_TITLES, type BonusDef} from '../../data/bonus';
import {SfxTrack} from '../../quiz/sound/SfxTrack';
import {layoutFor} from '../layout';
import {popSpring, spr, textSpring} from '../motion';
import {Sparkle} from '../Sparkle';
import {DISPLAY, RB, UI} from '../theme';
import {BONUS_CARD_SEC} from './clock';
import {BonusStar} from './Star';

/** Cranberry ribbon banner with folded tails and gold piping. Drawn in a 1100 x 200 box. */
const Banner: React.FC<{w: number}> = ({w}) => (
  <svg viewBox="0 0 1100 200" width={w} height={(w * 200) / 1100} style={{display: 'block', overflow: 'visible'}}>
    <defs>
      <linearGradient id="bonus-band" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d63a56" />
        <stop offset="0.55" stopColor={RB.cranberry} />
        <stop offset="1" stopColor="#8f1b35" />
      </linearGradient>
    </defs>
    <path d="M10 62 H150 V200 H10 L56 131Z" fill={RB.cranberryDeep} stroke="#3a0d19" strokeWidth="5" strokeLinejoin="round" />
    <path d="M1090 62 H950 V200 H1090 L1044 131Z" fill={RB.cranberryDeep} stroke="#3a0d19" strokeWidth="5" strokeLinejoin="round" />
    <path d="M110 170 H150 V200Z" fill="#3a0d19" />
    <path d="M990 170 H950 V200Z" fill="#3a0d19" />
    <rect x="90" y="30" width="920" height="140" rx="10" fill="url(#bonus-band)" stroke="#3a0d19" strokeWidth="5" />
    <path d="M104 46 H996 M104 154 H996" stroke={RB.goldPale} strokeWidth="3" strokeLinecap="round" strokeDasharray="14 9" opacity="0.8" />
    <rect x="94" y="34" width="912" height="40" rx="8" fill="#ffffff" opacity="0.09" />
  </svg>
);

/** "BONUS ROUND n of 5": gold star, cranberry ribbon, the round's name. Springs in and out like the level card. */
export const BonusCard: React.FC<{bonus: BonusDef}> = ({bonus}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const L = layoutFor(width, height);
  const ex = textSpring(t, BONUS_CARD_SEC - 0.65, 0.5);
  const star = popSpring(t, 0.1);
  const draw = spr(t, 0.3, 0.7);
  const starSize = L.portrait ? 330 : 290;
  const cy = L.portrait ? height * 0.3 : height * 0.31;
  const bandW = L.portrait ? 980 : 1120;
  const bandH = (bandW * 200) / 1100;
  const bandTop = cy + starSize * 0.5 - 6;
  const bandMid = bandTop + bandH * 0.5;
  const word = [...'BONUS ROUND'];
  const fs = L.portrait ? 88 : 100;
  const nP = popSpring(t, 0.75);
  const nameP = textSpring(t, 1.0, 0.5);
  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-20 * ex}px) scale(${1 + 0.02 * ex})`, filter: ex > 0.01 ? `blur(${ex * 8}px)` : undefined}}>
      <SfxTrack fps={fps} events={[{sfx: 'chime', at: 0.12, volume: 0.6}, {sfx: 'swoosh-soft', at: 0.3, volume: 0.4}, {sfx: 'shimmer', at: 0.45, volume: 0.4}, {sfx: 'pop', at: 0.75, volume: 0.45}, {sfx: 'swish', at: BONUS_CARD_SEC - 0.65, volume: 0.25}]} />
      <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.34)', opacity: spr(t, 0, 0.5)}} />
      <div style={{position: 'absolute', left: width / 2 - starSize * 0.9, top: cy - starSize * 0.9, width: starSize * 1.8, height: starSize * 1.8, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,231,168,0.42) 0%, rgba(255,231,168,0) 66%)', opacity: star * (0.8 + 0.2 * Math.sin(t * 3))}} />
      <div style={{position: 'absolute', left: width / 2 - starSize / 2, top: cy - starSize / 2, transform: `scale(${star}) rotate(${(1 - star) * -24 + Math.sin(t * 2) * 2}deg)`, opacity: Math.min(1, star * 1.5)}}>
        <BonusStar size={starSize} glow={0.9} />
      </div>
      {[[-1, -0.5, 26], [1, -0.4, 20], [-0.85, 0.4, 18], [0.95, 0.45, 24]].map(([sx, sy, s], i) => {
        const tw = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7);
        return (
          <div key={i} style={{position: 'absolute', left: width / 2 + sx * starSize * 0.95 - s, top: cy + sy * starSize * 0.8 - s, opacity: textSpring(t, 0.5 + i * 0.1) * tw}}>
            <svg width={s * 2} height={s * 2} viewBox={`${-s} ${-s} ${s * 2} ${s * 2}`}>
              <Sparkle s={s} />
            </svg>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: width / 2 - bandW / 2, top: bandTop, transform: `scaleX(${0.2 + 0.8 * draw})`, opacity: Math.min(1, draw * 2), filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.4))'}}>
        <Banner w={bandW} />
      </div>
      <div style={{position: 'absolute', left: 0, width, top: bandMid - fs * 0.62, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: fs, lineHeight: 1.1, whiteSpace: 'nowrap', letterSpacing: '0.04em'}}>
        {word.map((c, i) => {
          const q = textSpring(t, 0.5 + i * 0.04, 0.45);
          return (
            <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: q, transform: `translateY(${(1 - q) * 22}px)`, filter: q < 0.995 ? `blur(${(1 - q) * 14}px)` : undefined, color: RB.cream, textShadow: '0 5px 0 rgba(58,13,25,0.55)'}}>
              {c === ' ' ? '\u00A0' : c}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, width, top: bandTop + bandH + 26, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: L.portrait ? 120 : 132, lineHeight: 1.1, color: RB.gold, textShadow: '0 6px 0 rgba(0,0,0,0.28)', transform: `scale(${nP})`, opacity: Math.min(1, nP * 1.5)}}>
        {bonus.id} of {BONUS_COUNT}
      </div>
      <div style={{position: 'absolute', left: 0, width, top: bandTop + bandH + 26 + (L.portrait ? 150 : 160), textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: L.portrait ? 48 : 52, letterSpacing: '0.12em', textTransform: 'uppercase', color: RB.cream, opacity: 0.9 * nameP, transform: `translateY(${(1 - nameP) * 12}px)`}}>
        {BONUS_TITLES[bonus.type]}
      </div>
    </AbsoluteFill>
  );
};
