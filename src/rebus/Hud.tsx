import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Ornament} from './Ornament';
import {layoutFor} from './layout';
import {textSpring} from './motion';
import {RB, UI} from './theme';
import {segmentIndexAt, type LevelDef, type Segment} from './timeline';
import {BONUS_COUNT} from '../data/bonus';
import {REBUS} from '../data/rebus';
import {BONUS_CARD_SEC} from './bonus/clock';

const TOTAL_Q = REBUS.length;

/** Level of the nearest question at or before segment `i`. A bonus round borrows the level of the question it follows. */
const levelAt = (segs: readonly Segment[], i: number): LevelDef | undefined => {
  for (let k = i; k >= 0; k--) {
    const s = segs[k];
    if (s.kind === 'question') return s.level;
  }
  return undefined;
};

/**
 * Persistent top bar: one pill at the top left with the level's ornament (the bauble changes with the level) and the "7 / 45" count. No level name, no progress ring.
 * Lives at the root so it carries across questions instead of re-entering every time.
 * During a bonus round the counter reads "Bonus 2 / 5" and the bar comes in after the ribbon card; it leaves with the round.
 */
export const Hud: React.FC<{segments: readonly Segment[]}> = ({segments}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const L = layoutFor(width, height);
  const segs = segments;
  const i = segmentIndexAt(frame / fps, segs);
  const seg = segs[i];
  if (seg.kind !== 'question' && seg.kind !== 'bonus') return null;
  const level = levelAt(segs, i);
  if (!level) return null;
  const isBonus = seg.kind === 'bonus';
  // A bonus segment starts with its ribbon card, so the bar's clock starts when the round does.
  const lead = isBonus ? BONUS_CARD_SEC : 0;
  const t = frame / fps - seg.from - lead;
  const prev = segs[i - 1];
  const next = segs[i + 1];
  const vIn = !isBonus && prev && prev.kind === 'question' ? 1 : textSpring(t, 0.05, 0.5);
  const vOut = next && next.kind === 'question' ? 0 : textSpring(t, seg.dur - lead - 0.8, 0.5);
  const vis = vIn * (1 - vOut);
  const id = seg.kind === 'bonus' ? seg.bonus.id : seg.q.id;
  const total = isBonus ? BONUS_COUNT : TOTAL_Q;
  const numP = textSpring(t, 0.12, 0.45);
  const k = L.portrait ? 0.92 : 1;
  const pill: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    height: 84 * k,
    padding: `0 ${28 * k}px 0 ${18 * k}px`,
    borderRadius: 42 * k,
    background: 'rgba(7,31,25,0.62)',
    boxShadow: 'inset 0 0 0 2px rgba(242,195,90,0.55), 0 14px 34px rgba(0,0,0,0.3)',
    backdropFilter: 'blur(14px)',
    fontFamily: UI,
    color: RB.cream,
  };
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, opacity: vis, transform: `translateY(${(1 - vis) * -22}px)`}}>
      <div style={{position: 'absolute', left: L.hudPad, top: L.hudTop, ...pill, paddingLeft: 18 * k}}>
        <Ornament kind={level.ornament} size={44 * k} />
        <span style={{fontWeight: 600, fontSize: 38 * k, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.01em'}}>
          {isBonus ? <span style={{color: RB.gold, marginRight: 12 * k}}>Bonus</span> : null}
          <span style={{display: 'inline-block', opacity: numP, transform: `translateY(${(1 - numP) * 14}px)`, filter: numP < 0.99 ? `blur(${(1 - numP) * 6}px)` : undefined}}>{id}</span>
          <span style={{opacity: 0.7}}> / {total}</span>
        </span>
      </div>
    </div>
  );
};
