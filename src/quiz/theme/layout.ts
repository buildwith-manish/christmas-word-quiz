import {safeRect} from '../../kit/tokens';
import {refFrame, refScale} from './units';
import type {QuizTheme} from './types';

/**
 * Layout box in reference units for the theme's canvas.
 *
 * Landscape (1280x720) is search-history src/ios/layout.ts: SAFE_X 64, SAFE_TOP 56, SAFE_BOTTOM 40, HUD pill 48 high
 * centred on the top margin line; `content.top` is the pill's top edge.
 * Portrait (720x1280): guess-the-word has no portrait layout. The kit's portrait title safe area is used instead
 * (6% sides, 10% top, 22% bottom: clears Shorts and Reels UI), with the same HUD height.
 */
export interface QuizLayout {
  frame: {w: number; h: number};
  safeX: number;
  safeTop: number;
  safeBottom: number;
  hudH: number;
  content: {left: number; right: number; top: number; bottom: number; w: number; h: number};
}

export const HUD_H = 48;

export const layoutOf = (theme: QuizTheme): QuizLayout => {
  const frame = refFrame(theme.canvas);
  let safeX: number;
  let safeTop: number;
  let safeBottom: number;
  if (theme.quiz.orientation === 'landscape') {
    safeX = 64;
    safeTop = 56;
    safeBottom = 40;
  } else {
    const s = safeRect(theme, 'title');
    const k = refScale(theme.canvas);
    safeX = s.left / k;
    safeTop = s.top / k + HUD_H / 2;
    safeBottom = s.bottom / k;
  }
  const top = safeTop - HUD_H / 2;
  const bottom = frame.h - safeBottom;
  return {
    frame,
    safeX,
    safeTop,
    safeBottom,
    hudH: HUD_H,
    content: {left: safeX, right: frame.w - safeX, top, bottom, w: frame.w - 2 * safeX, h: bottom - top},
  };
};
