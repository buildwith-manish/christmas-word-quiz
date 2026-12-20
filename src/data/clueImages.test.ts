import fs from 'fs';
import {describe, expect, it} from 'vitest';
import {CLUE_IMAGE_IDS, clueImage} from './clueImages';
import {REBUS} from './rebus';

describe('clue images', () => {
  it('exist on disk for every listed question, and nothing else is listed', () => {
    for (const id of CLUE_IMAGE_IDS) for (const side of ['a', 'b'] as const) expect(fs.existsSync(`${process.cwd()}/public/${clueImage(id, side)}`), `${id}${side}`).toBe(true);
    const onDisk = fs.readdirSync(`${process.cwd()}/public/christmas/clues`).filter((f) => /^h\d\d_[ab]\.png$/.test(f)).length;
    expect(onDisk).toBe(CLUE_IMAGE_IDS.length * 2);
  });
  it('reach the questions: image set exactly where one is listed', () => {
    for (const q of REBUS) {
      expect(!!q.left.image, `${q.id} left`).toBe(CLUE_IMAGE_IDS.includes(q.id));
      expect(!!q.right.image, `${q.id} right`).toBe(CLUE_IMAGE_IDS.includes(q.id));
    }
  });
});
