/**
 * Episode file schema and validation. `parseEpisode(json)` checks everything, collects every problem with its path,
 * and throws one EpisodeError listing them all. It returns a normalised Episode (voice slots always arrays, answers
 * resolved to option indexes, numbering filled in). Unknown keys are errors, with a "did you mean" hint.
 *
 * Episode file (JSON, times in seconds):
 * {
 *   "schema": 1,
 *   "format": "classic",                       registered format name
 *   "variant": "nfl",                          optional: theme variant, default = the format's
 *   "title": "...", "subtitle": "...",
 *   "season": {"id", "name", "number", "episode"},
 *   "levels": [{"id", "name", "timerSec"?, "accent"?}],
 *   "questions": [{"id", "level", "prompt", "options"?, "answer", "timerSec"?, "didYouKnow"?,
 *                  "voice"?: {"intro"?, "read"?, "reveal"?, "dyk"?}, "data"?}],
 *   "bonus": [{"id", "type", "afterQuestion", "title"?, "data"?, "timings"?: {phase: sec}, "voice"?: {phase: clip}}],
 *   "timings": {"timerSec": 6, ...},          overrides the format's
 *   "segments": {"hook": false, ...},
 *   "parts": {"by": "level"} | {"maxSec": 180},
 *   "voice": {"hook"?, "rules"?, "levelCards"?: {level: clip}, "scoreCards"?: {level: clip}, "scoreboard"?, "outro"?}
 * }
 * A clip is {"id": "ep1_q3_read", "sec": 2.84} (sec = measured length); any voice slot takes one clip or a list.
 */
import {VARIANT_NAMES, type VariantName} from '../theme/variants';
import {EpisodeError, Issues, didYouMean, typeOf} from './errors';
import type {Registry} from './registry';
import {TIMING_KEYS, type Timings, type VoiceClip} from './timings';
import {
  DEFAULT_SEGMENTS,
  type BonusRound,
  type BonusTypeManifest,
  type Episode,
  type EpisodeVoice,
  type FormatManifest,
  type Level,
  type PartRule,
  type Question,
  type SeasonInfo,
  type SeasonPack,
  type SegmentToggles,
} from './types';

export const EPISODE_SCHEMA_VERSION = 1;

export type ParseOptions = {
  /** Name used in the error heading, e.g. the file path. */
  source?: string;
  /** When given, `format` must be registered and the variant defaults to the format's. */
  formats?: Registry<FormatManifest>;
  /** When given, every bonus `type` must be registered and its phases / data keys are checked. */
  bonusTypes?: Registry<BonusTypeManifest>;
};

/* ---------- episode copy: every word that appears on screen ---------- */

/** Rule icons an episode may name (the sheet draws plain strokes, never SF Symbols). */
export const RULE_ICONS = ['rule', 'timer', 'hearts', 'points', 'info'] as const;
export type RuleIconName = (typeof RULE_ICONS)[number];

/** End-screen icons an episode may name. */
export const END_ICONS = ['comment', 'question', 'list', 'bell', 'play'] as const;
export type EndIconName = (typeof END_ICONS)[number];

/**
 * All the text a video shows, in the episode file. Nothing on screen is written in a component: the rules sheet, the
 * rank names and ranges, the outro lines and the reminder all come from here (a component may only lay them out).
 * Every part is optional: a format shows what the episode gives it and nothing else.
 */
export type EpisodeCopy = {
  hook?: {
    /** Small line over the title ("Season 2, Episode 4"). */
    eyebrow?: string;
    /** Fact chips under the title ("30 cards", "150 points"). */
    facts?: string[];
    /** The notification banner of the `lock` hook. */
    notification?: {appName: string; title: string; body: string; timeLabel: string};
  };
  rules?: {
    heading?: string;
    /** Small line over the heading ("Level 2"). */
    eyebrow?: string;
    /** Line under the rows. */
    note?: string;
    rows?: {icon: RuleIconName; label: string; value: string}[];
  };
  /** Level id -> the line under the level name. */
  levelCards?: Record<string, {subtitle?: string}>;
  /** Level id -> the score card's heading and spoken line. */
  scoreCards?: Record<string, {heading?: string; line?: string}>;
  scoreboard?: {
    heading?: string;
    footer?: string;
    /** Best tier first. */
    ranks?: {name: string; range: string}[];
  };
  outro?: {
    eyebrow?: string;
    headline?: string;
    /** `at` is the second the line appears, relative to the outro's start. */
    lines?: {text: string; at?: number; icon?: EndIconName}[];
  };
  /** The subscribe reminder, shown over the episode at `atSec` (seconds from the episode's start). */
  reminder?: {
    text: string;
    /** Short leading glyph (an emoji or a letter). */
    lead?: string;
    variant?: 'pill' | 'banner';
    /** When the reminder appears, in seconds from the episode's start. */
    atSec: number;
    /** How long it stays up, seconds. */
    durSec?: number;
  };
};

/**
 * A parsed episode. `copy` is the episode's on-screen text; it lives here (not in `types.ts`) because the engine task
 * owns `types.ts`. See docs/progress/7.1.md: the engine owner should move `copy` onto the `Episode` type.
 */
