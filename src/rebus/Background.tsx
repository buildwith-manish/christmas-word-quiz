import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {idleDrift} from '../kit/motion';
import {RB} from './theme';
import {mulberry32} from './motion';

const BOKEH = (() => {
  const r = mulberry32(77);
  const cols = ['255,214,120', '255,214,120', '232,86,112', '255,241,214', '120,200,160'];
  return Array.from({length: 16}, (_, i) => ({
    x: r(),
    y: r(),
    size: 90 + r() * 230,
    alpha: 0.1 + r() * 0.16,
    col: cols[i % cols.length],
    drift: 12 + r() * 22,
    phase: r() * 6.28,
    period: 14 + r() * 16,
  }));
})();

/** Deep midnight green to velvet red, with slow soft bokeh lights. Pure function of time. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const angle = 152 + idleDrift(t, 40) * 7;
  const k = Math.max(width, height) / 1920;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: `linear-gradient(${angle}deg, ${RB.night} 0%, ${RB.green} 38%, ${RB.velvet} 100%)`}}>
      {BOKEH.map((b, i) => {
        const dy = Math.sin(t / b.period * 6.28 + b.phase) * b.drift * 2;
        const dx = Math.cos(t / (b.period * 1.3) * 6.28 + b.phase) * b.drift;
        const s = b.size * k * 1.4;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x * width - s / 2 + dx,
              top: b.y * height - s / 2 + dy,
              width: s,
              height: s,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(${b.col},${b.alpha}) 0%, rgba(${b.col},${b.alpha * 0.55}) 45%, rgba(${b.col},0) 72%)`,
            }}
          />
        );
      })}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.42) 100%)'}} />
    </div>
  );
};
