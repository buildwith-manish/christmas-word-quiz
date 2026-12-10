import {describe, expect, it} from 'vitest';
import {cameraState} from './CameraRig';
import {mulberry32} from './rand';
import {sparkleStates} from './SparkleBurst';

const COLORS = ['#fff', '#ffd60a'];

describe('fx: deterministic effects', () => {
  it('seeded random gives the same sequence for the same seed', () => {
    const a = mulberry32(5);
    const b = mulberry32(5);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(mulberry32(5)()).not.toEqual(mulberry32(6)());
  });

  it('a sparkle frame is the same on every call (renders may run in any order)', () => {
    const run = () => sparkleStates(1.4, 1, {x: 640, y: 325}, 30, 7, COLORS, [110, 330], 1.3);
    expect(run()).toEqual(run());
    expect(run().length).toBeGreaterThan(0);
  });

  it('sparkles are absent before the burst and gone after it', () => {
    expect(sparkleStates(0.5, 1, {x: 0, y: 0}, 30, 7, COLORS, [100, 300], 1.3)).toHaveLength(0);
    expect(sparkleStates(5, 1, {x: 0, y: 0}, 30, 7, COLORS, [100, 300], 1.3)).toHaveLength(0);
  });

  it('camera starts pushed in and settles to rest; a back layer moves less', () => {
    const front = (t: number) => cameraState(t, {t, depth: 1}).scale;
    expect(front(0)).toBeGreaterThan(front(2));
    expect(front(3)).toBeCloseTo(1, 2);
    expect(cameraState(0, {t: 0, depth: 0.3}).scale).toBeLessThan(front(0));
  });

  it('camera creeps in while the timer is urgent, then lets go', () => {
    const o = {urgentFrom: 4, urgentTo: 7, releaseAt: 7.2};
    const at = (t: number) => cameraState(t, {t, ...o}).scale;
    expect(at(6.9)).toBeGreaterThan(at(3));
    expect(at(9)).toBeLessThan(at(6.9));
  });
});
