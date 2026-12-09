import {fromHd} from './units';
import type {TextRoleSpec, VariantSpec} from './types';

/**
 * Named variants. Each lists only what differs from the base: level accents and backdrops, type sizes, the number font
 * and the wallpaper. Values from 1920x1080 files go through fromHd() (x 2/3).
 *
 * Weights: gta6 and dontsay ask for 800 (ExtraBold). Only 400..700 are bundled, so those roles use 700.
 */
const role = (r: Partial<TextRoleSpec> & Pick<TextRoleSpec, 'size'>): TextRoleSpec => ({weight: 700, lineHeight: 1.1, tracking: -0.02, font: 'text', tabular: false, ...r});

/** Level backdrop used by gta6 and nfl (identical in both files). */
const BACKDROP = {
  green: 'radial-gradient(120% 90% at 50% 0%, #0E2A1B 0%, #08140E 55%, #040806 100%)',
  amber: 'radial-gradient(120% 90% at 50% 0%, #2E1E08 0%, #160E04 55%, #080501 100%)',
  red: 'radial-gradient(120% 90% at 50% 0%, #2F0F0C 0%, #160706 55%, #080303 100%)',
};

/** gta6-quiz src/gta6/system.ts: levels easy, medium, hard; type authored in 1920x1080. */
export const gta6: VariantSpec = {
  name: 'gta6',
  levels: [
    {id: 'easy', accent: '#30D158', background: BACKDROP.green},
    {id: 'medium', accent: '#FF9F0A', background: BACKDROP.amber},
    {id: 'hard', accent: '#FF453A', background: BACKDROP.red},
  ],
  type: {
    caption: {size: fromHd(28), weight: 500, lineHeight: 1.25, tracking: -0.01},
    body: {size: fromHd(36), weight: 500, lineHeight: 1.3, tracking: -0.01},
    title: {size: fromHd(88), weight: 700, lineHeight: 1.05, tracking: -0.02},
    number: {size: fromHd(120), weight: 700, lineHeight: 1, tracking: -0.01},
    choice: role({size: fromHd(44), weight: 600, lineHeight: 1.2, tracking: -0.01}),
    question: role({size: fromHd(64), weight: 700, lineHeight: 1.15, tracking: -0.02}),
  },
};

/** nfl-quiz src/nfl/system.ts: levels rookie, starter, hof; type authored in 1280x720 (nothing under 24). */
export const nfl: VariantSpec = {
  name: 'nfl',
  levels: [
    {id: 'rookie', accent: '#30D158', background: BACKDROP.green},
    {id: 'starter', accent: '#FF9F0A', background: BACKDROP.amber},
    {id: 'hof', accent: '#FF453A', background: BACKDROP.red},
  ],
  type: {
    caption: {size: 24, weight: 500, lineHeight: 1.25, tracking: -0.01},
    label: {size: 30, weight: 700, lineHeight: 1.3, tracking: 0.08, upper: false},
    body: {size: 30, weight: 500, lineHeight: 1.3, tracking: -0.01},
    title: {size: 64, weight: 700, lineHeight: 1.05, tracking: -0.02},
    number: {size: 80, weight: 700, lineHeight: 1, tracking: -0.03},
    counter: {size: 36, weight: 700, lineHeight: 1.1, tracking: -0.03},
    chip: role({size: 24, weight: 600, lineHeight: 1.25, tracking: 0.06}),
    bodyStrong: role({size: 30, weight: 600, lineHeight: 1.3, tracking: -0.01}),
    clue: role({size: 40, weight: 500, lineHeight: 1.2, tracking: -0.01}),
    chipNumber: role({size: 28, weight: 600, lineHeight: 1, tracking: -0.02, tabular: true}),
    cardNumber: role({size: 30, weight: 700, lineHeight: 1, tracking: -0.03, tabular: true}),
    pill: role({size: 40, weight: 700, lineHeight: 1, tracking: -0.03, tabular: true}),
    rank: role({size: 52, weight: 700, lineHeight: 1.1, tracking: -0.02}),
    name: role({size: 56, weight: 700, lineHeight: 1.1, tracking: -0.02}),
    reveal: role({size: 88, weight: 700, lineHeight: 1.05, tracking: -0.03}),
  },
};

