import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxTrack} from '../quiz/sound/SfxTrack';
import {OrnamentRow} from './OrnamentRow';
import {layoutFor} from './layout';
import {textSpring} from './motion';
import {DISPLAY, RB, UI} from './theme';
import {REBUS} from '../data/rebus';

/** "Guess the Christmas Word": the title builds word by word, then the three level ornaments hang from the ribbon. */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const L = layoutFor(width, height);
  const lines = L.portrait ? [['Guess', 'the'], ['Christmas', 'Word']] : [['Guess', 'the', 'Christmas', 'Word']];
  const longest = Math.max(...lines.map((l) => l.join(' ').length));
  const fs = Math.min(L.portrait ? 170 : 172, (width * 0.88) / (longest * 0.56));
  const ex = textSpring(t, 4.7, 0.55);
  let wi = 0;
  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-24 * ex}px) scale(${1 + 0.02 * ex})`, filter: ex > 0.01 ? `blur(${ex * 8}px)` : undefined}}>
      <SfxTrack fps={fps} events={[{sfx: 'shimmer', at: 0.35, volume: 0.5}, {sfx: 'swoosh-soft', at: 1.9, volume: 0.4}, {sfx: 'pop', at: 2.35, volume: 0.45}, {sfx: 'pop', at: 2.55, volume: 0.45, rate: 1.1}, {sfx: 'pop', at: 2.75, volume: 0.45, rate: 1.2}, {sfx: 'swish', at: 4.7, volume: 0.25}]} />
      <div style={{position: 'absolute', left: 0, width, top: L.portrait ? 260 : 150, textAlign: 'center'}}>
        {lines.map((line, li) => (
          <div key={li} style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: fs, lineHeight: 1.08, whiteSpace: 'nowrap'}}>
            {line.map((w, i) => {
              const idx = wi++;
              const p = textSpring(t, 0.3 + idx * 0.22, 0.55);
              const gold = w === 'Christmas' || w === 'Word';
              return (
                <span key={i} style={{display: 'inline-block', marginRight: i < line.length - 1 ? fs * 0.28 : 0, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: p < 0.995 ? `blur(${(1 - p) * 18}px)` : undefined, color: gold ? RB.gold : RB.cream, textShadow: '0 6px 0 rgba(0,0,0,0.28)'}}>
                  {w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, width, top: L.portrait ? 260 + fs * 2.3 : 150 + fs * 1.25, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: L.portrait ? 48 : 54, color: RB.cream, opacity: 0.88 * textSpring(t, 1.4), transform: `translateY(${(1 - textSpring(t, 1.4)) * 14}px)`}}>
        Two pictures. One Christmas word.
      </div>
      <OrnamentRow layout={L} y={L.portrait ? 1000 : 640} t={t} start={1.9} size={L.portrait ? 150 : 170} />
      <div style={{position: 'absolute', left: 0, width, top: L.portrait ? 1340 : 960, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: L.portrait ? 40 : 42, color: RB.gold, opacity: textSpring(t, 3.3), transform: `translateY(${(1 - textSpring(t, 3.3)) * 12}px)`}}>
        {REBUS.length} questions · 5 seconds each
      </div>
    </AbsoluteFill>
  );
};
