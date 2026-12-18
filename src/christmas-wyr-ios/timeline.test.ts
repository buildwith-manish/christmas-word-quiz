import {describe, expect, it} from 'vitest';
import raw from '../../episodes/christmas-wyr.json';
import {parseWyrEpisode} from '../christmas-wyr/timeline';
import {buildWyrIosTimeline, parseWyrVoice, WYR_IOS_FPS} from './timeline';

const episode = parseWyrEpisode(raw);
const voice = parseWyrVoice(raw);

describe('christmas-wyr-ios voice-aware timeline', () => {
  it('lays segments back to back with no gaps', () => {
    const tl = buildWyrIosTimeline(episode, voice);
    let cursor = 0;
    for (const s of tl.segments) {
      expect(s.from).toBe(cursor);
      cursor += s.frames;
    }
    expect(cursor).toBe(tl.totalFrames);
  });

  it('every question is on screen for intro + think + reveal frames', () => {
    for (const s of buildWyrIosTimeline(episode, voice).segments) {
      if (s.kind === 'question') expect(s.frames).toBe(s.introFrames + s.thinkFrames + s.revealFrames);
    }
  });

  it('keeps the timer paused for at least the length of every <id>_intro clip', () => {
    for (const s of buildWyrIosTimeline(episode, voice).segments) {
      if (s.kind === 'question') expect(s.introFrames / WYR_IOS_FPS).toBeGreaterThanOrEqual(voice.questions[s.q.id].intro);
    }
  });

  it('holds the reveal for at least the length of every <id>_punchline clip, expanding past pickSec when needed', () => {
    for (const s of buildWyrIosTimeline(episode, voice).segments) {
      if (s.kind !== 'question') continue;
      const punchlineSec = voice.questions[s.q.id].punchline;
      expect(s.revealFrames / WYR_IOS_FPS).toBeGreaterThanOrEqual(punchlineSec);
      if (punchlineSec > episode.timings.pickSec) expect(s.revealFrames).toBeGreaterThan(Math.round(episode.timings.pickSec * WYR_IOS_FPS));
    }
  });

  it('stretches the hook, every level card and the end screen to fit their own clip', () => {
    const tl = buildWyrIosTimeline(episode, voice);
    const hook = tl.segments[0];
    expect(hook.kind).toBe('hook');
    expect(hook.frames / WYR_IOS_FPS).toBeGreaterThanOrEqual(voice.hook);
    const end = tl.segments[tl.segments.length - 1];
    expect(end.kind).toBe('end');
    expect(end.frames / WYR_IOS_FPS).toBeGreaterThanOrEqual(voice.end);
    for (const s of tl.segments) {
      if (s.kind === 'level') expect(s.frames / WYR_IOS_FPS).toBeGreaterThanOrEqual(voice.levels[s.level.id]);
    }
  });

  it('schedules one intro cue and one punchline cue per question, the punchline starting exactly when the timer ends', () => {
    const tl = buildWyrIosTimeline(episode, voice);
    const byId = new Map(tl.voiceCues.map((c) => [c.id, c]));
    for (const s of tl.segments) {
      if (s.kind !== 'question') continue;
      const intro = byId.get(`wyr/${s.q.id}_intro`);
      const punchline = byId.get(`wyr/${s.q.id}_punchline`);
      expect(intro?.from).toBe(s.from);
      expect(punchline?.from).toBe(s.from + s.introFrames + s.thinkFrames);
    }
    expect(byId.has('wyr/hook')).toBe(true);
    expect(byId.has('wyr/end')).toBe(true);
    expect(byId.has('wyr/level_cozy')).toBe(true);
  });

  it('every cue stays inside the episode', () => {
    const tl = buildWyrIosTimeline(episode, voice);
    for (const c of tl.voiceCues) {
      expect(c.from).toBeGreaterThanOrEqual(0);
      expect(c.to).toBeLessThanOrEqual(tl.totalFrames);
    }
    expect(tl.voiceCues).toHaveLength(2 * episode.questions.length + 2 + episode.levels.length);
  });

  it('rejects an episode missing the voice block, or a question missing its clip lengths', () => {
    const without = (mut: (e: any) => void) => {
      const copy = JSON.parse(JSON.stringify(raw));
      mut(copy);
      return () => parseWyrVoice(copy);
    };
    expect(without((e) => delete e.voice)).toThrow(/voice/);
    expect(without((e) => delete e.questions[0].voice)).toThrow(/voice/);
    expect(without((e) => (e.voice.levels.cozy = -1))).toThrow(/positive number/);
  });
});
