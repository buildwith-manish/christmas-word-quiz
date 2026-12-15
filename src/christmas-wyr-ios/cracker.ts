/**
 * The "Christmas cracker" motion for the question screen. While the timer runs, a twisted red-and-gold ribbon joins
 * the answer cards and tightens, so the cards lean slightly apart. At the reveal the ribbon snaps with a bang: flash,
 * confetti and a shower of snow, and the cards spring back together.
 *
 * Everything here is a pure function of time (no React, no Remotion hooks, no Math.random), so it is unit-testable and
 * gives the same frame on any machine. The components that draw it live in cracker-fx.tsx.
 */
import {iosSpring} from '../kit/motion/ios';
import {clamp01, mulberry32} from '../quiz/components/fx/rand';
import {CARD, cardLeft, cardWidth} from './design';

export const CRACKER = {
  /** Lean of the outer cards at full tension, degrees. */
  maxLeanDeg: 2.6,
  /** How far the outer cards slide outward at full tension, px. */
  maxPullPx: 22,
  /** Ribbon thickness when slack, px. */
  ribbonH: 60,
  /** How far the slack ribbon droops, px. */
  slackSag: 74,
  /** How far the ribbon reaches onto each card from its inner edge, px. */
  anchorInset: 176,
  /** Seconds the snapped ends take to whip back. */
  whipSec: 0.3,
  /** Response of the spring that pulls the cards back together after the bang, seconds. */
  releaseResponse: 0.5,
  releaseBounce: 0.3,
} as const;

/** 0..1: how tight the ribbon is. Eases in, so most of the strain builds in the last seconds of the timer. */
export const ribbonTension = (elapsedSec: number, thinkSec: number): number => Math.pow(clamp01(elapsedSec / thinkSec), 1.6);

/**
 * Strain on the cards: the tension while the timer runs, then (after the bang, `pickT` seconds in) it is released by a
 * springy snap. It dips a little below zero on the way, which pushes the cards slightly together before they settle.
 */
export const crackerLean = (elapsedSec: number, thinkSec: number, pickT: number): number => {
  if (pickT <= 0) return ribbonTension(elapsedSec, thinkSec);
  return 1 - iosSpring(pickT, CRACKER.releaseResponse, {bounce: CRACKER.releaseBounce});
};

/** -1 for the leftmost card, +1 for the rightmost, 0 for a middle card. */
export const crackerDir = (i: number, n: number): number => (n <= 1 ? 0 : (i - (n - 1) / 2) / ((n - 1) / 2));

/** How far card `i` has slid and tilted for a given lean. Tilt is about the bottom center, so the tops move apart. */
export const cardPose = (i: number, n: number, lean: number): {dx: number; deg: number} => {
  const dir = crackerDir(i, n);
  return {dx: dir * CRACKER.maxPullPx * lean, deg: dir * CRACKER.maxLeanDeg * lean};
};

export interface Pt {
  x: number;
  y: number;
}

/**
 * Where the ribbon is fixed on card `i`: halfway up the card, `anchorInset` px in from its inner edge on `side`
 * (+1 right edge, -1 left edge), after the card has leaned. Matches the CSS transform used by the card.
 */
export const ribbonAnchor = (i: number, n: number, side: 1 | -1, lean: number): Pt => {
  const w = cardWidth(n);
  const {dx, deg} = cardPose(i, n, lean);
  const th = (deg * Math.PI) / 180;
  const lx = side * (w / 2 - CRACKER.anchorInset);
  const ly = -CARD.height / 2;
  const x = lx * Math.cos(th) - ly * Math.sin(th);
  const y = lx * Math.sin(th) + ly * Math.cos(th);
  return {x: cardLeft(i, n) + w / 2 + dx + x, y: CARD.top + CARD.height + y};
};

/** The ribbon between card `j` and card `j + 1`. */
export const ribbonEnds = (j: number, n: number, lean: number): {a: Pt; b: Pt} => ({
  a: ribbonAnchor(j, n, 1, lean),
  b: ribbonAnchor(j + 1, n, -1, lean),
});

