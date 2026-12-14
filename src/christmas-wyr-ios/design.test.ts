import {describe, expect, it} from 'vitest';
import raw from '../../episodes/christmas-wyr.json';
import {parseWyrEpisode} from '../christmas-wyr/timeline';
import {CARD, cardLeft, cardWidth, GLYPH_EM, labelSize, textWidth, W} from './design';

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

  it('keeps labels readable on a 1440p frame (at least 80px)', () => {
    for (const q of parseWyrEpisode(raw).questions) {
      for (const opt of q.options) expect(labelSize(opt, q.options.length)).toBeGreaterThanOrEqual(80);
    }
  });
});
