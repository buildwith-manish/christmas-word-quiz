import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {DEFAULT_FPS, type VoiceCue} from '../engine';
import bed from './musicBed.json';

export type MusicOptions = {
  /** Volume with no voice playing (0..1). The bed is mastered at about -19 LUFS, the voice at about -19.5 LUFS. */
  base: number;
  /** Volume while a voice clip plays. */
  ducked: number;
  fadeInSec: number;
  fadeOutSec: number;
  /** How early the music dips before a clip starts, and how long it takes to come back after it ends. */
  duckAttackSec: number;
  duckReleaseSec: number;
};

export const MUSIC_DEFAULTS: MusicOptions = {base: 0.30, ducked: 0.12, fadeInSec: 2, fadeOutSec: 3, duckAttackSec: 0.25, duckReleaseSec: 0.6};

const smooth = (v: number) => v * v * (3 - 2 * v);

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

/** Music volume at an absolute frame of the episode: ducked under the voice, faded in at the start and out at the end. */
export const musicVolumeAt = (frame: number, totalFrames: number, cues: readonly Pick<VoiceCue, 'from' | 'to'>[], fps: number = DEFAULT_FPS, opts: Partial<MusicOptions> = {}): number => {
  const o = {...MUSIC_DEFAULTS, ...opts};
  const duck = duckAmountAt(frame, cues, fps, o.duckAttackSec, o.duckReleaseSec);
  const level = o.base + (o.ducked - o.base) * duck;
  const fin = Math.min(1, frame / Math.max(1, o.fadeInSec * fps));
  const fout = Math.min(1, (totalFrames - frame) / Math.max(1, o.fadeOutSec * fps));
  return Math.max(0, level * smooth(Math.max(0, fin)) * smooth(Math.max(0, fout)));
};

/**
 * The background music: public/music/christmas-bed.mp3 (original, from scripts/synth_music.py) looped back to back for the
 * whole episode. Each loop is its own Sequence with the volume computed from the absolute frame, so rendering the audio
 * in frame ranges gives the same sound as one pass. Mount at the episode root, next to the VoiceTrack.
 */
export const MusicTrack: React.FC<{cues: readonly VoiceCue[]; totalFrames: number; fps?: number; options?: Partial<MusicOptions>}> = ({cues, totalFrames, fps = DEFAULT_FPS, options}) => {
  const bedFrames = Math.round(bed.sec * fps);
  const loops = Math.max(1, Math.ceil(totalFrames / bedFrames));
  return (
    <>
      {Array.from({length: loops}, (_, k) => {
        const from = k * bedFrames;
        const dur = Math.min(bedFrames, totalFrames - from);
        if (dur <= 0) return null;
        return (
          <Sequence key={k} from={from} durationInFrames={dur} layout="none">
            <Audio src={staticFile(bed.file)} volume={(f) => musicVolumeAt(from + f, totalFrames, cues, fps, options)} />
          </Sequence>
        );
      })}
    </>
  );
};