/** Droop of the ribbon: full when slack, none when tight. */
export const ribbonSag = (lean: number): number => CRACKER.slackSag * Math.pow(1 - clamp01(lean), 1.4);

/** Stretched ribbon gets thinner. */
export const ribbonThickness = (lean: number): number => CRACKER.ribbonH * (1 - 0.3 * clamp01(lean));

/** A point on the ribbon's curve (quadratic bezier from a to b, drooping by `sag` at the middle). */
export const ribbonPoint = (a: Pt, b: Pt, sag: number, s: number): Pt => {
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2 + 2 * sag;
  const u = 1 - s;
  return {x: u * u * a.x + 2 * u * s * cx + s * s * b.x, y: u * u * a.y + 2 * u * s * cy + s * s * b.y};
};

/** Unit tangent of the ribbon's curve at `s`. */
export const ribbonTangent = (a: Pt, b: Pt, sag: number, s: number): Pt => {
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2 + 2 * sag;
  const dx = 2 * (1 - s) * (cx - a.x) + 2 * s * (b.x - cx);
  const dy = 2 * (1 - s) * (cy - a.y) + 2 * s * (b.y - cy);
  const len = Math.hypot(dx, dy) || 1;
  return {x: dx / len, y: dy / len};
};

/** 0..1 while the ends whip back after the snap. */
export const whipProgress = (pickT: number): number => {
  const k = clamp01(pickT / CRACKER.whipSec);
  return 1 - Math.pow(1 - k, 3);
};

/** ---------- Bang particles ---------- */
export const CONFETTI_LIFE = 1.35;
export const SNOW_LIFE = 2.6;

export interface ConfettiPiece {
  vx: number;
  vy: number;
  size: number;
  spin: number;
  rot: number;
  /** 0 round, 1 paper strip, 2 star. */
  shape: 0 | 1 | 2;
  color: number;
  /** Speed of the paper flip, radians per second. */
  flip: number;
}

/** Confetti thrown up and out from the middle of the bang. Deterministic per `seed`. */
export const confettiPieces = (seed: number, count: number): ConfettiPiece[] => {
  const rnd = mulberry32(seed * 1013 + 17);
  return Array.from({length: count}, () => {
    // mostly upward fan, with some sideways spray
    const ang = -Math.PI / 2 + (rnd() - 0.5) * Math.PI * 1.35;
    const speed = 700 + rnd() * 1500;
    const r = rnd();
    return {
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      size: 14 + rnd() * 22,
      spin: (rnd() - 0.5) * 1000,
      rot: rnd() * 360,
      shape: (r < 0.25 ? 0 : r < 0.85 ? 1 : 2) as 0 | 1 | 2,
      color: Math.floor(rnd() * 5),
      flip: 6 + rnd() * 12,
    };
  });
};

/** Offset of a confetti piece `t` seconds after the bang, from the bang's center. Air drag, then gravity. */
export const confettiOffset = (p: ConfettiPiece, t: number): Pt => {
  const drag = (1 - Math.exp(-2.6 * t)) / 2.6;
  return {x: p.vx * drag, y: p.vy * drag + 0.5 * 1700 * t * t};
};

export interface SnowFlake {
  x: number;
  delay: number;
  speed: number;
  size: number;
  sway: number;
  phase: number;
}

/** A shower of snow that falls from above the top edge after the bang. Deterministic per `seed`. */
export const snowFlakes = (seed: number, count: number, width: number): SnowFlake[] => {
  const rnd = mulberry32(seed * 733 + 5);
  return Array.from({length: count}, () => ({
    x: rnd() * width,
    delay: rnd() * 0.55,
    speed: 650 + rnd() * 700,
    size: 9 + rnd() * 17,
    sway: 20 + rnd() * 50,
    phase: rnd() * Math.PI * 2,
  }));
};

/** Vertical position of a snowflake `t` seconds after the bang (starts above the screen). */
export const snowY = (f: SnowFlake, t: number): number => -60 + Math.max(0, t - f.delay) * f.speed;
