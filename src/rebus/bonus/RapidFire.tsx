import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {questionById, type BonusOf} from '../../data/bonus';
import {AnswerText} from '../AnswerText';
import {cardSpring, clamp01, lerp, popSpring, spr} from '../motion';
import {DISPLAY, RB} from '../theme';
import {BonusFrame} from './BonusFrame';
import {BONUS_VOICE_LEAD, CLOCKS, RAPID_WORD_AT} from './clock';
import {bonusLayoutFor} from './layout';
import {FLASH_SEC} from './math';
import {AnswerPic, GlassCard} from './ui';

const PAD = 10;

/** Bonus 5. Five pictures flash 1.5 s each with a number badge, then settle into a row with their words under them. */
export const RapidFire: React.FC<{def: BonusOf<'rapid-fire'>}> = ({def}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const B = bonusLayoutFor(width, height);
  const c = CLOCKS['rapid-fire'];
  const ids = def.data.questions;
  const n = ids.length;
  const cx = B.stage.cx;
  const cy = B.stage.cy;

  // The big flash card.
  const bigPad = 20;
  const bigImgW = B.portrait ? 900 : Math.min(B.stage.h * 0.84, (B.stage.w - 2 * bigPad) / 1.5) * 1.5;
  const bigImgH = bigImgW / 1.5;
  const bigW = bigImgW + 2 * bigPad;
  const bigH = bigImgH + 2 * bigPad;

  // The final arrangement: one row of five in landscape, 3 + 2 in portrait.
  const cardW = B.portrait ? 310 : 330;
  const imgW = cardW - 2 * PAD;
  const imgH = imgW / 1.5;
  const cardH = imgH + 2 * PAD;
  const slotScale = cardW / bigW;
  const labelDy = cardH / 2 + (B.portrait ? 50 : 56);
  const slots = ids.map((_, i) => {
    if (!B.portrait) return {x: cx + (i - (n - 1) / 2) * (cardW + 28), y: cy + 55};
    const rowPitch = cardH + 80 + 36;
    const top = cy - (2 * rowPitch - 36) / 2;
    const row = i < 3 ? 0 : 1;
    const inRow = row === 0 ? i : i - 3;
    const count = row === 0 ? 3 : n - 3;
    return {x: cx + (inRow - (count - 1) / 2) * (cardW + 30), y: top + cardH / 2 + row * rowPitch};
  });
  /** The voiceover says answer i at c.reveal + BONUS_VOICE_LEAD + RAPID_WORD_AT[i]; its card lands and its word pops as it is spoken. */
  const spokenAt = (i: number) => c.reveal + BONUS_VOICE_LEAD + RAPID_WORD_AT[i];
  const flyAt = (i: number) => Math.max(c.reveal, spokenAt(i) - 0.2);
  const wordAt = (i: number) => spokenAt(i) + 0.05;
  const sfx = [
    ...ids.flatMap((_, i) => [
      {sfx: 'swoosh-soft' as const, at: c.playStart + i * FLASH_SEC, volume: 0.5, rate: 1 + 0.05 * i},
      {sfx: 'pop' as const, at: c.playStart + i * FLASH_SEC + 0.1, volume: 0.45, rate: 1 + 0.06 * i},
    ]),
    {sfx: 'whoosh' as const, at: c.reveal, volume: 0.45},
    ...ids.map((_, i) => ({sfx: 'tile' as const, at: wordAt(i) + 0.1, volume: 0.35, rate: 1 + 0.05 * i})),
  ];

  return (
    <BonusFrame type="rapid-fire" t={t} B={B} burst={{x: cx, y: slots[0].y + (B.portrait ? 120 : 40)}} sfx={sfx}>
      {ids.map((id, i) => {
        const q = questionById(id);
        const s = c.playStart + i * FLASH_SEC;
        const enter = spr(t, s, 0.4, 0.1);
        const leave = i < n - 1 ? spr(t, s + FLASH_SEC - 0.22, 0.22) : 0;
        const fin = spr(t, flyAt(i), 0.75, 0.1);
        let x: number;
        let y: number;
        let scale: number;
        let opacity: number;
        if (t < c.reveal) {
          x = cx + (1 - enter) * 220 - leave * 240;
          y = cy;
          scale = (0.88 + 0.12 * enter) * (1 - 0.06 * leave);
          opacity = clamp01(enter * 1.6) * (1 - leave);
        } else if (i === n - 1) {
          x = lerp(cx, slots[i].x, fin);
          y = lerp(cy, slots[i].y, fin);
          scale = lerp(1, slotScale, fin);
          opacity = 1;
        } else {
          x = lerp(cx, slots[i].x, fin);
          y = lerp(cy, slots[i].y, fin);
          scale = lerp(0.45, slotScale, fin);
          opacity = clamp01(fin * 1.5);
        }
        if (opacity < 0.01 || t < s - 0.05) return null;
        const badgeP = popSpring(t, s + 0.08);
        const badgeOut = i === n - 1 ? 1 - clamp01(fin * 2) : t < c.reveal ? 1 : 0;
        return (
          <GlassCard key={id} x={x} y={y} w={bigW} h={bigH} radius={44} scale={scale} opacity={opacity} z={i + 1}>
            <div style={{position: 'absolute', left: bigPad, top: bigPad, width: bigImgW, height: bigImgH, borderRadius: 28, overflow: 'hidden'}}>
              <AnswerPic id={q.id} w={bigImgW} h={bigImgH} />
            </div>
            {badgeOut > 0.01 ? (
              <div style={{position: 'absolute', left: -22, top: -22, minWidth: B.portrait ? 120 : 132, height: B.portrait ? 78 : 86, padding: '0 22px', borderRadius: 43, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(160deg, #e0475f, ${RB.cranberry} 55%, #8f1b35)`, boxShadow: `inset 0 0 0 4px ${RB.gold}, 0 10px 22px rgba(0,0,0,0.4)`, fontFamily: DISPLAY, fontWeight: 700, fontSize: B.portrait ? 42 : 46, color: RB.cream, transform: `scale(${badgeP * badgeOut})`, opacity: Math.min(1, badgeP * 1.5) * badgeOut}}>
                {i + 1}/{n}
              </div>
            ) : null}
          </GlassCard>
        );
      })}
      {ids.map((id, i) => {
        const q = questionById(id);
        return t >= wordAt(i) - 0.01 ? <AnswerText key={id} text={q.answer} t={t} start={wordAt(i)} x={slots[i].x} y={slots[i].y + labelDy} width={cardW} size={B.portrait ? 44 : 46} /> : null;
      })}
    </BonusFrame>
  );
};
