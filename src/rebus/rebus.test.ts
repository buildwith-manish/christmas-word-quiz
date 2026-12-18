import {describe, expect, it} from 'vitest';
import {ART} from '../art';
import {LEVELS, REBUS} from '../data/rebus';
import {Q, TIMING, buildSegments, COUNT_END} from './timeline';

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
    for (const fps of [30, 60]) for (const sec of [TIMING.intro, TIMING.level, TIMING.question, TIMING.outro]) expect(Number.isInteger(sec * fps)).toBe(true);
  });
  it('builds intro, 3 level cards, 45 questions, outro', () => {
    const {segments, total} = buildSegments();
    expect(segments.filter((s) => s.kind === 'question')).toHaveLength(45);
    expect(segments.filter((s) => s.kind === 'level')).toHaveLength(3);
    expect(total).toBeCloseTo(TIMING.intro + 3 * TIMING.level + 45 * TIMING.question + TIMING.outro);
  });
  it('supports a short cut', () => {
    const {segments} = buildSegments({first: 1, last: 6});
    expect(segments.filter((s) => s.kind === 'question')).toHaveLength(6);
    expect(segments.filter((s) => s.kind === 'level')).toHaveLength(1);
  });
});
