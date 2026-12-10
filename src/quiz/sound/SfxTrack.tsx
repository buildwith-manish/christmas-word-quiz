import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

/**
 * Sound files in public/sfx. 'tile', 'shimmer', 'thump', 'reveal-soft' and 'swish' are CC0 Kenney interface sounds (see
 * public/sfx/README.md); the rest are synthesized by scripts/synth_sfx.py.
 */
export type SfxName = 'tile' | 'shimmer' | 'thump' | 'reveal-soft' | 'swish' | 'whoosh' | 'pop' | 'tick' | 'tick-urgent' | 'time-up' | 'chime' | 'reveal' | 'notif' | 'tink' | 'taptic' | 'swoosh-soft' | 'success';

export interface SfxEvent {
  sfx: SfxName;
  /** Second on the scene clock. */
  at: number;
  /** 0..1, default 1. */
  volume?: number;
  /** Pitch and speed together, default 1. A second pop at 1.12 sounds like a different note. */
  rate?: number;
}

/**
 * Plays a list of sound events on the scene clock. Each one starts at its second, so a sound lands on the frame its
 * animation does. Mount it inside the scene's own Sequence.
 */
export const SfxTrack: React.FC<{events: readonly SfxEvent[]; fps: number}> = ({events, fps}) => (
  <>
    {events.map((e, i) => (
      <Sequence key={`${e.sfx}-${i}`} from={Math.max(0, Math.round(e.at * fps))} layout="none">
        <Audio src={staticFile(`sfx/${e.sfx}.wav`)} volume={e.volume ?? 1} playbackRate={e.rate ?? 1} />
      </Sequence>
    ))}
  </>
);
