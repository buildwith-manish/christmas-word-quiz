import {rgba} from '../../kit/tokens';
import type {LevelOverride, LevelSpec, QuizTheme} from './types';

const parse = (hex: string): [number, number, number] => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const toHex = (n: number): string => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');

/** Mix two hex colours: `k` 0 gives `a`, 1 gives `b`. Pure. @example mixHex('#000000', '#FF0000', 0.5) // '#800000' */
export const mixHex = (a: string, b: string, k: number): string => {
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  return `#${toHex(r1 + (r2 - r1) * k)}${toHex(g1 + (g2 - g1) * k)}${toHex(b1 + (b2 - b1) * k)}`;
};

/**
 * Dark backdrop tinted by an accent: a near-black base with one faint accent light at the top
 * (the shape of the gta6, nfl and dontsay level backgrounds). Used when a level gives only an accent.
 */
export const backdropFromAccent = (accent: string): string =>
  `radial-gradient(120% 90% at 50% 0%, ${mixHex('#000000', accent, 0.14)} 0%, ${mixHex('#000000', accent, 0.06)} 55%, ${mixHex('#000000', accent, 0.02)} 100%)`;

/** Two-stop wallpaper (dark, mid) derived from an accent. */
export const wallpaperFromAccent = (accent: string): readonly [string, string] => [mixHex('#000000', accent, 0.3), mixHex('#000000', accent, 0.55)];

export interface ResolvedLevel {
  id: string;
  index: number;
  accent: string;
  background: string;
  wallpaper: readonly [string, string];
  /** Faint accent fill (about 12%) for chips and rings. */
  tint: string;
}

/**
 * The style of one level, by id or index, with the episode file's override applied. An override that changes only the
 * accent also re-derives the background and wallpaper from the new accent (so the level stays one colour).
 * Throws with the valid ids when an id does not exist. Build the theme with `createQuizTheme({episode})` so the episode's ids exist.
 */
export const levelStyle = (theme: QuizTheme, level: string | number, override?: LevelOverride): ResolvedLevel => {
  const levels = theme.quiz.levels;
  /** A number past the last level wraps (an episode may have more levels than the variant); an unknown id is a mistake. */
  const index = typeof level === 'number' && levels.length ? ((Math.trunc(level) % levels.length) + levels.length) % levels.length : typeof level === 'number' ? level : levels.findIndex((l) => l.id === level);
  const spec: LevelSpec | undefined = levels[index];
  if (!spec) throw new Error(`levelStyle: no level "${String(level)}" in variant "${theme.quiz.variant}". Levels: ${levels.map((l) => l.id).join(', ')}`);
  const accent = override?.accent ?? spec.accent;
  const accentChanged = override?.accent !== undefined && override.accent !== spec.accent;
  const background = override?.background ?? (accentChanged ? backdropFromAccent(accent) : spec.background ?? backdropFromAccent(accent));
  const wallpaper = override?.wallpaper ?? (accentChanged ? wallpaperFromAccent(accent) : spec.wallpaper ?? wallpaperFromAccent(accent));
  return {id: spec.id, index, accent, background, wallpaper, tint: rgba(accent, 0.12)};
};
