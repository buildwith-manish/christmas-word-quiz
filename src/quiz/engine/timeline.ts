/**
 * Segment timeline: turns a validated Episode into frames.
 *
 * Order: hook, rules, then per level: level card, questions (a bonus round right after the question it follows),
 * score card; then scoreboard, outro. Optional segments follow the toggles (format, then episode).
 *
 * Question phases (gta6 QuestionShell): intro ("Question n"), read, timer, hold, reveal, and dyk when the question
 * has a did-you-know. Bonus phases come from the bonus type manifest.
 *
 * Shot length: a voiced slot = max(min, clips + gaps + pad) (fitSlot); without voice, its default. The timer and hold
 * never stretch. Frames: constants round, clip-driven slots round up so a clip is never cut. Ranges are absolute
 * frames at `fps`, `to` exclusive, and contiguous: segment i's `to` is segment i+1's `from`.
 */
import {buildSoundCues, type SoundCue} from './cues';
import type {Registry} from './registry';
import {fitSlot, framesToSec, resolveTimings, secToFrames, secToFramesUp, type Timings, type VoiceClip} from './timings';
import {
  DEFAULT_SEGMENTS,
  type BonusRound,
  type BonusTypeManifest,
  type Episode,
  type FormatManifest,
  type Level,
  type PartRule,
  type Question,
  type SegmentToggles,
} from './types';

export const DEFAULT_FPS = 60;

export type Range = {from: number; to: number};

export type QuestionPhase = 'intro' | 'read' | 'timer' | 'hold' | 'reveal' | 'dyk';
export const QUESTION_PHASES: readonly QuestionPhase[] = ['intro', 'read', 'timer', 'hold', 'reveal', 'dyk'];
export type QuestionPhases = {intro: Range; read: Range; timer: Range; hold: Range; reveal: Range; dyk?: Range};

/** A voice clip placed on the timeline. `slot` names where it belongs, e.g. "q3.read", "bonus.b1.intro", "hook". */
export type VoiceCue = {id: string; sec: number; from: number; to: number; slot: string; segment: number};

type Base = Range & {
  /** Position in `segments`. */
  index: number;
  /** Index into `parts`. */
  part: number;
  startSec: number;
  endSec: number;
};

export type Segment =
  | ({kind: 'hook'} & Base)
  | ({kind: 'rules'} & Base)
  | ({kind: 'levelCard'; level: Level} & Base)
  | ({kind: 'question'; question: Question; level: Level; phases: QuestionPhases; timerSec: number} & Base)
  | ({kind: 'bonus'; bonus: BonusRound; manifest: BonusTypeManifest; level: Level; phases: Record<string, Range>; phaseOrder: string[]; timerPhase?: string} & Base)
  | ({kind: 'scoreCard'; level: Level} & Base)
  | ({kind: 'scoreboard'} & Base)
  | ({kind: 'outro'; endScreen?: Range} & Base);

export type SegmentKind = Segment['kind'];

export type Part = Range & {index: number; name: string; label: string; segments: Range; frames: number; startSec: number; endSec: number};

export type Timeline = {
  fps: number;
  timings: Timings;
  segments: Segment[];
  parts: Part[];
  voice: VoiceCue[];
  sounds: SoundCue[];
  totalFrames: number;
  totalSec: number;
};

export type TimelineOptions = {
  fps?: number;
  /** The episode's format manifest: its timings, toggles and part rule sit under the episode's. */
  format?: FormatManifest;
  /** Needed when the episode has bonus rounds. */
  bonusTypes?: Registry<BonusTypeManifest>;
  /** Overrides the episode's and the format's part rule. */
  parts?: PartRule;
};

type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type Draft = DistOmit<Segment, 'index' | 'part' | 'startSec' | 'endSec'> & {partKey: number};

