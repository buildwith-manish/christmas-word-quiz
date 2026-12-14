/**
 * The picture slot at the top of every question screen (centered, up to 1000x220 px, shown contained).
 * Put image files in public/ and list them here. `DEFAULT_TOP_IMAGE` shows on every question;
 * `QUESTION_IMAGES` overrides it per question id (e.g. q1: 'wyr/q1.png'). With neither set the slot stays empty.
 */
export const DEFAULT_TOP_IMAGE: string | null = null;

export const QUESTION_IMAGES: Record<string, string> = {};

export const topImageFor = (questionId: string): string | null => QUESTION_IMAGES[questionId] ?? DEFAULT_TOP_IMAGE;
