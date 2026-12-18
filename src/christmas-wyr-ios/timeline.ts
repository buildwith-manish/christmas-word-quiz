/**
 * Voice-aware timeline for "Christmas Would You Rather, iOS edition". Builds on the shared segment layout in
 * ../christmas-wyr/timeline.ts (hook, then per level a card and its questions, then the end screen) but every segment is
 * stretched to at least fit its voice clip from public/voiceover/wyr/:
 *
 * - The timer stays paused (full ring, not counting down) for the whole length of the question's `<id>_intro` clip, and
 *   starts ticking the instant that clip ends.
 * - The reveal holds — and for q.bonus/level/hook/end, the matching screen holds — until its voice clip (`<id>_punchline`,
 *   `hook`, `level_<id>`, `end`) has finished playing, expanding past the episode's configured default (`pickSec`,
 *   `hookSec`, `levelCardSec`, `endSec`) whenever the clip runs longer than that default.
 *
 * Pure function: this episode JSON plus its "voice" block (clip lengths in seconds, measured from the mp3s) goes in,
 * frame numbers come out. Nothing here reads Remotion hooks, the wall clock or Math.random.
 */
import type {WyrEpisode, WyrLevel, WyrQuestion} from '../christmas-wyr/timeline';

export const WYR_IOS_FPS = 60;

/** Seconds of quiet after a voice clip ends before the scene is allowed to cut, so the last word is never clipped. */
const TAIL_SEC = 0.35;
/** Seconds of quiet after the intro clip ends before the timer starts, so it doesn't feel instant. */
const INTRO_PAD_SEC = 0.15;

export interface WyrVoiceQuestion {
  intro: number;
  punchline: number;
}

/** Clip lengths in seconds, read from the episode JSON's "voice" block. */
export interface WyrVoice {
  hook: number;
  end: number;
  levels: Record<string, number>;
  questions: Record<string, WyrVoiceQuestion>;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const posNum = (v: unknown, name: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) throw new Error(`christmas-wyr-ios: ${name} must be a positive number`);
  return v;
};

/**
 * Reads the "voice" block of episodes/christmas-wyr.json: {hook, end, levels: {<levelId>: sec}} plus each question's
 * own {voice: {intro, punchline}}. Throws a readable error for the first clip length that is missing or not a positive
 * number, so a half-synced episode fails fast instead of rendering with a silent, frozen screen.
 */
export const parseWyrVoice = (raw: unknown): WyrVoice => {
  if (!isObj(raw) || !isObj(raw.voice)) throw new Error('christmas-wyr-ios: episode is missing a "voice" block');
  const v = raw.voice;
  if (!isObj(v.levels)) throw new Error('christmas-wyr-ios: voice.levels must be an object');
  const levels: Record<string, number> = {};
  for (const [id, sec] of Object.entries(v.levels)) levels[id] = posNum(sec, `voice.levels.${id}`);
  if (!Array.isArray(raw.questions)) throw new Error('christmas-wyr-ios: episode is missing questions');
  const questions: Record<string, WyrVoiceQuestion> = {};
  for (const q of raw.questions as unknown[]) {
    if (!isObj(q) || typeof q.id !== 'string') continue;
    if (!isObj(q.voice)) throw new Error(`christmas-wyr-ios: ${q.id} is missing a "voice" block (intro/punchline)`);
    questions[q.id] = {
      intro: posNum(q.voice.intro, `${q.id}.voice.intro`),
      punchline: posNum(q.voice.punchline, `${q.id}.voice.punchline`),
    };
  }
  return {hook: posNum(v.hook, 'voice.hook'), end: posNum(v.end, 'voice.end'), levels, questions};
};

export type WyrIosSegment =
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
      /** Timer stays paused (full ring) for this many frames: the length of `<id>_intro`, plus a short settle pad. */
      introFrames: number;
      /** Timer counts down for this many frames, starting the instant introFrames ends. */
      thinkFrames: number;
      /** Reveal hold: at least pickSec, or the full `<id>_punchline` clip plus a tail pad, whichever is longer. */
      revealFrames: number;
      thinkSec: number;
    }
  | {kind: 'end'; from: number; frames: number};

