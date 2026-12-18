import {LEVELS, REBUS, type RebusQuestion} from '../data/rebus';

export const REBUS_FPS = 60;

/** Section lengths in seconds. */
export const TIMING = {intro: 5.4, level: 2.6, question: 10, outro: 8.5} as const;

/** One question's clock, in seconds from the start of its scene. */
export const Q = {
  leftIn: 0.15,
  ribbon: 0.3,
  rightIn: 0.5,
  knotIn: 1.0,
  countStart: 1.7,
  countSec: 5,
  reveal: 6.8,
  confetti: 7.3,
  exit: 9.2,
} as const;
/** Second at which the countdown reaches zero. */
export const COUNT_END = Q.countStart + Q.countSec;

export type LevelDef = (typeof LEVELS)[number];

export type Segment =
  | {kind: 'intro'; from: number; dur: number}
  | {kind: 'outro'; from: number; dur: number}
  | {kind: 'level'; from: number; dur: number; level: LevelDef}
  | {kind: 'question'; from: number; dur: number; q: RebusQuestion; level: LevelDef};

export const buildSegments = (fps: number = REBUS_FPS): {segments: Segment[]; total: number} => {
  const segments: Segment[] = [];
  let at = 0;
  const push = (seg: {kind: Segment['kind']} & Record<string, unknown>, sec: number) => {
    const dur = Math.round(sec * fps);
    segments.push({...seg, from: at, dur} as Segment);
    at += dur;
  };
  push({kind: 'intro'}, TIMING.intro);
  for (const level of LEVELS) {
    push({kind: 'level', level}, TIMING.level);
    for (const q of REBUS.filter((r) => r.level === level.key)) push({kind: 'question', q, level}, TIMING.question);
  }
  push({kind: 'outro'}, TIMING.outro);
  return {segments, total: at};
};

export const SEGMENTS = buildSegments();
export const TOTAL_FRAMES = SEGMENTS.total;

/** Index of the segment containing `frame`. */
export const segmentIndexAt = (frame: number, segments: readonly Segment[] = SEGMENTS.segments): number => {
  for (let i = segments.length - 1; i >= 0; i--) if (frame >= segments[i].from) return i;
  return 0;
};
