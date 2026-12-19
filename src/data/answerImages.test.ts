import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {ANSWER_IMAGE} from './answerImages';

describe('answer images', () => {
  it('maps every question id 1-45 to a file that exists in public/', () => {
    for (let id = 1; id <= 45; id++) {
      const rel = ANSWER_IMAGE[id];
      expect(rel, `id ${id}`).toBeTypeOf('string');
      expect(fs.existsSync(path.join(process.cwd(), 'public', rel)), `${id}: ${rel}`).toBe(true);
    }
    expect(Object.keys(ANSWER_IMAGE)).toHaveLength(45);
  });
  it('uses the renamed Q13 nutcracker and Q14 tree base files', () => {
    expect(ANSWER_IMAGE[13]).toBe('christmas/answers/christmas_13_nutcracker.png');
    expect(ANSWER_IMAGE[14]).toBe('christmas/answers/christmas_14_treebase.png');
  });
});
