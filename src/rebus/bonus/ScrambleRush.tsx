import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {questionById, type BonusOf} from '../../data/bonus';
import {cardSpring, clamp01, lerp, spr, textSpring} from '../motion';
import {DISPLAY, RB} from '../theme';
import {BonusFrame} from './BonusFrame';
import {CLOCKS} from './clock';
import {bonusLayoutFor} from './layout';
import {SCRAMBLE_PER_ROW, SCRAMBLE_STAGGER, startSlots, tilePosition} from './math';
import {AnswerPic, GlassCard} from './ui';

/** Bonus 4. SNOW FORT as eight glass tiles that drift while the timer runs, then spring into order. */
export const ScrambleRush: React.FC<{def: BonusOf<'scramble-rush'>}> = ({def}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const B = bonusLayoutFor(width, height);
  const c = CLOCKS['scramble-rush'];
  const q = questionById(def.data.question);
  const letters = [...q.answer.split(' ').join('').toUpperCase()];
  const start = startSlots(letters.join(''), def.data.scrambled);

  const tile = B.portrait ? 200 : 140;
  const gapX = B.portrait ? 26 : 22;
  const gapY = B.portrait ? 26 : 20;
  const fw = B.portrait ? 640 : 380;
  const fh = fw / 1.5;
  const sp = B.portrait ? 36 : 26;
  const total = fh + sp + 2 * tile + gapY;
  const top = B.stage.cy - total / 2;
  const frameY = top + fh / 2;
  const row1 = top + fh + sp + tile / 2;
  const slotXY = (s: number) => ({x: B.stage.cx + ((s % SCRAMBLE_PER_ROW) - (SCRAMBLE_PER_ROW - 1) / 2) * (tile + gapX), y: Math.floor(s / SCRAMBLE_PER_ROW) === 0 ? row1 : row1 + tile + gapY});

  const picAt = c.reveal + 1.3;
  const pic = cardSpring(t, picAt);
  const sfx = [
    ...letters.map((_, i) => ({sfx: 'tile' as const, at: c.reveal + 0.25 + i * SCRAMBLE_STAGGER, volume: 0.4, rate: 1 + 0.03 * i})),
    {sfx: 'whoosh' as const, at: c.reveal, volume: 0.4},
    {sfx: 'pop' as const, at: picAt, volume: 0.6},
  ];
  return (
    <BonusFrame type="scramble-rush" t={t} B={B} burst={{x: B.stage.cx, y: frameY}} sfx={sfx}>
      <div style={{position: 'absolute', left: B.stage.cx - fw / 2, top: frameY - fh / 2, width: fw, height: fh, borderRadius: 34, border: '4px dashed rgba(242,195,90,0.55)', background: 'rgba(255,241,214,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: fh * 0.6, color: 'rgba(242,195,90,0.55)', opacity: textSpring(t, 0.3, 0.5) * (1 - clamp01(pic * 1.6))}}>
        ?
      </div>
      {t >= picAt - 0.01 ? (
        <GlassCard x={B.stage.cx} y={frameY + (1 - pic) * 24} w={fw} h={fh} radius={34} scale={lerp(0.6, 1, pic)} opacity={Math.min(1, pic * 1.6)} glow="rgba(242,195,90,0.4)" rim="rgba(255,231,168,0.95)">
          <div style={{position: 'absolute', left: 14, top: 14, width: fw - 28, height: fh - 28, borderRadius: 22, overflow: 'hidden'}}>
            <AnswerPic id={q.id} w={fw - 28} h={fh - 28} />
          </div>
        </GlassCard>
      ) : null}
      {letters.map((ch, i) => {
        const enter = 0.2 + i * 0.06;
        const p = cardSpring(t, enter);
        const pose = tilePosition(i, t, start, slotXY, c.reveal);
        const lit = spr(t, c.reveal + 0.7 + i * 0.05, 0.5);
        const moving = pose.m > 0.001 && pose.m < 0.999;
        const letter: React.CSSProperties = {position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: tile * 0.64, lineHeight: 1};
        return (
          <GlassCard key={i} x={pose.x} y={pose.y + (1 - p) * 30} w={tile} h={tile} radius={tile * 0.24} scale={lerp(0.7, 1, p) * (1 + 0.04 * Math.sin(Math.PI * clamp01(pose.m)))} rotate={pose.rot} opacity={textSpring(t, enter, 0.4)} z={moving ? 2 : 1} glow={lit > 0.02 ? `rgba(242,195,90,${0.35 * lit})` : undefined}>
            <div style={{position: 'absolute', inset: 0, borderRadius: tile * 0.24, background: 'linear-gradient(160deg, #ffe7a8 0%, #f2c35a 55%, #c8942b 100%)', opacity: clamp01(lit) * 0.96}} />
            <div style={{...letter, color: RB.cream, opacity: 1 - clamp01(lit), textShadow: '0 4px 0 rgba(0,0,0,0.3)'}}>{ch}</div>
            <div style={{...letter, color: '#5a3a06', opacity: clamp01(lit)}}>{ch}</div>
          </GlassCard>
        );
      })}
    </BonusFrame>
  );
};
