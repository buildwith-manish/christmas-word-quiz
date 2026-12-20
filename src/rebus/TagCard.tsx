import React from 'react';
import {Img, staticFile} from 'remotion';
import {getArt} from '../art';
import {Sparkle} from './Sparkle';
import {DISPLAY, RB} from './theme';

export interface TagCardProps {
  art: string;
  /** A real picture (relative to public/) drawn instead of the SVG `art`. */
  image?: string;
  size: number;
  x: number;
  y: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotate?: number;
  opacity?: number;
  blur?: number;
  /** 'mystery' shows a big gold "?" instead of the art (bonus round 2). */
  variant?: 'art' | 'mystery';
  /** 0..1 turns a mystery tag over in 3D to show `art` on its back. Leave undefined for an ordinary flat tag. */
  flip?: number;
}

/** One face of the tag: twine loop, cream card, gold dashed border, punched eyelet, and the picture (or the "?"). */
const TagFace: React.FC<{art: string; image?: string; size: number; mystery: boolean}> = ({art, image, size, mystery}) => {
  const Art = getArt(art);
  return (
    <>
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
      <div style={{position: 'absolute', left: size * 0.14, top: size * 0.15, width: size * 0.72, height: size * 0.72, display: mystery ? 'flex' : undefined, alignItems: 'center', justifyContent: 'center'}}>
        {mystery ? (
          <>
            <span
              style={{
                fontFamily: DISPLAY,
                fontWeight: 700,
                fontSize: size * 0.7,
                lineHeight: 1,
                backgroundImage: 'linear-gradient(180deg, #f8cf63 0%, #dca631 52%, #a06f16 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: `drop-shadow(0 ${size * 0.014}px 0 rgba(120,76,10,0.4))`,
              }}
            >
              ?
            </span>
            {[[-0.27, -0.27, 0.07], [0.3, -0.12, 0.05], [0.24, 0.3, 0.06]].map(([sx, sy, s], i) => (
              <svg key={i} width={size * s * 2} height={size * s * 2} viewBox={`${-size * s} ${-size * s} ${size * s * 2} ${size * s * 2}`} style={{position: 'absolute', left: size * 0.36 + sx * size - size * s, top: size * 0.36 + sy * size - size * s}}>
                <Sparkle s={size * s} color="#e6b441" />
              </svg>
            ))}
          </>
        ) : image ? (
          <Img src={staticFile(image)} style={{width: '100%', height: '100%', objectFit: 'contain', display: 'block'}} />
        ) : (
          <Art size="100%" />
        )}
      </div>
    </>
  );
};

/**
 * A gift-tag card: cream card, gold dashed inner border, punched eyelet with a twine loop. Centred on (x, y).
 * With `flip` set it becomes a two-sided tag: the "?" front turns over to the picture on its back.
 */
export const TagCard: React.FC<TagCardProps> = ({art, image, size, x, y, scale = 1, scaleX = 1, scaleY = 1, rotate = 0, opacity = 1, blur = 0, variant = 'art', flip}) => {
  const frame: React.CSSProperties = {
    position: 'absolute',
    left: x - size / 2,
    top: y - size / 2,
    width: size,
    height: size,
    opacity,
    transform: `rotate(${rotate}deg) scale(${scale * scaleX}, ${scale * scaleY})`,
    filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
    willChange: 'transform',
  };
  if (flip === undefined) {
    return (
      <div style={frame}>
        <TagFace art={art} image={image} size={size} mystery={variant === 'mystery'} />
      </div>
    );
  }
  return (
    <div style={{...frame, perspective: size * 3}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip * 180}deg)`}}>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
          <TagFace art={art} size={size} mystery />
        </div>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
          <TagFace art={art} image={image} size={size} mystery={false} />
        </div>
      </div>
    </div>
  );
};