export const buildTimeline = (ep: Episode, opts: TimelineOptions = {}): Timeline => {
  const fps = opts.fps ?? DEFAULT_FPS;
  if (!(fps > 0)) throw new Error(`timeline: fps must be > 0, got ${fps}`);
  const t = resolveTimings(opts.format?.timings, ep.timings);
  const on: SegmentToggles = {...DEFAULT_SEGMENTS, ...opts.format?.segments, ...ep.segments};
  const partRule: PartRule = opts.parts ?? ep.parts ?? opts.format?.parts ?? {by: 'level'};

  const drafts: Draft[] = [];
  const voice: Omit<VoiceCue, 'segment'>[][] = [];
  let cur = 0;
  let pending: Omit<VoiceCue, 'segment'>[] = [];

  /** A slot of `sec`, frames rounded up when voice set it. */
  const span = (sec: number, voiced: boolean): Range => {
    const r = {from: cur, to: cur + (voiced ? secToFramesUp(sec, fps) : secToFrames(sec, fps))};
    cur = r.to;
    return r;
  };
  /** Clips back to back from `at` (frames), `gapSec` between them. */
  const place = (clips: readonly VoiceClip[], at: number, slot: string): void => {
    let off = 0;
    clips.forEach((c, i) => {
      const from = at + Math.floor(off * fps + 1e-6);
      pending.push({id: c.id, sec: c.sec, from, to: from + secToFramesUp(c.sec, fps), slot: clips.length > 1 ? `${slot}.${i + 1}` : slot});
      off += c.sec + t.voiceGapSec;
    });
  };
  /** A voiced slot: fitSlot length, clips placed from its start. */
  const slot = (defaultSec: number, clips: readonly VoiceClip[], name: string, minSec?: number): Range => {
    const r = span(fitSlot({defaultSec, minSec, clips, gapSec: t.voiceGapSec, padSec: t.clipPadSec}), clips.length > 0);
    place(clips, r.from, name);
    return r;
  };
  const push = (d: Draft): void => {
    drafts.push(d);
    voice.push(pending);
    pending = [];
  };
  const finale = ep.levels.length;

  if (on.hook) {
    const r = slot(t.hookSec, ep.voice.hook, 'hook');
    push({kind: 'hook', ...r, partKey: 0});
  }
  if (on.rules) {
    const r = slot(t.rulesSec, ep.voice.rules, 'rules');
    push({kind: 'rules', ...r, partKey: 0});
  }

  const bonusAfter = new Map<string, BonusRound[]>();
  for (const b of ep.bonus) bonusAfter.set(b.afterQuestion, [...(bonusAfter.get(b.afterQuestion) ?? []), b]);

  ep.levels.forEach((level, li) => {
    const qs = ep.questions.filter((q) => q.level === level.id);
    if (on.levelCards && (li > 0 || on.firstLevelCard)) {
      const r = slot(t.levelCardSec, ep.voice.levelCards[level.id] ?? [], `level.${level.id}`);
      push({kind: 'levelCard', level, ...r, partKey: li});
    }
    for (const q of qs) {
      const from = cur;
      const name = `q${q.number}`;
      const intro = slot(t.introSec, q.voice.intro, `${name}.intro`);
      const read = slot(t.readSec, q.voice.read, `${name}.read`, t.readMinSec);
      const timerSec = q.timerSec ?? level.timerSec ?? t.timerSec;
      const timer = span(timerSec, false);
      const hold = span(t.holdSec, false);
      const reveal = slot(t.revealSec, q.voice.reveal, `${name}.reveal`);
      const phases: QuestionPhases = {intro, read, timer, hold, reveal};
      if (q.didYouKnow !== undefined) {
        const clips = q.voice.dyk;
        const dyk = clips.length ? span(t.dykLeadSec + fitSlot({defaultSec: 0, clips, gapSec: t.voiceGapSec, padSec: t.clipPadSec}), true) : span(t.dykSec, false);
        if (clips.length) place(clips, dyk.from + secToFrames(t.dykLeadSec, fps), `${name}.dyk`);
        phases.dyk = dyk;
      }
      push({kind: 'question', question: q, level, phases, timerSec, from, to: cur, partKey: li});

      for (const b of bonusAfter.get(q.id) ?? []) {
        if (!opts.bonusTypes) throw new Error(`timeline: episode bonus "${b.id}" needs a bonus type registry (opts.bonusTypes)`);
        const manifest = opts.bonusTypes.require(b.type);
        const bFrom = cur;
        const ranges: Record<string, Range> = {};
        let timerPhase: string | undefined;
        for (const ph of manifest.phases) {
          const sec = b.timings[ph.id] ?? ph.sec;
          if (ph.timer) {
            timerPhase = ph.id;
            ranges[ph.id] = span(sec, false);
          } else {
            const clips = ph.voiced ? (b.voice[ph.id] ?? []) : [];
            ranges[ph.id] = slot(sec, clips, `bonus.${b.id}.${ph.id}`, ph.minSec);
          }
        }
        push({
          kind: 'bonus',
          bonus: b,
          manifest,
          level,
          phases: ranges,
          phaseOrder: manifest.phases.map((p) => p.id),
          ...(timerPhase !== undefined && {timerPhase}),
          from: bFrom,
          to: cur,
          partKey: li,
        });
      }
    }
    if (on.scoreCards) {
      const r = slot(t.scoreCardSec, ep.voice.scoreCards[level.id] ?? [], `score.${level.id}`);
      push({kind: 'scoreCard', level, ...r, partKey: li});
    }
  });

  if (on.scoreboard) {
    const r = slot(t.scoreboardSec, ep.voice.scoreboard, 'scoreboard');
    push({kind: 'scoreboard', ...r, partKey: finale});
  }
  if (on.outro) {
    // voice plays before the end screen: outro = max(outroSec, clips + gaps + pad + end screen)
    const clips = ep.voice.outro;
    const sec = clips.length ? Math.max(t.outroSec, fitSlot({defaultSec: 0, clips, gapSec: t.voiceGapSec, padSec: t.clipPadSec}) + t.endScreenSec) : t.outroSec;
    const r = span(sec, clips.length > 0);
    place(clips, r.from, 'outro');
    const es = Math.min(secToFrames(t.endScreenSec, fps), r.to - r.from);
    push({kind: 'outro', ...r, ...(es > 0 && {endScreen: {from: r.to - es, to: r.to}}), partKey: finale});
  }

  if (drafts.length === 0) throw new Error('timeline: every segment is switched off');

  const parts = cutParts(drafts, partRule, ep, fps);
  const partOfSeg = new Map<number, number>();
  parts.forEach((p) => {
    for (let i = p.segments.from; i < p.segments.to; i++) partOfSeg.set(i, p.index);
  });
  const segments = drafts.map(({partKey: _p, ...d}, index) => ({
    ...d,
    index,
    part: partOfSeg.get(index)!,
    startSec: framesToSec(d.from, fps),
    endSec: framesToSec(d.to, fps),
  })) as Segment[];
  const voiceCues: VoiceCue[] = voice.flatMap((list, segment) => list.map((v) => ({...v, segment}))).sort((a, b) => a.from - b.from);
  const totalFrames = cur;

  return {
    fps,
    timings: t,
    segments,
    parts,
    voice: voiceCues,
    sounds: buildSoundCues(segments, voiceCues, t, fps),
    totalFrames,
    totalSec: framesToSec(totalFrames, fps),
  };
};

