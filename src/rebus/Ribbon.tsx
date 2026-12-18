import React from 'react';
import type {Layout} from './layout';

/**
 * The gold ribbon that runs behind the two cards. `draw` (0..1) grows it out from the centre;
 * `t` drives a slow sheen that travels along it.
 */
export const Ribbon: React.FC<{layout: Layout; draw: number; t: number; opacity?: number}> = ({layout, draw, t, opacity = 1}) => {
  const {portrait, knot, w, h} = layout;
  const thick = portrait ? 46 : 56;
  const length = portrait ? h : w;
  const sheen = ((t * 220) % (length + 400)) - 200;
  const band: React.CSSProperties = portrait
    ? {left: knot.x - thick / 2, top: 0, width: thick, height: h, transform: `scaleY(${draw})`}
    : {left: 0, top: knot.y - thick / 2, width: w, height: thick, transform: `scaleX(${draw})`};
  const axis = portrait ? '90deg' : '0deg';
  const edge = portrait ? 'to right' : 'to bottom';
  return (
    <div
      style={{
        position: 'absolute',
        ...band,
        opacity,
        background: `linear-gradient(${edge}, #fbe39a 0%, #e9b64c 42%, #c8942b 100%)`,
        boxShadow: '0 10px 30px rgba(0,0,0,0.35), inset 0 0 0 2px rgba(255,244,200,0.35)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: portrait ? '0 9px' : '9px 0',
          backgroundImage: `repeating-linear-gradient(${portrait ? '0deg' : '90deg'}, rgba(120,76,10,0.55) 0 10px, rgba(0,0,0,0) 10px 20px)`,
          maskImage: `linear-gradient(${edge}, #000 0 2px, transparent 2px calc(100% - 2px), #000 calc(100% - 2px))`,
          WebkitMaskImage: `linear-gradient(${edge}, #000 0 2px, transparent 2px calc(100% - 2px), #000 calc(100% - 2px))`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          [portrait ? 'top' : 'left']: sheen,
          [portrait ? 'height' : 'width']: 180,
          [portrait ? 'width' : 'height']: '100%',
          background: `linear-gradient(${portrait ? '180deg' : axis === '0deg' ? '90deg' : '90deg'}, rgba(255,255,255,0) 0%, rgba(255,250,225,0.55) 50%, rgba(255,255,255,0) 100%)`,
        }}
      />
    </div>
  );
};
