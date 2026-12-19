import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {ANSWER_IMAGE} from '../../data/answerImages';
import {BONUSES, questionById, type BonusOf} from '../../data/bonus';
import {BLUR_FROM_PX, BLUR_SCALE_FROM, BLUR_SEC, blurRushState, easeOutQuad, flashIndexAt, FLASH_SEC, SCRAMBLE_PER_ROW, startSlots, tileDrift, tilePosition} from './math';
import {CLOCKS} from './clock';

describe('blur rush curve', () => {
  it('starts at 40 px blur, 1.08 scale, full grain and ends sharp after 6 s', () => {
    expect(BLUR_FROM_PX).toBe(40);
    expect(BLUR_SEC).toBe(6);
    expect(BLUR_SCALE_FROM).toBe(1.08);
    expect(blurRushState(0)).toEqual({blur: 40, scale: 1.08, grain: 1});
    const end = blurRushState(6);
    expect(end.blur).toBeCloseTo(0);
    expect(end.scale).toBeCloseTo(1);
    expect(end.grain).toBeCloseTo(0);
  });
  it('holds the start state before the play window and the end state after it', () => {
    expect(blurRushState(-3)).toEqual(blurRushState(0));
    expect(blurRushState(9)).toEqual(blurRushState(6));
  });
  it('never gets blurrier, and eases out (faster than linear early on)', () => {
    let prev = Infinity;
    for (let tau = 0; tau <= 6; tau += 0.1) {
      const {blur, scale, grain} = blurRushState(tau);
      expect(blur).toBeLessThanOrEqual(prev + 1e-9);
      expect(blur).toBeGreaterThanOrEqual(0);
      expect(scale).toBeGreaterThanOrEqual(1);
      expect(grain).toBeGreaterThanOrEqual(0);
      prev = blur;
    }
    expect(blurRushState(3).blur).toBeLessThan(20);
    expect(easeOutQuad(0.5)).toBeGreaterThan(0.5);
  });
  it('is a pure function of time', () => {
    expect(blurRushState(2.345)).toEqual(blurRushState(2.345));
  });
});

describe('scramble rush positions', () => {
  const round = BONUSES.find((b) => b.type === 'scramble-rush') as BonusOf<'scramble-rush'>;
  const letters = [...questionById(round.data.question).answer.split(' ').join('').toUpperCase()];
  const start = startSlots(letters.join(''), round.data.scrambled);
  const slotXY = (s: number) => ({x: 100 + (s % SCRAMBLE_PER_ROW) * 160, y: s < SCRAMBLE_PER_ROW ? 300 : 460});
  const reveal = CLOCKS['scramble-rush'].reveal;

  it('spells SNOWFORT and starts as TORF / WONS', () => {
    expect(letters.join('')).toBe('SNOWFORT');
    expect(round.data.scrambled).toBe('TORFWONS');
  });
  it('maps every tile to its own start slot, in a fixed order that reproduces the scramble', () => {
    expect(start).toEqual([7, 6, 1, 4, 3, 5, 2, 0]);
    expect(new Set(start).size).toBe(letters.length);
    const arranged = Array<string>(letters.length);
    start.forEach((slot, i) => (arranged[slot] = letters[i]));
    expect(arranged.join('')).toBe(round.data.scrambled);
  });
  it('rejects a scramble that is not the same letters', () => {
    expect(() => startSlots('SNOWFORT', 'TORFWONX')).toThrow();
  });
  it('gives the same drift and pose for the same inputs, and different tiles different drift', () => {
    for (let i = 0; i < 8; i++) {
      expect(tileDrift(i, 3.21)).toEqual(tileDrift(i, 3.21));
      expect(tilePosition(i, 4.4, start, slotXY, reveal)).toEqual(tilePosition(i, 4.4, start, slotXY, reveal));
    }
    expect(tileDrift(0, 3.21)).not.toEqual(tileDrift(1, 3.21));
  });
  it('keeps tiles near their start slot while the timer runs (small drift only)', () => {
    for (let i = 0; i < 8; i++) {
      for (const t of [0, 1.5, 3, 4.5, 6, 7.4]) {
        const pose = tilePosition(i, t, start, slotXY, reveal);
        const home = slotXY(start[i]);
        expect(Math.abs(pose.x - home.x)).toBeLessThanOrEqual(10.01);
        expect(Math.abs(pose.y - home.y)).toBeLessThanOrEqual(10.01);
        expect(Math.abs(pose.rot)).toBeLessThanOrEqual(3.31);
        expect(pose.m).toBeCloseTo(0, 3);
      }
    }
  });
  it('springs every tile into its final slot after the reveal, in a stagger', () => {
    for (let i = 0; i < 8; i++) {
      const done = tilePosition(i, reveal + 5, start, slotXY, reveal);
      const goal = slotXY(i);
      expect(done.x).toBeCloseTo(goal.x, 1);
      expect(done.y).toBeCloseTo(goal.y, 1);
      expect(done.rot).toBeCloseTo(0, 1);
    }
    const mid = reveal + 0.4;
    const first = tilePosition(0, mid, start, slotXY, reveal).m;
    const last = tilePosition(7, mid, start, slotXY, reveal).m;
    expect(first).toBeGreaterThan(last);
  });
});

