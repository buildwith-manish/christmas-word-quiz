import React from 'react';
import {Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, lerp} from '../quiz/components/fx/rand';
import {BAND, CARD, cardLeft, cardWidth, FONT_DISPLAY, FONT_TEXT, H, IMG, labelSize, P, TINTS, W} from './design';
import type {WyrLevel, WyrSegment} from '../christmas-wyr/timeline';
import {choiceImagePath} from './images';
import {cardPose, crackerLean} from './cracker';
import {bangCenter, CrackerBang, CrackerRibbons} from './cracker-fx';
import {BaubleBadge, darkGlass, FlakePaper, glassBase, baubleScale, BaublePop, Lights, SnowCap, spring, Watermark} from './ui';

/** Seconds between one bauble popping and the next. */
const POP_STAGGER = 0.06;
/** Length of the ribbon-strain sound (cracker-strain.wav), seconds. It rises to its peak at the very end. */
const STRAIN_SEC = 3.4;

type QuestionSeg = Extract<WyrSegment, {kind: 'question'}>;

const Sfx: React.FC<{file: string; from: number; frames: number; volume?: number}> = ({file, from, frames, volume = 0.5}) => (
  <Sequence from={from} durationInFrames={frames} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

const rise = (t: number, at: number, dy = 60): React.CSSProperties => {
  const p = spring(t, at, 0.7, 0.05);
  return {opacity: clamp01(p * 1.5), transform: `translateY(${(1 - p) * dy}px)`, filter: `blur(${(1 - clamp01(p)) * 14}px)`};
};

const Brand: React.FC<{size: number}> = ({size}) => (
  <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{height: size, display: 'block'}} />
);

