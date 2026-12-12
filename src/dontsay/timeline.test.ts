import {describe, expect, it} from 'vitest';
import {FPS, levels, scenes, totalFrames} from './timeline';

describe('christmas dontsay timeline', () => {
  it('has 45 rounds in order and 5 bonus rounds', () => {
    expect(scenes.flatMap((s) => (s.kind === 'round' ? [s.round.n] : []))).toEqual(Array.from({length: 45}, (_, i) => i + 1));
    expect(scenes.filter((s) => s.kind === 'bonus')).toHaveLength(5);
    expect(levels.map((l) => l.timerSec)).toEqual([5, 5, 4, 3, 4]);
  });
  it('starts each timer after the read-out and keeps reveals inside the scene', () => {
    for (const s of scenes) {
      if (s.kind !== 'round' && s.kind !== 'bonus') continue;
      expect(s.lines[0].at).toBeLessThan(s.timerAt!);
      expect(s.revealAt! * FPS).toBeLessThan(s.frames);
    }
    expect(totalFrames).toBeGreaterThan(0);
  });
});