/** dontsay-quiz src/dontsay/system.ts + data.ts: five levels cool to warm with wallpapers; Nunito numbers; type authored in 1920x1080. */
export const dontsay: VariantSpec = {
  name: 'dontsay',
  numberFont: '"Nunito", "Inter", system-ui, sans-serif',
  levels: [
    {id: 'level1', accent: '#4DA3FF', wallpaper: ['#0B2A55', '#16437A'], background: 'radial-gradient(120% 90% at 50% 0%, #4DA3FF21 0%, #060B16 55%, #03060C 100%)'},
    {id: 'level2', accent: '#6F7BFF', wallpaper: ['#1A2160', '#2E3A9A'], background: 'radial-gradient(120% 90% at 50% 0%, #6F7BFF21 0%, #0A0716 55%, #050309 100%)'},
    {id: 'level3', accent: '#9B6BFF', wallpaper: ['#2A1668', '#4A2AA0'], background: 'radial-gradient(120% 90% at 50% 0%, #9B6BFF21 0%, #0E0616 55%, #07030B 100%)'},
    {id: 'level4', accent: '#FFB02E', wallpaper: ['#5A2E08', '#A8540F'], background: 'radial-gradient(120% 90% at 50% 0%, #FFB02E21 0%, #160B06 55%, #0A0503 100%)'},
    {id: 'level5', accent: '#FF5A36', wallpaper: ['#5E1408', '#B22A12'], background: 'radial-gradient(120% 90% at 50% 0%, #FF5A3621 0%, #160606 55%, #0A0303 100%)'},
  ],
  type: {
    caption: {size: fromHd(28), weight: 500, lineHeight: 1.25, tracking: -0.01},
    body: {size: fromHd(36), weight: 500, lineHeight: 1.3, tracking: -0.01},
    title: {size: fromHd(96), weight: 700, lineHeight: 1.05, tracking: -0.03},
    number: {size: fromHd(140), weight: 700, lineHeight: 1, tracking: -0.02, font: 'number', tabular: true},
    counter: {size: fromHd(40), weight: 700, lineHeight: 1, tracking: -0.01, font: 'number', tabular: true},
    chip: role({size: fromHd(32), weight: 600, lineHeight: 1.2, tracking: -0.01}),
    prompt: role({size: fromHd(72), weight: 700, lineHeight: 1.1, tracking: -0.025}),
    answer: role({size: fromHd(120), weight: 700, lineHeight: 1, tracking: -0.03}),
  },
};

/** christmas-quiz src/xmas/system.ts: green, red and gold (gold for bonus rounds); one shared night-blue backdrop; type authored in 1280x720. */
const NIGHT = 'radial-gradient(120% 95% at 50% 0%, #0F1424 0%, #080B15 55%, #040509 100%)';
export const christmas: VariantSpec = {
  name: 'christmas',
  colors: {gold: '#FFC857', green: '#30D158', red: '#FF453A', orange: '#FF9F0A'},
  levels: [
    {id: 'green', accent: '#30D158', background: NIGHT},
    {id: 'red', accent: '#FF453A', background: NIGHT},
    {id: 'gold', accent: '#FFC857', background: NIGHT},
  ],
  type: {
    caption: {size: 24, weight: 500, lineHeight: 1.1, tracking: 0.34, upper: true},
    label: {size: 26, weight: 600, lineHeight: 1.1, tracking: 0.14, upper: true},
    body: {size: 32, weight: 500, lineHeight: 1.1, tracking: 0},
    title: {size: 56, weight: 700, lineHeight: 1.1, tracking: -0.02},
    hero: {size: 92, weight: 700, lineHeight: 1.1, tracking: -0.02},
    counter: {size: 24, weight: 700, lineHeight: 1.1, tracking: 0.3, tabular: true, upper: false},
  },
};

/** The base itself, as a variant: no changes. Its levels are the base levels. */
export const base: VariantSpec = {name: 'base', levels: [], type: {}};

export const VARIANTS = {base, gta6, nfl, dontsay, christmas} as const;
export type VariantName = keyof typeof VARIANTS;
export const VARIANT_NAMES = Object.keys(VARIANTS) as VariantName[];