/** One voice clip placed on the timeline, in absolute episode frames. `id` is its path under public/voiceover/, without extension. */
export type VoiceCue = {id: string; from: number; to: number; frames: number};

export interface WyrIosTimeline {
  segments: WyrIosSegment[];
  totalFrames: number;
  regularTotal: number;
  bonusTotal: number;
  voiceCues: VoiceCue[];
}

export const buildWyrIosTimeline = (ep: WyrEpisode, voice: WyrVoice, fps: number = WYR_IOS_FPS): WyrIosTimeline => {
  const fr = (sec: number): number => Math.max(1, Math.round(sec * fps));
  const regularTotal = ep.questions.filter((q) => !q.bonus).length;
  const bonusTotal = ep.questions.length - regularTotal;
  const segments: WyrIosSegment[] = [];
  const voiceCues: VoiceCue[] = [];
  let cursor = 0;

  const push = <S extends WyrIosSegment>(s: Omit<S, 'from'>): S => {
    const seg = {...s, from: cursor} as S;
    segments.push(seg);
    cursor += seg.frames;
    return seg;
  };
  const say = (id: string, from: number, sec: number): void => {
    const frames = fr(sec);
    voiceCues.push({id, from, to: from + frames, frames});
  };

  const hookFrames = Math.max(fr(ep.timings.hookSec), fr(voice.hook + TAIL_SEC));
  push<Extract<WyrIosSegment, {kind: 'hook'}>>({kind: 'hook', frames: hookFrames});
  say('wyr/hook', 0, voice.hook);

  let regular = 0;
  let bonus = 0;
  let currentLevel = '';
  for (const q of ep.questions) {
    const level = ep.levels.find((l) => l.id === q.level) as WyrLevel;
    if (q.level !== currentLevel) {
      currentLevel = q.level;
      const levelVoiceSec = voice.levels[q.level];
      if (levelVoiceSec === undefined) throw new Error(`christmas-wyr-ios: no voice clip length for level "${q.level}"`);
      const frames = Math.max(fr(ep.timings.levelCardSec), fr(levelVoiceSec + TAIL_SEC));
      const seg = push<Extract<WyrIosSegment, {kind: 'level'}>>({
        kind: 'level',
        frames,
        level,
        levelNumber: ep.levels.indexOf(level) + 1,
        count: ep.questions.filter((x) => x.level === q.level && !x.bonus).length,
      });
      say(`wyr/level_${q.level}`, seg.from, levelVoiceSec);
    }

    const thinkSec = q.bonus ? ep.timings.bonusThinkSec : level.thinkSec;
    const v = voice.questions[q.id];
    if (!v) throw new Error(`christmas-wyr-ios: no voice clip lengths for question "${q.id}"`);
    const introFrames = fr(v.intro + INTRO_PAD_SEC);
    const thinkFrames = fr(thinkSec);
    const revealFrames = Math.max(fr(ep.timings.pickSec), fr(v.punchline + TAIL_SEC));
    const label = q.bonus ? `BONUS ${++bonus}` : `${++regular} / ${regularTotal}`;
    const seg = push<Extract<WyrIosSegment, {kind: 'question'}>>({
      kind: 'question',
      frames: introFrames + thinkFrames + revealFrames,
      q,
      level,
      label,
      introFrames,
      thinkFrames,
      revealFrames,
      thinkSec,
    });
    say(`wyr/${q.id}_intro`, seg.from, v.intro);
    say(`wyr/${q.id}_punchline`, seg.from + introFrames + thinkFrames, v.punchline);
  }

  const endFrames = Math.max(fr(ep.timings.endSec), fr(voice.end + TAIL_SEC));
  const endSeg = push<Extract<WyrIosSegment, {kind: 'end'}>>({kind: 'end', frames: endFrames});
  say('wyr/end', endSeg.from, voice.end);

  return {segments, totalFrames: cursor, regularTotal, bonusTotal, voiceCues};
};
