export interface Pt {
  x: number;
  y: number;
}

export interface Layout {
  w: number;
  h: number;
  portrait: boolean;
  /** Edge length of a gift-tag card at rest. */
  card: number;
  a: Pt;
  b: Pt;
  knot: Pt;
  knotSize: number;
  ringR: number;
  mergeA: Pt;
  mergeB: Pt;
  mergeScale: number;
  answer: Pt & {size: number};
  /** The "Guess the Christmas word" line shown above the clue while the countdown runs (y is its vertical centre). */
  prompt: Pt & {size: number};
  /** The answer picture shown at the reveal (3:2): centre and width. */
  pic: Pt & {w: number};
  /** Where the answer word sits once the picture is up (below it). */
  answerAfter: Pt & {size: number};
  hudTop: number;
  hudPad: number;
  /** Distance the cards slide in from (px). */
  slide: number;
}

/**
 * All positions for the question stage. Landscape (1920x1080) puts the two cards side by side;
 * portrait (1080x1920, Shorts) stacks them. Everything else reads from here, so one scene serves both.
 */
export const layoutFor = (w: number, h: number): Layout => {
  const portrait = h > w;
  if (!portrait) {
    const cx = w / 2;
    const cy = 470;
    const card = 600;
    return {
      w,
      h,
      portrait,
      card,
      a: {x: cx - 500, y: cy},
      b: {x: cx + 500, y: cy},
      knot: {x: cx, y: cy},
      knotSize: 176,
      ringR: 116,
      mergeA: {x: cx - 206, y: 400},
      mergeB: {x: cx + 206, y: 400},
      mergeScale: 0.72,
      answer: {x: cx, y: 800, size: 124},
      prompt: {x: cx, y: 84, size: 58},
      pic: {x: cx, y: 420, w: 1080},
      answerAfter: {x: cx, y: 925, size: 112},
      hudTop: 44,
      hudPad: 72,
      slide: 360,
    };
  }
  const cx = w / 2;
  const card = 600;
  return {
    w,
    h,
    portrait,
    card,
    a: {x: cx, y: 440},
    b: {x: cx, y: 1180},
    knot: {x: cx, y: 810},
    knotSize: 150,
    ringR: 100,
    mergeA: {x: cx, y: 470},
    mergeB: {x: cx, y: 882},
    mergeScale: 0.72,
    answer: {x: cx, y: 1380, size: 112},
    prompt: {x: cx, y: 1380, size: 52},
    pic: {x: cx, y: 780, w: 880},
    answerAfter: {x: cx, y: 1380, size: 112},
    hudTop: 84,
    hudPad: 56,
    slide: 300,
  };
};
