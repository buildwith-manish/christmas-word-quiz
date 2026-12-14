import React from 'react';
import {Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, lerp} from '../quiz/components/fx/rand';
import {CARD, cardLeft, cardWidth, FONT_DISPLAY, FONT_TEXT, H, labelSize, LOCK_DATE, LOCK_TIME, P, TINTS, W} from './design';
import type {WyrLevel, WyrSegment} from '../christmas-wyr/timeline';
import {BaubleBadge, darkGlass, FlakePaper, glassBase, HomeIndicator, Island, LevelChip, Lights, SnowCap, spring, StatusBar} from './ui';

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

/** A small stroked gift box, for bonus rounds and the lock screen. */
const GiftGlyph: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{display: 'block'}}>
    <rect x="8" y="26" width="48" height="30" rx="5" />
    <rect x="5" y="18" width="54" height="10" rx="4" />
    <path d="M32 18 V56" />
    <path d="M32 18 C20 18 14 6 22 6 C28 6 32 12 32 18 C32 12 36 6 42 6 C50 6 44 18 32 18" />
  </svg>
);

const StarGlyph: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{display: 'block'}}>
    <path d="M32 5 L39 24 L59 25 L43 38 L49 58 L32 46 L15 58 L21 38 L5 25 L25 24 Z" fill={color} />
  </svg>
);