export type ParsedEpisode = Episode & {copy?: EpisodeCopy};

/* ---------- small checkers ---------- */
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const ID = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
const HEX = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

class Walker {
  constructor(readonly issues: Issues) {}

  obj(v: unknown, path: string, keys: readonly string[]): Obj | undefined {
    if (!isObj(v)) {
      this.issues.add(path, `must be an object, got ${typeOf(v)}`);
      return undefined;
    }
    for (const k of Object.keys(v)) if (!keys.includes(k)) this.issues.add(`${path}.${k}`, `unknown key${didYouMean(k, keys)}`);
    return v;
  }
  str(v: unknown, path: string, o: {optional?: boolean; id?: boolean} = {}): string | undefined {
    if (v === undefined && o.optional) return undefined;
    if (typeof v !== 'string' || v.trim() === '') {
      this.issues.add(path, v === undefined ? 'is required' : `must be a non-empty string, got ${typeOf(v)}`);
      return undefined;
    }
    if (o.id && !ID.test(v)) {
      this.issues.add(path, `"${v}" is not a valid id (letters, digits, _ . -, starting with a letter or digit)`);
      return undefined;
    }
    return v;
  }
  num(v: unknown, path: string, o: {optional?: boolean; min?: number; positive?: boolean; int?: boolean} = {}): number | undefined {
    if (v === undefined && o.optional) return undefined;
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      this.issues.add(path, v === undefined ? 'is required' : `must be a number, got ${typeOf(v)}`);
      return undefined;
    }
    if (o.int && !Number.isInteger(v)) return this.bad(path, `must be a whole number, got ${v}`);
    if (o.positive && v <= 0) return this.bad(path, `must be greater than 0, got ${v}`);
    if (o.min !== undefined && v < o.min) return this.bad(path, `must be at least ${o.min}, got ${v}`);
    return v;
  }
  bool(v: unknown, path: string): boolean | undefined {
    if (v === undefined) return undefined;
    if (typeof v !== 'boolean') return this.bad(path, `must be true or false, got ${typeOf(v)}`);
    return v;
  }
  /**
   * A map of free keys -> values (the level id -> its line, for example). The values are checked by the caller, one
   * by one, so a bad value names its own key.
   */
  objMap(v: unknown, path: string): Obj | undefined {
    if (!isObj(v)) {
      this.issues.add(path, `must be an object, got ${typeOf(v)}`);
      return undefined;
    }
    return v;
  }
  arr(v: unknown, path: string, o: {optional?: boolean; nonEmpty?: boolean} = {}): unknown[] | undefined {
    if (v === undefined && o.optional) return undefined;
    if (!Array.isArray(v)) return this.bad(path, v === undefined ? 'is required' : `must be a list, got ${typeOf(v)}`);
    if (o.nonEmpty && v.length === 0) return this.bad(path, 'must not be empty');
    return v;
  }
  bad(path: string, message: string): undefined {
    this.issues.add(path, message);
    return undefined;
  }
  /** One clip or a list of clips -> list. */
  clips(v: unknown, path: string): VoiceClip[] {
    if (v === undefined) return [];
    const list = Array.isArray(v) ? v : [v];
    const out: VoiceClip[] = [];
    list.forEach((c, i) => {
      const p = Array.isArray(v) ? `${path}[${i}]` : path;
      const o = this.obj(c, p, ['id', 'sec']);
      if (!o) return;
      const id = this.str(o.id, `${p}.id`);
      const sec = this.num(o.sec, `${p}.sec`, {positive: true});
      if (id !== undefined && sec !== undefined) out.push({id, sec});
    });
    return out;
  }
  /** Map of key -> clips, keys limited to `allowed`. */
  clipMap(v: unknown, path: string, allowed: readonly string[], what: string): Record<string, VoiceClip[]> {
    const out: Record<string, VoiceClip[]> = {};
    if (v === undefined) return out;
    if (!isObj(v)) return this.bad(path, `must be an object of ${what} -> clip, got ${typeOf(v)}`) ?? out;
    for (const [k, c] of Object.entries(v)) {
      if (!allowed.includes(k)) this.issues.add(`${path}.${k}`, `no ${what} "${k}"${didYouMean(k, allowed)}`);
      else out[k] = this.clips(c, `${path}.${k}`);
    }
    return out;
  }
  unique(ids: (string | undefined)[], path: (i: number) => string, what: string): void {
    const seen = new Map<string, number>();
    ids.forEach((id, i) => {
      if (id === undefined) return;
      const first = seen.get(id);
      if (first !== undefined) this.issues.add(path(i), `duplicate ${what} "${id}" (first at ${path(first)})`);
      else seen.set(id, i);
    });
  }
}

/* ---------- shared parts (also used by the manifest checks) ---------- */

export const checkTimings = (w: Walker, v: unknown, path: string): Partial<Timings> => {
  const o = w.obj(v, path, TIMING_KEYS);
  const out: Partial<Timings> = {};
  if (!o) return out;
  for (const k of TIMING_KEYS) {
    const n = w.num(o[k], `${path}.${k}`, {optional: true, min: 0});
    if (n !== undefined) out[k] = n;
  }
  if (out.timerSec === 0) w.bad(`${path}.timerSec`, 'must be greater than 0');
  return out;
};

