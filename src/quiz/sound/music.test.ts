import {describe, expect, it} from 'vitest';
import {duckAmountAt, MUSIC_DEFAULTS, musicVolumeAt} from './MusicTrack';
import bed from './musicBed.json';

const cues = [{from: 600, to: 800}];

describe('music volume', () => {
  it('is the base level with no voice, ducked while a clip plays, and eased in between', () => {
    expect(musicVolumeAt(300, 5000, cues)).toBeCloseTo(MUSIC_DEFAULTS.base, 5);
    expect(musicVolumeAt(700, 5000, cues)).toBeCloseTo(MUSIC_DEFAULTS.ducked, 5);
    const mid = musicVolumeAt(596, 5000, cues);
    expect(mid).toBeLessThan(MUSIC_DEFAULTS.base);
    expect(mid).toBeGreaterThan(MUSIC_DEFAULTS.ducked);
    expect(duckAmountAt(1000, cues, 60, 0.25, 0.6)).toBe(0);
  });
  it('fades in at the start and out at the end', () => {
    expect(musicVolumeAt(0, 5000, [])).toBe(0);
    expect(musicVolumeAt(4999, 5000, [])).toBeLessThan(0.001);
    expect(musicVolumeAt(2500, 5000, [])).toBeCloseTo(MUSIC_DEFAULTS.base, 5);
  });
  it('the loop length is a whole number of frames at 60 fps', () => {
    expect(Number.isInteger(bed.sec * 60)).toBe(true);
  });
});
