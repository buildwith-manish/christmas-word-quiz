import React from 'react';
import {Img, staticFile} from 'remotion';
import {SPRING, iosSpring, staggerDelay} from '../../kit/motion';
import {TimerPill} from '../components/question';
import type {BonusRound as BonusData} from '../engine';
import {SfxTrack, type SfxEvent} from '../sound/SfxTrack';
import {clamp01, exitSpring, riseStyle, springIn, timeOf, type LevelRef} from '../screens/shared';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';

/** Phase id -> [from, to] in seconds, local to the bonus segment. */
export type BonusPhases = Record<string, {from: number; to: number}>;
export type BonusRoundProps = {theme: QuizTheme; frame: number; dur: number; level: LevelRef; bonus: BonusData; phases: BonusPhases};

const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d);
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => String(x)) : []);
/** A bonus value is a picture when it is a path to an image under public/, otherwise it is plain text (such as the "?" slot). */
const isPicture = (v: string): boolean => /\.(png|jpe?g|webp|svg)$/i.test(v);
const easeOut = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);

const BADGE: Record<string, string> = {'blur-rush': 'Blur Rush', 'mash-up': 'Mash-Up', 'odd-one-out': 'Odd One Out', 'missing-emoji': 'Missing Emoji', 'spin-wheel': 'Spin the Wheel'};
const CAPTION: Record<string, string> = {'blur-rush': 'Answer early for more points', 'mash-up': 'Name both words · double points', 'odd-one-out': 'One of these does not belong', 'missing-emoji': 'What completes the story?', 'spin-wheel': 'Spin it. Guess it.'};

