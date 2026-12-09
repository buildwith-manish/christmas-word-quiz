import type {Theme} from '../../kit/tokens';
import type {Orientation} from './canvas';

/** One level of a format: an id from the format, an accent, and its dark backdrop. Display names come from the episode file. */
export interface LevelSpec {
  id: string;
  accent: string;
  /** CSS background for the level's screens. Derived from the accent when absent. */
  background?: string;
  /** Two-stop wallpaper (dark, mid) for lock-screen or phone backdrops. Derived from the accent when absent. */
  wallpaper?: readonly [string, string];
}

/** The episode file may override these per level (by id or index). */
export type LevelOverride = Partial<Pick<LevelSpec, 'accent' | 'background' | 'wallpaper'>>;

export type FontKind = 'text' | 'number';

/** One text role. `size` is in 1280x720 reference units. */
export interface TextRoleSpec {
  size: number;
  /** Only the bundled weights exist: 400, 500, 600, 700. */
  weight: 400 | 500 | 600 | 700;
  lineHeight: number;
  /** em */
  tracking: number;
  font: FontKind;
  tabular: boolean;
  upper?: boolean;
}

/** Roles every theme has. A variant may change them and may add roles of its own. */
export const BASE_ROLES = ['caption', 'label', 'body', 'title', 'hero', 'number', 'counter'] as const;
export type BaseRole = (typeof BASE_ROLES)[number];

export interface QuizColors {
  text: {primary: string; secondary: string; hint: string};
  fill: string;
  fillStrong: string;
  hairline: string;
  blue: string;
  green: string;
  orange: string;
  red: string;
  purple: string;
  gold: string;
  bonus: string;
  alert: string;
  alertSoft: string;
  positive: string;
  onAccent: string;
  black: string;
  bg: string;
  bgRaised: string;
}

export interface QuizGlass {
  fill: number;
  highlight: number;
  highlightEnd: number;
  blur: number;
  saturate: number;
  borderAlpha: number;
  accentRing: number;
  shadowY: number;
  shadowBlur: number;
  shadowAlpha: number;
}

export interface QuizRim {
  start: number;
  end: number;
  width: number;
}

export interface QuizRadius {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  chip: number;
  panel: number;
  card: number;
  pill: number;
}

/** Backdrop: two slow accent lights behind the glass (search-history IosBackground). */
export interface QuizBackdrop {
  loopSeconds: readonly [number, number];
  lightPercent: number;
  lightSize: number;
}

export interface QuizTokens {
  color: QuizColors;
  glass: QuizGlass;
  rim: QuizRim;
  radius: QuizRadius;
  /** 8-pt scale, reference units. */
  space: {xs: number; sm: number; md: number; lg: number; xl: number; xxl: number};
  backdrop: QuizBackdrop;
  /** Font stacks. `number` is Inter unless a variant sets another (dontsay: Nunito). */
  font: {text: string; number: string};
  type: Record<string, TextRoleSpec> & Record<BaseRole, TextRoleSpec>;
  levels: readonly LevelSpec[];
}

/** What a named variant changes. Everything else comes from the base. */
export interface VariantSpec {
  name: string;
  levels: readonly LevelSpec[];
  /** Per-role changes (merged over the base role) and new roles (must be complete). */
  type?: Record<string, Partial<TextRoleSpec>>;
  /** Number font stack, when it differs from the base. */
  numberFont?: string;
  /** Colour roles that differ (christmas gold). */
  colors?: Partial<QuizColors>;
}

/** The quiz theme: a kit Theme plus the quiz tokens. Every quiz component reads only this. */
export type QuizTheme = Theme & {quiz: QuizTokens & {variant: string; orientation: Orientation}};
