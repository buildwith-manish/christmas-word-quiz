import React from 'react';
import {glassPanel, type QuizTheme} from '../../theme';
import {clamp01, mix, px, spring, useSeconds} from './common';
import {ClueImage} from './ClueImage';

export interface GlassTileProps {
  theme: QuizTheme;
  /** Clue image URL. Omit for an empty glass tile. */
  src?: string;
  /** Tile colour: glow, light zone and pulse (a level or side colour from the theme). Omit for white. */
  tone?: string;
  /** Tile edge, reference units. */
  size: number;
  t?: number;
  /** Second the tile springs in (scale, rise, fade). Omit: it is simply there. */
  enterAt?: number;
  /** Second the tile glides up and shrinks slightly. */
  glideAt?: number;
  /** Second of one soft pulse. */
  pulseAt?: number;
  /** Backdrop blur on this tile. Blur costs: keep at most two blurred tiles on screen. */
  frosted?: boolean;
  /** Draw this tile's light zone behind it. */
  light?: boolean;
  /** Soft contact shadow and faint reflection under the clue image. */
  depth?: boolean;
  /** Extra style on the image box only (a blur or mask for a bonus round). */
  imageStyle?: React.CSSProperties;
}

/** Fractions of the tile edge. */
export const GLASS_TILE = {
  imageBox: 0.75,
  radius: 0.27,
  enterFromScale: 0.86,
  enterRise: 0.06,
  fadeAt: 0.5,
  glideRise: 0.1,
  glideScale: 0.92,
  pulseSec: 16 / 30,
  pulseScale: 0.035,
  pulseGlow: 0.2,
  floorAt: 0.8,
  shadow: {width: 0.44, height: 0.065, alpha: 0.42},
  reflection: {opacity: 0.1, fadeEnd: 0.85},
} as const;

/** Enter, glide and pulse of a tile at second `t`. Exported so a screen reads the same numbers. */
export const glassTileState = (theme: QuizTheme, t: number, enterAt?: number, glideAt?: number, pulseAt?: number) => {
  const G = GLASS_TILE;
  const enter = enterAt === undefined ? 1 : spring(theme, t, enterAt, 'SMOOTH', 0.1);
  const glide = glideAt === undefined ? 0 : spring(theme, t, glideAt, 'SMOOTH');
  const pulseT = pulseAt === undefined ? 0 : clamp01((t - pulseAt) / G.pulseSec);
  const bump = pulseAt === undefined ? 0 : Math.sin(Math.PI * pulseT) ** 2;
  return {
    enter,
    glide,
    bump,
    opacity: enterAt === undefined ? 1 : clamp01(enter / G.fadeAt),
    dy: (1 - enter) * G.enterRise - glide * G.glideRise,
    scale: (G.enterFromScale + (1 - G.enterFromScale) * enter) * (1 - (1 - G.glideScale) * glide) * (1 + G.pulseScale * bump),
  };
};

/** Frosted glass tile holding one clue image (christmas GlassTile). Colours, sizes and times all come from props and the theme. */
export const GlassTile: React.FC<GlassTileProps> = ({theme, src, tone, size, t: tProp, enterAt, glideAt, pulseAt, frosted = true, light = true, depth = true, imageStyle}) => {
  const t = useSeconds(theme, tProp);
  const G = GLASS_TILE;
  const s = glassTileState(theme, t, enterAt, glideAt, pulseAt);
  const glow = tone ?? theme.quiz.color.text.primary;
  const edge = px(theme, size);
  const radius = size * G.radius;
  const base = glassPanel(theme, radius, {depth: 1.4});
  const {backdropFilter, WebkitBackdropFilter, ...flat} = base as React.CSSProperties & {WebkitBackdropFilter?: string};
  const glass: React.CSSProperties = frosted ? base : flat;
  void backdropFilter;
  void WebkitBackdropFilter;
  const box = G.imageBox;
  const boxPx = edge * box;
  const floor = G.floorAt * edge;
  const imgTop = ((1 - box) / 2) * edge;
  const reflFade = `linear-gradient(180deg, black 0%, transparent ${G.reflection.fadeEnd * 100}%)`;
  const zoneW = edge * 1.95;
  const zoneH = edge * 1.6;

  return (
    <div style={{position: 'relative', width: edge, height: edge, transform: `translateY(${s.dy * edge}px) scale(${s.scale})`, transformOrigin: '50% 50%', ...(s.opacity < 1 ? {opacity: s.opacity} : {})}}>
      {light && tone ? <div style={{position: 'absolute', left: edge / 2 - zoneW / 2, top: edge / 2 - zoneH / 2, width: zoneW, height: zoneH, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${mix(tone, 22 * (1 + G.pulseGlow * s.bump) / 100, 'transparent')}, transparent 70%)`, pointerEvents: 'none'}} /> : null}
      <div style={{position: 'absolute', inset: 0, ...glass, ...(s.bump > 0.001 ? {boxShadow: `${glass.boxShadow}, 0 0 ${edge * 0.22}px ${mix(glow, G.pulseGlow * s.bump, 'transparent')}`} : {})}}>
        {/* soft top light, inside the rounded edge */}
        <div style={{position: 'absolute', inset: 0, borderRadius: 'inherit', background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 38%)', pointerEvents: 'none'}} />
        {src && depth ? (
          <>
            <div style={{position: 'absolute', left: 0, right: 0, top: floor, height: edge - floor, overflow: 'hidden', opacity: G.reflection.opacity, WebkitMaskImage: reflFade, maskImage: reflFade, pointerEvents: 'none'}}>
              <div style={{...imageStyle, position: 'absolute', left: `${((1 - box) / 2) * 100}%`, width: `${box * 100}%`, height: boxPx, top: floor - (imgTop + boxPx), transform: 'scaleY(-1)'}}>
                <ClueImage theme={theme} src={src} />
              </div>
            </div>
            <div style={{position: 'absolute', left: (edge - G.shadow.width * edge) / 2, top: floor - (G.shadow.height * edge) / 2, width: G.shadow.width * edge, height: G.shadow.height * edge, borderRadius: '50%', background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,${G.shadow.alpha}) 0%, rgba(0,0,0,${G.shadow.alpha / 2}) 45%, rgba(0,0,0,0) 72%)`, pointerEvents: 'none'}} />
          </>
        ) : null}
        {src ? (
          <div style={{position: 'absolute', left: `${((1 - box) / 2) * 100}%`, top: `${((1 - box) / 2) * 100}%`, width: `${box * 100}%`, height: `${box * 100}%`, ...imageStyle}}>
            <ClueImage theme={theme} src={src} />
          </div>
        ) : null}
      </div>
    </div>
  );
};