/** ---------- Hook: the lock screen ---------- */
export const HookScreen: React.FC<{title: string; subtitle: string; frames: number}> = ({title, subtitle, frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [first, ...rest] = title.split(' ');
  const total = frames / fps;
  /** Swipe up to unlock in the last 0.7 s. */
  const unlock = clamp01((t - (total - 0.7)) / 0.7);
  const eased = unlock * unlock * (3 - 2 * unlock);
  const note = spring(t, 1.1, 0.7, 0.12);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-eased * 260}px) scale(${1 - eased * 0.06})`, opacity: 1 - eased}}>
      <Sfx file="shimmer.wav" from={0} frames={40} />
      <Sfx file="notif.wav" from={Math.round(1.1 * fps)} frames={60} volume={0.55} />
      <Sfx file="swoosh-soft.wav" from={Math.round((total - 0.7) * fps)} frames={40} volume={0.45} />
      <StatusBar time={LOCK_TIME} />
      <Lights x0={160} x1={W - 160} y={150} sag={30} count={13} t={t} scale={0.9} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: FONT_TEXT, fontWeight: 600, fontSize: 70, letterSpacing: 0.5, color: 'rgba(255,255,255,0.88)', ...rise(t, 0.1, 30)}}>
        {LOCK_DATE}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, lineHeight: 1}}>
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
            ...rise(t, 0.25, 90),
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
            ...rise(t, 0.5, 90),
          }}
        >
          {rest.join(' ')}
        </div>
      </div>
      {/* the notification */}
      <div style={{position: 'absolute', left: W / 2 - 720, top: 1010, width: 1440, transform: `translateY(${(1 - note) * -260}px) scale(${0.94 + 0.06 * note})`, opacity: clamp01(note * 2)}}>
        <div style={{...darkGlass, display: 'flex', alignItems: 'center', gap: 36, height: 210, padding: '0 44px', borderRadius: 78, fontFamily: FONT_TEXT, color: '#fff'}}>
          <AppIcon size={130} from={P.cran} to={P.cranDeep}>
            <StarGlyph size={74} color={P.gold} />
          </AppIcon>
          <div style={{flex: 1}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 32, fontWeight: 600, opacity: 0.7, letterSpacing: 0.5}}>
              <span>WOULD YOU RATHER</span>
              <span>now</span>
            </div>
            <div style={{fontSize: 62, fontWeight: 700, letterSpacing: -1, marginTop: 8}}>{subtitle[0].toUpperCase() + subtitle.slice(1)}</div>
            <div style={{fontSize: 40, fontWeight: 500, opacity: 0.8, marginTop: 4}}>Swipe up and pick a side</div>
          </div>
        </div>
      </div>
      {/* lock-screen buttons */}
      {[0, 1].map((i) => (
        <div key={i} style={{position: 'absolute', bottom: 120, [i === 0 ? 'left' : 'right']: 150, width: 150, height: 150, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', ...darkGlass, ...rise(t, 1.5 + i * 0.1, 40)}}>
          {i === 0 ? <StarGlyph size={64} color={P.gold} /> : <GiftGlyph size={70} color={P.cream} />}
        </div>
      ))}
      <div style={{position: 'absolute', left: W / 2 - 330, bottom: 34, width: 660, height: 16, borderRadius: 8, background: '#fff', transform: `translateY(${-eased * 40}px)`}} />
      <div style={{position: 'absolute', right: 80, bottom: 70, opacity: 0.0}}>
        <Brand size={110} />
      </div>
    </div>
  );
};

/** ---------- Level: a bottom sheet ---------- */
export const LevelScreen: React.FC<{level: WyrLevel; levelNumber: number; levelCount: number; count: number; frames: number; thinkSec: number}> = ({
  level,
  levelNumber,
  levelCount,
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
  const sheetH = 1250;
  const y = lerp(H, 360, sheet) + leave * 240;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - leave}}>
      <Sfx file="swoosh-soft.wav" from={0} frames={40} />
      <Sfx file="chime.wav" from={20} frames={150} volume={0.35} />
      <StatusBar />
      <div style={{position: 'absolute', left: W / 2 - sheetW / 2, top: y, width: sheetW, height: sheetH, borderRadius: 150, ...glassBase('rgba(18,26,54,0.55)', 0.5), fontFamily: FONT_TEXT, color: '#fff'}}>
        <div style={{position: 'absolute', left: sheetW / 2 - 90, top: 26, width: 180, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.5)'}} />
        <Lights x0={190} x1={sheetW - 190} y={44} sag={26} count={11} t={t} phase={levelNumber} scale={0.85} />
        <div style={{position: 'absolute', left: 130, top: 250, display: 'flex', alignItems: 'center', gap: 110}}>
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
        {/* page dots */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', gap: 22}}>
          {Array.from({length: levelCount}, (_, i) => (
            <div key={i} style={{width: i + 1 === levelNumber ? 70 : 22, height: 22, borderRadius: 11, background: i + 1 === levelNumber ? level.accent : 'rgba(255,255,255,0.35)'}} />
          ))}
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
    <div style={{position: 'absolute', left: W / 2 - 150, top: 1050, width: 300, height: 300, borderRadius: '50%', opacity, transform: `scale(${scale * (1 + tick)})`, ...darkGlass, background: 'rgba(8,14,32,0.62)'}}>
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

export const QuestionScreen: React.FC<{seg: QuestionSeg; progress: number}> = ({seg, progress}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const {q, level, label, enterFrames, thinkFrames, thinkSec} = seg;
  const n = q.options.length;
  const tints = TINTS[n];
  const bonus = q.bonus === true;
  const accent = bonus ? P.gold : level.accent;
  const enterEnd = enterFrames / fps;
  const thinkEnd = (enterFrames + thinkFrames) / fps;
  const elapsed = clamp01((t - enterEnd) / thinkSec) * thinkSec;
  const remaining = Math.max(0, thinkSec - elapsed);
  const pickT = Math.max(0, t - thinkEnd);
  const pickIn = spring(pickT, 0, 0.55, 0.18);
  const islandOpen = spring(t, 0.12, 0.6, 0.22);
  const islandPick = pickT > 0 ? pickIn : 0;
  const tickFrac = elapsed - Math.floor(elapsed);
  const tick = t > enterEnd && pickT === 0 ? Math.exp(-tickFrac * 10) * 0.07 : 0;
  const prompt = q.prompt ?? 'Would you rather';
  const islandW = Math.min(1500, Math.max(980, 300 + prompt.length * (prompt.length > 26 ? 29 : 34) + 140));

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Sfx file="swoosh-soft.wav" from={0} frames={40} volume={0.4} />
      {[0, 1, 2].slice(0, n).map((i) => <Sfx key={i} file="pop.wav" from={Math.round((0.2 + i * 0.07) * fps)} frames={20} volume={0.25} />)}
      {thinkSec >= 3 && [3, 2, 1].map((k) => <Sfx key={k} file="tink.wav" from={Math.round(enterFrames + (thinkSec - k) * fps)} frames={14} volume={0.45} />)}
      <Sfx file="notif.wav" from={enterFrames + thinkFrames} frames={Math.round(1.2 * fps)} volume={0.5} />

      <StatusBar />
      <LevelChip name={bonus ? `Bonus · ${level.name}` : level.name} accent={accent} />

      {/* cards */}
      {q.options.map((opt, i) => {
        const enter = spring(t, i * 0.07, 0.7, 0.1);
        const left = cardLeft(i, n);
        const wCard = cardWidth(n);
        const float = enter >= 1 ? Math.sin(t * 1.5 + i * 1.7) * 7 : 0;
        const press = pickT > 0 ? 1 - 0.018 * Math.sin(Math.min(pickT, 0.5) * Math.PI) : 1;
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
              transform: `translateY(${(1 - enter) * 420 + float}px) scale(${(0.9 + 0.1 * clamp01(enter)) * press})`,
              opacity: clamp01(enter * 2.2),
              ...glassBase(`linear-gradient(170deg, ${tints[i][0]}C4, ${tints[i][1]}9C)`, 0.45),
              overflow: 'hidden',
              ...(bonus ? {boxShadow: `0 40px 100px rgba(0,0,0,0.45), inset 0 0 0 6px ${P.gold}, inset 0 3px 0 rgba(255,255,255,0.5)`} : {}),
            }}
          >
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '46%', background: 'linear-gradient(180deg, rgba(255,255,255,0.26), rgba(255,255,255,0))'}} />
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: '40%', background: `radial-gradient(ellipse at 50% 120%, ${tints[i][0]}99, transparent 70%)`}} />
            <FlakePaper width={wCard} height={CARD.height} shift={t * 14} />
            <Lights x0={70} x1={wCard - 70} y={44} sag={22} count={n === 3 ? 5 : 8} t={t} phase={i * 2} scale={0.8} />
            <SnowCap width={wCard} seed={i + 3 + Math.round(n * 7)} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center'}}>
              <BaubleBadge letter={String.fromCharCode(65 + i)} tint={tints[i]} size={n === 3 ? 140 : 170} swing={swing} />
            </div>
            <div style={{position: 'absolute', left: 75, right: 75, top: 400, bottom: 70, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <CardLabel text={opt} n={n} />
            </div>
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

      {/* Dynamic Island: label + prompt, then the comment call to action */}
      <Island open={Math.max(islandOpen * (1 - islandPick), 0) + islandPick * 1} width={islandPick > 0.5 ? 1320 : islandW} height={islandPick > 0.5 ? 190 : 150}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, padding: '0 56px', fontFamily: FONT_TEXT, color: '#fff', whiteSpace: 'nowrap'}}>
          {islandPick > 0.5 ? (
            <>
              <div style={{width: 18, height: 18, borderRadius: 9, background: P.gold, boxShadow: `0 0 20px ${P.gold}`}} />
              <div style={{fontSize: 70, fontWeight: 700, letterSpacing: -1}}>Comment your pick</div>
              <div style={{height: 100, padding: '0 44px', borderRadius: 50, background: `linear-gradient(180deg, ${P.gold}, ${P.goldDeep})`, color: '#3a1b00', fontWeight: 700, fontSize: 56, display: 'flex', alignItems: 'center'}}>A or B?</div>
            </>
          ) : (
            <>
              <div style={{height: 84, padding: '0 34px', borderRadius: 42, background: 'rgba(255,255,255,0.16)', fontWeight: 700, fontSize: 46, color: bonus ? P.gold : '#fff', display: 'flex', alignItems: 'center', gap: 16, fontVariantNumeric: 'tabular-nums'}}>
                {bonus && <GiftGlyph size={46} color={P.gold} />}
                {label}
              </div>
              <div style={{fontSize: (prompt.length > 26 ? 52 : 62), fontWeight: 700, letterSpacing: -0.5}}>{prompt}</div>
            </>
          )}
        </div>
      </Island>

      <TimerDial remaining={remaining} elapsed={elapsed} thinkSec={thinkSec} scale={(0.6 + 0.4 * spring(t, 0.3, 0.6, 0.2)) * (1 - 0.3 * pickIn)} opacity={1 - pickIn} tick={tick} />
      <HomeIndicator progress={progress} />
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
      <StatusBar />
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
      <HomeIndicator progress={1} />
    </div>
  );
};
