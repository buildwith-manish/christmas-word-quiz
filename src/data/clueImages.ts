/**
 * Clue pictures drawn as real images, relative to public/ (use with staticFile): public/christmas/clues/hNN_a.png (left) and
 * hNN_b.png (right) for question NN. All 45 questions have them. A question left out of this list would fall back to its SVG art from src/art;
 * src/data/clueImages.test.ts checks every listed file exists on disk.
 */
export const CLUE_IMAGE_IDS: readonly number[] = Array.from({length: 45}, (_, i) => i + 1);

export const clueImage = (id: number, side: 'a' | 'b'): string | undefined =>
  CLUE_IMAGE_IDS.includes(id) ? `christmas/clues/h${String(id).padStart(2, '0')}_${side}.png` : undefined;
