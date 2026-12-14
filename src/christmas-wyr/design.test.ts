import {describe, expect, it} from 'vitest';
import raw from '../../episodes/christmas-wyr.json';
import {GLYPH_EM, labelSize, textWidth} from './design';
import {parseWyrEpisode} from './timeline';

describe('label sizing', () => {
  it('never makes a word wider than its panel, for every option in the episode', () => {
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
