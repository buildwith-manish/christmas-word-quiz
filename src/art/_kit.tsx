import React from 'react';

/** Shared look for every picture: flat fills, one stroke weight, rounded joins, 200x200 viewBox. */
export const C = {
  line: '#2b1d24',
  cream: '#fff4de',
  snow: '#f3f8ff',
  snowShade: '#cfdcf0',
  red: '#c8344a',
  redDark: '#97253a',
  green: '#2f7d55',
  greenDark: '#1f5a3d',
  gold: '#f0b94a',
  goldDark: '#c98f22',
  brown: '#9a6238',
  brownDark: '#6e4326',
  tan: '#e4b883',
  blue: '#5b8fd6',
  blueLight: '#bcd9f5',
  gray: '#b9c0cc',
  grayDark: '#8a93a3',
  pink: '#f3a6b4',
  purple: '#8a6bc4',
  skin: '#f6cfa8',
  black: '#2b1d24',
  white: '#ffffff',
} as const;

export const S = {
  stroke: C.line,
  strokeWidth: 5,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

export interface ArtProps {
  size?: number | string;
}

/** Wrap an art body in an svg. `id` is used to namespace gradients. */
export const Art: React.FC<ArtProps & {children: React.ReactNode; label?: string}> = ({size = '100%', children, label}) => (
  <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={label} style={{display: 'block', overflow: 'visible'}}>
    {children}
  </svg>
);

/** Six-armed snowflake centred at (x, y) with radius r. */
export const Flake: React.FC<{x: number; y: number; r: number; color?: string; w?: number}> = ({x, y, r, color = C.white, w = 5}) => (
  <g transform={`translate(${x} ${y})`} stroke={C.line} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d={`M0 0 L${r} 0 M${r * 0.5} 0 L${r * 0.78} ${-r * 0.24} M${r * 0.5} 0 L${r * 0.78} ${r * 0.24}`} />
      </g>
    ))}
    <circle r={r * 0.2} fill={color} />
  </g>
);

export const Sparkle: React.FC<{x: number; y: number; r: number; color?: string}> = ({x, y, r, color = C.gold}) => (
  <path
    d={`M${x} ${y - r} Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y} Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r} Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y} Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r}Z`}
    fill={color}
    stroke={C.line}
    strokeWidth={3}
    strokeLinejoin="round"
  />
);

/** Five-point star path centred at (x, y). */
export const starPath = (x: number, y: number, R: number, r = R * 0.5): string => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(x + Math.cos(a) * rad).toFixed(1)} ${(y + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
};