const SEGMENT_KEYS = Object.keys(DEFAULT_SEGMENTS) as (keyof SegmentToggles)[];
export const checkSegments = (w: Walker, v: unknown, path: string): Partial<SegmentToggles> => {
  const o = w.obj(v, path, SEGMENT_KEYS);
  const out: Partial<SegmentToggles> = {};
  if (!o) return out;
  for (const k of SEGMENT_KEYS) {
    const b = w.bool(o[k], `${path}.${k}`);
    if (b !== undefined) out[k] = b;
  }
  return out;
};

export const checkParts = (w: Walker, v: unknown, path: string): PartRule | undefined => {
  if (v === undefined) return undefined;
  if (isObj(v) && 'by' in v) {
    w.obj(v, path, ['by']);
    return v.by === 'level' ? {by: 'level'} : w.bad(`${path}.by`, `must be "level", got ${JSON.stringify(v.by)}`);
  }
  const o = w.obj(v, path, ['maxSec', 'by']);
  if (!o) return undefined;
  const maxSec = w.num(o.maxSec, `${path}.maxSec`, {positive: true});
  return maxSec === undefined ? undefined : {maxSec};
};

const checkVariant = (w: Walker, v: unknown, path: string): VariantName | undefined => {
  const s = w.str(v, path);
  if (s === undefined) return undefined;
  if (!(VARIANT_NAMES as string[]).includes(s)) return w.bad(path, `unknown theme variant "${s}"${didYouMean(s, VARIANT_NAMES)}; known: ${VARIANT_NAMES.join(', ')}`);
  return s as VariantName;
};

/* ---------- episode ---------- */

const EPISODE_KEYS = ['schema', 'format', 'variant', 'title', 'subtitle', 'season', 'levels', 'questions', 'bonus', 'timings', 'segments', 'parts', 'voice', 'copy'];
const LEVEL_KEYS = ['id', 'name', 'timerSec', 'accent'];
const QUESTION_KEYS = ['id', 'level', 'prompt', 'options', 'answer', 'timerSec', 'didYouKnow', 'voice', 'data'];
const QUESTION_VOICE_KEYS = ['intro', 'read', 'reveal', 'dyk'] as const;
const BONUS_KEYS = ['id', 'type', 'afterQuestion', 'title', 'data', 'timings', 'voice'];
const VOICE_KEYS = ['hook', 'rules', 'levelCards', 'scoreCards', 'scoreboard', 'outro'];
const SEASON_KEYS = ['id', 'name', 'number', 'episode'];

const checkSeason = (w: Walker, v: unknown, path: string): SeasonInfo | undefined => {
  if (v === undefined) return undefined;
  const o = w.obj(v, path, SEASON_KEYS);
  if (!o) return undefined;
  const id = w.str(o.id, `${path}.id`, {id: true});
  const name = w.str(o.name, `${path}.name`);
  const number = w.num(o.number, `${path}.number`, {int: true, min: 1});
  const episode = w.num(o.episode, `${path}.episode`, {int: true, min: 1});
  return id && name && number !== undefined && episode !== undefined ? {id, name, number, episode} : undefined;
};

const checkLevels = (w: Walker, v: unknown): Level[] => {
  const list = w.arr(v, 'episode.levels', {nonEmpty: true}) ?? [];
  const out: Level[] = [];
  list.forEach((raw, i) => {
    const p = `episode.levels[${i}]`;
    const o = w.obj(raw, p, LEVEL_KEYS);
    if (!o) return;
    const id = w.str(o.id, `${p}.id`, {id: true});
    const name = w.str(o.name, `${p}.name`);
    const timerSec = w.num(o.timerSec, `${p}.timerSec`, {optional: true, positive: true});
    const accent = w.str(o.accent, `${p}.accent`, {optional: true});
    if (accent !== undefined && !HEX.test(accent)) w.bad(`${p}.accent`, `must be a hex colour like #30D158, got "${accent}"`);
    if (id && name) out.push({id, name, index: i, ...(timerSec !== undefined && {timerSec}), ...(accent !== undefined && {accent})});
  });
  w.unique(
    list.map((l) => (isObj(l) && typeof l.id === 'string' ? l.id : undefined)),
    (i) => `episode.levels[${i}].id`,
    'level id',
  );
  return out;
};

