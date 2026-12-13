import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';

/**
 * The video's YouTube thumbnail, 1280 x 720 reference units, rendered as a still (README, "Thumbnail").
 * Same look as the channel's earlier thumbnail: navy gradient, cyan frame, condensed heading with one cyan word,
 * two big sticker-outlined clue pictures joined by a cyan "+". Question 6 (Sleigh Bell) is the bait: the most Christmas-looking pair. Pictures only, no emoji.
 */
export const THUMB = {width: 1280, height: 720} as const;

export interface ThumbnailProps {
  /** Heading words; the last one is cyan. */
  heading: string;
  /** Two sticker pictures (public/ paths, made with scripts/make_thumb_stickers.py). */
  clueA: string;
  clueB: string;
}

export const THUMB_DEFAULTS: ThumbnailProps = {
  heading: 'GUESS THE WORD',
  clueA: 'christmas/thumb/r06_a_sticker.png',
  clueB: 'christmas/thumb/r06_b_sticker.png',
};

const CYAN = '#2BDCFF';
const FONT = 'AntonThumb, Anton, Impact, "Arial Narrow", sans-serif';

/** Loads public/fonts/Anton-Regular.woff2 before the first frame is taken. */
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

const Clue: React.FC<{src: string; tilt: number}> = ({src, tilt}) => (
  <Img
    src={staticFile(src)}
    style={{width: 500, height: 500, objectFit: 'contain', transform: `rotate(${tilt}deg)`, filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.55)) drop-shadow(0 16px 20px rgba(0,0,0,0.6))'}}
  />
);

export const Thumbnail: React.FC<Partial<ThumbnailProps>> = (props) => {
  useAnton();
  const p = {...THUMB_DEFAULTS, ...props};
  const words = p.heading.split(' ');
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 62% 70% at 50% 62%, #1F4C92 0%, #0F2A57 38%, #070F24 78%, #050A18 100%)', fontFamily: FONT, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 22,
          textAlign: 'center',
          fontSize: 166,
          lineHeight: 1.08,
          letterSpacing: '0.012em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          WebkitTextStroke: '14px #000',
          paintOrder: 'stroke fill',
          textShadow: '0 8px 0 rgba(0,0,0,0.45), 0 0 26px rgba(0,0,0,0.8)',
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={{color: i === words.length - 1 ? CYAN : '#fff'}}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6}}>
        <Clue src={p.clueA} tilt={-2} />
        <svg width={92} height={92} viewBox="0 0 92 92" style={{margin: '0 -4px', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.6))'}}>
          <path d="M34 6h24v28h28v24H58v28H34V58H6V34h28z" fill={CYAN} stroke="#000" strokeWidth={7} strokeLinejoin="round" paintOrder="stroke" />
          <path d="M34 6h24v28h28v24H58v28H34V58H6V34h28z" fill={CYAN} />
        </svg>
        <Clue src={p.clueB} tilt={2} />
      </div>

      <div style={{position: 'absolute', inset: 0, border: `9px solid ${CYAN}`, boxShadow: 'inset 0 0 0 3px rgba(0,0,0,0.55), inset 0 0 40px rgba(43,220,255,0.28)'}} />
    </AbsoluteFill>
  );
};
