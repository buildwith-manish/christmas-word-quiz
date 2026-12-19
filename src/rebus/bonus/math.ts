import {clamp01, lerp} from '../motion';

/** Gentle ease-out: fast at first, settling slowly. Chosen so the picture stays hard to read for most of the countdown. */
export const easeOutQuad = (p: number): number => {
  const x = clamp01(p);
  return 1 - (1 - x) * (1 - x);
};

// --- Blur Rush -------------------------------------------------------------------------------------------------

export const BLUR_FROM_PX = 40;
export const BLUR_SEC = 6;
export const BLUR_SCALE_FROM = 1.08;

export interface BlurRushState {
  /** Gaussian blur radius in px: 40 -> 0. */
  blur: number;
  /** Picture scale: 1.08 -> 1. */
  scale: number;
  /** Opacity of the pixel-grain overlay: 1 -> 0. */
  grain: number;
}

/** Blur, scale and grain at `tau` seconds after the play window opens (clamped, so before it is the start state). */
export const blurRushState = (tau: number): BlurRushState => {
  const e = easeOutQuad(tau / BLUR_SEC);
  return {blur: BLUR_FROM_PX * (1 - e), scale: lerp(BLUR_SCALE_FROM, 1, e), grain: 1 - e};
};
