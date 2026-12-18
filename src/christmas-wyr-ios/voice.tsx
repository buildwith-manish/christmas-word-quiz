import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import type {VoiceCue} from './timeline';

/** Plays every voice clip of the timeline at its frame: public/voiceover/<cue id>.mp3. Mount at the episode root (absolute frames). */
export const VoiceTrack: React.FC<{cues: readonly VoiceCue[]; volume?: number}> = ({cues, volume = 1}) => (
  <>
    {cues.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.frames} layout="none">
        <Audio src={staticFile(`voiceover/${c.id}.mp3`)} volume={volume} />
      </Sequence>
    ))}
  </>
);

const smooth = (v: number): number => v * v * (3 - 2 * v);

/** 0 (no voice near) .. 1 (a clip is playing) at `frame`, with eased ramps before and after each clip. */
export const duckAmountAt = (frame: number, cues: readonly Pick<VoiceCue, 'from' | 'to'>[], fps: number, attackSec: number, releaseSec: number): number => {
  const a = Math.max(1, Math.round(attackSec * fps));
  const r = Math.max(1, Math.round(releaseSec * fps));
  let best = 0;
  for (const c of cues) {
    if (frame < c.from - a || frame > c.to + r) continue;
    const v = frame < c.from ? (frame - (c.from - a)) / a : frame <= c.to ? 1 : 1 - (frame - c.to) / r;
    if (v > best) best = v;
    if (best >= 1) break;
  }
  return smooth(Math.min(1, best));
};
