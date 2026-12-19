import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {questionById, type BonusOf} from '../../data/bonus';
import {idleDrift} from '../../kit/motion';
import {cardSpring, lerp, popSpring, textSpring} from '../motion';
import {RB} from '../theme';
import {BonusFrame} from './BonusFrame';
import {CLOCKS} from './clock';
import {bonusLayoutFor} from './layout';
import {AnswerPic, CaptionPill, GlassCard, GoldPill} from './ui';

const GREEN = '#3fbf7f';

const Badge: React.FC<{ok: boolean; size: number; p: number}> = ({ok, size, p}) => (
  <div style={{position: 'absolute', right: -size * 0.3, top: -size * 0.3, width: size, height: size, borderRadius: '50%', background: ok ? `linear-gradient(160deg, #62d99a, ${GREEN} 55%, #23895a)` : `linear-gradient(160deg, #e0475f, ${RB.cranberry} 55%, #8f1b35)`, boxShadow: '0 8px 18px rgba(0,0,0,0.4), inset 0 0 0 4px rgba(255,255,255,0.85)', transform: `scale(${p})`, opacity: Math.min(1, p * 1.5), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
      {ok ? <path d="M4.5 12.8 L9.8 18 L19.5 6.5" /> : <path d="M6 6 L18 18 M18 6 L6 18" />}
    </svg>
  </div>
);

/** Bonus 3. Three foods and a wreath in a 2x2 grid; the reveal checks the foods and shakes the odd one out. */
export const OddOneOut: React.FC<{def: BonusOf<'odd-one-out'>}> = ({def}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const B = bonusLayoutFor(width, height);
  const c = CLOCKS['odd-one-out'];
  const pad = 14;
  const gap = B.portrait ? 26 : 30;
  const cwH = ((B.stage.h - gap) / 2 - 2 * pad) * 1.5 + 2 * pad;
  const cwW = (B.stage.w - gap) / 2;
  const cw = Math.min(cwH, cwW);
  const imgW = cw - 2 * pad;
  const imgH = imgW / 1.5;
  const ch = imgH + 2 * pad;
  const badge = B.portrait ? 74 : 84;
  const sfx = [
    ...def.data.items.map((_, i) => ({sfx: 'tile' as const, at: 0.25 + 0.15 * i, volume: 0.4, rate: 1 + 0.05 * i})),
    ...def.data.items.map((_, i) => ({sfx: 'taptic' as const, at: c.reveal + 0.2 + 0.12 * i, volume: 0.45})),
    {sfx: 'thump' as const, at: c.reveal + 0.35, volume: 0.5},
    {sfx: 'pop' as const, at: c.reveal + 0.9, volume: 0.5},
  ];
  return (
    <BonusFrame type="odd-one-out" t={t} B={B} burst={{x: B.answer.x, y: B.answer.y - 30}} sfx={sfx}>
      {def.data.items.map((item, i) => {
        const q = questionById(item.question);
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = B.stage.cx + (col ? 1 : -1) * (cw / 2 + gap / 2);
        const y = B.stage.cy + (row ? 1 : -1) * (ch / 2 + gap / 2);
        const enter = 0.2 + 0.15 * i;
        const p = cardSpring(t, enter);
        const bp = popSpring(t, c.reveal + 0.2 + 0.12 * i);
        const odd = !!item.odd;
        const shakeTau = t - (c.reveal + 0.35);
        const shake = odd && shakeTau > 0 ? Math.sin(shakeTau * 42) * 16 * Math.exp(-shakeTau * 4.5) : 0;
        const revealed = t >= c.reveal;
        const rim = revealed ? (odd ? 'rgba(214,58,86,0.95)' : 'rgba(63,191,127,0.9)') : undefined;
        const glow = revealed ? (odd ? 'rgba(214,58,86,0.4)' : 'rgba(63,191,127,0.3)') : undefined;
        return (
          <React.Fragment key={item.question}>
            <GlassCard x={x + shake} y={y + (1 - p) * 36} w={cw} h={ch} radius={34} scale={lerp(0.85, 1, p)} rotate={idleDrift(t, 5 + i) * 0.6 + shake * 0.25} opacity={textSpring(t, enter, 0.45)} rim={rim} glow={glow}>
              <div style={{position: 'absolute', left: pad, top: pad, width: imgW, height: imgH, borderRadius: 22, overflow: 'hidden'}}>
                <AnswerPic id={q.id} w={imgW} h={imgH} style={{filter: revealed && odd ? 'saturate(0.7) brightness(0.9)' : undefined}} />
              </div>
              {revealed ? <Badge ok={!odd} size={badge} p={bp} /> : null}
            </GlassCard>
            {revealed ? <CaptionPill text={q.answer} x={x + shake} y={y + ch / 2 - 40} size={B.portrait ? 24 : 26} p={cardSpring(t, c.reveal + 0.35 + 0.12 * i)} /> : null}
          </React.Fragment>
        );
      })}
      <GoldPill text={def.data.caption} x={B.answer.x} y={B.answer.y - 8} width={B.w} size={B.portrait ? 50 : 54} p={textSpring(t, c.reveal + 0.8, 0.5)} />
    </BonusFrame>
  );
};