const checkQuestions = (w: Walker, v: unknown, levels: Level[]): Question[] => {
  const list = w.arr(v, 'episode.questions', {nonEmpty: true}) ?? [];
  const levelIds = levels.map((l) => l.id);
  const out: Question[] = [];
  list.forEach((raw, i) => {
    const p = `episode.questions[${i}]`;
    const o = w.obj(raw, p, QUESTION_KEYS);
    if (!o) return;
    const id = w.str(o.id, `${p}.id`, {id: true});
    const level = w.str(o.level, `${p}.level`);
    if (level !== undefined && !levelIds.includes(level)) w.bad(`${p}.level`, `no level "${level}"${didYouMean(level, levelIds)}; levels: ${levelIds.join(', ')}`);
    const prompt = w.str(o.prompt, `${p}.prompt`);
    const timerSec = w.num(o.timerSec, `${p}.timerSec`, {optional: true, positive: true});
    const didYouKnow = w.str(o.didYouKnow, `${p}.didYouKnow`, {optional: true});

    let options: string[] | undefined;
    let answerIndex: number | undefined;
    let answer: string | undefined;
    if (o.options !== undefined) {
      const opts = w.arr(o.options, `${p}.options`);
      if (opts) {
        if (opts.length < 2 || opts.length > 6) w.bad(`${p}.options`, `must have 2 to 6 options, got ${opts.length}`);
        options = opts.map((x, j) => w.str(x, `${p}.options[${j}]`) ?? '');
        w.unique(options.map((x) => x || undefined), (j) => `${p}.options[${j}]`, 'option');
        if (typeof o.answer === 'number') {
          if (!Number.isInteger(o.answer) || o.answer < 0 || o.answer >= options.length) w.bad(`${p}.answer`, `must be an option index 0..${options.length - 1}, got ${o.answer}`);
          else answerIndex = o.answer;
        } else if (typeof o.answer === 'string') {
          const at = options.indexOf(o.answer);
          if (at < 0) w.bad(`${p}.answer`, `"${o.answer}" is not one of the options${didYouMean(o.answer, options)}`);
          else answerIndex = at;
        } else w.bad(`${p}.answer`, o.answer === undefined ? 'is required' : `must be an option index or the option text, got ${typeOf(o.answer)}`);
        if (answerIndex !== undefined) answer = options[answerIndex];
      }
    } else {
      answer = w.str(o.answer, `${p}.answer`);
    }

    const vo = o.voice === undefined ? {} : w.obj(o.voice, `${p}.voice`, QUESTION_VOICE_KEYS);
    const voice = {
      intro: w.clips(vo?.intro, `${p}.voice.intro`),
      read: w.clips(vo?.read, `${p}.voice.read`),
      reveal: w.clips(vo?.reveal, `${p}.voice.reveal`),
      dyk: w.clips(vo?.dyk, `${p}.voice.dyk`),
    };
    if (voice.dyk.length && didYouKnow === undefined) w.bad(`${p}.voice.dyk`, 'has a clip but the question has no didYouKnow');
    const data = o.data === undefined ? undefined : isObj(o.data) ? o.data : w.bad(`${p}.data`, `must be an object, got ${typeOf(o.data)}`);

    if (id && level && prompt && answer !== undefined && levelIds.includes(level)) {
      out.push({
        id,
        index: i,
        number: 0,
        numberInLevel: 0,
        level,
        prompt,
        ...(options && {options}),
        ...(answerIndex !== undefined && {answerIndex}),
        answer,
        ...(timerSec !== undefined && {timerSec}),
        ...(didYouKnow !== undefined && {didYouKnow}),
        voice,
        ...(data && {data}),
      });
    }
  });
  w.unique(
    list.map((q) => (isObj(q) && typeof q.id === 'string' ? q.id : undefined)),
    (i) => `episode.questions[${i}].id`,
    'question id',
  );

  // levels play in order, each one block of questions
  let last = -1;
  const done = new Set<string>();
  list.forEach((q, i) => {
    if (!isObj(q) || typeof q.level !== 'string' || !levelIds.includes(q.level)) return;
    const at = levelIds.indexOf(q.level);
    if (at === last) return;
    if (done.has(q.level)) w.bad(`episode.questions[${i}].level`, `level "${q.level}" already ended; a level's questions must be together`);
    else if (at < last) w.bad(`episode.questions[${i}].level`, `level "${q.level}" comes before "${levelIds[last]}" in episode.levels; questions must follow the level order`);
    if (last >= 0) done.add(levelIds[last]);
    last = at;
  });
  levels.forEach((l, i) => {
    if (!list.some((q) => isObj(q) && q.level === l.id)) w.bad(`episode.levels[${i}]`, `level "${l.id}" has no questions`);
  });

  const perLevel = new Map<string, number>();
  out.forEach((q, i) => {
    q.number = i + 1;
    q.numberInLevel = (perLevel.get(q.level) ?? 0) + 1;
    perLevel.set(q.level, q.numberInLevel);
  });
  return out;
};

