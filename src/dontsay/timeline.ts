/** Pure timeline: episode data -> ordered scenes with frame ranges, voice lines and sound cues. */
import raw from '../../episodes/christmas-dontsay.json';
import voiced from '../../episodes/christmas-dontsay.voice.json';

export const FPS = 60;
export const episode = raw;
export type Round = {n: number; prompt: string; answer: string; quip: string; rule?: string; banned?: string[]};
export type Level = Omit<(typeof raw.levels)[number], 'rounds'> & {rounds: Round[]};
export type Bonus = (typeof raw.bonus)[number];
export const levels = raw.levels as Level[];

/** voice line id -> recorded seconds (public/voiceover-dontsay/<id>.mp3). Missing ids use an estimate. */
const VOICE = voiced as Record<string, number>;
export type Line = {id: string; text: string};
export const lineSec = (l: Line): number => VOICE[l.id] ?? Math.max(1.1, l.text.split(/\s+/).length / 2.7 + 0.35);
export const hasVoice = (id: string): boolean => VOICE[id] !== undefined;

export type Scene = {from: number; frames: number; lines: (Line & {at: number})[]; timerAt?: number; revealAt?: number; timerSec?: number} & (
  | {kind: 'hook'}
  | {kind: 'teaser'; level: number; round: Round}
  | {kind: 'level'; level: number}
  | {kind: 'round'; level: number; round: Round; checkIn?: string}
  | {kind: 'bonus'; level: number; bonus: Bonus}
  | {kind: 'ranks'}
);

const sec = (s: number) => Math.round(s * FPS);

/** Lines play back to back from `start`; returns them with their offsets (seconds) and the end. */
const chain = (lines: Line[], start: number, gap = 0.2) => {
  let t = start;
  const placed = lines.map((l) => {
    const at = t;
    t += lineSec(l) + gap;
    return {...l, at};
  });
  return {placed, end: t};
};

export const ruleText = (r: Round): string => (r.banned ? `Banned: ${r.banned.join(', ')}.` : r.rule ? `${r.rule}.` : '');

export const buildScenes = (): Scene[] => {
  const out: Scene[] = [];
  let from = 0;
  const push = (s: Record<string, unknown>, seconds: number) => {
    const frames = sec(seconds);
    out.push({...s, from, frames} as Scene);
    from += frames;
  };
  /** Prompt and rules are read first; the timer starts only afterwards. */
  const quizScene = (base: Record<string, unknown>, read: Line[], timerSec: number, reveal: Line[], tail = 0.7) => {
    const a = chain(read, 0.35);
    const timerAt = a.end + 0.15;
    const revealAt = timerAt + timerSec;
    const b = chain(reveal, revealAt + 0.25);
    push({...base, lines: [...a.placed, ...b.placed], timerAt, revealAt, timerSec}, Math.max(b.end + tail, revealAt + 2.6));
  };

  const hook = chain([...raw.hook, raw.scoring].map((text, i) => ({id: `hook_${i + 1}`, text})), 0.3);
  push({kind: 'hook', lines: hook.placed}, hook.end + 0.4);

  const last = levels[4];
  const tl = raw.teaser.lines.map((text, i) => ({id: `teaser_${i + 1}`, text}));
  const t1 = chain(tl.slice(0, 2), 0.2);
  const t2 = chain(tl.slice(2, 3), t1.end);
  const t3 = chain(tl.slice(3), t2.end + 0.8);
  push(
    {kind: 'teaser', level: 4, round: last.rounds[last.rounds.length - 1], lines: [...t1.placed, ...t2.placed, ...t3.placed], timerAt: t1.end, timerSec: last.timerSec},
    t3.end + 0.3,
  );

  levels.forEach((level, li) => {
    const intro = chain([{id: `${level.id}_intro`, text: level.intro}], 0.4);
    push({kind: 'level', level: li, lines: intro.placed}, Math.max(3, intro.end + 0.6));
    for (const round of level.rounds) {
      const id = `q${String(round.n).padStart(2, '0')}`;
      const rule = ruleText(round);
      const read = [{id: `${id}_read`, text: round.prompt}, ...(rule ? [{id: `${id}_rule`, text: rule}] : [])];
      const checkIn = round.n === raw.checkIn.afterRound ? raw.checkIn.line : undefined;
      const reveal = [{id: `${id}_reveal`, text: `${round.answer}. ${round.quip}`}, ...(checkIn ? [{id: 'checkin', text: checkIn}] : [])];
      quizScene({kind: 'round', level: li, round, checkIn}, read, level.timerSec, reveal);
      for (const bonus of raw.bonus.filter((x) => x.afterRound === round.n)) {
        quizScene({kind: 'bonus', level: li, bonus}, [{id: `${bonus.id}_intro`, text: bonus.say}], bonus.timerSec, [{id: `${bonus.id}_reveal`, text: bonus.reveal}], 1);
      }
    }
  });

  const ranks = chain([{id: 'ranks', text: raw.ranksIntro}], 0.4);
  push({kind: 'ranks', lines: ranks.placed}, ranks.end + 9);
  return out;
};

export const scenes = buildScenes();
export const totalFrames = scenes.reduce((n, s) => n + s.frames, 0);
