/**
 * Design tokens for "Christmas Would You Rather, iOS edition".
 * The idea: the whole video is a phone-style interface dressed for Christmas. Glass cards, a Dynamic Island that
 * carries the prompt, a lock-screen hook, a bottom-sheet level card, an alert-dialog end card, and a home indicator
 * that doubles as the progress bar. Canvas is 2560x1440.
 */
export const W = 2560;
export const H = 1440;

export const P = {
  night: '#050A17',
  night2: '#0B1733',
  cran: '#FF3B52',
  cranDeep: '#A50F27',
  pine: '#1DBA72',
  pineDeep: '#08603D',
  ice: '#4DA8FF',
  iceDeep: '#1A4FC4',
  gold: '#FFD25E',
  goldDeep: '#E39A1B',
  cream: '#FFF8EA',
} as const;

export const FONT_TEXT = 'IosInter, Inter, -apple-system, "Segoe UI", Roboto, sans-serif';
export const FONT_DISPLAY = 'IosInterDisplay, "Inter Display", Inter, -apple-system, "Segoe UI", sans-serif';

/** Glass tints by number of choices: two choices are cranberry vs pine, three add an ice-blue one in the middle. */
export const TINTS: Record<number, ReadonlyArray<readonly [string, string]>> = {
  2: [
    [P.cran, P.cranDeep],
    [P.pine, P.pineDeep],
  ],
  3: [
    [P.cran, P.cranDeep],
    [P.ice, P.iceDeep],
    [P.pine, P.pineDeep],
  ],
};

/** Card layout. */
export const CARD = {top: 290, height: 850, margin: 90, gap: 56, radius: 128} as const;

export const cardWidth = (n: number): number => (W - 2 * CARD.margin - (n - 1) * CARD.gap) / n;
export const cardLeft = (i: number, n: number): number => CARD.margin + i * (cardWidth(n) + CARD.gap);

/** Usable text width inside a card, px. */
export const textWidth = (n: number): number => cardWidth(n) - 150;

/** Average width of a bold Inter Display glyph, in em (a little generous so words never break). */
export const GLYPH_EM = 0.6;

/** Font size for a choice label: big for short text, and never so big that its longest word is wider than the card. */
export const labelSize = (text: string, n: number): number => {
  const len = text.length;
  const base = len <= 8 ? 196 : len <= 14 ? 168 : len <= 22 ? 138 : len <= 30 ? 118 : 104;
  const longestWord = Math.max(...text.split(/\s+/).map((w) => w.length));
  const fit = textWidth(n) / (longestWord * GLYPH_EM);
  return Math.floor(Math.min(n === 3 ? base * 0.74 : base, fit));
};

/** The lock-screen date line: Christmas Day 2026 is a Friday. */
export const LOCK_DATE = 'Friday, December 25';
export const LOCK_TIME = '12:25';
