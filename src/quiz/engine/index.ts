/**
 * Quiz engine: episode schema and validation, segment timeline, sound and voice cues, format and bonus registries.
 * Pure: no React, no rendering, no randomness, no clock. Imports only src/quiz/theme (variant names).
 */
import {bonusRegistry, formatRegistry} from './discover';
import type {Registry} from './registry';
import {parseEpisode} from './schema';
import {buildTimeline, type Timeline, type TimelineOptions} from './timeline';
import type {BonusTypeManifest, Episode, FormatManifest} from './types';

export {EpisodeError, type Issue} from './errors';
export {DEFAULT_TIMINGS, TIMING_KEYS, fitSlot, framesToSec, resolveTimings, secToFrames, secToFramesUp, timecode, type Timings, type VoiceClip} from './timings';
export {DEFAULT_SEGMENTS} from './types';
export type {BonusPhaseSpec, BonusRound, BonusTypeManifest, Episode, EpisodeVoice, FormatManifest, Level, PartRule, Question, QuestionVoice, SeasonInfo, SeasonPack, SegmentToggles} from './types';
export {EPISODE_SCHEMA_VERSION, parseBonusTypeManifest, parseEpisode, parseFormatManifest, parseSeasonPack, type ParseOptions} from './schema';
export {DEFAULT_FPS, QUESTION_PHASES, buildTimeline, locate, phaseAt, phasesOf, remainingSec} from './timeline';
export type {Part, PhaseState, QuestionPhase, QuestionPhases, Range, Segment, SegmentKind, Timeline, TimelineOptions, VoiceCue} from './timeline';
export {SOUND_CUE_KINDS, timerTicks, type SoundCue, type SoundCueKind} from './cues';
export {bonusRegistryFrom, createRegistry, folderOf, formatRegistryFrom, type ManifestContext, type Registry} from './registry';
export {bonusRegistry, formatRegistry, subContext} from './discover';

export type LoadOptions = Omit<TimelineOptions, 'format' | 'bonusTypes'> & {
  source?: string;
  /** Default: the discovered registries. */
  formats?: Registry<FormatManifest>;
  bonusTypes?: Registry<BonusTypeManifest>;
};

/** Validate an episode file against the registries and build its timeline in one step. */
export const loadEpisode = (raw: unknown, opts: LoadOptions = {}): {episode: Episode; format: FormatManifest; timeline: Timeline} => {
  const formats = opts.formats ?? formatRegistry();
  const bonusTypes = opts.bonusTypes ?? bonusRegistry();
  const episode = parseEpisode(raw, {source: opts.source, formats, bonusTypes});
  const format = formats.require(episode.format);
  const {source: _s, formats: _f, bonusTypes: _b, ...rest} = opts;
  return {episode, format, timeline: buildTimeline(episode, {...rest, format, bonusTypes})};
};
