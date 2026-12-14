/**
 * One picture per choice, shown inside its card above the text.
 * Files live in public/wyr/ and are named <questionId>_<letter>.png (a, b, and c on the three-choice round):
 * q1_a.png, q1_b.png, ... b1_a.png, b1_b.png, b1_c.png.
 * There is no fallback: every choice needs its file before a render. Run `npm run check:images` to list what is missing.
 */
export const IMAGE_DIR = 'wyr';

export const choiceImageFile = (questionId: string, index: number): string => `${questionId}_${String.fromCharCode(97 + index)}.png`;

/** Path relative to public/, ready for staticFile(). */
export const choiceImagePath = (questionId: string, index: number): string => `${IMAGE_DIR}/${choiceImageFile(questionId, index)}`;
