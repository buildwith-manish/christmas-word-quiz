import {bump, clamp01, lerp, mulberry32, spr} from '../motion';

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

// --- Scramble Rush ---------------------------------------------------------------------------------------------

export const SCRAMBLE_PER_ROW = 4;
/** Seconds between one tile starting to move home and the next. */
export const SCRAMBLE_STAGGER = 0.07;

/**
 * Where each final tile starts: `result[i]` is the slot (row-major, four per row) that tile i of `final` begins in,
 * given the hard-coded `scrambled` letters. Repeated letters take the first free matching slot, so it is a fixed
 * permutation and never random.
 */
export const startSlots = (final: string, scrambled: string): number[] => {
  const used = new Set<number>();
  return [...final].map((ch) => {
    const slot = [...scrambled].findIndex((s, k) => s === ch && !used.has(k));
    if (slot < 0) throw new Error(`scrambled "${scrambled}" does not match "${final}"`);
    used.add(slot);
    return slot;
  });
};

export interface TileDrift {
  x: number;
  y: number;
  rot: number;
}

const DRIFT = (() => {
  const r = mulberry32(36);
  return Array.from({length: 8}, () => ({ax: 5 + r() * 5, ay: 5 + r() * 5, fx: 0.35 + r() * 0.35, fy: 0.3 + r() * 0.35, px: r() * 6.28, py: r() * 6.28, ar: 1.5 + r() * 1.8, fr: 0.3 + r() * 0.3, pr: r() * 6.28}));
})();

/** Gentle idle drift of tile i at time t: a few px and a couple of degrees, always the same for the same (i, t). */
export const tileDrift = (i: number, t: number): TileDrift => {
  const d = DRIFT[i % DRIFT.length];
  return {x: d.ax * Math.sin(t * d.fx * 2 * Math.PI + d.px), y: d.ay * Math.sin(t * d.fy * 2 * Math.PI + d.py), rot: d.ar * Math.sin(t * d.fr * 2 * Math.PI + d.pr)};
};

/** 0 -> 1 (with a small overshoot) as tile i springs home; tiles go one after another. */
export const tileProgress = (i: number, t: number, reveal: number): number => spr(t, reveal + i * SCRAMBLE_STAGGER, 0.7, 0.12);

export interface TilePose {
  x: number;
  y: number;
  rot: number;
  /** Progress home, see tileProgress. */
  m: number;
}

/** Position of tile i: drifting around its start slot until the reveal, then arcing into its final slot. */
export const tilePosition = (i: number, t: number, start: readonly number[], slotXY: (slot: number) => {x: number; y: number}, reveal: number): TilePose => {
  const m = tileProgress(i, t, reveal);
  const a = slotXY(start[i]);
  const b = slotXY(i);
  const d = tileDrift(i, t);
  const k = 1 - clamp01(m);
  const lift = bump(t - (reveal + i * SCRAMBLE_STAGGER), 0.7) * 36;
  return {x: lerp(a.x, b.x, m) + d.x * k, y: lerp(a.y, b.y, m) + d.y * k - lift, rot: d.rot * k, m};
};

// --- Rapid Fire ------------------------------------------------------------------------------------------------

export const FLASH_SEC = 1.5;

/** Which picture is on screen at time t: -1 before the first flash, 0..n-1 during, n after the last one. */
export const flashIndexAt = (t: number, playStart: number, n: number): number => {
  if (t < playStart) return -1;
  return Math.min(n, Math.floor((t - playStart) / FLASH_SEC));
};
