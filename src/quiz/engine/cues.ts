/**
 * Sound cues: what happens and when, by name. The sound layer (src/quiz/sound) maps each kind to kit SFX families;
 * the engine never names a file. Voice cues are built by the timeline (VoiceCue in timeline.ts).
 *
 * Collisions (nfl voiceTimeline): a cue that would start within `collideSec` of a voice clip start moves to `nudgeSec`
 * after it, so a sound never lands on the first syllable. Countdown ticks keep their beat and are never moved.
 */
import {secToFrames, type Timings} from './timings';
import type {Range, Segment, VoiceCue} from './timeline';

export const SOUND_CUE_KINDS = [
  /** First frame of a segment after the first (a cut or transition). */
  'transition',
  'levelCard',
  'questionIn',
  /** The read starts: question and options come in. */
  'optionsIn',
  'timerStart',
  /** One per whole second of a countdown outside the urgent window. */
  'tick',
  /** One per whole second inside the last `urgentSec`. */
  'urgentTick',
  /** The countdown reaches zero (the hold starts). */
  'timeUp',
  'reveal',
  'dyk',
  'bonusIn',
  'scoreCard',
  'scoreboard',
  'outro',
  'endScreen',
] as const;
export type SoundCueKind = (typeof SOUND_CUE_KINDS)[number];

export type SoundCue = {
  kind: SoundCueKind;
  frame: number;
  segment: number;
  /** Countdown cues: whole seconds left when the cue plays (tick/urgentTick), 0 for timeUp. */
  remaining?: number;
  /** Set when the cue was moved off a voice start. */
  nudgedFrom?: number;
};

/** Countdown beats of `timer`: one per whole second from its start, with the seconds left at each. */
export const timerTicks = (timer: Range, fps: number, urgentSec: number): {frame: number; remaining: number; urgent: boolean}[] => {
  const len = timer.to - timer.from;
  const out: {frame: number; remaining: number; urgent: boolean}[] = [];
  for (let k = 0; secToFrames(k, fps) < len; k++) {
    const remaining = Math.ceil((len - secToFrames(k, fps)) / fps - 1e-9);
    out.push({frame: timer.from + secToFrames(k, fps), remaining, urgent: remaining <= urgentSec});
  }
  return out;
};

const STICKY: ReadonlySet<SoundCueKind> = new Set(['tick', 'urgentTick']);

export const buildSoundCues = (segments: Segment[], voice: VoiceCue[], t: Timings, fps: number): SoundCue[] => {
  const out: SoundCue[] = [];
  const add = (kind: SoundCueKind, frame: number, segment: number, remaining?: number): void => {
    out.push({kind, frame, segment, ...(remaining !== undefined && {remaining})});
  };
  const countdown = (timer: Range, seg: number): void => {
    if (timer.to <= timer.from) return;
    add('timerStart', timer.from, seg);
    for (const b of timerTicks(timer, fps, t.urgentSec)) add(b.urgent ? 'urgentTick' : 'tick', b.frame, seg, b.remaining);
    add('timeUp', timer.to, seg, 0);
  };

  for (const s of segments) {
    if (s.index > 0) add('transition', s.from, s.index);
    switch (s.kind) {
      case 'levelCard':
        add('levelCard', s.from, s.index);
        break;
      case 'question':
        add('questionIn', s.phases.intro.from, s.index);
        add('optionsIn', s.phases.read.from, s.index);
        countdown(s.phases.timer, s.index);
        add('reveal', s.phases.reveal.from, s.index);
        if (s.phases.dyk) add('dyk', s.phases.dyk.from, s.index);
        break;
      case 'bonus':
        add('bonusIn', s.from, s.index);
        if (s.timerPhase) {
          const r = s.phases[s.timerPhase];
          countdown(r, s.index);
          const next = s.phaseOrder[s.phaseOrder.indexOf(s.timerPhase) + 1];
          if (next) add('reveal', s.phases[next].from, s.index);
        }
        break;
      case 'scoreCard':
        add('scoreCard', s.from, s.index);
        break;
      case 'scoreboard':
        add('scoreboard', s.from, s.index);
        break;
      case 'outro':
        add('outro', s.from, s.index);
        if (s.endScreen) add('endScreen', s.endScreen.from, s.index);
        break;
    }
  }

  const collide = secToFrames(t.collideSec, fps);
  const nudge = secToFrames(t.nudgeSec, fps);
  return out
    .map((c) => {
      if (STICKY.has(c.kind)) return c;
      const hit = voice.find((v) => Math.abs(v.from - c.frame) <= collide);
      return hit ? {...c, frame: hit.from + nudge, nudgedFrom: c.frame} : c;
    })
    .sort((a, b) => a.frame - b.frame || SOUND_CUE_KINDS.indexOf(a.kind) - SOUND_CUE_KINDS.indexOf(b.kind));
};
