import {describe, expect, it} from 'vitest';
import {buildTimeline, parseFormatManifest} from '../../engine';
import manifestJson from './format.json';
import {SAMPLE_EMOJI_CLUE_EPISODE} from './sample';
import {PICTURE_REVEAL, pictureReveal} from './PictureReveal';
import {parseEmojiClueData} from './types';

describe('format: emoji-clue', () => {
  it('validates format.json manifest', () => {
    const manifest = parseFormatManifest(manifestJson);
    expect(manifest.name).toBe('emoji-clue');
    expect(manifest.variant).toBe('christmas');
  });

  it('builds a valid timeline for the sample episode', () => {
    const manifest = parseFormatManifest(manifestJson);
    const tl = buildTimeline(SAMPLE_EMOJI_CLUE_EPISODE, {format: manifest});
    expect(tl.totalFrames).toBeGreaterThan(0);
    expect(tl.segments.filter((s) => s.kind === 'question')).toHaveLength(3);
  });

  it('parses emoji clue data with defaults and featured segments', () => {
    const q1 = parseEmojiClueData(SAMPLE_EMOJI_CLUE_EPISODE.questions[0]);
    expect(q1.tiles).toHaveLength(2);
    expect(q1.segments).toBe(8);
    expect(q1.featured).toBe(false);

    const q3 = parseEmojiClueData(SAMPLE_EMOJI_CLUE_EPISODE.questions[2]);
    expect(q3.featured).toBe(true);
    expect(q3.segments).toBe(10);
    expect(q3.pauseSec).toBe(0.4);
  });

  it('picture reveal starts apart with no card and ends on the card alone', () => {
    const before = pictureReveal(-1);
    expect(before.spread).toBe(1);
    expect(before.imageOpacity).toBe(1);
    expect(before.cardOpacity).toBe(0);
    const after = pictureReveal(3);
    expect(after.imageOpacity).toBe(0);
    expect(after.cardOpacity).toBe(1);
    expect(after.card).toBeCloseTo(1, 1);
    expect(pictureReveal(PICTURE_REVEAL.flashAt).flash).toBe(1);
  });
});
