import React from 'react';
import type {QuizTheme} from '../../theme';
import {GLASS_TILE, GlassTile} from './GlassTile';
import {TimerPill} from './Timer';
import {PILL} from './timerMath';
import {easeWindow, px, useSeconds} from './common';

export interface ClueRevealTile {
  src: string;
  /** Glow colour of this tile (a theme colour chosen by the format). */
  tone?: string;
}

/** Beats of the reveal, seconds on the scene clock. The sound layer reads these to place its cues. */
export interface RevealBeats {
  glide: number;
  full: number;
  pause: number;
  morph: {from: number; to: number};
  chime: number;
  pulse: number;
  end: number;
}

/** Seconds from the morph start to the chime and to the tile pulse (christmas MOVIE_REVEAL, ticks / 30). */
export const CLUE_REVEAL = {chimeAfterMorph: 4 / 30, pulseAfterMorph: 8 / 30, depthAlpha: 0.5, depthSec: 16 / 30} as const;

/**
 * All beats of a reveal that starts at `start` (the end of the thinking time). The flash plays out before the title
 * morphs; `pauseSec` (0 unless the episode wants a longer hold) is added after it.
 */
export const revealBeats = (start: number, pauseSec = 0): RevealBeats => {
  const morphFrom = start + PILL.flashSec + pauseSec;
  const pulse = morphFrom + CLUE_REVEAL.pulseAfterMorph;
  return {glide: start, full: start, pause: pauseSec, morph: {from: morphFrom, to: morphFrom + PILL.morphSec}, chime: morphFrom + CLUE_REVEAL.chimeAfterMorph, pulse, end: pulse + GLASS_TILE.pulseSec};
};

export interface ClueRevealProps {
  theme: QuizTheme;
  tiles: readonly ClueRevealTile[];
  /** The answer shown in the pill. */
  title: string;
  /** Second the reveal starts. The timer bar is drawn as having filled over `timerSec` seconds up to it. */
  start: number;
  timerSec: number;
  segments: number;
  accent: string;
  pauseSec?: number;
  t?: number;
  /** Seconds at which the tiles spring in, when this covers the intro. Omit when they are already there. */
  enterAt?: number;
  tileSize?: number;
  gap?: number;
  /** Segment colours of the timer. */
  segmentColors?: readonly string[];
}

/** The answer choreography of a clue slot: tiles glide up, the full timer bar flashes and morphs into the answer pill, tiles pulse (christmas MovieReveal, minus the bulb string). */
export const ClueReveal: React.FC<ClueRevealProps> = ({theme, tiles, title, start, timerSec, segments, accent, pauseSec = 0, t: tProp, enterAt, tileSize = 400, gap = 80, segmentColors}) => {
  const t = useSeconds(theme, tProp);
  const b = revealBeats(start, pauseSec);
  const staggerSec = theme.motion.stagger.base;
  const depth = easeWindow(t, b.morph.from, CLUE_REVEAL.depthSec);
  return (
    <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: px(theme, gap * 0.6)}}>
      {/* depth: a soft dark halo behind the tiles that fades to nothing at its own edge, so no box edge shows */}
      <div style={{position: 'absolute', inset: `${-px(theme, 260)}px ${-px(theme, 520)}px`, opacity: depth, background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,${CLUE_REVEAL.depthAlpha}) 0%, rgba(0,0,0,0) 100%)`, pointerEvents: 'none'}} />
      <div style={{position: 'relative', display: 'flex', gap: px(theme, gap)}}>
        {tiles.map((tile, i) => (
          <GlassTile key={i} theme={theme} src={tile.src} tone={tile.tone} size={tileSize} t={t} enterAt={enterAt === undefined ? undefined : enterAt + i * staggerSec} glideAt={b.glide} pulseAt={b.pulse} />
        ))}
      </div>
      <div style={{position: 'relative'}}>
        <TimerPill theme={theme} t={t} start={start - timerSec} duration={timerSec} accent={accent} segments={segments} title={title} morphAt={b.morph.from} colors={segmentColors} />
      </div>
    </div>
  );
};
