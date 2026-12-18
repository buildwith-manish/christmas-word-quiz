import {iosSpring} from '../kit/motion';

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** iOS spring value 0..1 that starts at `start` seconds (0 before it). */
export const spr = (t: number, start: number, response = 0.5, bounce = 0): number =>
  t <= start ? 0 : iosSpring(t - start, response, bounce > 0 ? {bounce} : undefined);

/** Card pop: slight overshoot is allowed here and only here. */
export const cardSpring = (t: number, start: number): number => spr(t, start, 0.8, 0.12);
/** Knot / ornament pop: a touch livelier than a card. */
export const popSpring = (t: number, start: number): number => spr(t, start, 0.7, 0.2);
/** Text and UI: critically damped, never overshoots. */
export const textSpring = (t: number, start: number, response = 0.42): number => spr(t, start, response);

/** 0 -> 1 -> 0 hump over `dur` seconds, used for the gentle merge squash. */
export const bump = (tau: number, dur: number): number => (tau <= 0 || tau >= dur ? 0 : Math.sin((Math.PI * tau) / dur));

/** Deterministic PRNG so every frame renders on its own and a still equals the video. */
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
