import {describe, expect, it} from 'vitest';
import raw from '../../episodes/christmas-wyr.json';
import {parseWyrEpisode} from '../christmas-wyr/timeline';
import {commentCallIds, bandHeight, CARD, cardLeft, cardWidth, GLYPH_EM, labelLines, labelSize, textWidth, W} from './design';

describe('card layout', () => {
  it('fills the canvas width exactly, margin to margin, for two and three cards', () => {
    for (const n of [2, 3]) {
      const last = cardLeft(n - 1, n) + cardWidth(n);
      expect(last).toBeCloseTo(W - CARD.margin, 5);
    }
  });
});

describe('label sizing', () => {
  it('never makes a word wider than its card, for every option in the episode', () => {
    for (const q of parseWyrEpisode(raw).questions) {
      for (const opt of q.options) {
        const size = labelSize(opt, q.options.length);
        for (const word of opt.split(/\s+/)) {
          expect(word.length * size * GLYPH_EM, `${q.id}: "${word}" at ${size}px`).toBeLessThanOrEqual(textWidth(q.options.length));
        }
      }
    }
  });

  it('keeps labels readable on a 1440p frame (at least 52px)', () => {
    for (const q of parseWyrEpisode(raw).questions) {
      for (const opt of q.options) expect(labelSize(opt, q.options.length)).toBeGreaterThanOrEqual(52);
    }
  });
});

describe('image + text card', () => {
  it('fits every label in the text band under the picture (at most two lines)', () => {
    for (const q of parseWyrEpisode(raw).questions) {
      for (const opt of q.options) {
        const lines = labelLines(opt, q.options.length);
        expect(lines, `${q.id}: "${opt}"`).toBeLessThanOrEqual(2);
        expect(lines * labelSize(opt, q.options.length) * 1.04, `${q.id}: "${opt}"`).toBeLessThanOrEqual(bandHeight());
      }
    }
  });
});

import {baubleScale, POP_LIFE, POP_SWELL} from './ui';

describe('bauble pop', () => {
  it('is whole before the reveal, swells briefly, then disappears', () => {
    expect(baubleScale(-1)).toBe(1);
    expect(baubleScale(POP_SWELL / 2)).toBeGreaterThan(1);
    expect(baubleScale(POP_SWELL + 0.01)).toBeNull();
  });
  it('lets the particles finish inside the pick phase (1.4 s)', () => {
    expect(POP_LIFE).toBeLessThanOrEqual(1.4);
  });
});

describe('comment call', () => {
  it('is kept to the first question of each level and the last question', () => {
    const qs = parseWyrEpisode(raw).questions;
    const ids = commentCallIds(qs);
    const levels = new Set(qs.map((q) => q.level));
    expect(ids.size).toBeLessThanOrEqual(levels.size + 1);
    expect(ids.has(qs[0].id)).toBe(true);
    expect(ids.has(qs[qs.length - 1].id)).toBe(true);
    expect(ids.size).toBeLessThan(qs.length / 4);
  });
});