export const BonusRound: React.FC<BonusRoundProps> = ({theme, frame, dur, level, bonus, phases}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const d = bonus.data;
  const play = phases.play ?? {from: 2, to: 10};
  const reveal = phases.reveal ?? {from: play.to, to: dur};
  const out = exitSpring(t, dur);
  const intro = springIn(t, 0.1, SPRING.GENTLE);
  const rv = springIn(t, reveal.from, SPRING.GENTLE);
  const playP = clamp01((t - play.from) / Math.max(0.01, play.to - play.from));
  const type = bonus.type;
  /** One picture (or the plain text of a slot such as "?") fitted into a square of `size` reference px. */
  const glyph = (v: string, size: number, extra: React.CSSProperties = {}) =>
    isPicture(v) ? (
      <Img src={staticFile(v)} style={{width: r(size), height: r(size), objectFit: 'contain', filter: `drop-shadow(0 ${r(size * 0.04)}px ${r(size * 0.07)}px rgba(0,0,0,0.35))`, ...extra}} />
    ) : (
      <span style={{fontSize: r(size * 0.8), lineHeight: 1, fontWeight: 700, color: color.text.primary, ...extra}}>{v}</span>
    );
  const tile = (e: string, size: number, extra: React.CSSProperties = {}) => (
    <div style={{...glassPanel(theme, radius.xl, {accent: lv.accent, depth: 0.6}), width: r(size), height: r(size), display: 'flex', alignItems: 'center', justifyContent: 'center', ...extra}}>{glyph(e, size * 0.74)}</div>
  );
  /** Optional landscape answer picture: after the reveal the round's stage steps aside and this card takes its place. */
  const answerSrc = str(d.answerSrc);
  const hasAnswerPic = isPicture(answerSrc) && type !== 'blur-rush';
  const stageFade = hasAnswerPic ? 1 - clamp01(rv * 1.8) : 1;
  const cardIn = hasAnswerPic ? springIn(t, reveal.from + 0.22, SPRING.GENTLE) : 0;
  let stage: React.ReactNode = null;
  let answer = str(d.answer);

  if (type === 'blur-rush') {
    const blurSrc = str(d.image) || str(d.emoji);
    const blur = r(70) * (1 - easeOut(playP)) * (1 - rv);
    const pts = playP < 0.34 ? 3 : playP < 0.67 ? 2 : 1;
    const pop = t < play.from ? 0 : iosSpring((t - play.from) % ((play.to - play.from) / 3), SPRING.SNAPPY);
    stage = (
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(28)}}>
        <div style={{width: r(520), height: r(347), borderRadius: r(radius.xl), overflow: 'hidden', background: 'rgba(255,255,255,0.08)', boxShadow: `0 ${r(24)}px ${r(60)}px rgba(0,0,0,0.4)`, transform: `scale(${0.88 + 0.12 * easeOut(Math.max(intro, playP))})`, opacity: clamp01(intro)}}>
          {isPicture(blurSrc) ? <Img src={staticFile(blurSrc)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${blur}px)`, transform: 'scale(1.18)'}} /> : null}
        </div>
        {t >= play.from && t < reveal.from ? (
          <div style={{...glassPanel(theme, radius.pill, {accent: lv.accent, depth: 0.5}), padding: `${r(8)}px ${r(26)}px`, transform: `scale(${1 + 0.12 * (1 - clamp01(pop))})`}}>
            <span style={textStyle(theme, 'label')}>+{pts} {pts === 1 ? 'POINT' : 'POINTS'}</span>
          </div>
        ) : null}
      </div>
    );
  } else if (type === 'mash-up') {
    answer = `${str(d.answerLeft)} + ${str(d.answerRight)}`;
    const slide = (sign: number) => `translateX(${sign * r(220) * (1 - intro)}px)`;
    const label = (s: string) => <div style={{...textStyle(theme, 'body'), fontWeight: 700, marginTop: r(14), ...riseStyle(rv, r(14))}}>{s}</div>;
    stage = (
      <div style={{display: 'flex', alignItems: 'flex-start', gap: r(36)}}>
        <div style={{textAlign: 'center', transform: slide(-1), opacity: clamp01(intro)}}>{tile(str(d.left), 240)}{label(str(d.answerLeft))}</div>
        <div style={{...textStyle(theme, 'hero'), paddingTop: r(70), opacity: clamp01(intro) * (1 - 0.5 * rv), transform: `scale(${1 + 0.25 * Math.sin(Math.PI * clamp01(rv))})`}}>+</div>
        <div style={{textAlign: 'center', transform: slide(1), opacity: clamp01(intro)}}>{tile(str(d.right), 240)}{label(str(d.answerRight))}</div>
      </div>
    );
  } else if (type === 'odd-one-out') {
    const odd = Number(d.odd ?? 0);
    stage = (
      <div style={{display: 'flex', gap: r(24)}}>
        {list(d.emojis).map((e, i) => {
          const p = springIn(t, 0.2 + staggerDelay(i, theme.motion.stagger.tight), SPRING.GENTLE);
          const isOdd = i === odd;
          return <React.Fragment key={i}>{tile(e, 190, {opacity: clamp01(p) * (isOdd ? 1 : 1 - 0.65 * rv), transform: `translateY(${r(30) * (1 - clamp01(p))}px) scale(${(0.6 + 0.4 * p) * (isOdd ? 1 + 0.22 * rv : 1)})`, boxShadow: isOdd && rv > 0 ? `0 0 ${r(60) * rv}px ${lv.accent}` : undefined})}</React.Fragment>;
        })}
      </div>
    );
  } else if (type === 'missing-emoji') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    const seq = list(d.sequence);
    stage = (
      <div style={{display: 'flex', alignItems: 'center', gap: r(22)}}>
        {seq.map((e, i) => {
          const p = springIn(t, 0.2 + staggerDelay(i, theme.motion.stagger.tight), SPRING.GENTLE);
          const hole = e === '?';
          const flip = hole ? clamp01(rv) : 0;
          return (
            <React.Fragment key={i}>
              {i > 0 ? <div style={{...textStyle(theme, 'body', {color: color.text.secondary}), opacity: clamp01(p)}}>→</div> : null}
              {tile(hole && flip > 0.5 ? str(d.missing) : e, 200, {opacity: clamp01(p), transform: `translateY(${r(30) * (1 - clamp01(p))}px) rotateY(${hole ? (flip < 0.5 ? flip * 180 : (flip - 1) * 180) : 0}deg) scale(${0.7 + 0.3 * p})`, boxShadow: hole && flip < 0.5 ? `0 0 ${r(30 + 40 * pulse)}px ${lv.accent}` : undefined})}
            </React.Fragment>
          );
        })}
      </div>
    );
  } else if (type === 'spin-wheel') {
    const wheel = list(d.wheel);
    const n = Math.max(1, wheel.length);
    const land = Number(d.landIndex ?? 0);
    const spin = phases.spin ?? {from: 2, to: 5};
    const sp = easeOut((t - spin.from) / Math.max(0.01, spin.to - spin.from));
    const rot = -(land * (360 / n)) * 1 - 360 * 4 * 1 + sp * (land * (360 / n) + 360 * 4);
    const R = 230;
    const settled = t >= spin.to;
    stage = (
      <div style={{position: 'relative', width: r(R * 2 + 40), height: r(R * 2 + 40)}}>
        <div style={{position: 'absolute', left: '50%', top: 0, width: 0, height: 0, marginLeft: -r(14), borderLeft: `${r(14)}px solid transparent`, borderRight: `${r(14)}px solid transparent`, borderTop: `${r(30)}px solid ${lv.accent}`, zIndex: 2}} />
        <div style={{...glassPanel(theme, radius.pill, {accent: lv.accent, depth: 0.5}), position: 'absolute', left: r(20), top: r(20), width: r(R * 2), height: r(R * 2), borderRadius: '50%', opacity: clamp01(intro), transform: `rotate(${rot}deg) scale(${settled ? 0.9 : 1})`, transition: 'none'}}>
          {wheel.map((e, i) => {
            const a = (i * 360) / n;
            return <div key={i} style={{position: 'absolute', left: '50%', top: '50%', lineHeight: 0, transform: `rotate(${a}deg) translateY(${-r(R - 70)}px) rotate(${-a}deg) translate(-50%,-50%)`, transformOrigin: '0 0', opacity: settled && i !== land ? 0.25 : 1}}>{glyph(e, 92)}</div>;
          })}
        </div>
        {settled ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${iosSpring(t - spin.to, SPRING.GENTLE)})`, filter: `drop-shadow(0 0 ${r(40)}px ${lv.accent})`}}>{glyph(wheel[land] ?? '', 250)}</div> : null}
      </div>
    );
  }

  const PENTA = [1, 1.122, 1.26, 1.498];
  const stag = (i: number) => staggerDelay(i, theme.motion.stagger.tight);
  const sounds: SfxEvent[] = [
    {sfx: 'swoosh-soft', at: 0.05, volume: 0.22},
    {sfx: 'tink', at: 0.15, volume: 0.3, rate: 1.5},
    ...[3, 2, 1].map((back): SfxEvent => ({sfx: 'thump', at: play.to - back, volume: 0.35, rate: 1.042})),
    {sfx: 'success', at: reveal.from, volume: 0.45},
    {sfx: 'shimmer', at: reveal.from + 0.2, volume: 0.2},
  ];
  const span = Math.max(0.01, play.to - play.from);
  if (type === 'blur-rush') sounds.push({sfx: 'tink', at: play.from + span / 3, volume: 0.3, rate: 1.26}, {sfx: 'tink', at: play.from + (2 * span) / 3, volume: 0.3, rate: 1.5});
  if (type === 'mash-up') sounds.push({sfx: 'tile', at: 0.15, volume: 0.32}, {sfx: 'tile', at: 0.3, volume: 0.32, rate: 1.335}, {sfx: 'taptic', at: reveal.from, volume: 0.4});
  if (type === 'odd-one-out') list(d.emojis).forEach((_, i) => sounds.push({sfx: 'tink', at: 0.2 + stag(i), volume: 0.3, rate: PENTA[i % 4]}));
  if (type === 'odd-one-out') sounds.push({sfx: 'taptic', at: reveal.from, volume: 0.4});
  if (type === 'missing-emoji') {
    list(d.sequence).forEach((_, i) => sounds.push({sfx: 'tink', at: 0.2 + stag(i), volume: 0.3, rate: PENTA[i % 4]}));
    sounds.push({sfx: 'swoosh-soft', at: reveal.from, volume: 0.25});
  }
  if (type === 'spin-wheel') {
    const n = Math.max(1, list(d.wheel).length);
    const total = Number(d.landIndex ?? 0) + 4 * n;
    const sp0 = phases.spin ?? {from: 2, to: 5};
    for (let k = 1; k <= total; k++) {
      const f = k / total;
      const at = sp0.from + (1 - Math.pow(1 - f, 1 / 3)) * (sp0.to - sp0.from);
      sounds.push({sfx: 'tink', at, volume: 0.12 + 0.2 * f, rate: 1.1 - 0.2 * f});
    }
    sounds.push({sfx: 'taptic', at: sp0.to, volume: 0.45});
  }
  const showTimer = t >= play.from - 0.2;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out, overflow: 'hidden'}}>
      <SfxTrack events={sounds} fps={theme.canvas.fps} />
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      <div style={{position: 'absolute', left: r(L.safeX), right: r(L.safeX), top: r(L.content.top), bottom: r(L.safeBottom), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', textAlign: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(14), ...riseStyle(intro, r(20))}}>
          <div style={{...glassPanel(theme, radius.pill, {accent: lv.accent, depth: 0.5}), padding: `${r(8)}px ${r(22)}px`}}><span style={textStyle(theme, 'label', {color: lv.accent})}>★ BONUS · {BADGE[type] ?? type}</span></div>
          <div style={textStyle(theme, 'body', {color: color.text.secondary, scale: 1.1})}>{bonus.title ?? CAPTION[type] ?? ''}</div>
        </div>
        <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: hasAnswerPic ? r(347) : undefined}}>
          <div style={{opacity: stageFade, transform: `scale(${1 - 0.06 * (1 - stageFade)})`}}>{stage}</div>
          {hasAnswerPic && cardIn > 0 ? (
            <div style={{position: 'absolute', left: '50%', top: '50%', width: r(520), height: r(347), marginLeft: -r(260), marginTop: -r(173.5), borderRadius: r(radius.xl), overflow: 'hidden', boxShadow: `0 ${r(24)}px ${r(60)}px rgba(0,0,0,0.45), 0 0 ${r(50)}px ${lv.accent}55`, opacity: clamp01(cardIn * 1.4), transform: `scale(${0.86 + 0.14 * cardIn})`}}>
              <Img src={staticFile(answerSrc)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.1 - 0.1 * easeOut((t - reveal.from) / 2.5)})`}} />
            </div>
          ) : null}
        </div>
        <div style={{height: r(110), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: showTimer ? clamp01((t - play.from + 0.2) * 4) : 0}}>
          <TimerPill theme={theme} t={t} start={play.from} duration={play.to - play.from} segments={8} accent={lv.accent} title={answer} morphAt={reveal.from} />
        </div>
      </div>
    </div>
  );
};
