import React from 'react';
import {Img, getStaticFiles, staticFile} from 'remotion';
import {SPRING, iosEase, iosSpring} from '../../../kit/motion';
import {ref, textStyle, type QuizTheme} from '../../theme';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const isUrl = (src: string): boolean => /^(https?:|data:|\/)/.test(src);

/** A path inside public/ becomes a static file URL; a full URL or an absolute path is used as it is. */
export const resolveSrc = (src: string): string => (isUrl(src) ? src : staticFile(src));

/** False until the file is in public/, so a missing answer picture shows the placeholder instead of failing the render. */
const exists = (src: string): boolean => isUrl(src) || (getStaticFiles() ?? []).some((f) => f.name === src);

/** Timing and layout of the picture reveal. Seconds are measured from the start of the reveal phase. */
export const PICTURE_REVEAL = {
  /** The clue pictures swell a little, then lean in and merge. */
  anticipateSec: 0.16,
  mergeFrom: 0.12,
  mergeSec: 0.4,
  /** The gold flash where the pictures meet; the landscape card grows out of it. */
  flashAt: 0.46,
  /** Extra hold before the timer bar morphs into the word. Short, so the bar is gone and the word is in as the card lands instead of sitting under it. */
  morphDelaySec: 0.32,
  /** The answer card, reference units on the 1280 x 720 frame. */
  card: {w: 780, aspect: 3 / 2, cy: 330},
  clueCy: 355,
  clueGap: 130,
} as const;

/** Everything the picture reveal animates, as numbers, for `r` seconds after the reveal starts. Pure. */
export const pictureReveal = (r: number) => {
  const R = PICTURE_REVEAL;
  const antic = iosEase(clamp01(r / R.anticipateSec));
  const merge = iosEase(clamp01((r - R.mergeFrom) / R.mergeSec));
  return {
    /** The "+" between the clues, 1 to 0. */
    plus: 1 - clamp01(r / 0.14),
    scale: (1 + 0.06 * antic) * (1 - 0.3 * merge),
    /** Fraction of the starting distance from the centre that is left. */
    spread: 1 - 0.92 * merge,
    merge,
    imageOpacity: 1 - clamp01((r - 0.4) / 0.2),
    flash: Math.exp(-Math.pow((r - R.flashAt) / 0.16, 2)),
    ring: clamp01((r - R.flashAt) / 0.85),
    card: iosSpring(r - R.flashAt, SPRING.GENTLE, {bounce: 0.1}),
    cardOpacity: clamp01((r - R.flashAt) / 0.16),
    /** Slow zoom-out of the picture inside the card. */
    zoom: 1.14 - 0.14 * iosEase(clamp01((r - R.flashAt) / 2.4)),
    /** 0..1 progress of the light glint across the card. */
    glint: clamp01((r - 1.0) / 0.9),
  };
};

const Placeholder: React.FC<{theme: QuizTheme; path?: string}> = ({theme, path}) => {
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0B1A3A 0%, #14395A 62%, #1B5266 100%)'}}>
      <svg width="100%" height="100%" viewBox="0 0 540 360" preserveAspectRatio="none" style={{position: 'absolute', inset: 0}}>
        <circle cx="440" cy="76" r="34" fill="#FFF4CF" />
        <circle cx="440" cy="76" r="62" fill="#FFF4CF" opacity="0.14" />
        {[[60, 50], [130, 110], [210, 40], [300, 90], [360, 34], [500, 170], [36, 170]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#FFFFFF" opacity="0.8" />
        ))}
        <path d="M0 268 C 110 214, 230 252, 330 276 C 420 297, 480 252, 540 238 L 540 360 L 0 360 Z" fill="#B9D3EA" />
        <path d="M0 316 C 130 270, 260 330, 380 314 C 460 303, 500 296, 540 306 L 540 360 L 0 360 Z" fill="#EEF6FF" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: px(140), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: px(8)}}>
        <span style={{...textStyle(theme, 'caption'), fontSize: px(24), letterSpacing: 0, textTransform: 'none', color: '#FFFFFF'}}>Answer picture goes here</span>
        {path ? <span style={{...textStyle(theme, 'caption'), fontSize: px(15), letterSpacing: 0, textTransform: 'none', color: 'rgba(255,255,255,0.7)'}}>public/{path}</span> : null}
      </div>
    </div>
  );
};

export interface PictureRevealProps {
  theme: QuizTheme;
  /** Scene clock, seconds. */
  t: number;
  /** Second the reveal starts. */
  joinAt: number;
  /** Clue pictures, in order. */
  srcs: readonly string[];
  /** Glow colour of each clue. */
  tones: readonly string[];
  /** The answer picture. Until the file exists a placeholder card is drawn. */
  answerSrc?: string;
  /** Second the first clue springs in; the others follow `stepSec` apart. */
  enterAt: number;
  stepSec: number;
}

