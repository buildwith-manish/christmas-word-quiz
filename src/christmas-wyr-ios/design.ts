/**
 * Design tokens for "Christmas Would You Rather, iOS edition".
 * The idea: iOS glass and spring motion, dressed for Christmas. Frosted cards, glass baubles, soft springs.
 * Canvas is 2560x1440. No phone chrome (no status bar, island or home indicator): only the look and the motion.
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
export const CARD = {top: 350, height: 810, margin: 90, gap: 56, radius: 128} as const;

export const cardWidth = (n: number): number => (W - 2 * CARD.margin - (n - 1) * CARD.gap) / n;
export const cardLeft = (i: number, n: number): number => CARD.margin + i * (cardWidth(n) + CARD.gap);

/** Inside a card: the picture sits in the upper part, the text band below it. */
export const IMG = {inset: 30, height: 440, radius: 100} as const;
/** Top of the text band and its height, px (card is CARD.height tall). */
export const BAND = {top: IMG.inset + IMG.height + 14, pad: 36} as const;
export const bandHeight = (): number => CARD.height - BAND.top - BAND.pad;

/** Usable text width inside a card, px. */
export const textWidth = (n: number): number => cardWidth(n) - 150;

/** Average width of a bold Inter Display glyph, in em (a little generous so words never break). */
export const GLYPH_EM = 0.6;

/** Font size for a choice label: big for short text, and never so big that its longest word is wider than the card. */
export const labelSize = (text: string, n: number): number => {
  const len = text.length;
  const base = len <= 8 ? 150 : len <= 14 ? 132 : len <= 22 ? 112 : len <= 30 ? 98 : 88;
  const longestWord = Math.max(...text.split(/\s+/).map((w) => w.length));
  const fit = textWidth(n) / (longestWord * GLYPH_EM);
  return Math.floor(Math.min(n === 3 ? base * 0.8 : base, fit));
};


/** How many lines a label takes at its size (same glyph estimate as above). */
export const labelLines = (text: string, n: number): number => {
  const size = labelSize(text, n);
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/)) {
    const w = word.length * size * GLYPH_EM;
    const space = used === 0 ? 0 : size * GLYPH_EM * 0.5;
    if (used > 0 && used + space + w > textWidth(n)) {
      lines += 1;
      used = w;
    } else used += space + w;
  }
  return lines;
};
