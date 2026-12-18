import {loadFont as loadFredoka} from '@remotion/google-fonts/Fredoka';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const fredoka = loadFredoka('normal', {weights: ['500', '600', '700'], subsets: ['latin']});
const inter = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

/** Rounded display face for answers and titles. */
export const DISPLAY = `${fredoka.fontFamily}, 'Arial Rounded MT Bold', 'Nunito', sans-serif`;
/** Clean SF-like sans for UI text (pills, labels, CTAs). */
export const UI = `${inter.fontFamily}, -apple-system, 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif`;

/** Delay rendering until both fonts are loaded (used by the root composition). */
export const fontsReady = (): Promise<unknown> => Promise.all([fredoka.waitUntilDone(), inter.waitUntilDone()]);

/** Midnight green, cranberry, warm gold, cream. No neon. */
export const RB = {
  night: '#071f19',
  green: '#0f3a2e',
  greenSoft: '#1c5a46',
  velvet: '#4d0f20',
  cranberry: '#b3243f',
  cranberryDeep: '#7d1730',
  gold: '#f2c35a',
  goldDeep: '#c8942b',
  goldPale: '#ffe7a8',
  cream: '#fff1d6',
  ink: '#2b1d24',
} as const;
