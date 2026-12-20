import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';

/**
 * YouTube thumbnail for "Christmas Would You Rather" (iOS edition), 1280 x 720 reference units, rendered as a still.
 * Same channel look as src/christmas/Thumbnail.tsx (navy, cyan frame, Anton, cyan accent word), tuned for click-through:
 * a split screen with two opposite worlds (hot cocoa vs eggnog, question 3), a cyan "OR" badge,
 * the two choices written large under their pictures, and a three-word heading with the question mark on the cyan word.
 */
export const WYR_THUMB = {width: 1280, height: 720} as const;

export interface WyrThumbProps {
  /** shift: horizontal px nudge of the picture inside its half, so the subject sits clear of the diagonal. */
  left: {image: string; label: string; color: string; shift: number};
  right: {image: string; label: string; color: string; shift: number};
}

export const WYR_THUMB_DEFAULTS: WyrThumbProps = {
  left: {image: 'wyr/q3_a.png', label: 'HOT COCOA', color: '#C42846', shift: -300},
  right: {image: 'wyr/q3_b.png', label: 'EGGNOG', color: '#16915F', shift: 340},
};

const CYAN = '#2BDCFF';
const FONT = 'AntonThumb, Anton, Impact, "Arial Narrow", sans-serif';
const CUT = 70; // horizontal offset of the diagonal split, in px

const useAnton = (): void => {
  const [handle] = React.useState(() => delayRender('Anton'));
  React.useEffect(() => {
    const face = new FontFace('AntonThumb', `url(${staticFile('fonts/Anton-Regular.woff2')}) format('woff2')`);
    face
      .load()
      .then((f) => {
        (document.fonts as unknown as {add(face: FontFace): void}).add(f);
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);
};

const stroke = (px: number): React.CSSProperties => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill'});

export const Label: React.FC<{text: string; color: string; side: 'left' | 'right'}> = ({text, color, side}) => (
  <div
    style={{
      position: 'absolute',
      bottom: 26,
      [side]: 30,
      background: color,
      color: '#fff',
      fontSize: 60,
      letterSpacing: '0.03em',
      padding: '6px 28px 2px',
      borderRadius: 16,
      border: '6px solid #000',
      boxShadow: '0 8px 0 rgba(0,0,0,0.45)',
      transform: `rotate(${side === 'left' ? -2 : 2}deg)`,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

export const WyrThumbnail: React.FC<Partial<WyrThumbProps>> = (props) => {
  useAnton();
  const p = {...WYR_THUMB_DEFAULTS, ...props};
  const mid = 640;
  return (
    <AbsoluteFill style={{background: '#050A18', fontFamily: FONT, overflow: 'hidden'}}>
      {/* two pictures split by a diagonal */}
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${mid + CUT}px 0, ${mid - CUT}px 100%, 0 100%)`}}>
        <Img src={staticFile(p.left.image)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', transform: `translate(${p.left.shift}px, 20px)`}} />
      </div>
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${mid + CUT}px 0, 100% 0, 100% 100%, ${mid - CUT}px 100%)`}}>
        <Img src={staticFile(p.right.image)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', transform: `translate(${p.right.shift}px, 20px)`}} />
      </div>
      {/* cyan divider */}
      <svg width={1280} height={720} style={{position: 'absolute', inset: 0}}>
        <line x1={mid + CUT} y1={-4} x2={mid - CUT} y2={724} stroke="#000" strokeWidth={26} />
        <line x1={mid + CUT} y1={-4} x2={mid - CUT} y2={724} stroke={CYAN} strokeWidth={14} />
      </svg>
      {/* top shade so the heading always reads */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(180deg, rgba(3,8,24,0.88), rgba(3,8,24,0))'}} />

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 14,
          textAlign: 'center',
          fontSize: 158,
          lineHeight: 1.08,
          letterSpacing: '0.012em',
          whiteSpace: 'nowrap',
          ...stroke(14),
          textShadow: '0 8px 0 rgba(0,0,0,0.45), 0 0 26px rgba(0,0,0,0.8)',
        }}
      >
        <span style={{color: '#fff'}}>WOULD YOU </span>
        <span style={{color: CYAN}}>RATHER?</span>
      </div>


      <Label text={p.left.label} color={p.left.color} side="left" />
      <Label text={p.right.label} color={p.right.color} side="right" />

      {/* OR badge */}
      <div
        style={{
          position: 'absolute',
          left: mid - 78,
          top: 392 - 78,
          width: 156,
          height: 156,
          borderRadius: '50%',
          background: CYAN,
          border: '9px solid #000',
          boxShadow: '0 10px 0 rgba(0,0,0,0.45), 0 0 40px rgba(43,220,255,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#04121E',
          fontSize: 86,
          paddingTop: 8,
        }}
      >
        OR
      </div>

      <div style={{position: 'absolute', inset: 0, border: `9px solid ${CYAN}`, boxShadow: 'inset 0 0 0 3px rgba(0,0,0,0.55), inset 0 0 40px rgba(43,220,255,0.28)'}} />
    </AbsoluteFill>
  );
};
