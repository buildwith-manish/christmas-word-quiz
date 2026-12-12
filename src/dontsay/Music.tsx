/** Two looped tracks: a calm one up to Level 3, a countdown one from the Level 4 card to the end of the last bonus. */
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {musicVolumeAt} from '../quiz/sound/MusicTrack';
import {FPS, scenes, totalFrames} from './timeline';

type Cue = {from: number; to: number};
/** `sec` is the file length; change it if you replace a file. */
const MAIN = {src: 'music/dontsay-main.mp3', sec: 156.024};
const FINAL = {src: 'music/dontsay-final.mp3', sec: 151.032};
const FADE = Math.round(1.5 * FPS);

const finalFrom = scenes.find((s) => s.kind === 'level' && s.level === 3)!.from;
const ranksFrom = scenes.find((s) => s.kind === 'ranks')!.from;

/** [track, first frame, end frame]; neighbours overlap by FADE and crossfade. The ranks screen returns to the calm track. */
export const SECTIONS = [
  [MAIN, 0, finalFrom + FADE],
  [FINAL, finalFrom, ranksFrom + FADE],
  [MAIN, ranksFrom, totalFrames],
] as const;

export const Music: React.FC<{cues: readonly Cue[]}> = ({cues}) => (
  <>
    {SECTIONS.flatMap(([track, start, end], s) => {
      const len = Math.round(track.sec * FPS);
      return Array.from({length: Math.ceil((end - start) / len)}, (_, k) => {
        const from = start + k * len;
        const dur = Math.min(len, end - from);
        return (
          <Sequence key={`${s}-${k}`} from={from} durationInFrames={dur} layout="none">
            <Audio
              src={staticFile(track.src)}
              volume={(f) => {
                const at = from + f;
                const fadeIn = s === 0 ? 1 : Math.min(1, (at - start) / FADE);
                const fadeOut = s === SECTIONS.length - 1 ? 1 : Math.min(1, (end - at) / FADE);
                return musicVolumeAt(at, totalFrames, cues, FPS) * Math.max(0, Math.min(fadeIn, fadeOut));
              }}
            />
          </Sequence>
        );
      });
    })}
  </>
);
