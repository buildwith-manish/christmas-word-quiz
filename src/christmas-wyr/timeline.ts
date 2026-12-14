/**
 * Timeline for the "Christmas Would You Rather" episode. Pure functions: the episode JSON goes in, frame numbers come
 * out. Nothing here reads Remotion hooks, the wall clock or Math.random.
 */
export const WYR_FPS = 60;

export interface WyrLevel {
  id: string;
  name: string;
  tagline: string;
  /** Seconds the viewer gets to decide (the timer ring). */
  thinkSec: number;
  accent: string;
}

export interface WyrQuestion {
  id: string;
  level: string;
  bonus?: boolean;
  /** Small line above the choices. Defaults to "Would you rather". */
  prompt?: string;
  /** Two or three choices. */
  options: string[];
}

export interface WyrTimings {
  hookSec: number;
  levelCardSec: number;
  /** Panels slide in. */
  enterSec: number;
  /** After the timer: both sides pulse and the comment prompt shows. */
  pickSec: number;
  bonusThinkSec: number;
  endSec: number;
}

export interface WyrEpisode {
  schema: 1;
  title: string;
  subtitle: string;
  levels: WyrLevel[];
  timings: WyrTimings;
  questions: WyrQuestion[];
}

export type WyrSegment =
  | {kind: 'hook'; from: number; frames: number}
  | {kind: 'level'; from: number; frames: number; level: WyrLevel; levelNumber: number; count: number}
  | {
      kind: 'question';
      from: number;
      frames: number;
      q: WyrQuestion;
      level: WyrLevel;
      /** "12 / 45" or "BONUS 2". */
      label: string;
      enterFrames: number;
      thinkFrames: number;
      pickFrames: number;
      thinkSec: number;
    }
  | {kind: 'end'; from: number; frames: number};

export interface WyrTimeline {
  segments: WyrSegment[];
  totalFrames: number;
  regularTotal: number;
  bonusTotal: number;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const posNum = (v: unknown, name: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) throw new Error(`christmas-wyr: ${name} must be a positive number`);
  return v;
};
const str = (v: unknown, name: string): string => {
  if (typeof v !== 'string' || v.trim() === '') throw new Error(`christmas-wyr: ${name} must be a non-empty string`);
  return v;
};

/** Checks the episode JSON and returns it typed. Throws a readable error for the first problem it finds. */
export const parseWyrEpisode = (raw: unknown): WyrEpisode => {
  if (!isObj(raw)) throw new Error('christmas-wyr: episode must be an object');
  if (raw.schema !== 1) throw new Error('christmas-wyr: schema must be 1');
  if (!Array.isArray(raw.levels) || raw.levels.length === 0) throw new Error('christmas-wyr: levels must be a non-empty array');
  if (!Array.isArray(raw.questions) || raw.questions.length === 0) throw new Error('christmas-wyr: questions must be a non-empty array');
  if (!isObj(raw.timings)) throw new Error('christmas-wyr: timings must be an object');
  const t = raw.timings;
  const timings: WyrTimings = {
    hookSec: posNum(t.hookSec, 'timings.hookSec'),
    levelCardSec: posNum(t.levelCardSec, 'timings.levelCardSec'),
    enterSec: posNum(t.enterSec, 'timings.enterSec'),
    pickSec: posNum(t.pickSec, 'timings.pickSec'),
    bonusThinkSec: posNum(t.bonusThinkSec, 'timings.bonusThinkSec'),
    endSec: posNum(t.endSec, 'timings.endSec'),
  };
  const levels: WyrLevel[] = raw.levels.map((l: unknown, i: number) => {
    if (!isObj(l)) throw new Error(`christmas-wyr: levels[${i}] must be an object`);
    return {
      id: str(l.id, `levels[${i}].id`),
      name: str(l.name, `levels[${i}].name`),
      tagline: str(l.tagline, `levels[${i}].tagline`),
      thinkSec: posNum(l.thinkSec, `levels[${i}].thinkSec`),
      accent: str(l.accent, `levels[${i}].accent`),
    };
  });
  const seen = new Set<string>();
  const questions: WyrQuestion[] = raw.questions.map((x: unknown, i: number) => {
    if (!isObj(x)) throw new Error(`christmas-wyr: questions[${i}] must be an object`);
    const id = str(x.id, `questions[${i}].id`);
    if (seen.has(id)) throw new Error(`christmas-wyr: duplicate question id "${id}"`);
    seen.add(id);
    const level = str(x.level, `${id}.level`);
    if (!levels.some((l) => l.id === level)) throw new Error(`christmas-wyr: ${id} uses unknown level "${level}"`);
    if (!Array.isArray(x.options) || x.options.length < 2 || x.options.length > 3) throw new Error(`christmas-wyr: ${id} needs 2 or 3 options`);
    const options = x.options.map((o: unknown, k: number) => str(o, `${id}.options[${k}]`));
    return {
      id,
      level,
      ...(x.bonus === true ? {bonus: true} : {}),
      ...(typeof x.prompt === 'string' && x.prompt.trim() !== '' ? {prompt: x.prompt} : {}),
      options,
    };
  });
  return {schema: 1, title: str(raw.title, 'title'), subtitle: str(raw.subtitle, 'subtitle'), levels, timings, questions};
};

/** Lays the episode out in frames: hook, then per level a level card and its questions, then the end screen. */
export const buildWyrTimeline = (ep: WyrEpisode, fps: number = WYR_FPS): WyrTimeline => {
  const fr = (sec: number): number => Math.max(1, Math.round(sec * fps));
  const regularTotal = ep.questions.filter((q) => !q.bonus).length;
  const bonusTotal = ep.questions.length - regularTotal;
  const segments: WyrSegment[] = [];
  let cursor = 0;
  const push = <S extends WyrSegment>(s: Omit<S, 'from'>): void => {
    const seg = {...s, from: cursor} as S;
    segments.push(seg);
    cursor += seg.frames;
  };

  push<Extract<WyrSegment, {kind: 'hook'}>>({kind: 'hook', frames: fr(ep.timings.hookSec)});

  let regular = 0;
  let bonus = 0;
  let currentLevel = '';
  for (const q of ep.questions) {
    const level = ep.levels.find((l) => l.id === q.level) as WyrLevel;
    if (q.level !== currentLevel) {
      currentLevel = q.level;
      push<Extract<WyrSegment, {kind: 'level'}>>({
        kind: 'level',
        frames: fr(ep.timings.levelCardSec),
        level,
        levelNumber: ep.levels.indexOf(level) + 1,
        count: ep.questions.filter((x) => x.level === q.level && !x.bonus).length,
      });
    }
    const thinkSec = q.bonus ? ep.timings.bonusThinkSec : level.thinkSec;
    const enterFrames = fr(ep.timings.enterSec);
    const thinkFrames = fr(thinkSec);
    const pickFrames = fr(ep.timings.pickSec);
    const label = q.bonus ? `BONUS ${++bonus}` : `${++regular} / ${regularTotal}`;
    push<Extract<WyrSegment, {kind: 'question'}>>({
      kind: 'question',
      frames: enterFrames + thinkFrames + pickFrames,
      q,
      level,
      label,
      enterFrames,
      thinkFrames,
      pickFrames,
      thinkSec,
    });
  }

  push<Extract<WyrSegment, {kind: 'end'}>>({kind: 'end', frames: fr(ep.timings.endSec)});
  return {segments, totalFrames: cursor, regularTotal, bonusTotal};
};
