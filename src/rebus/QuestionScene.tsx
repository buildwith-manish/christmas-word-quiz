import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {idleDrift} from '../kit/motion';
import {SfxTrack, type SfxEvent} from '../quiz/sound/SfxTrack';
import type {RebusQuestion} from '../data/rebus';
import {AnswerText} from './AnswerText';
import {AnswerPic} from './bonus/ui';
import {Confetti} from './Confetti';
import {Knot} from './Knot';
import {Ribbon} from './Ribbon';
import {TagCard} from './TagCard';
import {layoutFor} from './layout';
import {bump, cardSpring, clamp01, lerp, popSpring, spr, textSpring} from './motion';
import {DISPLAY, RB, UI} from './theme';
import {COUNT_END, Q} from './timeline';

const SFX: SfxEvent[] = [
  {sfx: 'swoosh-soft', at: Q.leftIn, volume: 0.5},
  {sfx: 'swoosh-soft', at: Q.rightIn, volume: 0.5, rate: 1.08},
  {sfx: 'pop', at: Q.knotIn, volume: 0.6},
  {sfx: 'tick', at: COUNT_END - 3, volume: 0.32},
  {sfx: 'tick', at: COUNT_END - 2, volume: 0.38},
  {sfx: 'tick-urgent', at: COUNT_END - 1, volume: 0.42},
  {sfx: 'tink', at: COUNT_END, volume: 0.4},
  {sfx: 'reveal-soft', at: Q.reveal + 0.05, volume: 0.8},
  {sfx: 'swoosh-soft', at: Q.pic, volume: 0.35, rate: 1.1},
  {sfx: 'shimmer', at: Q.confetti, volume: 0.5},
  {sfx: 'swish', at: Q.exit, volume: 0.3},
];

/** The pulse a tick leaves on the ring: 1 right at the tick, decaying in about half a second. */
const tickPulse = (t: number): number => {
  let best = 0;
  for (let n = 3; n >= 1; n--) {
    const tau = t - (COUNT_END - n);
    if (tau >= 0 && tau < 0.6) best = Math.max(best, Math.exp(-tau * 8));
  }
  return best;
};

