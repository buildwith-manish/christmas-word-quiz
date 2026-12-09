/**
 * Durations, in seconds. These are the only defaults in the engine; a format manifest overrides them, an episode file
 * overrides the format. Values come from the guess-the-word timing files (gta6, nfl, dontsay, christmas), already in
 * seconds there.
 *
 * Slot rule (nfl/dontsay/christmas): a voiced slot lasts max(min, clips back to back + gaps + pad). Without voice it
 * lasts its default. Timer and hold never stretch.
 */
export type Timings = {
  /** Cold open. */
  hookSec: number;
  /** Rules / settings card before the first level. */
  rulesSec: number;
  levelCardSec: number;
  /** "Question n" slot before the read. */
  introSec: number;
  /** Question read without voice. With voice: max(readMinSec, clip + pad); options are not read aloud, so a floor. */
  readSec: number;
  readMinSec: number;
  /** Countdown length unless the level or question sets one. */
  timerSec: number;
  /** The last this-many seconds of the timer are urgent (warning cues). */
  urgentSec: number;
  /** Silence between the timer and the reveal. */
  holdSec: number;
  revealSec: number;
  /** Did-you-know after the reveal: lead of silence, then the clip (or dykSec without one). */
  dykSec: number;
  dykLeadSec: number;
  scoreCardSec: number;
  scoreboardSec: number;
  outroSec: number;
  /** The end screen is the last part of the outro (0 = none). */
  endScreenSec: number;
  /** Added after a clip when it sets a slot. */
  clipPadSec: number;
  /** Silence between two clips that play back to back in one slot. */
  voiceGapSec: number;
  /** A sound cue starting within this many seconds of a voice start is moved to `nudgeSec` after it. */
  collideSec: number;
  nudgeSec: number;
};

export const DEFAULT_TIMINGS: Readonly<Timings> = Object.freeze({
  hookSec: 6,
  rulesSec: 4,
  levelCardSec: 3.5,
  introSec: 1,
  readSec: 5.5,
  readMinSec: 2.2,
  timerSec: 5,
  urgentSec: 3,
  holdSec: 0.3,
  revealSec: 2.5,
  dykSec: 2.8,
  dykLeadSec: 0.1,
  scoreCardSec: 5,
  scoreboardSec: 20,
  outroSec: 25,
  endScreenSec: 15,
  clipPadSec: 0.3,
  voiceGapSec: 0.25,
  collideSec: 0.1,
  nudgeSec: 0.2,
});

export const TIMING_KEYS = Object.keys(DEFAULT_TIMINGS) as (keyof Timings)[];

/** Defaults, then each override in order (later wins). */
export const resolveTimings = (...overrides: (Partial<Timings> | undefined)[]): Timings => Object.assign({}, DEFAULT_TIMINGS, ...overrides.filter(Boolean));

/** A voice clip: an id (the audio layer maps it to a file) and its measured length. */
export type VoiceClip = {id: string; sec: number};

/**
 * Length of a slot in seconds.
 * - No clips: `defaultSec`.
 * - Clips: max(minSec, sum of clips + gaps between them + pad). `minSec` defaults to `defaultSec`.
 */
export const fitSlot = (o: {defaultSec: number; minSec?: number; clips?: readonly VoiceClip[]; gapSec: number; padSec: number}): number => {
  const clips = o.clips ?? [];
  if (clips.length === 0) return o.defaultSec;
  const voice = clips.reduce((s, c) => s + c.sec, 0) + o.gapSec * (clips.length - 1);
  return Math.max(o.minSec ?? o.defaultSec, voice + o.padSec);
};

/** Seconds -> frames, rounded (constants). */
export const secToFrames = (sec: number, fps: number): number => Math.round(sec * fps);
/** Seconds -> frames, never rounded down (a slot built from a clip must not cut it). */
export const secToFramesUp = (sec: number, fps: number): number => Math.ceil(sec * fps - 1e-6);
export const framesToSec = (frames: number, fps: number): number => frames / fps;

/** "m:ss" for a time in seconds. */
export const timecode = (sec: number): string => {
  const s = Math.floor(sec + 1e-9);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
