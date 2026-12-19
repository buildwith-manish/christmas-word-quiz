import React from 'react';
import {RB} from '../theme';

const POINTS = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 50 : 23;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(60 + r * Math.cos(a)).toFixed(2)},${(62 + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
})();

/** Glossy gold star with rounded tips. Used in the title pill and the ribbon card. */
export const BonusStar: React.FC<{size: number; glow?: number}> = ({size, glow = 0}) => (
  <svg viewBox="0 0 120 124" width={size} height={size * (124 / 120)} style={{display: 'block', overflow: 'visible', filter: glow > 0.01 ? `drop-shadow(0 0 ${size * 0.16 * glow}px rgba(255,231,168,${0.8 * glow}))` : undefined}}>
    <defs>
      <linearGradient id="bonus-star-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={RB.goldPale} />
        <stop offset="0.55" stopColor={RB.gold} />
        <stop offset="1" stopColor={RB.goldDeep} />
      </linearGradient>
    </defs>
    <polygon points={POINTS} fill="url(#bonus-star-gold)" stroke="#a8761a" strokeWidth="5" strokeLinejoin="round" />
    <polygon points="60,22 66,48 60,56 54,48" fill="#ffffff" fillOpacity="0.4" />
  </svg>
);
