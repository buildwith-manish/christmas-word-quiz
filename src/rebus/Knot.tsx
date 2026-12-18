import React from 'react';
import {RB} from './theme';

/** Glowing bow knot with a "+" in its centre. `glow` (0..1.2) breathes the halo. */
export const Knot: React.FC<{size: number; glow?: number}> = ({size, glow = 1}) => (
  <svg viewBox="0 0 200 200" width={size * 1.9} height={size * 1.9} style={{display: 'block', overflow: 'visible'}}>
    <defs>
      <radialGradient id="rb-knot-glow">
        <stop offset="0" stopColor="#ffe7a8" stopOpacity={0.75 * glow} />
        <stop offset="0.5" stopColor="#f2c35a" stopOpacity={0.28 * glow} />
        <stop offset="1" stopColor="#f2c35a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="rb-knot-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe7a8" />
        <stop offset="1" stopColor="#c8942b" />
      </linearGradient>
    </defs>
    <circle cx="100" cy="100" r="100" fill="url(#rb-knot-glow)" />
    <g transform="translate(100 100) scale(0.5)" stroke={RB.ink} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-10 40 L-70 150 L-30 138 L-10 170 L18 60Z" fill="url(#rb-knot-gold)" />
      <path d="M10 40 L70 150 L30 138 L10 170 L-18 60Z" fill="#e0a93c" />
      <path d="M-8 -4 Q-110 -86 -122 -12 Q-120 62 -8 22Z" fill="url(#rb-knot-gold)" />
      <path d="M8 -4 Q110 -86 122 -12 Q120 62 8 22Z" fill="url(#rb-knot-gold)" />
      <circle r="58" fill={RB.cranberry} />
      <circle r="58" fill="none" stroke="#ffe7a8" strokeWidth="6" />
      <rect x="-28" y="-7" width="56" height="14" rx="7" fill={RB.cream} stroke="none" />
      <rect x="-7" y="-28" width="14" height="56" rx="7" fill={RB.cream} stroke="none" />
    </g>
  </svg>
);
