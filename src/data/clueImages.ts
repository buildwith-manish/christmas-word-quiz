/**
 * Clue pictures drawn as real images, relative to public/ (use with staticFile): public/christmas/clues/hNN_a.png (left) and
 * hNN_b.png (right) for question NN. A question without them keeps its SVG art from src/art. Add a question's id here
 * when its two pictures are pushed; src/data/clueImages.test.ts checks every listed file exists on disk.
 */
export const CLUE_IMAGE_IDS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 21, 22, 23, 24, 25, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45];

export const clueImage = (id: number, side: 'a' | 'b'): string | undefined =>
  CLUE_IMAGE_IDS.includes(id) ? `christmas/clues/h${String(id).padStart(2, '0')}_${side}.png` : undefined;
