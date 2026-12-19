import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxTrack} from '../quiz/sound/SfxTrack';
import {Ornament} from './Ornament';
import {layoutFor} from './layout';
import {popSpring, spr, textSpring} from './motion';
import {DISPLAY, RB, UI} from './theme';
import type {LevelDef} from './timeline';
import {Sparkle} from './Sparkle';

const NUM: Record<string, number> = {medium: 1, hard: 2, veryHard: 3};

/** Short title card that opens each level: the ornament pops in with a spring, then the title and range. */
export const LevelCard: React.FC<{level: LevelDef}> = ({level}) => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  /** The card leaves 0.5 s before its segment ends (the segment is as long as the level's voice clip, see levelSec). */
  const exitAt = durationInFrames / fps - 0.65;
  const L = layoutFor(width, height);
  const p = popSpring(t, 0.1);
  const ex = textSpring(t, exitAt, 0.5);
  const cy = L.portrait ? height * 0.34 : height * 0.36;
  const size = L.portrait ? 300 : 330;
  const title = [...level.title];
  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-20 * ex}px) scale(${1 + 0.02 * ex})`, filter: ex > 0.01 ? `blur(${ex * 8}px)` : undefined}}>
      <SfxTrack fps={fps} events={[{sfx: 'chime', at: 0.12, volume: 0.6}, {sfx: 'shimmer', at: 0.4, volume: 0.4}, {sfx: 'swish', at: exitAt, volume: 0.25}]} />
      <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.34)', opacity: spr(t, 0, 0.5)}} />
      <div style={{position: 'absolute', left: width / 2 - size / 2, top: cy - size * 0.6, width: size, transform: `scale(${p}) rotate(${(1 - p) * -10 + Math.sin(t * 1.8) * 1.5}deg)`, transformOrigin: '50% 0%', opacity: Math.min(1, p * 1.5)}}>
        <div style={{position: 'absolute', left: size / 2 - 2, top: -120, width: 4, height: 130, background: RB.goldDeep}} />
        <Ornament kind={level.ornament} size={size} />
      </div>
      {[[-1, -0.55, 26], [1, -0.42, 20], [-0.8, 0.5, 18], [0.9, 0.55, 24]].map(([sx, sy, s], i) => {
        const tw = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7);
        return (
          <div key={i} style={{position: 'absolute', left: width / 2 + sx * size * 0.9 - s, top: cy + sy * size * 0.8 - s, opacity: textSpring(t, 0.5 + i * 0.1) * tw}}>
            <svg width={s * 2} height={s * 2} viewBox={`${-s} ${-s} ${s * 2} ${s * 2}`}>
              <Sparkle s={s} />
            </svg>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, width, top: cy + size * 0.62, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 40, letterSpacing: '0.22em', color: RB.gold, textTransform: 'uppercase', opacity: textSpring(t, 0.35), transform: `translateY(${(1 - textSpring(t, 0.35)) * 14}px)`}}>
        Level {NUM[level.key]}
      </div>
      <div style={{position: 'absolute', left: 0, width, top: cy + size * 0.62 + 56, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: L.portrait ? 150 : 176, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
        {title.map((c, i) => {
          const q = textSpring(t, 0.42 + i * 0.04, 0.45);
          return (
            <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: q, transform: `translateY(${(1 - q) * 22}px)`, filter: q < 0.995 ? `blur(${(1 - q) * 14}px)` : undefined, color: RB.cream, textShadow: '0 6px 0 rgba(0,0,0,0.25)'}}>
              {c === ' ' ? '\u00A0' : c}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, width, top: cy + size * 0.62 + 56 + (L.portrait ? 180 : 210), textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: 46, color: RB.cream, opacity: 0.85 * textSpring(t, 0.9), transform: `translateY(${(1 - textSpring(t, 0.9)) * 12}px)`}}>
        Questions {level.from} to {level.to}
      </div>
    </AbsoluteFill>
  );
};