const checkBonus = (w: Walker, v: unknown, questionIds: string[], bonusTypes: Registry<BonusTypeManifest> | undefined, allowed: string[] | undefined): BonusRound[] => {
  const list = w.arr(v, 'episode.bonus', {optional: true}) ?? [];
  const out: BonusRound[] = [];
  list.forEach((raw, i) => {
    const p = `episode.bonus[${i}]`;
    const o = w.obj(raw, p, BONUS_KEYS);
    if (!o) return;
    const id = w.str(o.id, `${p}.id`, {id: true});
    const type = w.str(o.type, `${p}.type`);
    const afterQuestion = w.str(o.afterQuestion, `${p}.afterQuestion`);
    const title = w.str(o.title, `${p}.title`, {optional: true});
    if (afterQuestion !== undefined && !questionIds.includes(afterQuestion)) w.bad(`${p}.afterQuestion`, `no question "${afterQuestion}"${didYouMean(afterQuestion, questionIds)}`);
    const data = o.data === undefined ? {} : isObj(o.data) ? o.data : (w.bad(`${p}.data`, `must be an object, got ${typeOf(o.data)}`) ?? {});

    let manifest: BonusTypeManifest | undefined;
    if (type !== undefined && bonusTypes) {
      manifest = bonusTypes.get(type);
      if (!manifest) w.bad(`${p}.type`, `no bonus type "${type}"${didYouMean(type, bonusTypes.names())}; registered: ${bonusTypes.names().join(', ') || '(none)'}`);
    }
    if (type !== undefined && allowed && !allowed.includes(type)) w.bad(`${p}.type`, `bonus type "${type}" is not allowed by this format (allowed: ${allowed.join(', ')})`);
    const phaseIds = manifest?.phases.map((ph) => ph.id);
    const voicedIds = manifest?.phases.filter((ph) => ph.voiced).map((ph) => ph.id);
    for (const k of manifest?.dataKeys ?? []) if (!(k in data)) w.bad(`${p}.data.${k}`, `is required by bonus type "${type}"`);

    const timings: Record<string, number> = {};
    if (o.timings !== undefined) {
      const t = isObj(o.timings) ? o.timings : w.bad(`${p}.timings`, `must be an object of phase -> seconds, got ${typeOf(o.timings)}`);
      for (const [k, val] of Object.entries(t ?? {})) {
        if (phaseIds && !phaseIds.includes(k)) w.bad(`${p}.timings.${k}`, `no phase "${k}" in bonus type "${type}"${didYouMean(k, phaseIds)}; phases: ${phaseIds.join(', ')}`);
        const n = w.num(val, `${p}.timings.${k}`, {min: 0});
        if (n !== undefined) timings[k] = n;
      }
    }
    const voice = w.clipMap(o.voice, `${p}.voice`, voicedIds ?? (isObj(o.voice) ? Object.keys(o.voice) : []), `voiced phase of "${type}"`);
    if (id && type && afterQuestion) out.push({id, index: i, type, afterQuestion, ...(title !== undefined && {title}), data, timings, voice});
  });
  w.unique(
    list.map((b) => (isObj(b) && typeof b.id === 'string' ? b.id : undefined)),
    (i) => `episode.bonus[${i}].id`,
    'bonus id',
  );
  return out;
};

const checkVoice = (w: Walker, v: unknown, levelIds: string[]): EpisodeVoice => {
  const o = v === undefined ? {} : w.obj(v, 'episode.voice', VOICE_KEYS);
  return {
    hook: w.clips(o?.hook, 'episode.voice.hook'),
    rules: w.clips(o?.rules, 'episode.voice.rules'),
    levelCards: w.clipMap(o?.levelCards, 'episode.voice.levelCards', levelIds, 'level'),
    scoreCards: w.clipMap(o?.scoreCards, 'episode.voice.scoreCards', levelIds, 'level'),
    scoreboard: w.clips(o?.scoreboard, 'episode.voice.scoreboard'),
    outro: w.clips(o?.outro, 'episode.voice.outro'),
  };
};

/* ---------- the episode's copy (all on-screen text) ---------- */