export const QuestionScene: React.FC<{q: RebusQuestion}> = ({q}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const L = layoutFor(width, height);

  // Cards: slide + scale in (slight overshoot), then merge toward the centre with a gentle squash.
  const pA = cardSpring(t, Q.leftIn);
  const pB = cardSpring(t, Q.rightIn);
  const oA = textSpring(t, Q.leftIn, 0.45);
  const oB = textSpring(t, Q.rightIn, 0.45);
  const m = spr(t, Q.reveal, 0.85, 0.1);
  const sq = bump(t - Q.reveal, 0.65);
  const sqX = L.portrait ? 1 + 0.05 * sq : 1 - 0.07 * sq;
  const sqY = L.portrait ? 1 - 0.07 * sq : 1 + 0.05 * sq;
  const sway = idleDrift(t, 6.5) * 1.1 * (1 - clamp01(m));
  const cardA = {
    x: lerp(L.a.x - L.slide * (1 - pA), L.mergeA.x, m),
    y: lerp(L.a.y, L.mergeA.y, m),
    scale: lerp(0.84, 1, pA) * lerp(1, L.mergeScale, m),
    rotate: sway - (1 - pA) * 5,
  };
  const cardB = {
    x: lerp(L.b.x + L.slide * (1 - pB), L.mergeB.x, m),
    y: lerp(L.b.y, L.mergeB.y, m),
    scale: lerp(0.84, 1, pB) * lerp(1, L.mergeScale, m),
    rotate: -sway + (1 - pB) * 5,
  };

  // The answer picture settles over the merged tags, which fade out underneath it.
  const picP = spr(t, Q.pic, 0.65, 0.1);
  const tagsOut = textSpring(t, Q.pic, 0.5);
  const picH = L.pic.w * (2 / 3);
  const picBorder = 10;

  // Knot and countdown ring.
  const knotIn = popSpring(t, Q.knotIn);
  const knotOut = spr(t, Q.reveal - 0.05, 0.45);
  const knotScale = knotIn * (1 - knotOut) * (1 + 0.04 * tickPulse(t));
  const glow = 0.9 + 0.25 * Math.sin(t * 3.2);
  const rem = clamp01(1 - (t - Q.countStart) / Q.countSec);
  const remSec = rem * Q.countSec;
  const ringVis = textSpring(t, Q.countStart - 0.25, 0.5) * (1 - textSpring(t, COUNT_END + 0.05, 0.4));
  const warm = clamp01(3 - remSec);
  const ringCol = `rgb(${Math.round(lerp(242, 232, warm))},${Math.round(lerp(195, 98, warm))},${Math.round(lerp(90, 120, warm))})`;
  const ringSize = (L.ringR + 18) * 2;
  const circ = 2 * Math.PI * L.ringR;
  const ringScale = 1 + 0.06 * tickPulse(t);

  // Prompt line, then 3-2-1 digits, then the answer.
  // Stays up through the whole countdown and leaves as the answer picture takes the stage.
  const promptP = textSpring(t, 1.0, 0.5) * (1 - textSpring(t, Q.reveal - 0.1, 0.4));
  const digit = remSec > 0 && remSec <= 3 && t >= Q.countStart ? Math.ceil(remSec) : 0;
  const digitStart = COUNT_END - digit;
  const dp = digit ? spr(t, digitStart, 0.4) : 0;
  const dOut = digit ? spr(t, digitStart + 0.78, 0.18) : 0;
  const glowP = spr(t, Q.reveal, 0.7);

  // Exit: everything eases up and out together.
  const ex = textSpring(t, Q.exit, 0.55);

  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-26 * ex}px) scale(${1 + 0.02 * ex})`, filter: ex > 0.01 ? `blur(${ex * 8}px)` : undefined}}>
      <SfxTrack events={SFX} fps={fps} />
      <Ribbon layout={L} draw={spr(t, Q.ribbon, 0.75)} t={t} opacity={lerp(1, 0.55, clamp01(m))} />
      <TagCard art={q.left.art} image={q.left.image} size={L.card} x={cardA.x} y={cardA.y} scale={cardA.scale} scaleX={sqX} scaleY={sqY} rotate={cardA.rotate} opacity={oA * (1 - tagsOut)} blur={(1 - oA) * 10} />
      <TagCard art={q.right.art} image={q.right.image} size={L.card} x={cardB.x} y={cardB.y} scale={cardB.scale} scaleX={sqX} scaleY={sqY} rotate={cardB.rotate} opacity={oB * (1 - tagsOut)} blur={(1 - oB) * 10} />

      <div style={{position: 'absolute', left: L.knot.x - L.knotSize * 0.95, top: L.knot.y - L.knotSize * 0.95, transform: `scale(${knotScale})`, opacity: clamp01(knotIn)}}>
        <Knot size={L.knotSize} glow={glow} />
      </div>
      <svg width={ringSize} height={ringSize} style={{position: 'absolute', left: L.knot.x - ringSize / 2, top: L.knot.y - ringSize / 2, opacity: ringVis, transform: `scale(${ringScale})`, overflow: 'visible'}}>
        <circle cx={ringSize / 2} cy={ringSize / 2} r={L.ringR} fill="none" stroke="rgba(255,241,214,0.16)" strokeWidth="10" />
        <circle cx={ringSize / 2} cy={ringSize / 2} r={L.ringR} fill="none" stroke={ringCol} strokeWidth="10" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - rem)} transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`} />
      </svg>

      <div style={{position: 'absolute', left: L.prompt.x - L.w / 2, top: L.prompt.y - L.prompt.size * 0.62, width: L.w, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: L.prompt.size, lineHeight: 1.1, letterSpacing: '0.01em', color: RB.cream, textShadow: '0 4px 24px rgba(0,0,0,0.45), 0 0 40px rgba(242,195,90,0.25)', opacity: promptP, transform: `translateY(${(1 - promptP) * -14}px)`}}>
        Guess the Christmas word
      </div>
      {digit > 0 ? (
        <div style={{position: 'absolute', left: L.answer.x - 200, top: L.answer.y - 100, width: 400, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: 170, color: RB.cream, textShadow: '0 0 40px rgba(232,86,112,0.55), 0 6px 0 rgba(0,0,0,0.25)', opacity: dp * (1 - dOut), transform: `scale(${lerp(1.45, 1, dp)})`, filter: dp < 0.99 ? `blur(${(1 - dp) * 10}px)` : undefined}}>
          {digit}
        </div>
      ) : null}

      <div style={{position: 'absolute', left: L.answerAfter.x - 520, top: L.answerAfter.y - 120, width: 1040, height: 240, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(242,195,90,0.34) 0%, rgba(242,195,90,0) 68%)', opacity: glowP}} />
      {t >= Q.pic ? (
        <div style={{position: 'absolute', left: L.pic.x - L.pic.w / 2, top: L.pic.y - picH / 2, width: L.pic.w, height: picH, opacity: clamp01(picP * 1.6), transform: `scale(${lerp(0.82, 1, picP)}) rotate(${lerp(-2.5, 0, picP)}deg)`, borderRadius: 30, padding: picBorder, boxSizing: 'border-box', background: `linear-gradient(160deg, ${RB.goldPale}, ${RB.gold} 55%, ${RB.goldDeep})`, boxShadow: '0 26px 60px rgba(0,0,0,0.45), 0 0 80px rgba(242,195,90,0.25)'}}>
          <div style={{width: '100%', height: '100%', borderRadius: 30 - picBorder, overflow: 'hidden', position: 'relative'}}>
            <AnswerPic id={q.id} w={L.pic.w - picBorder * 2} h={picH - picBorder * 2} style={{transform: `scale(${1 + 0.035 * clamp01((t - Q.pic) / 2.6)})`}} />
          </div>
        </div>
      ) : null}
      {t >= Q.reveal ? <AnswerText text={q.answer} t={t} start={Q.reveal + 0.15} x={L.answerAfter.x} y={L.answerAfter.y} width={L.w} size={L.answerAfter.size} also={q.alsoAccept} /> : null}
      <Confetti x={L.answerAfter.x} y={L.answerAfter.y} tau={t - Q.confetti} width={L.w} height={L.h} scale={L.portrait ? 0.9 : 1} />
    </AbsoluteFill>
  );
};
