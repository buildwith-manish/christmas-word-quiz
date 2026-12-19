import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxTrack} from '../quiz/sound/SfxTrack';
import {OrnamentRow} from './OrnamentRow';
import {layoutFor} from './layout';
import {popSpring, textSpring} from './motion';
import {DISPLAY, RB, UI} from './theme';
import {OUTRO_CTA_AT} from './timeline';
import {REBUS} from '../data/rebus';

const Bell: React.FC<{size: number; swing: number}> = ({size, swing}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={{transform: `rotate(${swing}deg)`, transformOrigin: '50% 12%'}}>
    <path d="M24 5 Q24 3 26 3 M24 6 Q12 8 12 22 Q12 30 7 36 H41 Q36 30 36 22 Q36 8 24 6Z" fill={RB.cream} stroke="#3a0d19" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="24" cy="41" r="4" fill={RB.gold} stroke="#3a0d19" strokeWidth="2" />
  </svg>
);

const Chat: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M8 10 H40 Q44 10 44 14 V30 Q44 34 40 34 H22 L12 43 V34 H8 Q4 34 4 30 V14 Q4 10 8 10Z" fill={RB.gold} stroke="#3a2a10" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M13 19 H35 M13 26 H27" stroke="#3a2a10" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/** Thank-you screen with the subscribe and "comment your score" calls to action. */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const L = layoutFor(width, height);
  const ex = textSpring(t, 9.7, 0.6);
  // The sign-off clip says "Comment your score" at its start and "subscribe" about 1 s later (see OUTRO_CTA_AT), so the pills pop on those words.
  const comAt = OUTRO_CTA_AT + 0.05;
  const subAt = OUTRO_CTA_AT + 1.0;
  const com = popSpring(t, comAt);
  const sub = popSpring(t, subAt);
  const swing = Math.sin((t - subAt) * 9) * 14 * Math.exp(-(t - subAt) * 1.6) * (t > subAt ? 1 : 0);
  const pillW = L.portrait ? 820 : 640;
  const pillH = 130;
  const row: React.CSSProperties = L.portrait ? {flexDirection: 'column'} : {flexDirection: 'row'};
  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-24 * ex}px)`, filter: ex > 0.01 ? `blur(${ex * 8}px)` : undefined}}>
      <SfxTrack fps={fps} events={[{sfx: 'success', at: 0.3, volume: 0.5}, {sfx: 'pop', at: comAt, volume: 0.6}, {sfx: 'pop', at: subAt, volume: 0.6, rate: 1.12}, {sfx: 'shimmer', at: subAt + 0.1, volume: 0.35}]} />
      <OrnamentRow layout={L} y={L.portrait ? 200 : 110} t={t} start={0.1} size={L.portrait ? 120 : 130} labels={false} />
      <div style={{position: 'absolute', left: 0, width, top: L.portrait ? 640 : 420, textAlign: 'center'}}>
        {['Thanks', 'for', 'playing!'].map((w, i) => {
          const p = textSpring(t, 0.6 + i * 0.2, 0.55);
          return (
            <span key={w} style={{display: 'inline-block', marginRight: 28, fontFamily: DISPLAY, fontWeight: 700, fontSize: L.portrait ? 140 : 156, color: i === 2 ? RB.gold : RB.cream, opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: p < 0.995 ? `blur(${(1 - p) * 16}px)` : undefined, textShadow: '0 6px 0 rgba(0,0,0,0.28)'}}>
              {w}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, width, top: L.portrait ? 840 : 620, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: L.portrait ? 52 : 56, color: RB.cream, opacity: 0.9 * textSpring(t, 1.5), transform: `translateY(${(1 - textSpring(t, 1.5)) * 14}px)`}}>
        How many did you get out of {REBUS.length}?
      </div>
      <div style={{position: 'absolute', left: 0, width, top: L.portrait ? 1000 : 760, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, ...row}}>
        <div style={{width: pillW, height: pillH, borderRadius: pillH / 2, background: 'rgba(7,31,25,0.62)', boxShadow: `0 18px 40px rgba(0,0,0,0.35), inset 0 0 0 3px ${RB.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontFamily: UI, fontWeight: 700, fontSize: 50, color: RB.cream, transform: `scale(${com})`, opacity: Math.min(1, com * 1.5)}}>
          <Chat size={64} />
          Comment your score
        </div>
        <div style={{width: pillW, height: pillH, borderRadius: pillH / 2, background: `linear-gradient(180deg, #d63a56 0%, ${RB.cranberryDeep} 100%)`, boxShadow: '0 18px 40px rgba(0,0,0,0.4), inset 0 0 0 3px rgba(255,231,168,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontFamily: UI, fontWeight: 700, fontSize: 56, color: RB.cream, transform: `scale(${sub})`, opacity: Math.min(1, sub * 1.5)}}>
          <Bell size={68} swing={swing} />
          Subscribe
        </div>
      </div>
    </AbsoluteFill>
  );
};
