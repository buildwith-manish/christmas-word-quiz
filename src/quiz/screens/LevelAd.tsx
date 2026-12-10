import React from 'react';
import {SPRING, iosEase, iosSpring} from '../../kit/motion';
import {SfxTrack, type SfxEvent} from '../sound/SfxTrack';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';
import {clamp01, exitSpring, springIn, timeOf, type LevelRef} from './shared';

export type LevelAdProps = {theme: QuizTheme; frame: number; dur: number; level: LevelRef; title: string; subtitle?: string; levelNumber: number; levelCount: number; stars?: number; starTotal?: number};

const STAR = 'M12 2.4l2.95 6.2 6.8.9-5 4.7 1.25 6.7L12 17.5l-6 3.4 1.25-6.7-5-4.7 6.8-.9z';
const PENTA = [1, 1.122, 1.26, 1.498];
const rnd = (i: number, k: number) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;

/** Level intro as a product-ad title sequence: accent bloom, a giant numeral that pulls into focus with one light glint,
 *  tracked label, word-by-word title, three stars, and a segmented progress capsule. All motion is spring/iosEase. */
export const LevelAd: React.FC<LevelAdProps> = ({theme, frame, dur, level, title, subtitle, levelNumber, levelCount, stars = levelNumber, starTotal = 3}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const F = L.frame.h;
  const r = (n: number) => ref(theme.canvas, n);
  const {color} = theme.quiz;
  const out = exitSpring(t, dur, 0.5);

  const bloom = springIn(t, 0.05, SPRING.SMOOTH);
  const breathe = 1 + 0.04 * Math.sin(t * 1.6);
  const np = iosEase(clamp01((t - 0.15) / 0.8));
  const numP = springIn(t, 0.15, SPRING.GENTLE);
  const lab = springIn(t, 0.45, SPRING.GENTLE);
  const sub = springIn(t, 1.1, SPRING.GENTLE);
  const glint = -25 + 150 * iosEase(clamp01((t - 1.45) / 0.9));
  const words = title.split(' ');
  const barP = iosEase(clamp01((t - 1.0) / 0.9));

  const flakes = Array.from({length: 26}, (_, i) => {
    const size = 3 + rnd(i, 1) * 7;
    const y = ((rnd(i, 2) * 130 + t * (14 + rnd(i, 3) * 22)) % 130) - 15;
    const x = rnd(i, 4) * 100 + Math.sin(t * 0.8 + i) * 1.5;
    return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: r(size), height: r(size), borderRadius: '50%', background: '#fff', opacity: (0.18 + rnd(i, 5) * 0.4) * clamp01(bloom), filter: size > 7 ? `blur(${r(2)}px)` : undefined}} />;
  });

  const bokeh = Array.from({length: 9}, (_, i) => {
    const size = 38 + rnd(i, 7) * 70;
    const x = rnd(i, 8) * 100 + Math.sin(t * 0.35 + i * 2) * 3;
    const y = rnd(i, 9) * 100 + Math.cos(t * 0.3 + i) * 3;
    return <div key={`b${i}`} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: r(size * (F / 1080) * 1.4), height: r(size * (F / 1080) * 1.4), borderRadius: '50%', background: i % 2 ? '#fff' : lv.accent, opacity: (0.05 + rnd(i, 10) * 0.08) * clamp01(bloom) * (0.75 + 0.25 * Math.sin(t * 1.3 + i)), filter: `blur(${r(F * 0.006)}px)`}} />;
  });
  const ringP = iosEase(clamp01((t - 0.3) / 0.9));
  const streakP = iosEase(clamp01((t - 0.25) / 0.45));
  const streakOut = 1 - iosEase(clamp01((t - 0.75) / 0.6));
  const sounds: SfxEvent[] = [
    {sfx: 'swoosh-soft', at: 0.1, volume: 0.25},
    {sfx: 'taptic', at: 0.3, volume: 0.45},
    {sfx: 'tink', at: 0.5, volume: 0.25, rate: 1.5},
    {sfx: 'shimmer', at: 1.45, volume: 0.18},
    ...Array.from({length: stars}, (_, i): SfxEvent => ({sfx: 'tink', at: 1.2 + i * 0.14, volume: 0.3, rate: PENTA[i % 4] * 1.2})),
    {sfx: 'success', at: 1.2 + stars * 0.14, volume: 0.3},
  ];

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <SfxTrack events={sounds} fps={theme.canvas.fps} />
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      <div style={{position: 'absolute', left: '50%', top: '46%', width: r(F * 1.7), height: r(F * 1.7), marginLeft: -r(F * 0.85), marginTop: -r(F * 0.85), borderRadius: '50%', background: `radial-gradient(circle, ${lv.accent} 0%, transparent 62%)`, opacity: 0.5 * clamp01(bloom) * (1 - out), transform: `scale(${(0.4 + 0.6 * clamp01(bloom)) * breathe})`, filter: `blur(${r(40)}px)`, mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>{bokeh}{flakes}</div>
      <div style={{position: 'absolute', left: '50%', top: '37%', width: r(F * 0.5), height: r(F * 0.5), marginLeft: -r(F * 0.25), marginTop: -r(F * 0.25), borderRadius: '50%', border: `${r(2)}px solid ${lv.accent}`, opacity: 0.55 * (1 - ringP) * (1 - out), transform: `scale(${0.5 + 1.6 * ringP})`, boxShadow: `0 0 ${r(F * 0.03)}px ${lv.accent}`}} />
      <div style={{position: 'absolute', left: '50%', top: '37%', width: r(F * 1.7), height: r(2), marginLeft: -r(F * 0.85), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)', opacity: 0.8 * streakOut * (1 - out), transform: `scaleX(${streakP})`}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: 1 - out, transform: `translateY(${-r(F * 0.02) * out}px) scale(${1 + 0.05 * out})`, filter: out > 0 ? `blur(${r(F * 0.014) * out}px)` : undefined}}>
        <div style={{...textStyle(theme, 'label', {color: lv.accent}), fontSize: r(F * 0.028), fontWeight: 600, letterSpacing: `${0.62 - 0.3 * clamp01(lab)}em`, opacity: clamp01(lab), transform: `translateY(${r(F * 0.02) * (1 - clamp01(lab))}px)`, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: r(F * 0.022)}}><i style={{display: 'block', width: r(F * 0.06) * clamp01(lab), height: r(1.5), background: `linear-gradient(90deg, transparent, ${lv.accent})`}} />Level {levelNumber}<i style={{display: 'block', width: r(F * 0.06) * clamp01(lab), height: r(1.5), background: `linear-gradient(270deg, transparent, ${lv.accent})`}} /></div>
        <div style={{height: r(F * 0.4), lineHeight: 0.82, fontSize: r(F * 0.5), fontWeight: 700, fontFamily: theme.quiz.font.number ?? theme.quiz.font.text, letterSpacing: '-0.04em', margin: `${r(F * 0.025)}px 0 ${r(F * 0.01)}px`, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: `linear-gradient(105deg, transparent ${glint - 24}%, rgba(255,255,255,0.7) ${glint}%, transparent ${glint + 24}%), linear-gradient(180deg, #ffffff 8%, ${lv.accent} 100%)`, clipPath: `inset(${100 - 100 * np}% 0 0 0)`, opacity: clamp01(numP * 1.6), transform: `scale(${1.16 - 0.16 * clamp01(numP)})`, WebkitTextStroke: `${r(1.2)}px rgba(255,255,255,0.28)`, filter: `blur(${r(F * 0.03) * (1 - clamp01(numP * 1.3))}px)`}}>{levelNumber}</div>
        <div style={{display: 'flex', gap: r(F * 0.026), justifyContent: 'center', flexWrap: 'wrap'}}>
          {words.map((w, i) => {
            const p = springIn(t, 0.7 + i * 0.1, SPRING.GENTLE);
            return <span key={i} style={{...textStyle(theme, 'hero', {color: color.text.primary}), fontSize: r(F * 0.095), letterSpacing: '-0.02em', textShadow: `0 ${r(F * 0.006)}px ${r(F * 0.03)}px rgba(0,0,0,0.35)`, opacity: clamp01(p), transform: `translateY(${r(F * 0.035) * (1 - clamp01(p))}px)`, filter: `blur(${r(F * 0.012) * (1 - clamp01(p))}px)`}}>{w}</span>;
          })}
        </div>
        {subtitle ? <div style={{...textStyle(theme, 'body', {color: color.text.secondary}), fontSize: r(F * 0.03), marginTop: r(F * 0.012), opacity: clamp01(sub), transform: `translateY(${r(F * 0.015) * (1 - clamp01(sub))}px)`}}>{subtitle}</div> : null}
        <div style={{...glassPanel(theme, theme.quiz.radius.xl, {accent: lv.accent, depth: 0.5}), marginTop: r(F * 0.035), padding: `${r(F * 0.024)}px ${r(F * 0.05)}px ${r(F * 0.028)}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: clamp01(sub), transform: `translateY(${r(F * 0.02) * (1 - clamp01(sub))}px)`}}>
        <div style={{display: 'flex', gap: r(F * 0.018)}}>
          {Array.from({length: starTotal}, (_, i) => {
            const on = i < stars;
            const p = on ? iosSpring(t - (1.2 + i * 0.14), SPRING.SNAPPY) : springIn(t, 1.2 + i * 0.14, SPRING.GENTLE);
            return (
              <svg key={i} viewBox="0 0 24 24" style={{width: r(F * 0.058), height: r(F * 0.058), overflow: 'visible', opacity: clamp01(p) * (on ? 1 : 0.35), transform: `scale(${0.3 + 0.7 * p})`, filter: on ? `drop-shadow(0 0 ${r(F * 0.018) * clamp01(p)}px ${lv.accent})` : undefined}}>
                <path d={STAR} fill={on ? lv.accent : 'none'} stroke={on ? 'none' : 'rgba(255,255,255,0.7)'} strokeWidth={1.2} strokeLinejoin="round" />
              </svg>
            );
          })}
        </div>
        <div style={{display: 'flex', gap: r(F * 0.01), marginTop: r(F * 0.026), width: r(F * 0.56)}}>
          {Array.from({length: levelCount}, (_, i) => {
            const fill = i < levelNumber - 1 ? 1 : i === levelNumber - 1 ? barP : 0;
            return (
              <div key={i} style={{flex: 1, height: r(F * 0.0085), borderRadius: 999, background: 'rgba(255,255,255,0.18)', overflow: 'hidden'}}>
                <div style={{width: `${fill * 100}%`, height: '100%', borderRadius: 999, background: lv.accent, boxShadow: i === levelNumber - 1 ? `0 0 ${r(F * 0.014)}px ${lv.accent}` : undefined}} />
              </div>
            );
          })}
        </div>
        </div>
      </div>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, transparent 52%, rgba(0,0,0,0.5) 100%)'}} />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.07, mixBlendMode: 'overlay', backgroundSize: `${r(260)}px ${r(260)}px`, backgroundPosition: `${(frame * 37) % 260}px ${(frame * 53) % 260}px`, backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 -0.1'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"}} />
    </div>
  );
};
