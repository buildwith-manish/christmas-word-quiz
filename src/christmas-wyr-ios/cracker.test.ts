import {describe, expect, it} from 'vitest';
import {
  CRACKER,
  cardPose,
  confettiOffset,
  confettiPieces,
  crackerDir,
  crackerLean,
  ribbonAnchor,
  ribbonEnds,
  ribbonPoint,
  ribbonSag,
  ribbonTangent,
  ribbonTension,
  snowFlakes,
  snowY,
  whipProgress,
} from './cracker';
import {CARD, cardLeft, cardWidth, W} from './design';

describe('ribbon tension', () => {
  it('goes from 0 to 1 over the timer and never decreases', () => {
    expect(ribbonTension(0, 3.5)).toBe(0);
    expect(ribbonTension(3.5, 3.5)).toBeCloseTo(1, 10);
    let prev = -1;
    for (let k = 0; k <= 70; k++) {
      const v = ribbonTension((k / 70) * 3.5, 3.5);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
  it('builds most of its strain late (still under half at half time)', () => {
    expect(ribbonTension(1.75, 3.5)).toBeLessThan(0.5);
  });
});

describe('lean after the bang', () => {
  it('equals the tension before the bang', () => {
    expect(crackerLean(2, 4, 0)).toBeCloseTo(ribbonTension(2, 4), 10);
  });
  it('starts at full strain, overshoots below zero (cards pushed together), then settles at rest', () => {
    expect(crackerLean(4, 4, 0.001)).toBeGreaterThan(0.95);
    let min = 1;
    for (let k = 1; k <= 120; k++) min = Math.min(min, crackerLean(4, 4, k / 100));
    expect(min).toBeLessThan(0);
    expect(min).toBeGreaterThan(-0.5);
    expect(Math.abs(crackerLean(4, 4, 1.3))).toBeLessThan(0.01);
  });
});

describe('card pose', () => {
  it('mirrors the two cards and keeps a middle card still', () => {
    const a = cardPose(0, 2, 1);
    const b = cardPose(1, 2, 1);
    expect(a.dx).toBeCloseTo(-b.dx, 10);
    expect(a.deg).toBeCloseTo(-b.deg, 10);
    expect(a.deg).toBeCloseTo(-CRACKER.maxLeanDeg, 10);
    expect(cardPose(1, 3, 1)).toEqual({dx: 0, deg: 0});
    expect(crackerDir(0, 3)).toBe(-1);
    expect(crackerDir(2, 3)).toBe(1);
  });
  it('is the identity at rest', () => {
    const p = cardPose(0, 2, 0);
    expect(p.dx).toBeCloseTo(0, 10);
    expect(p.deg).toBeCloseTo(0, 10);
  });
});

describe('ribbon geometry', () => {
  it('sits across the seam and stays fixed inside both cards, for two and three cards', () => {
    for (const n of [2, 3]) {
      for (let j = 0; j < n - 1; j++) {
        for (const lean of [0, 0.5, 1]) {
          const {a, b} = ribbonEnds(j, n, lean);
          const seam = cardLeft(j, n) + cardWidth(n) + 28;
          // with three cards only the outer cards move, so the ribbon is centered on the seam only at rest or with two cards
          if (n === 2 || lean === 0) expect((a.x + b.x) / 2).toBeCloseTo(seam, 4);
          expect(a.x).toBeLessThan(seam);
          expect(b.x).toBeGreaterThan(seam);
          expect(a.x).toBeGreaterThan(cardLeft(j, n));
          expect(b.x).toBeLessThan(cardLeft(j + 1, n) + cardWidth(n));
          expect(a.y).toBeGreaterThan(CARD.top);
          expect(a.y).toBeLessThan(CARD.top + CARD.height);
        }
      }
    }
  });
  it('is centered on the canvas for two cards', () => {
    const {a, b} = ribbonEnds(0, 2, 0);
    expect((a.x + b.x) / 2).toBeCloseTo(W / 2, 4);
  });
  it('stretches as the cards lean apart and droops less', () => {
    const slack = ribbonEnds(0, 2, 0);
    const tight = ribbonEnds(0, 2, 1);
    expect(tight.b.x - tight.a.x).toBeGreaterThan(slack.b.x - slack.a.x);
    expect(ribbonSag(1)).toBe(0);
    expect(ribbonSag(0)).toBe(CRACKER.slackSag);
  });
  it('follows the cards: the anchor matches a hand-computed tilt about the bottom center', () => {
    const lean = 1;
    const {deg, dx} = cardPose(0, 2, lean);
    const th = (deg * Math.PI) / 180;
    const w = cardWidth(2);
    const lx = w / 2 - CRACKER.anchorInset;
    const ly = -CARD.height / 2;
    const p = ribbonAnchor(0, 2, 1, lean);
    expect(p.x).toBeCloseTo(cardLeft(0, 2) + w / 2 + dx + lx * Math.cos(th) - ly * Math.sin(th), 6);
    expect(p.y).toBeCloseTo(CARD.top + CARD.height + lx * Math.sin(th) + ly * Math.cos(th), 6);
  });
  it('curve passes through its ends and droops by `sag` at the middle', () => {
    const {a, b} = ribbonEnds(0, 2, 0);
    expect(ribbonPoint(a, b, 40, 0)).toEqual(a);
    const end = ribbonPoint(a, b, 40, 1);
    expect(end.x).toBeCloseTo(b.x, 8);
    expect(end.y).toBeCloseTo(b.y, 8);
    expect(ribbonPoint(a, b, 40, 0.5).y - (a.y + b.y) / 2).toBeCloseTo(40, 8);
    const t = ribbonTangent(a, b, 40, 0.3);
    expect(Math.hypot(t.x, t.y)).toBeCloseTo(1, 10);
  });
  it('whips back within the whip time', () => {
    expect(whipProgress(0)).toBe(0);
    expect(whipProgress(CRACKER.whipSec)).toBe(1);
    expect(whipProgress(5)).toBe(1);
  });
});

describe('bang particles', () => {
  it('are the same for the same seed and differ for another', () => {
    expect(confettiPieces(1, 20)).toEqual(confettiPieces(1, 20));
    expect(confettiPieces(1, 20)).not.toEqual(confettiPieces(2, 20));
  });
  it('start at the center, fly up and out, then fall', () => {
    const ps = confettiPieces(1, 60);
    expect(ps.every((p) => confettiOffset(p, 0).x === 0 && confettiOffset(p, 0).y === 0)).toBe(true);
    const early = ps.map((p) => confettiOffset(p, 0.2).y);
    expect(early.filter((y) => y < 0).length).toBeGreaterThan(ps.length / 2);
    const late = ps.map((p) => confettiOffset(p, 1.35).y);
    expect(Math.max(...late)).toBeGreaterThan(0);
    expect(ps.every((p) => Number.isFinite(confettiOffset(p, 1.35).x))).toBe(true);
  });
  it('snow starts above the screen and falls', () => {
    const fl = snowFlakes(11, 72, W);
    expect(fl.every((f) => snowY(f, 0) < 0)).toBe(true);
    expect(fl.every((f) => snowY(f, 2) > snowY(f, 1))).toBe(true);
    expect(fl.every((f) => f.x >= 0 && f.x <= W)).toBe(true);
  });
});