const checkCopy = (w: Walker, v: unknown): EpisodeCopy | undefined => {
  if (v === undefined) return undefined;
  const o = w.obj(v, 'episode.copy', ['hook', 'rules', 'levelCards', 'scoreCards', 'scoreboard', 'outro', 'reminder']);
  if (!o) return undefined;
  const out: EpisodeCopy = {};

  if (o.hook !== undefined) {
    const h = w.obj(o.hook, 'episode.copy.hook', ['eyebrow', 'facts', 'notification']);
    if (h) {
      const eyebrow = w.str(h.eyebrow, 'episode.copy.hook.eyebrow', {optional: true});
      const rawFacts = w.arr(h.facts, 'episode.copy.hook.facts', {optional: true});
      const facts = rawFacts?.map((f, i) => w.str(f, `episode.copy.hook.facts[${i}]`)).filter((f): f is string => f !== undefined);
      let notification: {appName: string; title: string; body: string; timeLabel: string} | undefined;
      if (h.notification !== undefined) {
        const n = w.obj(h.notification, 'episode.copy.hook.notification', ['appName', 'title', 'body', 'timeLabel']);
        if (n) {
          const appName = w.str(n.appName, 'episode.copy.hook.notification.appName');
          const title = w.str(n.title, 'episode.copy.hook.notification.title');
          const body = w.str(n.body, 'episode.copy.hook.notification.body');
          const timeLabel = w.str(n.timeLabel, 'episode.copy.hook.notification.timeLabel');
          if (appName && title && body && timeLabel) notification = {appName, title, body, timeLabel};
        }
      }
      out.hook = {
        ...(eyebrow !== undefined && {eyebrow}),
        ...(facts !== undefined && {facts}),
        ...(notification !== undefined && {notification}),
      };
    }
  }

  if (o.rules !== undefined) {
    const r = w.obj(o.rules, 'episode.copy.rules', ['heading', 'eyebrow', 'note', 'rows']);
    if (r) {
      const heading = w.str(r.heading, 'episode.copy.rules.heading', {optional: true});
      const eyebrow = w.str(r.eyebrow, 'episode.copy.rules.eyebrow', {optional: true});
      const note = w.str(r.note, 'episode.copy.rules.note', {optional: true});
      let rows: {icon: RuleIconName; label: string; value: string}[] | undefined;
      if (r.rows !== undefined) {
        const list = w.arr(r.rows, 'episode.copy.rules.rows', {nonEmpty: true}) ?? [];
        const parsed: {icon: RuleIconName; label: string; value: string}[] = [];
        list.forEach((raw, i) => {
          const p = `episode.copy.rules.rows[${i}]`;
          const ro = w.obj(raw, p, ['icon', 'label', 'value']);
          if (!ro) return;
          const icon = w.str(ro.icon, `${p}.icon`);
          const label = w.str(ro.label, `${p}.label`);
          const value = w.str(ro.value, `${p}.value`);
          if (icon === undefined) return;
          if (!(RULE_ICONS as readonly string[]).includes(icon)) {
            w.bad(`${p}.icon`, `must be one of ${RULE_ICONS.join(', ')}, got "${icon}"`);
            return;
          }
          if (label && value) parsed.push({icon: icon as RuleIconName, label, value});
        });
        rows = parsed;
      }
      out.rules = {
        ...(heading !== undefined && {heading}),
        ...(eyebrow !== undefined && {eyebrow}),
        ...(note !== undefined && {note}),
        ...(rows !== undefined && {rows}),
      };
    }
  }

  if (o.levelCards !== undefined) {
    const map = w.objMap(o.levelCards, 'episode.copy.levelCards');
    if (map) {
      const outMap: Record<string, {subtitle?: string}> = {};
      for (const [id, raw] of Object.entries(map)) {
        const p = `episode.copy.levelCards.${id}`;
        const lv = w.obj(raw, p, ['subtitle']);
        if (!lv) continue;
        const subtitle = w.str(lv.subtitle, `${p}.subtitle`, {optional: true});
        outMap[id] = {...(subtitle !== undefined && {subtitle})};
      }
      out.levelCards = outMap;
    }
  }

  if (o.scoreCards !== undefined) {
    const map = w.objMap(o.scoreCards, 'episode.copy.scoreCards');
    if (map) {
      const outMap: Record<string, {heading?: string; line?: string}> = {};
      for (const [id, raw] of Object.entries(map)) {
        const p = `episode.copy.scoreCards.${id}`;
        const sc = w.obj(raw, p, ['heading', 'line']);
        if (!sc) continue;
        const heading = w.str(sc.heading, `${p}.heading`, {optional: true});
        const line = w.str(sc.line, `${p}.line`, {optional: true});
        outMap[id] = {...(heading !== undefined && {heading}), ...(line !== undefined && {line})};
      }
      out.scoreCards = outMap;
    }
  }

  if (o.scoreboard !== undefined) {
    const s = w.obj(o.scoreboard, 'episode.copy.scoreboard', ['heading', 'footer', 'ranks']);
    if (s) {
      const heading = w.str(s.heading, 'episode.copy.scoreboard.heading', {optional: true});
      const footer = w.str(s.footer, 'episode.copy.scoreboard.footer', {optional: true});
      let ranks: {name: string; range: string}[] | undefined;
      if (s.ranks !== undefined) {
        const list = w.arr(s.ranks, 'episode.copy.scoreboard.ranks', {nonEmpty: true}) ?? [];
        const parsed: {name: string; range: string}[] = [];
        list.forEach((raw, i) => {
          const p = `episode.copy.scoreboard.ranks[${i}]`;
          const ro = w.obj(raw, p, ['name', 'range']);
          if (!ro) return;
          const name = w.str(ro.name, `${p}.name`);
          const range = w.str(ro.range, `${p}.range`);
          if (name && range) parsed.push({name, range});
        });
        ranks = parsed;
      }
      out.scoreboard = {...(heading !== undefined && {heading}), ...(footer !== undefined && {footer}), ...(ranks !== undefined && {ranks})};
    }
  }

  if (o.outro !== undefined) {
    const t = w.obj(o.outro, 'episode.copy.outro', ['eyebrow', 'headline', 'lines']);
    if (t) {
      const eyebrow = w.str(t.eyebrow, 'episode.copy.outro.eyebrow', {optional: true});
      const headline = w.str(t.headline, 'episode.copy.outro.headline', {optional: true});
      let lines: {text: string; at?: number; icon?: EndIconName}[] | undefined;
      if (t.lines !== undefined) {
        const list = w.arr(t.lines, 'episode.copy.outro.lines', {nonEmpty: true}) ?? [];
        const parsed: {text: string; at?: number; icon?: EndIconName}[] = [];
        list.forEach((raw, i) => {
          const p = `episode.copy.outro.lines[${i}]`;
          const lo = w.obj(raw, p, ['text', 'at', 'icon']);
          if (!lo) return;
          const text = w.str(lo.text, `${p}.text`);
          const at = w.num(lo.at, `${p}.at`, {optional: true, min: 0});
          const icon = w.str(lo.icon, `${p}.icon`, {optional: true});
          if (icon !== undefined && !(END_ICONS as readonly string[]).includes(icon)) {
            w.bad(`${p}.icon`, `must be one of ${END_ICONS.join(', ')}, got "${icon}"`);
            return;
          }
          if (text) parsed.push({text, ...(at !== undefined && {at}), ...(icon !== undefined && {icon: icon as EndIconName})});
        });
        lines = parsed;
      }
      out.outro = {...(eyebrow !== undefined && {eyebrow}), ...(headline !== undefined && {headline}), ...(lines !== undefined && {lines})};
    }
  }

  if (o.reminder !== undefined) {
    const rm = w.obj(o.reminder, 'episode.copy.reminder', ['text', 'lead', 'variant', 'atSec', 'durSec']);
    if (rm) {
      const text = w.str(rm.text, 'episode.copy.reminder.text');
      const lead = w.str(rm.lead, 'episode.copy.reminder.lead', {optional: true});
      const variantRaw = w.str(rm.variant, 'episode.copy.reminder.variant', {optional: true});
      let variant: 'pill' | 'banner' | undefined;
      if (variantRaw !== undefined) {
        if (variantRaw === 'pill' || variantRaw === 'banner') variant = variantRaw;
        else w.bad('episode.copy.reminder.variant', `must be "pill" or "banner", got "${variantRaw}"`);
      }
      const atSec = w.num(rm.atSec, 'episode.copy.reminder.atSec', {min: 0});
      const durSec = w.num(rm.durSec, 'episode.copy.reminder.durSec', {optional: true, positive: true});
      if (text && atSec !== undefined) out.reminder = {text, atSec, ...(lead !== undefined && {lead}), ...(variant !== undefined && {variant}), ...(durSec !== undefined && {durSec})};
    }
  }

  return out;
};

