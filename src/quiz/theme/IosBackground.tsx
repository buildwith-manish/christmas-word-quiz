import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {QuizTheme} from './types';

/**
 * Calm backdrop: the level's dark background with two very slow, very faint lights in the accent colour, so frosted
 * glass has something soft to blur (search-history IosBackground). A pure function of the frame; a full loop takes
 * about a minute. Pass `frame` to draw a fixed frame instead of the current one.
 */
export const IosBackground: React.FC<{theme: QuizTheme; accent: string; background?: string; frame?: number}> = ({theme, accent, background, frame}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const {backdrop, color} = theme.quiz;
  const seconds = f / theme.canvas.fps;
  const a = backdrop.loopSeconds.map((s, i) => (seconds / s) * Math.PI * 2 + i * 2.4);
  const light = `color-mix(in srgb, ${accent} ${backdrop.lightPercent}%, transparent)`;
  const size = backdrop.lightSize;
  return (
    <div style={{position: 'absolute', inset: 0, background: background ?? `linear-gradient(180deg, ${color.bgRaised}, ${color.bg})`}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: [
            `radial-gradient(ellipse ${size}% ${size}% at ${70 + 12 * Math.sin(a[0])}% ${28 + 10 * Math.cos(a[0])}%, ${light}, transparent 70%)`,
            `radial-gradient(ellipse ${size}% ${size}% at ${26 + 10 * Math.cos(a[1])}% ${74 + 8 * Math.sin(a[1])}%, ${light}, transparent 70%)`,
          ].join(', '),
        }}
      />
    </div>
  );
};
