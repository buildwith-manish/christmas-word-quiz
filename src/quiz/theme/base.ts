import type {LevelSpec, QuizTokens, TextRoleSpec} from './types';

/**
 * The base look: dark iOS glass. Sources (guess-the-word):
 *  - colours, radius scale, 8-pt space, fonts: search-history src/ios/tokens.ts
 *  - glass material, rim light, radius names, text alphas, gold/alert: us-states src/states/look.ts
 *  - backdrop lights: search-history src/ios/IosBackground.tsx
 *  - margins and HUD: search-history src/ios/layout.ts (see layout.ts)
 * All sizes are 1280x720 reference units. Nothing here is video content.
 *
 * Inter only. The stacks do not name SF Pro or any system face as a design choice; `system-ui` is a last-resort fallback.
 */
export const TEXT_STACK = '"Inter", system-ui, sans-serif';

const role = (r: Omit<TextRoleSpec, 'font' | 'tabular'> & Partial<Pick<TextRoleSpec, 'font' | 'tabular'>>): TextRoleSpec => ({font: 'text', tabular: false, ...r});

/** Base text roles. caption..hero from us-states TYPE (xs 20, sm 26, md 32, lg 56, xl 92, xxl 150); tracking from its TRACKING. `counter` is derived (body size, bold, tabular). */
const BASE_TYPE = {
  caption: role({size: 20, weight: 400, lineHeight: 1.25, tracking: 0}),
  label: role({size: 26, weight: 700, lineHeight: 1.2, tracking: 0.14, upper: true}),
  body: role({size: 32, weight: 500, lineHeight: 1.3, tracking: -0.01}),
  title: role({size: 56, weight: 700, lineHeight: 1.1, tracking: -0.02}),
  hero: role({size: 92, weight: 700, lineHeight: 1.05, tracking: -0.02}),
  number: role({size: 150, weight: 700, lineHeight: 1, tracking: -0.03, font: 'number', tabular: true}),
  counter: role({size: 32, weight: 700, lineHeight: 1.1, tracking: -0.01, font: 'number', tabular: true}),
} as const satisfies Record<string, TextRoleSpec>;

/** Base levels: the four iOS dark-mode system colours of us-states (easy green, medium blue, hard red, expert purple). Backdrops derive from the accent. */
const BASE_LEVELS: readonly LevelSpec[] = [
  {id: 'easy', accent: '#30D158'},
  {id: 'medium', accent: '#0A84FF'},
  {id: 'hard', accent: '#FF453A'},
  {id: 'expert', accent: '#BF5AF2'},
];

export const BASE_TOKENS: QuizTokens = {
  color: {
    text: {primary: 'rgba(255,255,255,0.92)', secondary: 'rgba(255,255,255,0.60)', hint: 'rgba(255,255,255,0.45)'},
    fill: 'rgba(255,255,255,0.10)',
    fillStrong: 'rgba(255,255,255,0.16)',
    hairline: 'rgba(255,255,255,0.12)',
    blue: '#0A84FF',
    green: '#30D158',
    orange: '#FF9F0A',
    red: '#FF453A',
    purple: '#BF5AF2',
    gold: '#FFD60A',
    bonus: '#FF8A3D',
    alert: '#FF453A',
    alertSoft: '#FF7B72',
    positive: '#30D158',
    onAccent: '#0B0B12',
    black: '#000000',
    bg: '#000000',
    bgRaised: '#0B0B12',
  },
  /** us-states GLASS. Blur and shadow sizes are reference units. */
  glass: {fill: 0.07, highlight: 0.1, highlightEnd: 0.35, blur: 22, saturate: 1.15, borderAlpha: 0.12, accentRing: 22, shadowY: 24, shadowBlur: 60, shadowAlpha: 0.35},
  /** us-states RIM: a brighter 1 px edge at the top left, a faint one at the bottom right. */
  rim: {start: 0.3, end: 0.08, width: 1},
  /** search-history IOS.radius (sm..xl) and us-states RADIUS (chip, panel, card, pill). */
  radius: {sm: 8, md: 14, lg: 22, xl: 30, chip: 28, panel: 32, card: 36, pill: 999},
  space: {xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48},
  /** search-history IosBackground: loops of 52 s and 64 s, light 13%, size 62% of the frame. */
  backdrop: {loopSeconds: [52, 64], lightPercent: 13, lightSize: 62},
  font: {text: TEXT_STACK, number: TEXT_STACK},
  type: BASE_TYPE,
  levels: BASE_LEVELS,
};