/** Validate an episode file (already JSON-parsed). Throws EpisodeError listing every problem. */
export const parseEpisode = (raw: unknown, opts: ParseOptions = {}): ParsedEpisode => {
  const issues = new Issues();
  const w = new Walker(issues);
  const source = opts.source ?? 'episode';
  const o = w.obj(raw, 'episode', EPISODE_KEYS);
  if (!o) {
    issues.throwIfAny(source);
    throw new Error('unreachable');
  }
  if (o.schema !== EPISODE_SCHEMA_VERSION) w.bad('episode.schema', `must be ${EPISODE_SCHEMA_VERSION}, got ${JSON.stringify(o.schema)}`);

  const format = w.str(o.format, 'episode.format');
  let manifest: FormatManifest | undefined;
  if (format !== undefined && opts.formats) {
    manifest = opts.formats.get(format);
    if (!manifest) w.bad('episode.format', `no format "${format}"${didYouMean(format, opts.formats.names())}; registered: ${opts.formats.names().join(', ') || '(none)'}`);
  }
  let variant: VariantName | undefined;
  if (o.variant !== undefined) variant = checkVariant(w, o.variant, 'episode.variant');
  else if (manifest) variant = manifest.variant;
  else if (!opts.formats || !format) w.bad('episode.variant', 'is required (no format registry to take it from)');

  const title = w.str(o.title, 'episode.title');
  const subtitle = w.str(o.subtitle, 'episode.subtitle', {optional: true});
  const season = checkSeason(w, o.season, 'episode.season');
  const levels = checkLevels(w, o.levels);
  const questions = checkQuestions(w, o.questions, levels);
  // ids as written (not only the valid questions), so one broken question does not also break every bonus after it
  const writtenIds = (Array.isArray(o.questions) ? o.questions : []).flatMap((q) => (isObj(q) && typeof q.id === 'string' ? [q.id] : []));
  const bonus = checkBonus(w, o.bonus, writtenIds, opts.bonusTypes, manifest?.bonusTypes);
  const timings = o.timings === undefined ? {} : checkTimings(w, o.timings, 'episode.timings');
  const segments = o.segments === undefined ? {} : checkSegments(w, o.segments, 'episode.segments');
  const parts = checkParts(w, o.parts, 'episode.parts');
  const voice = checkVoice(w, o.voice, levels.map((l) => l.id));
  const copy = checkCopy(w, o.copy);

  issues.throwIfAny(source);
  return {
    schema: 1,
    format: format!,
    variant: variant!,
    title: title!,
    ...(subtitle !== undefined && {subtitle}),
    ...(season && {season}),
    levels,
    questions,
    bonus,
    timings,
    segments,
    ...(parts && {parts}),
    voice,
    ...(copy !== undefined && {copy}),
  };
};

/* ---------- manifests ---------- */

/** Validate a `format.json`. `folder` (when known) must equal its name. */
export const parseFormatManifest = (raw: unknown, source = 'format.json', folder?: string): FormatManifest => {
  const issues = new Issues();
  const w = new Walker(issues);
  const o = w.obj(raw, 'format', ['name', 'variant', 'description', 'timings', 'segments', 'parts', 'bonusTypes']);
  if (o) {
    const name = w.str(o.name, 'format.name', {id: true});
    if (name && folder !== undefined && name !== folder) w.bad('format.name', `"${name}" must match its folder name "${folder}"`);
    checkVariant(w, o.variant, 'format.variant');
    w.str(o.description, 'format.description', {optional: true});
    if (o.timings !== undefined) checkTimings(w, o.timings, 'format.timings');
    if (o.segments !== undefined) checkSegments(w, o.segments, 'format.segments');
    checkParts(w, o.parts, 'format.parts');
    const bt = w.arr(o.bonusTypes, 'format.bonusTypes', {optional: true});
    bt?.forEach((t, i) => w.str(t, `format.bonusTypes[${i}]`));
  }
  issues.throwIfAny(source);
  return raw as FormatManifest;
};

