import React from 'react';
import {Ornament} from './Ornament';
import {Ribbon} from './Ribbon';
import type {Layout} from './layout';
import {popSpring, spr} from './motion';
import {RB, UI} from './theme';

const ROW = [
  {kind: 'silver', label: 'Medium'},
  {kind: 'gold', label: 'Hard'},
  {kind: 'ruby', label: 'Very Hard'},
] as const;

/** A gold ribbon with the three level ornaments hanging from it. Used by the intro and outro. */
export const OrnamentRow: React.FC<{layout: Layout; y: number; t: number; start: number; size: number; labels?: boolean; opacity?: number}> = ({layout, y, t, start, size, labels = true, opacity = 1}) => {
  const L = {...layout, portrait: false, knot: {x: layout.w / 2, y}};
  const gap = size * 2.1;
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <Ribbon layout={L} draw={spr(t, start, 0.8)} t={t} />
      {ROW.map((o, i) => {
        const p = popSpring(t, start + 0.35 + i * 0.18);
        const x = layout.w / 2 + (i - 1) * gap;
        const sway = Math.sin(t * 1.6 + i) * 2.2 * p;
        return (
          <div key={o.kind} style={{position: 'absolute', left: x - size / 2, top: y + 20, width: size, opacity: Math.min(1, p * 1.4), transform: `scale(${p}) rotate(${sway}deg)`, transformOrigin: '50% 0%', textAlign: 'center'}}>
            <div style={{position: 'absolute', left: size / 2 - 2, top: -20, width: 4, height: 24, background: RB.goldDeep, borderRadius: 2}} />
            <Ornament kind={o.kind} size={size} />
            {labels ? <div style={{marginTop: 14, fontFamily: UI, fontWeight: 600, fontSize: size * 0.24, color: RB.cream, letterSpacing: '0.01em'}}>{o.label}</div> : null}
          </div>
        );
      })}
    </div>
  );
};