/** An app icon: a squircle with a gradient and a glossy top. */
const AppIcon: React.FC<{size: number; from: string; to: string; children?: React.ReactNode}> = ({size, from, to, children}) => (
  <div
    style={{
      position: 'relative',
      width: size,
      height: size,
      borderRadius: size * 0.23,
      background: `linear-gradient(160deg, ${from}, ${to})`,
      boxShadow: `0 ${size * 0.12}px ${size * 0.3}px rgba(0,0,0,0.4), inset 0 3px 0 rgba(255,255,255,0.55), inset 0 0 0 2px rgba(255,255,255,0.18)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    }}
  >
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '48%', background: 'linear-gradient(180deg, rgba(255,255,255,0.3), rgba(255,255,255,0))'}} />
    {children}
  </div>
);

/** ---------- Hook ---------- */
export const HookScreen: React.FC<{title: string; subtitle: string; frames: number}> = ({title, subtitle, frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [first, ...rest] = title.split(' ');
  const total = frames / fps;
  /** The whole screen glides up and out in the last 0.7 s. */
  const out = clamp01((t - (total - 0.7)) / 0.7);
  const eased = out * out * (3 - 2 * out);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-eased * 260}px) scale(${1 - eased * 0.06})`, opacity: 1 - eased}}>
      <Sfx file="shimmer.wav" from={0} frames={40} />
      <Sfx file="swoosh-soft.wav" from={Math.round((total - 0.7) * fps)} frames={40} volume={0.45} />
      <Lights x0={160} x1={W - 160} y={20} sag={30} count={13} t={t} scale={0.9} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, lineHeight: 1}}>
        <div
          style={{
            display: 'inline-block',
            fontSize: 420,
            letterSpacing: -14,
            background: 'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.72) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.35))',
            ...rise(t, 0.15, 90),
          }}
        >
          {first}
        </div>
        <div
          style={{
            fontSize: 232,
            letterSpacing: -7,
            marginTop: -10,
            background: `linear-gradient(180deg, #fff0b8 0%, ${P.gold} 55%, ${P.goldDeep} 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 14px 30px rgba(0,0,0,0.35))',
            ...rise(t, 0.4, 90),
          }}
        >
          {rest.join(' ')}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1030, display: 'flex', justifyContent: 'center', ...rise(t, 0.8, 50)}}>
        <div style={{...darkGlass, height: 130, padding: '0 70px', borderRadius: 65, display: 'flex', alignItems: 'center', fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 64, color: '#fff', letterSpacing: -0.5}}>
          {subtitle[0].toUpperCase() + subtitle.slice(1)}
        </div>
      </div>
    </div>
  );
};

/** ---------- Level: a glass card that springs up ---------- */
export const LevelScreen: React.FC<{level: WyrLevel; levelNumber: number; count: number; frames: number; thinkSec: number}> = ({
  level,
  levelNumber,
  count,
  frames,
  thinkSec,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const total = frames / fps;
  const sheet = spring(t, 0.05, 0.75, 0.1);
  const leave = clamp01((t - (total - 0.4)) / 0.4);
  const sheetW = 2060;
  const sheetH = 900;
  const y = lerp(H, 270, sheet) + leave * 240;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - leave}}>
      <Sfx file="swoosh-soft.wav" from={0} frames={40} />
      <Sfx file="chime.wav" from={20} frames={150} volume={0.35} />
      <div style={{position: 'absolute', left: W / 2 - sheetW / 2, top: y, width: sheetW, height: sheetH, borderRadius: 150, ...glassBase('rgba(18,26,54,0.55)', 0.5), fontFamily: FONT_TEXT, color: '#fff'}}>
        <Lights x0={190} x1={sheetW - 190} y={44} sag={26} count={11} t={t} phase={levelNumber} scale={0.85} />
        <div style={{position: 'absolute', left: 130, top: 215, display: 'flex', alignItems: 'center', gap: 110}}>
          <div style={{transform: `scale(${0.7 + 0.3 * spring(t, 0.3, 0.7, 0.2)})`, opacity: clamp01(spring(t, 0.3) * 2)}}>
            <AppIcon size={460} from={level.accent} to={`${level.accent}88`}>
              <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 340, color: '#fff', textShadow: '0 10px 30px rgba(0,0,0,0.3)', lineHeight: 1, marginTop: 14}}>{levelNumber}</div>
            </AppIcon>
          </div>
          <div style={{width: 1280}}>
            <div style={{fontSize: 54, fontWeight: 700, letterSpacing: 14, color: level.accent, ...rise(t, 0.35, 30)}}>LEVEL {levelNumber}</div>
            <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: level.name.length > 18 ? 150 : 205, lineHeight: 1.02, letterSpacing: -5, marginTop: 12, ...rise(t, 0.45, 40)}}>{level.name}</div>
            <div style={{fontSize: 60, fontWeight: 500, opacity: 0.82, marginTop: 26, ...rise(t, 0.6, 30)}}>{level.tagline}</div>
            <div style={{display: 'flex', gap: 24, marginTop: 52, ...rise(t, 0.75, 30)}}>
              {[`${count} questions`, `${thinkSec} sec each`].map((txt) => (
                <div key={txt} style={{...darkGlass, height: 100, padding: '0 46px', borderRadius: 50, display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 700}}>
                  {txt}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** ---------- Question ---------- */
const CardLabel: React.FC<{text: string; n: number}> = ({text, n}) => (
  <div
    style={{
      textAlign: 'center',
      fontFamily: FONT_DISPLAY,
      fontWeight: 700,
      fontSize: labelSize(text, n),
      lineHeight: 1.04,
      letterSpacing: -0.035 * labelSize(text, n),
      color: '#fff',
      textShadow: '0 8px 30px rgba(0,0,0,0.28)',
      textWrap: 'balance',
    } as React.CSSProperties}
  >
    {text}
  </div>
);

const TimerDial: React.FC<{remaining: number; elapsed: number; thinkSec: number; scale: number; opacity: number; tick: number}> = ({remaining, elapsed, thinkSec, scale, opacity, tick}) => {
  const R = 118;
  const C = 2 * Math.PI * R;
  const hot = remaining <= 1.5;
  return (
    <div style={{position: 'absolute', left: W / 2 - 150, top: 1168, width: 300, height: 300, borderRadius: '50%', opacity, transform: `scale(${scale * (1 + tick)})`, ...darkGlass, background: 'rgba(8,14,32,0.62)'}}>
      <svg width={300} height={300} viewBox="0 0 300 300" style={{position: 'absolute', inset: 0}}>
        <circle cx={150} cy={150} r={R} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={18} />
        <circle cx={150} cy={150} r={R} fill="none" stroke={hot ? P.cran : P.gold} strokeWidth={18} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (elapsed / thinkSec)} transform="rotate(-90 150 150)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 164, color: '#fff', fontVariantNumeric: 'tabular-nums', marginTop: 6}}>
        {Math.max(1, Math.ceil(remaining))}
      </div>
    </div>
  );
};

export const QuestionScreen: React.FC<{seg: QuestionSeg; num: number; total: number; askComment: boolean}> = ({seg, num, total, askComment}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const {q, level, enterFrames, thinkFrames, thinkSec} = seg;
  const n = q.options.length;
  const tints = TINTS[n];
  const accent = level.accent;
  const enterEnd = enterFrames / fps;
  const thinkEnd = (enterFrames + thinkFrames) / fps;
  const elapsed = clamp01((t - enterEnd) / thinkSec) * thinkSec;
  const remaining = Math.max(0, thinkSec - elapsed);
  const pickT = Math.max(0, t - thinkEnd);
  const pickIn = spring(pickT, 0, 0.55, 0.18);
  const tickFrac = elapsed - Math.floor(elapsed);
  const tick = t > enterEnd && pickT === 0 ? Math.exp(-tickFrac * 10) * 0.07 : 0;
  const prompt = q.prompt ?? 'Would you rather';
  /** Strain on the ribbon: builds with the timer, released by the bang. */
  const lean = crackerLean(elapsed, thinkSec, pickT);
  const strainFrames = Math.min(Math.round(STRAIN_SEC * fps), thinkFrames);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Sfx file="swoosh-soft.wav" from={0} frames={40} volume={0.4} />
      {[0, 1, 2].slice(0, n).map((i) => <Sfx key={i} file="pop.wav" from={Math.round((0.2 + i * 0.07) * fps)} frames={20} volume={0.25} />)}
      {thinkSec >= 3 && [3, 2, 1].map((k) => <Sfx key={k} file="tink.wav" from={Math.round(enterFrames + (thinkSec - k) * fps)} frames={14} volume={0.45} />)}
      <Sfx file="cracker-strain.wav" from={enterFrames + thinkFrames - strainFrames} frames={strainFrames} volume={0.2} />
      <Sfx file="cracker-bang.wav" from={enterFrames + thinkFrames} frames={Math.round(1.2 * fps)} volume={0.85} />
      {q.options.map((_, i) => <Sfx key={`bp${i}`} file="pop.wav" from={enterFrames + thinkFrames + Math.round(i * POP_STAGGER * fps)} frames={20} volume={0.4} />)}
      <Sfx file="notif.wav" from={enterFrames + thinkFrames} frames={Math.round(1.2 * fps)} volume={0.35} />

      <Watermark t={t} />

      {/* cards */}
      {q.options.map((opt, i) => {
        const enter = spring(t, i * 0.07, 0.7, 0.1);
        const left = cardLeft(i, n);
        const wCard = cardWidth(n);
        // the ribbon pulls the cards apart as the timer runs; tilt is about the bottom center, so the tops move apart
        const pose = cardPose(i, n, lean);
        const tremble = pickT <= 0 ? Math.sin(t * 46 + i * 2.1) * 0.14 * lean * lean : 0;
        const pivot = CARD.height / 2;
        const swing = Math.sin(t * 1.6 + i * 1.3) * 5;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left,
              top: CARD.top,
              width: wCard,
              height: CARD.height,
              borderRadius: CARD.radius,
              transform: `translateX(${pose.dx}px) translateY(${(1 - enter) * 420}px) translateY(${pivot}px) rotate(${pose.deg + tremble}deg) translateY(${-pivot}px) scale(${0.9 + 0.1 * clamp01(enter)})`,
              opacity: clamp01(enter * 2.2),
              ...glassBase(`linear-gradient(170deg, ${tints[i][0]}C4, ${tints[i][1]}9C)`, 0.45),
              overflow: 'hidden',
            }}
          >
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '46%', background: 'linear-gradient(180deg, rgba(255,255,255,0.26), rgba(255,255,255,0))'}} />
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: '40%', background: `radial-gradient(ellipse at 50% 120%, ${tints[i][0]}99, transparent 70%)`}} />
            <FlakePaper width={wCard} height={CARD.height} shift={t * 14} />
            {/* picture */}
            <div
              style={{
                position: 'absolute',
                left: IMG.inset,
                right: IMG.inset,
                top: IMG.inset,
                height: IMG.height,
                borderRadius: IMG.radius,
                overflow: 'hidden',
                boxShadow: `0 18px 40px rgba(0,0,0,0.35), inset 0 0 0 3px rgba(255,255,255,0.4)`,
                background: 'rgba(5,10,23,0.5)',
              }}
            >
              <Img src={staticFile(choiceImagePath(q.id, i))} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
              <div style={{position: 'absolute', inset: 0, borderRadius: IMG.radius, boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.45), inset 0 -60px 80px -40px rgba(0,0,0,0.25)'}} />
            </div>
            <Lights x0={70} x1={wCard - 70} y={IMG.inset + 14} sag={22} count={n === 3 ? 5 : 8} t={t} phase={i * 2} scale={0.8} />
            <SnowCap width={wCard} seed={i + 3 + Math.round(n * 7)} />
            {baubleScale(pickT - i * POP_STAGGER) !== null && (
              <div style={{position: 'absolute', left: IMG.inset + 14, top: IMG.inset + 80, transform: `scale(${baubleScale(pickT - i * POP_STAGGER)})`}}>
                <BaubleBadge letter={String.fromCharCode(65 + i)} tint={tints[i]} size={n === 3 ? 112 : 136} swing={swing} />
              </div>
            )}
            {/* text band */}
            <div style={{position: 'absolute', left: 40, right: 40, top: BAND.top, bottom: BAND.pad, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <CardLabel text={opt} n={n} />
            </div>
          </div>
        );
      })}

      {/* the cracker: a ribbon joins the cards and tightens with the timer, then snaps at the reveal */}
      <CrackerRibbons n={n} t={t} enterEnd={enterEnd} lean={lean} pickT={pickT} />
      <CrackerBang centers={Array.from({length: n - 1}, (_, j) => bangCenter(j, n))} pickT={pickT} />

      {/* the baubles pop at the reveal: ring, then shards and glitter falling */}
      {q.options.map((_, i) => {
        const size = n === 3 ? 112 : 136;
        return (
          <div key={i} style={{position: 'absolute', left: cardLeft(i, n) + IMG.inset + 14 + size / 2, top: CARD.top + IMG.inset + 80 + size / 2, zIndex: 40}}>
            <BaublePop t={pickT - i * POP_STAGGER} seed={i + 1} tint={tints[i]} size={size} />
          </div>
        );
      })}

      {/* "or" capsules over the seams */}
      {Array.from({length: n - 1}, (_, i) => {
        const x = cardLeft(i, n) + cardWidth(n) + CARD.gap / 2;
        const p = spring(t, 0.25 + i * 0.05, 0.6, 0.25);
        return (
          <div key={i} style={{position: 'absolute', left: x - 82, top: CARD.top + CARD.height / 2 - 56, width: 164, height: 112, borderRadius: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 66, color: '#fff', transform: `scale(${p})`, opacity: clamp01(p * 2), ...darkGlass, background: 'rgba(10,16,34,0.72)'}}>
            or
          </div>
        );
      })}

      {/* top band: counter, level, then the prompt that turns into the comment call */}
      <div style={{position: 'absolute', left: 96, top: 66, height: 84, padding: '0 38px', borderRadius: 42, display: 'flex', alignItems: 'center', fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 44, color: '#fff', fontVariantNumeric: 'tabular-nums', ...darkGlass, ...rise(t, 0.1, 30)}}>
        {num} / {total}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 244, display: 'flex', justifyContent: 'center', fontFamily: FONT_TEXT}}>
        <div style={{position: 'relative', height: 118, borderRadius: 59, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 72px', whiteSpace: 'nowrap', fontWeight: 700, color: '#fff', ...darkGlass, ...(pickT > 0 && askComment ? {background: `linear-gradient(180deg, ${P.gold}, ${P.goldDeep})`, color: '#3a1b00', transform: `scale(${0.94 + 0.06 * pickIn})`} : rise(t, 0.2, 30))}}>
          <span style={{fontSize: pickT > 0 && askComment ? 68 : prompt.length > 26 ? 58 : 66, letterSpacing: -0.5}}>{pickT > 0 && askComment ? 'Comment your pick' : prompt}</span>
        </div>
      </div>

      <TimerDial remaining={remaining} elapsed={elapsed} thinkSec={thinkSec} scale={0.62 * (0.6 + 0.4 * spring(t, 0.3, 0.6, 0.2)) * (1 - 0.3 * pickIn)} opacity={1 - pickIn} tick={tick} />
    </div>
  );
};

/** ---------- End: an alert dialog ---------- */
export const EndScreen: React.FC<{frames: number}> = ({frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const total = frames / fps;
  const leave = clamp01((t - (total - 0.8)) / 0.8);
  const dlg = spring(t, 0.15, 0.6, 0.2);
  const dw = 1560;
  const row: React.CSSProperties = {height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_TEXT, fontSize: 76};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - leave}}>
      <Sfx file="success.wav" from={0} frames={90} volume={0.4} />
      <Sfx file="notif.wav" from={Math.round(0.9 * fps)} frames={60} volume={0.4} />
      <div style={{position: 'absolute', left: W / 2 - dw / 2, top: 300, width: dw, borderRadius: 120, overflow: 'hidden', transform: `scale(${0.8 + 0.2 * dlg})`, opacity: clamp01(dlg * 2), ...glassBase('rgba(20,28,58,0.62)', 0.55)}}>
        <Lights x0={160} x1={dw - 160} y={30} sag={24} count={9} t={t} scale={0.85} />
        <div style={{padding: '150px 100px 80px', textAlign: 'center', color: '#fff', fontFamily: FONT_DISPLAY, fontWeight: 700}}>
          <div style={{fontSize: 190, lineHeight: 1.0, letterSpacing: -6, ...rise(t, 0.3, 40)}}>Which side</div>
          <div style={{fontSize: 190, lineHeight: 1.0, letterSpacing: -6, background: `linear-gradient(180deg, #fff0b8, ${P.gold} 60%, ${P.goldDeep})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', display: 'inline-block', ...rise(t, 0.45, 40)}}>are you on?</div>
          <div style={{fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 56, opacity: 0.85, marginTop: 36, ...rise(t, 0.7, 30)}}>Tell us your hardest pick in the comments.</div>
        </div>
        <div style={{height: 2, background: 'rgba(255,255,255,0.22)'}} />
        <div style={{display: 'flex'}}>
          <div style={{...row, flex: 1, color: P.ice, fontWeight: 500, borderRight: '2px solid rgba(255,255,255,0.22)'}}>Comment</div>
          <div style={{...row, flex: 1, color: '#ff6b7e', fontWeight: 700}}>Subscribe</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: W / 2 - 70, top: 1170, ...rise(t, 1.1, 40)}}>
        <Brand size={140} />
      </div>
    </div>
  );
};