/** Validate a `bonus.json`. `folder` (when known) must equal its type. */
export const parseBonusTypeManifest = (raw: unknown, source = 'bonus.json', folder?: string): BonusTypeManifest => {
  const issues = new Issues();
  const w = new Walker(issues);
  const o = w.obj(raw, 'bonus', ['type', 'description', 'phases', 'dataKeys']);
  if (o) {
    const type = w.str(o.type, 'bonus.type', {id: true});
    if (type && folder !== undefined && type !== folder) w.bad('bonus.type', `"${type}" must match its folder name "${folder}"`);
    w.str(o.description, 'bonus.description', {optional: true});
    const phases = w.arr(o.phases, 'bonus.phases', {nonEmpty: true}) ?? [];
    phases.forEach((ph, i) => {
      const p = `bonus.phases[${i}]`;
      const po = w.obj(ph, p, ['id', 'sec', 'minSec', 'voiced', 'timer']);
      if (!po) return;
      w.str(po.id, `${p}.id`, {id: true});
      w.num(po.sec, `${p}.sec`, {min: 0});
      w.num(po.minSec, `${p}.minSec`, {optional: true, min: 0});
      const voiced = w.bool(po.voiced, `${p}.voiced`);
      const timer = w.bool(po.timer, `${p}.timer`);
      if (voiced && timer) w.bad(p, 'a timer phase cannot be voiced (the countdown never stretches)');
    });
    w.unique(
      phases.map((ph) => (isObj(ph) && typeof ph.id === 'string' ? ph.id : undefined)),
      (i) => `bonus.phases[${i}].id`,
      'phase id',
    );
    if (phases.filter((ph) => isObj(ph) && ph.timer === true).length > 1) w.bad('bonus.phases', 'at most one phase may be the timer');
    const dk = w.arr(o.dataKeys, 'bonus.dataKeys', {optional: true});
    dk?.forEach((k, i) => w.str(k, `bonus.dataKeys[${i}]`));
  }
  issues.throwIfAny(source);
  return raw as BonusTypeManifest;
};

/* ---------- season pack ---------- */

/**
 * A season pack: several episodes of one format and variant.
 * {"id", "name", "format", "variant"?, "episodes": [episode, ...]}
 * Every episode must carry `season` with the pack's id, and episode numbers must be unique.
 */
export const parseSeasonPack = (raw: unknown, opts: ParseOptions = {}): SeasonPack => {
  const issues = new Issues();
  const w = new Walker(issues);
  const source = opts.source ?? 'season';
  const o = w.obj(raw, 'season', ['id', 'name', 'format', 'variant', 'episodes']);
  const id = w.str(o?.id, 'season.id', {id: true});
  const name = w.str(o?.name, 'season.name');
  const format = w.str(o?.format, 'season.format');
  const variant: VariantName | undefined =
    o?.variant !== undefined ? checkVariant(w, o.variant, 'season.variant') : format && opts.formats ? opts.formats.get(format)?.variant : undefined;
  const list = w.arr(o?.episodes, 'season.episodes', {nonEmpty: true}) ?? [];
  const parsed: (Episode | undefined)[] = list.map((e, i) => {
    const p = `season.episodes[${i}]`;
    try {
      return parseEpisode(e, {...opts, source: p});
    } catch (err) {
      if (err instanceof EpisodeError) for (const is of err.issues) issues.add(is.path.replace(/^episode/, p), is.message);
      else throw err;
      return undefined;
    }
  });
  if (!variant && !issues.list.some((x) => x.path.startsWith('season.variant'))) w.bad('season.variant', 'is required (no format registry to take it from)');
  parsed.forEach((e, i) => {
    if (!e) return;
    const p = `season.episodes[${i}]`;
    if (format && e.format !== format) w.bad(`${p}.format`, `is "${e.format}" but the season is "${format}"`);
    if (variant && e.variant !== variant) w.bad(`${p}.variant`, `is "${e.variant}" but the season is "${variant}"`);
    if (!e.season) w.bad(`${p}.season`, 'is required in a season pack');
    else if (id && e.season.id !== id) w.bad(`${p}.season.id`, `is "${e.season.id}" but the pack is "${id}"`);
  });
  w.unique(
    parsed.map((e) => (e?.season ? String(e.season.episode) : undefined)),
    (i) => `season.episodes[${i}].season.episode`,
    'episode number',
  );
  issues.throwIfAny(source);
  const episodes = parsed as Episode[];
  return {id: id!, name: name!, format: format!, variant: variant!, episodes: [...episodes].sort((a, b) => a.season!.episode - b.season!.episode)};
};
