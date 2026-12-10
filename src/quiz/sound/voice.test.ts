import {describe, expect, it} from 'vitest';
import {buildTimeline, parseEpisode, type ManifestContext} from '../engine';
import {EMOJI_CLUE_MANIFEST} from '../formats/emoji-clue';
import raw from '../../../episodes/christmas-word.json';

const base = parseEpisode({...raw, bonus: []});
const q1 = (e: ReturnType<typeof parseEpisode>) => buildTimeline(e, {format: EMOJI_CLUE_MANIFEST}).segments.find((s) => s.kind === 'question' && s.question.number === 1);
describe('voice slots', () => {
  it('read and reveal grow to fit the clip; the timer starts after the read clip', () => {
    const plain = q1(base);
    const voiced = q1(parseEpisode({...raw, bonus: [], questions: raw.questions.map((q, i) => (i ? q : {...q, voice: {read: {id: 'q01_read', sec: 5}, reveal: {id: 'q01_reveal', sec: 9}}}))}));
    if (plain?.kind !== 'question' || voiced?.kind !== 'question') throw new Error('no q1');
    const len = (r: {from: number; to: number}) => (r.to - r.from) / 30;
    expect(len(voiced.phases.read)).toBeGreaterThanOrEqual(5.3 - 0.05);
    expect(len(voiced.phases.reveal)).toBeGreaterThanOrEqual(9.3 - 0.05);
    expect(len(voiced.phases.reveal)).toBeGreaterThan(len(plain.phases.reveal));
    expect(voiced.phases.timer.from).toBe(voiced.phases.read.to);
  });
});
