/**
 * Seeded random numbers for effects. Remotion renders frames in parallel and out of order, so an effect may never call
 * Math.random: it derives every position from a seed instead, and the same seed gives the same frame on any machine.
 */
export const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const easeOutCubic = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3);

/** Four-point sparkle in a 24 x 24 box (the same shape as the caption star). */
export const SPARKLE_PATH = 'M12 1 C12.9 7.2 16.8 11.1 23 12 C16.8 12.9 12.9 16.8 12 23 C11.1 16.8 7.2 12.9 1 12 C7.2 11.1 11.1 7.2 12 1 Z';
