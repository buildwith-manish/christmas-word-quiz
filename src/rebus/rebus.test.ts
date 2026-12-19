import {describe, expect, it} from 'vitest';
import {ART} from '../art';
import {LEVELS, REBUS} from '../data/rebus';
import {BONUSES, BONUS_COUNT} from '../data/bonus';
import {BONUS_CARD_SEC, CLOCKS, EXIT_SEC, INTRO_SEC, bonusSegmentSec} from './bonus/clock';
import {Q, TIMING, buildSegments, COUNT_END, levelSec, type Segment} from './timeline';

const ALL_LEVELS = levelSec('medium') + levelSec('hard') + levelSec('veryHard');

describe('rebus data', () => {
  it('has 45 questions, 15 per level, ids 1..45', () => {
    expect(REBUS).toHaveLength(45);
    expect(REBUS.map((r) => r.id)).toEqual(Array.from({length: 45}, (_, i) => i + 1));
    for (const l of LEVELS) expect(REBUS.filter((r) => r.level === l.key)).toHaveLength(15);
  });
  it('every picture has an art component', () => {
    for (const r of REBUS) for (const side of [r.left, r.right]) expect(ART[side.art], `${r.id} ${side.art}`).toBeTypeOf('function');
  });
  it('accepts Three Wise Men for Three Kings', () => {
    expect(REBUS.find((r) => r.id === 27)?.alsoAccept).toContain('Three Wise Men');
  });
});

describe('rebus timeline', () => {
  it('fits every beat inside a question and lines up with 30 and 60 fps', () => {
    expect(Q.exit).toBeLessThan(TIMING.question);
    expect(COUNT_END).toBeLessThan(Q.reveal);
    for (const fps of [30, 60]) for (const sec of [TIMING.intro, levelSec('medium'), levelSec('hard'), levelSec('veryHard'), TIMING.question, TIMING.outro, TIMING.bonusCard]) expect(Number.isInteger(sec * fps)).toBe(true);
  });
  it('builds intro, 3 level cards, 45 questions, 5 bonus rounds, outro', () => {
    const {segments, total} = buildSegments();
    expect(segments.filter((s) => s.kind === 'question')).toHaveLength(45);
    expect(segments.filter((s) => s.kind === 'level')).toHaveLength(3);
    expect(segments.filter((s) => s.kind === 'bonus')).toHaveLength(BONUS_COUNT);
    const bonusSec = BONUSES.reduce((sum, b) => sum + bonusSegmentSec(b.type), 0);
    expect(total).toBeCloseTo(TIMING.intro + ALL_LEVELS + 45 * TIMING.question + bonusSec + TIMING.outro);
  });
  it('is the old 45-question video when bonus is off', () => {
    const {segments, total} = buildSegments({bonus: false});
    expect(segments.some((s) => s.kind === 'bonus')).toBe(false);
    expect(total).toBeCloseTo(TIMING.intro + ALL_LEVELS + 45 * TIMING.question + TIMING.outro);
  });
  it('supports a short cut', () => {
    const {segments} = buildSegments({first: 1, last: 6});
    expect(segments.filter((s) => s.kind === 'question')).toHaveLength(6);
    expect(segments.filter((s) => s.kind === 'level')).toHaveLength(1);
  });
});

describe('bonus timeline', () => {
  const full = buildSegments().segments;
  const bonusAfter = (segs: readonly Segment[]) =>
    segs.flatMap((s, i) => (s.kind === 'bonus' ? [{id: s.bonus.id, after: (segs[i - 1] as Extract<Segment, {kind: 'question'}>).q.id, next: segs[i + 1]?.kind}] : []));

  it('puts the five rounds right after Q9, Q18, Q27, Q36 and Q45', () => {
    expect(bonusAfter(full)).toEqual([
      {id: 1, after: 9, next: 'question'},
      {id: 2, after: 18, next: 'question'},
      {id: 3, after: 27, next: 'question'},
      {id: 4, after: 36, next: 'question'},
      {id: 5, after: 45, next: 'outro'},
    ]);
    expect(BONUSES.map((b) => b.type)).toEqual(['blur-rush', 'missing-picture', 'odd-one-out', 'scramble-rush', 'rapid-fire']);
  });
  it('keeps segments back to back, in order, with the right durations', () => {
    let at = 0;
    for (const s of full) {
      expect(s.from).toBeCloseTo(at);
      at += s.dur;
      if (s.kind === 'bonus') expect(s.dur).toBeCloseTo(BONUS_CARD_SEC + CLOCKS[s.bonus.type].dur);
    }
    expect(at).toBeCloseTo(buildSegments().total);
  });
  it('gives every round 3 s of intro, a play window, a reveal, and 0.8 s of exit inside 14-17 s', () => {
    expect(BONUS_CARD_SEC).toBe(2.2);
    for (const [type, c] of Object.entries(CLOCKS)) {
      expect(c.playStart, type).toBe(INTRO_SEC);
      expect(c.playEnd, type).toBeCloseTo(c.playStart + c.playSec);
      expect(c.reveal, type).toBeGreaterThan(c.playEnd - 1e-9);
      expect(c.confetti, type).toBeGreaterThan(c.reveal);
      expect(c.exit, type).toBeCloseTo(c.dur - EXIT_SEC);
      expect(c.exit - c.confetti, type).toBeGreaterThanOrEqual(1);
      expect(c.dur, type).toBeGreaterThanOrEqual(14);
      expect(c.dur, type).toBeLessThanOrEqual(17);
      for (const fps of [30, 60]) expect(Number.isInteger(c.dur * fps), `${type} @${fps}`).toBe(true);
    }
  });
  it('only inserts a round when its question is inside first..last', () => {
    expect(buildSegments({first: 1, last: 8}).segments.some((s) => s.kind === 'bonus')).toBe(false);
    expect(bonusAfter(buildSegments({first: 1, last: 9}).segments).map((b) => b.after)).toEqual([9]);
    expect(bonusAfter(buildSegments({first: 10, last: 27}).segments).map((b) => b.after)).toEqual([18, 27]);
    expect(bonusAfter(buildSegments({first: 19, last: 36}).segments).map((b) => b.after)).toEqual([27, 36]);
  });
  it('gives the Shorts cut (last: 6) no bonus rounds', () => {
    const {segments, total} = buildSegments({first: 1, last: 6});
    expect(segments.some((s) => s.kind === 'bonus')).toBe(false);
    expect(total).toBeCloseTo(TIMING.intro + levelSec('medium') + 6 * TIMING.question + TIMING.outro);
  });
  it('puts the Q45 round before the outro, and none when the outro is the only thing after it', () => {
    const seg = buildSegments({first: 45, last: 45}).segments;
    expect(seg.map((s) => s.kind)).toEqual(['intro', 'level', 'question', 'bonus', 'outro']);
  });
});
