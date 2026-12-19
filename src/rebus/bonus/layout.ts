import {layoutFor, type Layout, type Pt} from '../layout';

/**
 * Where everything in a bonus round sits. Landscape (1920x1080) and portrait (1080x1920) share the same
 * vertical story: HUD row, title pill, a stage for the round's pictures, then the prompt line and the timer ring.
 * The reveal puts the answer where the prompt was, so the two never show together.
 */
export interface BonusLayout {
  w: number;
  h: number;
  portrait: boolean;
  /** Text scale for the portrait cut. */
  k: number;
  base: Layout;
  /** Vertical centre of the title pill. */
  titleY: number;
  /** The free area for the round's pictures. */
  stage: {cx: number; cy: number; w: number; h: number};
  promptY: number;
  ring: Pt & {r: number};
  answer: Pt & {size: number};
}

export const bonusLayoutFor = (w: number, h: number): BonusLayout => {
  const base = layoutFor(w, h);
  if (!base.portrait) {
    return {
      w,
      h,
      portrait: false,
      k: 1,
      base,
      titleY: base.hudTop + 42,
      stage: {cx: w / 2, cy: 465, w: w - 160, h: 630},
      promptY: 842,
      ring: {x: w / 2, y: 975, r: 52},
      answer: {x: w / 2, y: 890, size: 120},
    };
  }
  return {
    w,
    h,
    portrait: true,
    k: 0.92,
    base,
    titleY: 232,
    stage: {cx: w / 2, cy: 905, w: w - 80, h: 1000},
    promptY: 1530,
    ring: {x: w / 2, y: 1670, r: 58},
    answer: {x: w / 2, y: 1565, size: 112},
  };
};
