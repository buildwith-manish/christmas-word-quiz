import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {SPRING, iosSpring} from '../../../kit/motion';
import {ref, refFrame, textStyle, type QuizTheme} from '../../theme';
import {SfxTrack, type SfxEvent} from '../../sound/SfxTrack';
import {clamp01, exitSpring, springIn, timeOf} from '../../screens';

/**
 * Christmas hook, timed to the hook voice clip:
 *   0.0  "Only one in ten people"                   -> a real puzzle (A + B = ?) and "ONLY 1 IN 10"
 *   2.1  "can guess all of these Christmas words"   -> the pair flicks through more puzzles, "45 CHRISTMAS WORDS"
 *   3.85 "Can you?"                                  -> puzzles drop away, "CAN YOU?" hit, title and chips
 */
export const christmasHookMarks = {stat: 0.3, montage: 2.1, flick: 0.32, punch: 3.85, title: 4.0, chips: 4.45};

export type ChristmasHookProps = {
  theme: QuizTheme;
  frame: number;
  dur: number;
  /** Clue pairs as public/ paths. The first is the opening puzzle; the rest flick by. Use later questions, not the first ones. */
  pairs: [string, string][];
  title: string;
  stat?: string;
  count?: string;
  chips?: string[];
};

const C = {top: '#6B1224', bottom: '#14040A', gold: '#FFC83D', goldSoft: '#FFE9A8', ink: '#FFF7E8', red: '#E0213F'};

const Snow: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => (
  <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 90}, (_, i) => {
      const s = (k: string) => random(`hook-${i}-${k}`);
      const size = 1.2 + s('r') * 3.4;
      const y = ((s('y') * (h + 40) + t * (20 + s('v') * 45) * (0.6 + size / 6)) % (h + 40)) - 20;
      const x = s('x') * w + Math.sin(t * (0.6 + s('f')) + s('p') * 6.28) * (6 + s('d') * 12);
      return <circle key={i} cx={x} cy={y} r={size} fill="#FFEFE2" opacity={0.2 + s('o') * 0.55} />;
    })}
  </svg>
);

