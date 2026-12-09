import type {VariantName} from '../theme/variants';
import type {Timings, VoiceClip} from './timings';

export type {VoiceClip};

/** Which optional segments a video has. All default to true. */
export type SegmentToggles = {
  hook: boolean;
  rules: boolean;
  levelCards: boolean;
  /** false: the first level has no card (nfl puts a banner over question 1 instead). */
  firstLevelCard: boolean;
  scoreCards: boolean;
  scoreboard: boolean;
  outro: boolean;
};
export const DEFAULT_SEGMENTS: Readonly<SegmentToggles> = Object.freeze({
  hook: true,
  rules: true,
  levelCards: true,
  firstLevelCard: true,
  scoreCards: true,
  scoreboard: true,
  outro: true,
});

/** How the timeline is cut into parts for chunked rendering and review. */
export type PartRule = {by: 'level'} | {maxSec: number};

/* ---------- manifests (data files found by the registries) ---------- */

/** One phase of a bonus round type. */
export type BonusPhaseSpec = {
  id: string;
  /** Length without voice (and the floor with voice, unless `minSec`). */
  sec: number;
  minSec?: number;
  /** A voice clip may stretch this phase. */
  voiced?: boolean;
  /** This phase is the countdown: it never stretches and gets timer cues. */
  timer?: boolean;
};

/** `src/quiz/bonus/<type>/bonus.json`. */
export type BonusTypeManifest = {
  type: string;
  description?: string;
  phases: BonusPhaseSpec[];
  /** Keys that every episode entry of this type must have in its `data`. */
  dataKeys?: string[];
};

/** `src/quiz/formats/<name>/format.json`. */
export type FormatManifest = {
  name: string;
  /** Default theme variant; an episode may name another. */
  variant: VariantName;
  description?: string;
  timings?: Partial<Timings>;
  segments?: Partial<SegmentToggles>;
  parts?: PartRule;
  /** Bonus types this format allows (omitted = any registered). */
  bonusTypes?: string[];
};

/* ---------- a validated episode ---------- */

export type Level = {id: string; name: string; index: number; timerSec?: number; accent?: string};

export type QuestionVoice = {intro: VoiceClip[]; read: VoiceClip[]; reveal: VoiceClip[]; dyk: VoiceClip[]};

export type Question = {
  id: string;
  /** 0-based in the episode. */
  index: number;
  /** 1-based in the episode ("Question 7"). */
  number: number;
  /** 1-based within its level. */
  numberInLevel: number;
  level: string;
  prompt: string;
  /** Present for multiple choice. */
  options?: string[];
  /** Index into `options` (multiple choice only). */
  answerIndex?: number;
  /** The answer text (the correct option for multiple choice). */
  answer: string;
  timerSec?: number;
  didYouKnow?: string;
  voice: QuestionVoice;
  /** Format-specific fields, passed through untouched. */
  data?: Record<string, unknown>;
};

export type BonusRound = {
  id: string;
  index: number;
  type: string;
  /** Question id the round follows. */
  afterQuestion: string;
  title?: string;
  data: Record<string, unknown>;
  /** Phase id -> seconds, overriding the type's phase lengths. */
  timings: Record<string, number>;
  /** Phase id -> clips. */
  voice: Record<string, VoiceClip[]>;
};

export type SeasonInfo = {id: string; name: string; number: number; episode: number};

export type EpisodeVoice = {
  hook: VoiceClip[];
  rules: VoiceClip[];
  /** Level id -> clips. */
  levelCards: Record<string, VoiceClip[]>;
  scoreCards: Record<string, VoiceClip[]>;
  scoreboard: VoiceClip[];
  outro: VoiceClip[];
};

export type Episode = {
  schema: 1;
  format: string;
  variant: VariantName;
  title: string;
  subtitle?: string;
  season?: SeasonInfo;
  levels: Level[];
  questions: Question[];
  bonus: BonusRound[];
  /** Episode overrides only; the timeline layers them over the format's. */
  timings: Partial<Timings>;
  segments: Partial<SegmentToggles>;
  parts?: PartRule;
  voice: EpisodeVoice;
};

export type SeasonPack = {id: string; name: string; format: string; variant: VariantName; episodes: Episode[]};
