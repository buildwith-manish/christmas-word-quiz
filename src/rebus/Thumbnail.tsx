import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';

/**
 * YouTube thumbnail for "Two Pictures, One Christmas Word", 1280 x 720 reference units, rendered as a still
 * (README, "Thumbnail"). Same channel look as src/christmas/Thumbnail.tsx (navy, cyan frame, Anton, white outlined
 * stickers, cyan "+"), tuned for click-through: the heading "GUESS CHRISTMAS WORD" with one cyan word and nothing else to read: just the funniest clue pair
 * (Q31: Santa hat + paw = Santa Paws), as large as possible, with the answer left out.
 */
export const REBUS_THUMB = {width: 1280, height: 720} as const;

export interface RebusThumbProps {
  clueA: string;
  clueB: string;
}

export const REBUS_THUMB_DEFAULTS: RebusThumbProps = {
  clueA: 'christmas/thumb/h31_a_sticker.png',
  clueB: 'christmas/thumb/h31_b_sticker.png',
};

const CYAN = '#2BDCFF';
const FONT = 'AntonThumb, Anton, Impact, "Arial Narrow", sans-serif';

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

const Clue: React.FC<{src: string; tilt: number}> = ({src, tilt}) => (
  <Img
    src={staticFile(src)}
    style={{width: 520, height: 500, objectFit: 'contain', transform: `rotate(${tilt}deg)`, filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.6)) drop-shadow(0 16px 20px rgba(0,0,0,0.6))'}}
  />
);

export const RebusThumbnail: React.FC<Partial<RebusThumbProps>> = (props) => {
  useAnton();
  const p = {...REBUS_THUMB_DEFAULTS, ...props};
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 62% 70% at 50% 60%, #1F4C92 0%, #0F2A57 38%, #070F24 78%, #050A18 100%)', fontFamily: FONT, overflow: 'hidden'}}>
      {/* heading */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 20,
          textAlign: 'center',
          fontSize: 116,
          lineHeight: 1.08,
          letterSpacing: '0.012em',
          whiteSpace: 'nowrap',
          textTransform: 'uppercase',
          ...stroke(14),
          textShadow: '0 8px 0 rgba(0,0,0,0.45), 0 0 26px rgba(0,0,0,0.8)',
        }}
      >
        <span style={{color: '#fff'}}>GUESS CHRISTMAS </span>
        <span style={{color: CYAN}}>WORD</span>
      </div>

      {/* clue pair */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4}}>
        <Clue src={p.clueA} tilt={-3} />
        <svg width={110} height={110} viewBox="0 0 92 92" style={{margin: '0 -2px', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.6))'}}>
          <path d="M34 6h24v28h28v24H58v28H34V58H6V34h28z" fill={CYAN} stroke="#000" strokeWidth={7} strokeLinejoin="round" paintOrder="stroke" />
          <path d="M34 6h24v28h28v24H58v28H34V58H6V34h28z" fill={CYAN} />
        </svg>
        <Clue src={p.clueB} tilt={3} />
      </div>

      <div style={{position: 'absolute', inset: 0, border: `9px solid ${CYAN}`, boxShadow: 'inset 0 0 0 3px rgba(0,0,0,0.55), inset 0 0 40px rgba(43,220,255,0.28)'}} />
    </AbsoluteFill>
  );
};
