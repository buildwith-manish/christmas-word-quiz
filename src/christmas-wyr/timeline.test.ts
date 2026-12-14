import {describe, expect, it} from 'vitest';
import raw from '../../episodes/christmas-wyr.json';
import {buildWyrTimeline, parseWyrEpisode, WYR_FPS} from './timeline';

const episode = parseWyrEpisode(raw);

describe('christmas-wyr episode', () => {
  it('has 45 regular questions and 5 bonuses', () => {
    const tl = buildWyrTimeline(episode);
    expect(tl.regularTotal).toBe(45);
    expect(tl.bonusTotal).toBe(5);
    expect(episode.questions).toHaveLength(50);
  });

  it('lays segments back to back with no gaps', () => {
    const tl = buildWyrTimeline(episode);
    let cursor = 0;
    for (const s of tl.segments) {
      expect(s.from).toBe(cursor);
      cursor += s.frames;
    }
    expect(cursor).toBe(tl.totalFrames);
  });

  it('starts with the hook, shows one card per level, and ends with the end screen', () => {
    const tl = buildWyrTimeline(episode);
    expect(tl.segments[0].kind).toBe('hook');
    expect(tl.segments[tl.segments.length - 1].kind).toBe('end');
    expect(tl.segments.filter((s) => s.kind === 'level')).toHaveLength(3);
  });

  it('labels regular questions "n / 45" and bonuses "BONUS n"', () => {
    const labels = buildWyrTimeline(episode)
      .segments.flatMap((s) => (s.kind === 'question' ? [s.label] : []));
    expect(labels[0]).toBe('1 / 45');
    expect(labels.filter((l) => l.startsWith('BONUS'))).toEqual(['BONUS 1', 'BONUS 2', 'BONUS 3', 'BONUS 4', 'BONUS 5']);
    expect(labels).toContain('45 / 45');
  });

  it('every question is on screen for enter + think + pick frames', () => {
    for (const s of buildWyrTimeline(episode).segments) {
      if (s.kind === 'question') expect(s.frames).toBe(s.enterFrames + s.thinkFrames + s.pickFrames);
    }
  });

  it('stays in a sensible length (4 to 7 minutes)', () => {
    const minutes = buildWyrTimeline(episode).totalFrames / WYR_FPS / 60;
    expect(minutes).toBeGreaterThan(4);
    expect(minutes).toBeLessThan(7);
  });

  it('rejects an unknown level, a duplicate id and a bad option count', () => {
    const bad = (mut: (e: any) => void) => {
      const copy = JSON.parse(JSON.stringify(raw));
      mut(copy);
      return () => parseWyrEpisode(copy);
    };
    expect(bad((e) => (e.questions[0].level = 'nope'))).toThrow(/unknown level/);
    expect(bad((e) => (e.questions[1].id = e.questions[0].id))).toThrow(/duplicate/);
    expect(bad((e) => (e.questions[0].options = ['only one']))).toThrow(/2 or 3 options/);
    expect(bad((e) => (e.questions[0].options = ['a', 'b', 'c', 'd']))).toThrow(/2 or 3 options/);
  });
});