describe('rapid fire flashes', () => {
  it('shows one picture per 1.5 s from the start of the play window', () => {
    const play = CLOCKS['rapid-fire'].playStart;
    expect(FLASH_SEC).toBe(1.5);
    expect(CLOCKS['rapid-fire'].playSec).toBeCloseTo(5 * FLASH_SEC);
    expect(flashIndexAt(play - 0.1, play, 5)).toBe(-1);
    expect(flashIndexAt(play, play, 5)).toBe(0);
    expect(flashIndexAt(play + 1.49, play, 5)).toBe(0);
    expect(flashIndexAt(play + 1.5, play, 5)).toBe(1);
    expect(flashIndexAt(play + 7.49, play, 5)).toBe(4);
    expect(flashIndexAt(play + 7.5, play, 5)).toBe(5);
  });
});

describe('bonus data', () => {
  const answers = (ids: readonly number[]) => ids.map((id) => questionById(id).answer);
  const pictureExists = (id: number) => fs.existsSync(path.join(process.cwd(), 'public', ANSWER_IMAGE[id]));

  it('numbers the rounds 1-5 and places them after Q9, Q18, Q27, Q36, Q45', () => {
    expect(BONUSES.map((b) => b.id)).toEqual([1, 2, 3, 4, 5]);
    expect(BONUSES.map((b) => b.afterQuestion)).toEqual([9, 18, 27, 36, 45]);
  });
  it('uses the questions the brief names', () => {
    const [blur, missing, odd, scramble, rapid] = BONUSES as [BonusOf<'blur-rush'>, BonusOf<'missing-picture'>, BonusOf<'odd-one-out'>, BonusOf<'scramble-rush'>, BonusOf<'rapid-fire'>];
    expect(answers([blur.data.question])).toEqual(['Snow Globe']);
    expect(answers([missing.data.question])).toEqual(['Ugly Sweater']);
    expect(questionById(missing.data.question).left.art).toBe('MonsterFace');
    expect(questionById(missing.data.question).left.label).toBe('scowling monster face');
    expect(answers(odd.data.items.map((i) => i.question))).toEqual(['Honey Ham', 'Yule Log', 'Wreath', 'Midnight Snack']);
    expect(odd.data.items.map((i) => !!i.odd)).toEqual([false, false, true, false]);
    expect(odd.data.caption).toBe('Foods vs decoration');
    expect(answers([scramble.data.question])).toEqual(['Snow Fort']);
    expect(answers(rapid.data.questions)).toEqual(['Ice Skates', 'Yule Log', 'Calling Birds', 'Sweet Tooth', 'Fairy Lights']);
  });
  it('only points at answer pictures that exist on disk', () => {
    const ids = BONUSES.flatMap((b) => (b.type === 'odd-one-out' ? b.data.items.map((i) => i.question) : b.type === 'rapid-fire' ? [...b.data.questions] : b.type === 'missing-picture' ? [] : [b.data.question]));
    for (const id of ids) expect(pictureExists(id), `Q${id}`).toBe(true);
    expect(pictureExists(5) && pictureExists(32)).toBe(true);
  });
  it('splits Snow Fort into two rows of four tiles', () => {
    expect(questionById(32).answer.split(' ').map((w) => w.length)).toEqual([4, 4]);
  });
});
