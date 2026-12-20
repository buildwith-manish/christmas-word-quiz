import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {QuizMatrixBadge} from '../quiz/components/hud/QuizMatrixBadge';
import {createQuizTheme, ref} from '../quiz/theme';
import {layoutFor} from './layout';

/**
 * The channel watermark, same badge as the main video (the bulb with "QUIZ MATRIX", see EmojiClueEpisode's Watermark): it comes
 * in with the first question, stays through the levels and bonus rounds, and fades out 0.4 s before the outro (`until`).
 * Top right, level with the counter pill on the left.
 */
export const Watermark: React.FC<{since: number; until: number}> = ({since, until}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const theme = React.useMemo(() => createQuizTheme({variant: 'christmas', canvas: {width, height, fps}}), [width, height, fps]);
  const L = layoutFor(width, height);
  const t = frame / fps;
  const fade = Math.min(1, Math.max(0, (until - t) / 0.4));
  if (t < since || fade <= 0) return null;
  const h = 45;
  const pillH = 84;
  return (
    <div style={{position: 'absolute', zIndex: 50, right: L.hudPad, top: L.hudTop + pillH / 2 - ref(theme.canvas, h) / 2, pointerEvents: 'none', opacity: fade}}>
      <QuizMatrixBadge theme={theme} frame={frame} since={since} height={h} quiz="QUIZ" matrix="MATRIX" />
    </div>
  );
};
