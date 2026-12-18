import React from 'react';
import {getArt} from '../art';
import {RB} from './theme';

export interface TagCardProps {
  art: string;
  size: number;
  x: number;
  y: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotate?: number;
  opacity?: number;
  blur?: number;
}

/** A gift-tag card: cream card, gold dashed inner border, punched eyelet with a twine loop. Centred on (x, y). */
export const TagCard: React.FC<TagCardProps> = ({art, size, x, y, scale = 1, scaleX = 1, scaleY = 1, rotate = 0, opacity = 1, blur = 0}) => {
  const Art = getArt(art);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        opacity,
        transform: `rotate(${rotate}deg) scale(${scale * scaleX}, ${scale * scaleY})`,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        willChange: 'transform',
      }}
    >
      <svg width={size * 0.2} height={size * 0.16} viewBox="0 0 120 96" style={{position: 'absolute', left: size / 2 - size * 0.1, top: -size * 0.12, overflow: 'visible'}}>
        <path d="M60 94 C20 70 20 10 60 8 C100 10 100 70 60 94Z" fill="none" stroke="#e8c27a" strokeWidth="9" strokeLinecap="round" />
        <path d="M60 94 C20 70 20 10 60 8 C100 10 100 70 60 94Z" fill="none" stroke={RB.cranberry} strokeWidth="4" strokeDasharray="10 8" strokeLinecap="round" />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: size * 0.105,
          background: 'linear-gradient(160deg, #fffaf0 0%, #f7e6c2 100%)',
          boxShadow: '0 34px 70px rgba(0,0,0,0.42), 0 6px 14px rgba(0,0,0,0.25), inset 0 0 0 5px rgba(232,190,100,0.95)',
        }}
      />
      <div style={{position: 'absolute', inset: size * 0.035, borderRadius: size * 0.08, border: `${Math.max(2, size * 0.007)}px dashed rgba(200,148,43,0.5)`}} />
      <div
        style={{
          position: 'absolute',
          left: size / 2 - size * 0.032,
          top: size * 0.04,
          width: size * 0.064,
          height: size * 0.064,
          borderRadius: '50%',
          background: '#0f3a2e',
          boxShadow: `0 0 0 ${size * 0.012}px #e8be64, inset 0 3px 6px rgba(0,0,0,0.5)`,
        }}
      />
      <div style={{position: 'absolute', left: size * 0.14, top: size * 0.15, width: size * 0.72, height: size * 0.72}}>
        <Art size="100%" />
      </div>
    </div>
  );
};