export const ChristmasHook: React.FC<ChristmasHookProps> = ({theme, frame, dur, pairs, title, stat = 'ONLY 1 IN 10', count = '45 CHRISTMAS WORDS', chips = []}) => {
  const t = timeOf(theme, frame);
  const M = christmasHookMarks;
  const {w: W, h: H} = refFrame(theme.canvas);
  const r = (n: number) => ref(theme.canvas, n);
  const portrait = H > W;

  // which pair is showing, and how far into its flick we are
  const flicks = Math.max(0, pairs.length - 1);
  const k = t < M.montage ? 0 : Math.min(flicks, 1 + Math.floor((t - M.montage) / M.flick));
  const since = k === 0 ? t : t - (M.montage + (k - 1) * M.flick);
  const punchIn = k === 0 ? 1 : iosSpring(since, SPRING.SNAPPY, {bounce: 0.3});
  const [a, b] = pairs[Math.min(k, pairs.length - 1)] ?? ['', ''];

  // puzzle row leaves on "Can you?"
  const away = clamp01(iosSpring(Math.max(0, t - M.punch), SPRING.SNAPPY));
  // Brief exit punch only (scale/blur) -- never fades opacity to 0, so the title stays on screen right up to the cut
  // into the next scene (no empty/black frame hand-off).
  const out = exitSpring(t, dur, 0.3);

  const card = portrait ? 200 : 270;
  const gap = portrait ? 10 : 26;
  const rowW = card * 3 + gap * 4 + 60 * 2;
  const rowY = H * (portrait ? 0.46 : 0.6) - card / 2;
  const slot = (i: number) => W / 2 - rowW / 2 + i * (card + gap * 2 + 60);

  const cardIn = (i: number) => (i === 2 ? springIn(t, 0.35, SPRING.SNAPPY) : iosSpring(Math.max(0, t - 0.05 - i * 0.12), SPRING.SNAPPY, {bounce: 0.3}));
  const glass: React.CSSProperties = {
    position: 'absolute', width: r(card), height: r(card), borderRadius: r(34), boxSizing: 'border-box',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06))', border: `${r(2)}px solid rgba(255,233,168,0.45)`,
    boxShadow: `0 ${r(18)}px ${r(40)}px rgba(0,0,0,0.45), inset 0 ${r(1)}px 0 rgba(255,255,255,0.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
  };

  const statP = springIn(t, M.stat, SPRING.SNAPPY);
  const countP = springIn(t, M.montage, SPRING.SNAPPY);
  // "CAN YOU?" slams in centered (bounce) at the punch mark, then slides up and scales down into its spot above the
  // title once the title arrives, so the middle of the frame is never empty during the hand-off.
  const youAppear = t < M.punch ? 0 : iosSpring(t - M.punch, SPRING.SNAPPY, {bounce: 0.4});
  const youMove = springIn(t, M.title, SPRING.SMOOTH);
  const youScale = 1.4 - 0.4 * clamp01(youMove);
  const columnTopV = H * (portrait ? 0.36 : 0.27);
  const youOffsetV = (H / 2 - columnTopV) * (1 - clamp01(youMove));
  const titleP = springIn(t, M.title, SPRING.SMOOTH);
  const qPulse = 1 + 0.06 * Math.sin(t * 7);

  const sounds: SfxEvent[] = [
    {sfx: 'pop', at: 0.05, volume: 0.35},
    {sfx: 'pop', at: 0.17, volume: 0.35, rate: 1.12},
    {sfx: 'thump', at: M.stat, volume: 0.45},
    ...Array.from({length: flicks}, (_, i): SfxEvent => ({sfx: 'tick', at: M.montage + i * M.flick, volume: 0.35, rate: 1 + i * 0.08})),
    {sfx: 'whoosh', at: M.punch - 0.05, volume: 0.35},
    {sfx: 'thump', at: M.punch, volume: 0.6},
    {sfx: 'shimmer', at: M.title + 0.05, volume: 0.3},
    ...chips.map((_, i): SfxEvent => ({sfx: 'tink', at: M.chips + i * 0.1, volume: 0.22, rate: 1.3 + i * 0.15})),
  ];

  // Splits "Christmas" out of a title so it can be rendered in gold (same glow as the headline); falls back to
  // plain text when the title doesn't contain the word, so any title works.
  const goldWord = 'Christmas';
  const titleNode: React.ReactNode = (() => {
    const idx = title.indexOf(goldWord);
    if (idx === -1) return title;
    return (
      <>
        {title.slice(0, idx)}
        <span style={{color: C.gold, textShadow: `0 ${r(4)}px ${r(28)}px rgba(255,140,60,0.55)`}}>{goldWord}</span>
        {title.slice(idx + goldWord.length)}
      </>
    );
  })();

  const heading = (text: string, p: number, show: number, y: number, size: number) => (
    <div style={{position: 'absolute', left: 0, right: 0, top: r(y), textAlign: 'center', opacity: clamp01(p * 2) * show}}>
      <span style={{...textStyle(theme, 'hero', {color: C.gold, scale: size}), fontWeight: 900, letterSpacing: r(2), display: 'inline-block', transform: `scale(${0.7 + 0.3 * p})`, textShadow: `0 ${r(4)}px ${r(28)}px rgba(255,140,60,0.55)`}}>
        {text}
      </span>
    </div>
  );

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <SfxTrack events={sounds} fps={theme.canvas.fps} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, ${C.top} 0%, ${C.bottom} 75%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${portrait ? 42 : 50}%, rgba(255,170,60,${0.22 + 0.15 * youAppear}) 0%, transparent 45%)`}} />
      <AbsoluteFill><Snow w={W} h={H} t={t} /></AbsoluteFill>

      <AbsoluteFill style={{transform: `scale(${1 + 0.05 * out})`, filter: out > 0 ? `blur(${r(4 * out)}px)` : undefined}}>
        {/* headline: ONLY 1 IN 10, then 45 CHRISTMAS WORDS */}
        {heading(stat, statP, (1 - clamp01(countP * 2)) * clamp01(1 - away * 4), portrait ? 230 : 120, 1.2)}
        {heading(count, countP, clamp01(1 - away * 4), portrait ? 230 : 120, 1.05)}

        {/* puzzle row: A + B = ? */}
        <div style={{position: 'absolute', inset: 0, opacity: clamp01(1 - away * 2.5), transform: `translateY(${r(away * 160)}px) scale(${1 - 0.15 * away})`}}>
          {[0, 1].map((i) => (
            <div key={i} style={{...glass, left: r(slot(i)), top: r(rowY), opacity: clamp01(cardIn(i) * 2), transform: `scale(${0.6 + 0.4 * cardIn(i)}) rotate(${(i === 0 ? -3 : 3) * (k % 2 ? -1 : 1)}deg)`}}>
              <Img src={staticFile(i === 0 ? a : b)} style={{width: '94%', height: '94%', objectFit: 'contain', transform: `scale(${0.75 + 0.25 * punchIn})`}} />
            </div>
          ))}
          <div style={{position: 'absolute', left: r(slot(1) - gap * 2 - 60), top: r(rowY), width: r(60 + gap * 2), height: r(card), display: 'flex', alignItems: 'center', justifyContent: 'center', ...textStyle(theme, 'hero', {color: C.gold, scale: 1.3}), fontWeight: 900, opacity: clamp01(cardIn(1))}}>+</div>
          <div style={{position: 'absolute', left: r(slot(2) - gap * 2 - 60), top: r(rowY), width: r(60 + gap * 2), height: r(card), display: 'flex', alignItems: 'center', justifyContent: 'center', ...textStyle(theme, 'hero', {color: C.goldSoft, scale: 1.3}), fontWeight: 900, opacity: clamp01(cardIn(2))}}>=</div>
          <div style={{...glass, left: r(slot(2)), top: r(rowY), background: `linear-gradient(160deg, ${C.red}, #8E0F24)`, border: `${r(3)}px solid ${C.gold}`, opacity: clamp01(cardIn(2) * 2), transform: `scale(${(0.6 + 0.4 * cardIn(2)) * qPulse})`}}>
            <span style={{...textStyle(theme, 'hero', {color: C.ink, scale: 2.2}), fontWeight: 900}}>?</span>
          </div>
        </div>

        {/* CAN YOU? + title + chips */}
        <div style={{position: 'absolute', left: 0, right: 0, top: r(H * (portrait ? 0.36 : 0.27)), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(14)}}>
          <div style={{...textStyle(theme, 'hero', {color: '#2A0610', scale: 1.0}), fontWeight: 900, letterSpacing: r(3), background: C.gold, borderRadius: r(999), padding: `${r(6)}px ${r(30)}px`, opacity: clamp01(youAppear * 3), transform: `translateY(${r(youOffsetV)}px) scale(${youAppear * youScale}) rotate(${(1 - youAppear) * -8}deg)`, boxShadow: `0 0 ${r(40)}px rgba(255,200,61,0.6)`}}>
            CAN YOU?
          </div>
          <div style={{...textStyle(theme, 'hero', {color: C.ink, scale: portrait ? 1.1 : 1.35}), fontWeight: 800, textAlign: 'center', maxWidth: r(W * 0.9), opacity: clamp01(titleP * 1.5), transform: `translateY(${r(26 * (1 - titleP))}px)`, textShadow: `0 ${r(4)}px ${r(26)}px rgba(0,0,0,0.5)`}}>
            {titleNode}
          </div>
          <div style={{display: 'flex', gap: r(12), flexWrap: 'wrap', justifyContent: 'center'}}>
            {chips.map((c, i) => {
              const p = springIn(t, M.chips + i * 0.1, SPRING.SNAPPY);
              return (
                <div key={c} style={{...textStyle(theme, 'label', {color: C.goldSoft, scale: 1.5}), fontWeight: 700, letterSpacing: r(2), textTransform: 'uppercase', border: `${r(1.5)}px solid rgba(255,200,61,0.55)`, background: 'rgba(255,200,61,0.1)', borderRadius: r(999), padding: `${r(6)}px ${r(16)}px`, opacity: clamp01(p * 2), transform: `translateY(${r(12 * (1 - p))}px)`}}>
                  {c}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};