/* ---------- parts ---------- */

const cutParts = (drafts: Draft[], rule: PartRule, ep: Episode, fps: number): Part[] => {
  const groups: {from: number; to: number; label: string}[] = [];
  if ('by' in rule) {
    drafts.forEach((d, i) => {
      const last = groups[groups.length - 1];
      const key = d.partKey;
      if (last && drafts[last.from].partKey === key) last.to = i + 1;
      else groups.push({from: i, to: i + 1, label: key < ep.levels.length ? ep.levels[key].name : 'Finale'});
    });
  } else {
    const max = secToFrames(rule.maxSec, fps);
    drafts.forEach((d, i) => {
      const last = groups[groups.length - 1];
      if (last && d.to - drafts[last.from].from <= max) last.to = i + 1;
      else groups.push({from: i, to: i + 1, label: ''});
    });
    groups.forEach((g) => {
      g.label = `${drafts[g.from].kind} .. ${drafts[g.to - 1].kind}`;
    });
  }
  return groups.map((g, index) => {
    const from = drafts[g.from].from;
    const to = drafts[g.to - 1].to;
    return {index, name: `Part${index + 1}`, label: g.label, segments: {from: g.from, to: g.to}, from, to, frames: to - from, startSec: framesToSec(from, fps), endSec: framesToSec(to, fps)};
  });
};

/* ---------- lookups (pure, for components) ---------- */

/** The segment on screen at absolute `frame` (clamped to the timeline) and the frame local to it. */
export const locate = (tl: Timeline, frame: number): {segment: Segment; local: number} => {
  const f = Math.min(Math.max(frame, 0), tl.totalFrames - 1);
  let lo = 0;
  let hi = tl.segments.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (tl.segments[mid].from <= f) lo = mid;
    else hi = mid - 1;
  }
  const segment = tl.segments[lo];
  return {segment, local: frame - segment.from};
};

export type PhaseState = {
  phase: string;
  range: Range;
  /** Frames since the phase started. */
  local: number;
  /** 0..1 through the phase (1 for an empty phase). */
  progress: number;
};

/** Ordered [phase, range] pairs of a question or bonus segment (empty for the others). */
export const phasesOf = (seg: Segment): [string, Range][] => {
  if (seg.kind === 'question') return QUESTION_PHASES.filter((p) => seg.phases[p]).map((p) => [p, seg.phases[p]!]);
  if (seg.kind === 'bonus') return seg.phaseOrder.map((p) => [p, seg.phases[p]]);
  return [];
};

/** Which phase of `seg` is on screen at absolute `frame` (the first before it, the last after it). */
export const phaseAt = (seg: Segment, frame: number): PhaseState | undefined => {
  const list = phasesOf(seg).filter(([, r]) => r.to > r.from);
  if (!list.length) return undefined;
  const hit = list.find(([, r]) => frame >= r.from && frame < r.to) ?? (frame < list[0][1].from ? list[0] : list[list.length - 1]);
  const [phase, range] = hit;
  const len = range.to - range.from;
  const local = frame - range.from;
  return {phase, range, local, progress: len > 0 ? Math.min(Math.max(local / len, 0), 1) : 1};
};

/** Seconds left on a countdown `timer` at `frame` (timerSec at its start, 0 at its end). */
export const remainingSec = (timer: Range, frame: number, fps: number): number => Math.max(0, framesToSec(timer.to - Math.max(frame, timer.from), fps));
