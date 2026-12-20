import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {questionById, type BonusOf} from '../../data/bonus';
import {idleDrift} from '../../kit/motion';
import {Knot} from '../Knot';
import {Ribbon} from '../Ribbon';
import {TagCard} from '../TagCard';
import {bump, cardSpring, clamp01, popSpring, spr, textSpring} from '../motion';
import {BonusFrame} from './BonusFrame';
import {CLOCKS, tickPulse} from './clock';
import {bonusLayoutFor} from './layout';
import {CaptionPill, GoldPill} from './ui';

/** Bonus 2. The Ugly Sweater is the answer; one picture is hidden behind a "?" tag and flips over on the reveal. */
export const MissingPicture: React.FC<{def: BonusOf<'missing-picture'>}> = ({def}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const B = bonusLayoutFor(width, height);
  const c = CLOCKS['missing-picture'];
  const q = questionById(def.data.question);
  const {portrait} = B;
  const cx = B.w / 2;
  const card = portrait ? 400 : 460;
  const A = portrait ? {x: cx, y: 700} : {x: cx - 390, y: 555};
  const Bc = portrait ? {x: cx, y: 1270} : {x: cx + 390, y: 555};
  const knot = portrait ? {x: cx, y: 985} : {x: cx, y: 555};
  const knotSize = portrait ? 130 : 150;
  const slide = portrait ? 300 : 360;

  const pA = cardSpring(t, 0.25);
  const pB = cardSpring(t, 0.45);
  const oA = textSpring(t, 0.25, 0.45);
  const oB = textSpring(t, 0.45, 0.45);
  const flip = spr(t, c.reveal, 0.8);
  const lift = bump(t - c.reveal, 0.8);
  const sway = idleDrift(t, 6.5) * 1.1 * (1 - clamp01(flip));
  const scaleA = (0.84 + 0.16 * pA) * (1 + 0.06 * lift);

  const knotIn = popSpring(t, 0.95);
  const knotOut = spr(t, c.reveal - 0.05, 0.45);
  const knotScale = knotIn * (1 - knotOut) * (1 + 0.04 * tickPulse(t, c.playEnd));
  const glow = 0.9 + 0.25 * Math.sin(t * 3.2);
  const ribbonLayout = {...B.base, knot};
  const ribbonOpacity = 1 - 0.45 * clamp01(flip);
  const clipTop = 410;
  const clipH = 1080;

  return (
    <BonusFrame
      type="missing-picture"
      t={t}
      B={B}
      burst={A}
      sfx={[
        {sfx: 'swoosh-soft', at: 0.25, volume: 0.5},
        {sfx: 'swoosh-soft', at: 0.45, volume: 0.5, rate: 1.08},
        {sfx: 'pop', at: 0.95, volume: 0.6},
        {sfx: 'whoosh', at: c.reveal, volume: 0.5},
        {sfx: 'pop', at: c.reveal + 0.6, volume: 0.5, rate: 1.1},
      ]}
    >
      {portrait ? (
        <div style={{position: 'absolute', left: 0, top: clipTop, width: B.w, height: clipH, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: -clipTop, width: B.w, height: B.h}}>
            <Ribbon layout={ribbonLayout} draw={spr(t, 0.35, 0.75)} t={t} opacity={ribbonOpacity} />
          </div>
        </div>
      ) : (
        <Ribbon layout={ribbonLayout} draw={spr(t, 0.35, 0.75)} t={t} opacity={ribbonOpacity} />
      )}
      <TagCard art={q.left.art} image={q.left.image} variant="mystery" flip={flip} size={card} x={A.x - slide * (1 - pA)} y={A.y - 14 * lift} scale={scaleA} rotate={sway - (1 - pA) * 5} opacity={oA} blur={(1 - oA) * 10} />
      <TagCard art={q.right.art} image={q.right.image} size={card} x={Bc.x + slide * (1 - pB)} y={Bc.y} scale={0.84 + 0.16 * pB} rotate={-sway + (1 - pB) * 5} opacity={oB} blur={(1 - oB) * 10} />
      <div style={{position: 'absolute', left: knot.x - knotSize * 0.95, top: knot.y - knotSize * 0.95, transform: `scale(${knotScale})`, opacity: clamp01(knotIn)}}>
        <Knot size={knotSize} glow={glow} />
      </div>
      <GoldPill text={q.answer} x={cx} y={portrait ? 345 : 198} width={B.w} size={portrait ? 46 : 50} p={textSpring(t, 0.6, 0.5)} />
      <CaptionPill text={q.left.label} x={A.x} y={A.y + card / 2 + 54} size={portrait ? 34 : 36} p={cardSpring(t, c.reveal + 0.6)} />
    </BonusFrame>
  );
};