/** Clue pictures float in, merge in a flash, and a landscape answer card grows out of the light. */
export const PictureReveal: React.FC<PictureRevealProps> = ({theme, t, joinAt, srcs, tones, answerSrc, enterAt, stepSec}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const R = PICTURE_REVEAL;
  const s = pictureReveal(t - joinAt);
  const {gold} = theme.quiz.color;
  const n = srcs.length;
  /* 5% smaller than the original 410 / 310 / 240 */
  const size = (n <= 2 ? 410 : n === 3 ? 310 : 240) * 0.95 * (n <= 2 ? 1.14 : 1); // x1.14: the clue pictures are normalized to equal looks (scripts/normalize_clues.py), which made the compact ones smaller
  const gap = n <= 2 ? R.clueGap : 48;
  const cardW = R.card.w;
  const cardH = cardW / R.card.aspect;
  const grow = 0.2 + 0.8 * s.card;

  /** A box of w x h reference units centred on (cx, cy). */
  const box = (cx: number, cy: number, w: number, h: number): React.CSSProperties => ({position: 'absolute', left: px(cx - w / 2), top: px(cy - h / 2), width: px(w), height: px(h)});

  return (
    <>
      {s.imageOpacity > 0
        ? srcs.map((src, i) => {
            const slot = i - (n - 1) / 2;
            const dir = Math.sign(slot);
            const enter = iosSpring(t - (enterAt + i * stepSec), SPRING.SNAPPY, {bounce: 0.28});
            const idle = clamp01(enter) * (1 - s.merge);
            const bob = Math.sin(t * 1.5 + i * 2.1) * 6 * idle;
            const rotate = (1 - enter) * dir * 14 + Math.sin(t * 0.9 + i) * 1.6 * idle - dir * 12 * s.merge;
            const cx = 640 + slot * (size + gap) * s.spread;
            const blur = Math.sin(Math.PI * s.merge) * 3 + Math.max(0, 1 - enter * 1.2) * 8;
            return (
              <React.Fragment key={src}>
                <div style={{...box(cx, R.clueCy + size / 2 + 8, size * 0.66, 30), borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.42), transparent)', opacity: clamp01(enter) * s.imageOpacity, transform: `scale(${1 - bob / 60})`}} />
                <div style={{...box(cx, R.clueCy, size * 1.4, size * 1.4), background: `radial-gradient(closest-side, ${tones[i]}55, transparent)`, opacity: clamp01(enter) * s.imageOpacity}} />
                <Img
                  src={resolveSrc(src)}
                  style={{
                    ...box(cx, R.clueCy, size, size),
                    objectFit: 'contain',
                    opacity: clamp01(enter * 1.6) * s.imageOpacity,
                    transform: `translateY(${px((1 - enter) * -90 + bob)}px) rotate(${rotate}deg) scale(${(0.6 + 0.4 * enter) * s.scale})`,
                    filter: blur > 0.1 ? `blur(${px(blur)}px)` : undefined,
                  }}
                />
              </React.Fragment>
            );
          })
        : null}

      {n === 2 && s.plus > 0 ? (
        <div style={{...box(640, R.clueCy, 100, 100), display: 'flex', alignItems: 'center', justifyContent: 'center', ...textStyle(theme, 'title'), fontSize: px(96), color: gold, opacity: s.plus * clamp01(iosSpring(t - (enterAt + stepSec / 2), SPRING.SNAPPY))}}>+</div>
      ) : null}

      <div style={{...box(640, R.clueCy, 620, 620), background: `radial-gradient(closest-side, #FFFFFFEE, ${gold}88 34%, transparent)`, opacity: s.flash, transform: `scale(${0.4 + 0.6 * s.flash})`}} />
      {s.ring > 0 && s.ring < 1 ? (
        <div style={{...box(640, R.card.cy, 120 + 720 * iosEase(s.ring), 120 + 720 * iosEase(s.ring)), boxSizing: 'border-box', borderRadius: '50%', border: `${px(5 * (1 - s.ring))}px solid ${gold}`, opacity: 0.8 * (1 - s.ring)}} />
      ) : null}

      {s.cardOpacity > 0 ? (
        <div
          style={{
            ...box(640, R.card.cy, cardW, cardH),
            borderRadius: px(30),
            overflow: 'hidden',
            opacity: s.cardOpacity,
            transform: `translateY(${px((R.clueCy - R.card.cy) * (1 - s.card))}px) scale(${grow})`,
            boxShadow: `0 ${px(24)}px ${px(60)}px rgba(0,0,0,0.45), 0 0 ${px(56)}px ${gold}66`,
          }}
        >
          <div style={{position: 'absolute', inset: 0, transform: `scale(${s.zoom})`}}>
            {answerSrc && exists(answerSrc) ? <Img src={resolveSrc(answerSrc)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Placeholder theme={theme} path={answerSrc} />}
          </div>
          {s.glint > 0 && s.glint < 1 ? (
            <div style={{position: 'absolute', top: '-20%', bottom: '-20%', width: '28%', left: `${-40 + 170 * s.glint}%`, transform: 'skewX(-18deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.38), transparent)'}} />
          ) : null}
          <div style={{position: 'absolute', inset: 0, background: '#FFF6DC', opacity: 0.9 * (1 - clamp01((t - joinAt - R.flashAt) / 0.4))}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: px(30), boxShadow: `inset 0 0 0 ${px(3)}px ${gold}`}} />
        </div>
      ) : null}
    </>
  );
};
