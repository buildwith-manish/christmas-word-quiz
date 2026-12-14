/** Design tokens for "Christmas Would You Rather": the candy-cane showdown look. Canvas is 2560x1440. */
export const W = 2560;
export const H = 1440;

export const C = {
  red: '#C8102E',
  redDeep: '#5C0A17',
  pine: '#0E6B45',
  pineDeep: '#052E1E',
  blue: '#2B5FB5',
  blueDeep: '#0F2A5C',
  gold: '#F6C453',
  goldDeep: '#B8862B',
  cream: '#FFF6E5',
  night: '#0A1626',
  nightLift: '#17304F',
} as const;

export const FONT_DISPLAY = 'WyrAnton, Anton, Impact, "Arial Narrow", sans-serif';
export const FONT_TEXT = 'WyrInter, Inter, -apple-system, "Segoe UI", Roboto, sans-serif';

/** Panel colors by number of choices: two choices are red vs pine, three add a blue one in the middle. */
export const PANEL_COLORS: Record<number, ReadonlyArray<readonly [string, string]>> = {
  2: [
    [C.red, C.redDeep],
    [C.pine, C.pineDeep],
  ],
  3: [
    [C.red, C.redDeep],
    [C.blue, C.blueDeep],
    [C.pine, C.pineDeep],
  ],
};

/** Slant of the seams between panels, in px (top of the seam sits SLANT/2 to the right of the bottom). */
export const SLANT = 140;

/** x of the seam after panel `i` (0-based) at a given y, for `n` panels. */
export const seamX = (i: number, n: number, y: number): number => ((i + 1) / n) * W + SLANT / 2 - (y / H) * SLANT;

/** CSS clip-path polygon for panel `i` of `n`. */
export const panelClip = (i: number, n: number): string => {
  const left = (y: number): number => (i === 0 ? 0 : seamX(i - 1, n, y));
  const right = (y: number): number => (i === n - 1 ? W : seamX(i, n, y));
  const pts = [
    [left(0), 0],
    [right(0), 0],
    [right(H), H],
    [left(H), H],
  ];
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y}px`).join(',')})`;
};

/** Usable text width inside a panel, px. */
export const textWidth = (n: number): number => (n === 3 ? 660 : 1000);

/** Average width of an uppercase Anton glyph, in em (a little generous so words never break). */
export const GLYPH_EM = 0.52;

/** Font size for a choice label: big for short text, and never so big that its longest word is wider than the panel. */
export const labelSize = (text: string, n: number): number => {
  const len = text.length;
  const base = len <= 8 ? 240 : len <= 14 ? 195 : len <= 22 ? 152 : len <= 30 ? 124 : 102;
  const longestWord = Math.max(...text.split(/\s+/).map((w) => w.length));
  const fit = textWidth(n) / (longestWord * GLYPH_EM);
  return Math.floor(Math.min(n === 3 ? base * 0.8 : base, fit));
};
