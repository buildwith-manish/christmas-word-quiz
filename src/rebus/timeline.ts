import {BONUSES, type BonusDef} from '../data/bonus';
import {LEVELS, REBUS, type RebusQuestion} from '../data/rebus';
import {BONUS_CARD_SEC, bonusSegmentSec} from './bonus/clock';
import {VOICE_SEC} from './voiceClips';

export const REBUS_FPS = 60;

/** Section lengths in seconds. */
export const TIMING = {intro: 5.4, question: 10.5, outro: 10.5, bonusCard: BONUS_CARD_SEC} as const;

/** Voice clip ids of the three level cards. */
export const LEVEL_CLIP = {medium: 'l1_intro', hard: 'l2_intro', veryHard: 'l3_intro'} as const;
/** A level card lasts until its voice clip is done (+0.4 s), rounded up to 0.5 s so it lands on whole frames at 30 and 60 fps; never under 2.5 s. */
export const levelSec = (key: keyof typeof LEVEL_CLIP): number => Math.max(2.5, Math.ceil((0.3 + VOICE_SEC[LEVEL_CLIP[key]] + 0.4) * 2) / 2);
/** The outro: `scoreboard` starts at 0.3 s, the sign-off clip right after it. */
export const OUTRO_VOICE_AT = 0.3;
export const OUTRO_CTA_AT = OUTRO_VOICE_AT + VOICE_SEC.scoreboard + 0.1;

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
  /** The answer picture (public/christmas/answers) settles over the merged tags. */
  pic: 7.3,
  exit: 9.9,
} as const;
/** Second at which the countdown reaches zero. */
export const COUNT_END = Q.countStart + Q.countSec;

export type LevelDef = (typeof LEVELS)[number];

/** All times are in seconds, so the same timeline serves the 60 fps video and the 30 fps preview. */
export type Segment =
  | {kind: 'intro'; from: number; dur: number}
  | {kind: 'outro'; from: number; dur: number}
  | {kind: 'level'; from: number; dur: number; level: LevelDef}
  | {kind: 'question'; from: number; dur: number; q: RebusQuestion; level: LevelDef}
  /** Ribbon card plus one bonus round, played right after question `bonus.afterQuestion`. */
  | {kind: 'bonus'; from: number; dur: number; bonus: BonusDef};

export interface TimelineOptions {
  /** First and last question id to include (default all 45). */
  first?: number;
  last?: number;
  intro?: boolean;
  outro?: boolean;
  /** Insert the bonus rounds after their question (default true). A round only plays when its question is inside first..last. */
  bonus?: boolean;
}

export const buildSegments = (opts: TimelineOptions = {}): {segments: Segment[]; total: number} => {
  const {first = 1, last = REBUS.length, intro = true, outro = true, bonus = true} = opts;
  const segments: Segment[] = [];
  let at = 0;
  const push = (seg: {kind: Segment['kind']} & Record<string, unknown>, dur: number) => {
    segments.push({...seg, from: at, dur} as Segment);
    at += dur;
  };
  if (intro) push({kind: 'intro'}, TIMING.intro);
  for (const level of LEVELS) {
    const qs = REBUS.filter((r) => r.level === level.key && r.id >= first && r.id <= last);
    if (!qs.length) continue;
    push({kind: 'level', level}, levelSec(level.key));
    for (const q of qs) {
      push({kind: 'question', q, level}, TIMING.question);
      const b = bonus ? BONUSES.find((x) => x.afterQuestion === q.id) : undefined;
      if (b) push({kind: 'bonus', bonus: b}, bonusSegmentSec(b.type));
    }
  }
  if (outro) push({kind: 'outro'}, TIMING.outro);
  return {segments, total: at};
};

export const FULL = buildSegments();
export const TOTAL_SEC = FULL.total;

/** Index of the segment containing second `t`. */
export const segmentIndexAt = (t: number, segments: readonly Segment[]): number => {
  for (let i = segments.length - 1; i >= 0; i--) if (t >= segments[i].from - 1e-6) return i;
  return 0;
};
