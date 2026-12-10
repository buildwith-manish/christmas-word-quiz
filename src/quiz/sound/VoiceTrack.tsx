import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import type {VoiceCue} from '../engine';

/** Plays every voice clip of the timeline at its frame: public/voiceover/<clip id>.mp3. Mount at the episode root (absolute frames). */
export const VoiceTrack: React.FC<{cues: readonly VoiceCue[]; volume?: number}> = ({cues, volume = 1}) => (
  <>
    {cues.map((c, i) => (
      <Sequence key={`${c.id}-${i}`} from={c.from} durationInFrames={Math.max(1, c.to - c.from)} layout="none">
        <Audio src={staticFile(`voiceover/${c.id}.mp3`)} volume={volume} />
      </Sequence>
    ))}
  </>
);
