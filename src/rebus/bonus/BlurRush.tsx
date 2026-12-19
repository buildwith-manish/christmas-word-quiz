import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {questionById, type BonusOf} from '../../data/bonus';
import {bump, cardSpring, lerp, mulberry32, spr, textSpring} from '../motion';
import {BonusFrame} from './BonusFrame';
import {CLOCKS} from './clock';
import {bonusLayoutFor} from './layout';
import {blurRushState} from './math';
import {AnswerPic, GlassCard} from './ui';

const CELL = 26;

/** Blocky grain over the picture: a fixed mosaic of light and dark cells, the same on every render. */
const Mosaic: React.FC<{w: number; h: number}> = ({w, h}) => {
  const cells = React.useMemo(() => {
    const r = mulberry32(905);
    const out: {x: number; y: number; a: number; light: boolean}[] = [];
    for (let j = 0; j < Math.ceil(h / CELL); j++) for (let i = 0; i < Math.ceil(w / CELL); i++) out.push({x: i * CELL, y: j * CELL, a: 0.08 + r() * 0.32, light: r() > 0.45});
    return out;
  }, [w, h]);
  return (
    <svg width={w} height={h} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
      {cells.map((c, k) => (
        <rect key={k} x={c.x} y={c.y} width={CELL} height={CELL} fill={c.light ? '#fff1d6' : '#071f19'} opacity={c.a} />
      ))}
    </svg>
  );
};

/** Bonus 1. The Snow Globe picture clears from a 40 px blur to sharp over the 6 s countdown. */
export const BlurRush: React.FC<{def: BonusOf<'blur-rush'>}> = ({def}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const B = bonusLayoutFor(width, height);
  const c = CLOCKS['blur-rush'];
  const q = questionById(def.data.question);
  const {blur, scale, grain} = blurRushState(t - c.playStart);
  const pad = 22;
  const imgH = Math.min(B.stage.h - 2 * pad, (B.stage.w - 2 * pad) / 1.5);
  const imgW = imgH * 1.5;
  const p = cardSpring(t, 0.2);
  const glowP = spr(t, c.reveal, 0.7);
  const pop = 1 + 0.03 * bump(t - c.reveal, 0.7);
  return (
    <BonusFrame type="blur-rush" t={t} B={B} answer={{text: q.answer}} sfx={[{sfx: 'swoosh-soft', at: 0.2, volume: 0.5}]}>
      <GlassCard
        x={B.stage.cx}
        y={B.stage.cy + (1 - p) * 40}
        w={imgW + 2 * pad}
        h={imgH + 2 * pad}
        radius={46}
        scale={lerp(0.86, 1, p) * pop}
        opacity={textSpring(t, 0.2, 0.45)}
        rim={glowP > 0.01 ? `rgba(255,231,168,${0.6 + 0.4 * glowP})` : undefined}
        glow={glowP > 0.01 ? `rgba(242,195,90,${0.45 * glowP})` : undefined}
      >
        <div style={{position: 'absolute', left: pad, top: pad, width: imgW, height: imgH, borderRadius: 30, overflow: 'hidden'}}>
          <AnswerPic id={q.id} w={imgW} h={imgH} style={{filter: blur > 0.05 ? `blur(${blur}px)` : undefined, transform: `scale(${scale})`}} />
          {grain > 0.01 ? (
            <div style={{position: 'absolute', inset: 0, opacity: grain}}>
              <Mosaic w={imgW} h={imgH} />
            </div>
          ) : null}
        </div>
      </GlassCard>
    </BonusFrame>
  );
};
