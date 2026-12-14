import React from 'react';
import {Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {iosSpring} from '../kit/motion';
import {clamp01} from '../quiz/components/fx/rand';
import {C, FONT_DISPLAY, FONT_TEXT, H, labelSize, PANEL_COLORS, panelClip, seamX, textWidth, W} from './design';
import {GiftIcon, HangingBauble, LightString} from './fx';
import type {WyrLevel, WyrSegment} from './timeline';

type QuestionSeg = Extract<WyrSegment, {kind: 'question'}>;

const sfx = (file: string): string => staticFile(`sfx/${file}`);

/** Plays a sound effect from `from` (local frame) for `frames`. */
const Sfx: React.FC<{file: string; from: number; frames: number; volume?: number}> = ({file, from, frames, volume = 0.5}) => (
  <Sequence from={from} durationInFrames={frames} layout="none">
    <Audio src={sfx(file)} volume={volume} />
  </Sequence>
);

const pill: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 18,
  height: 92,
  padding: '0 40px',
  borderRadius: 46,
  background: 'rgba(8,12,24,0.5)',
  border: '2px solid rgba(255,255,255,0.22)',
  color: C.cream,
  fontFamily: FONT_TEXT,
  fontWeight: 700,
  fontSize: 44,
  letterSpacing: 1.5,
  whiteSpace: 'nowrap',
};

/** Slides a block in from `dy` px below with a soft spring, starting at second `at`. */
const rise = (t: number, at: number, dy = 60): React.CSSProperties => {
  const p = iosSpring(t - at, 0.6, {bounce: 0.06});
  return {opacity: clamp01(p * 1.4), transform: `translateY(${(1 - p) * dy}px)`};
};

/** ---------- Hook ---------- */
export const HookScreen: React.FC<{title: string; subtitle: string; frames: number}> = ({title, subtitle, frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [first, ...rest] = title.split(' ');
  const split = iosSpring(t - 0.1, 0.9, {bounce: 0.08});
  const leave = clamp01((t - (frames / fps - 0.5)) / 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - leave}}>
      <Sfx file="shimmer.wav" from={0} frames={30} />
      <Sfx file="swish.wav" from={20} frames={30} volume={0.4} />
      {/* the two halves slide in, ready for the first question */}
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: panelClip(i, 2),
            transform: `translateX(${(i === 0 ? -1 : 1) * 1500 * (1 - split)}px)`,
            background: `linear-gradient(160deg, ${PANEL_COLORS[2][i][0]}, ${PANEL_COLORS[2][i][1]})`,
            opacity: 0.92,
          }}
        />
      ))}
      <SeamLines n={2} chips={false} />
      <LightString t={t} />
      <HangingBauble x={330} stringLen={190} size={190} color={C.gold} t={t} phase={0} />
      <HangingBauble x={2230} stringLen={260} size={220} color={C.cream} t={t} phase={1.7} />
      <HangingBauble x={560} stringLen={80} size={120} color={C.blue} t={t} phase={3.1} />
      <HangingBauble x={2000} stringLen={110} size={140} color={C.red} t={t} phase={4.4} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: FONT_DISPLAY, textTransform: 'uppercase'}}>
        <div style={{...rise(t, 0.35), fontSize: 330, lineHeight: 1, color: C.cream, textShadow: '0 12px 0 rgba(0,0,0,0.35)'}}>{first}</div>
        <div style={{...rise(t, 0.55), fontSize: 215, lineHeight: 1.05, color: C.gold, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>{rest.join(' ')}</div>
        <div style={{...rise(t, 0.85), marginTop: 44, display: 'inline-flex'}}>
          <div style={{...pill, height: 112, fontSize: 56, background: 'rgba(8,12,24,0.62)', color: C.cream}}>{subtitle}</div>
        </div>
      </div>
      <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', right: 70, bottom: 60, height: 120, opacity: 0.95}} />
    </div>
  );
};

/** The gold-and-white ribbon seams between panels, with an "OR" chip on each. */
const SeamLines: React.FC<{n: number; pulse?: number; chips?: boolean}> = ({n, pulse = 0, chips = true}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {Array.from({length: n - 1}, (_, i) => {
      const x0 = seamX(i, n, 0);
      const x1 = seamX(i, n, H);
      const mx = seamX(i, n, H / 2);
      return (
        <g key={i}>
          <line x1={x0} y1={0} x2={x1} y2={H} stroke={C.gold} strokeWidth={26} />
          <line x1={x0} y1={0} x2={x1} y2={H} stroke="#fff" strokeWidth={6} strokeDasharray="34 26" opacity={0.9} />
          {chips && (
            <>
              <circle cx={mx} cy={H / 2} r={78 + pulse * 10} fill={C.cream} stroke={C.gold} strokeWidth={10} />
              <text x={mx} y={H / 2 + 30} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={84} fill={C.red}>
                OR
              </text>
            </>
          )}
        </g>
      );
    })}
  </svg>
);

/** ---------- Level card ---------- */
export const LevelScreen: React.FC<{level: WyrLevel; levelNumber: number; count: number; frames: number}> = ({level, levelNumber, count, frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const band = iosSpring(t - 0.05, 0.7, {bounce: 0.1});
  const leave = clamp01((t - (frames / fps - 0.4)) / 0.4);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - leave}}>
      <Sfx file="swish.wav" from={0} frames={30} />
      <Sfx file="chime.wav" from={18} frames={150} volume={0.35} />
      <LightString t={t} />
      <HangingBauble x={260} stringLen={150} size={170} color={level.accent} t={t} phase={0.4} />
      <HangingBauble x={2330} stringLen={40} size={150} color={C.cream} t={t} phase={2.2} />
      {/* diagonal ribbon band */}
      <div
        style={{
          position: 'absolute',
          left: -200,
          right: -200,
          top: 430,
          height: 580,
          transform: `rotate(-6deg) translateX(${(1 - band) * -2800}px)`,
          background: `linear-gradient(180deg, ${C.red}, ${C.redDeep})`,
          borderTop: `14px solid ${C.gold}`,
          borderBottom: `14px solid ${C.gold}`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
        }}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', transform: 'rotate(-6deg)'}}>
        <div style={{...rise(t, 0.3), fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 56, letterSpacing: 18, color: level.accent}}>LEVEL {levelNumber}</div>
        <div style={{...rise(t, 0.45), fontFamily: FONT_DISPLAY, fontSize: level.name.length > 18 ? 190 : 250, lineHeight: 1.05, color: C.cream, textTransform: 'uppercase', textShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>{level.name}</div>
        <div style={{...rise(t, 0.65), fontFamily: FONT_TEXT, fontWeight: 600, fontSize: 52, color: C.cream, opacity: 0.9}}>
          {level.tagline} · {count} questions
        </div>
      </div>
    </div>
  );
};

/** ---------- Question ---------- */
const PanelText: React.FC<{text: string; letter: string; n: number; i: number; t: number; enter: number; pickT: number; accent: string; bonus: boolean}> = ({
  text,
  letter,
  n,
  i,
  t,
  enter,
  pickT,
  accent,
  bonus,
}) => {
  const cx = ((i + 0.5) / n) * W;
  const width = textWidth(n);
  const float = enter >= 1 ? Math.sin(t * 1.7 + i * 1.9) * 9 : 0;
  const pulse = pickT > 0 ? 1 + 0.025 * Math.sin(pickT * 9 + i * Math.PI) : 1;
  const badge = n === 3 ? 140 : 170;
  return (
    <div style={{position: 'absolute', left: cx - width / 2, width, top: 430, height: 700, transform: `translateY(${float}px) scale(${pulse})`}}>
      <div
        style={{
          margin: '0 auto',
          width: badge,
          height: badge,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, #fff6d6, ${bonus ? accent : C.gold} 55%, ${C.goldDeep})`,
          boxShadow: '0 14px 30px rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_DISPLAY,
          fontSize: badge * 0.62,
          color: C.redDeep,
        }}
      >
        {letter}
      </div>
      <div
        style={{
          marginTop: 46,
          textAlign: 'center',
          fontFamily: FONT_DISPLAY,
          textTransform: 'uppercase',
          fontSize: labelSize(text, n),
          lineHeight: 1.06,
          color: C.cream,
          textShadow: '0 10px 0 rgba(0,0,0,0.32)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const QuestionScreen: React.FC<{seg: QuestionSeg}> = ({seg}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const {q, level, label, enterFrames, thinkFrames, thinkSec} = seg;
  const n = q.options.length;
  const colors = PANEL_COLORS[n];
  const bonus = q.bonus === true;
  const enterEnd = enterFrames / fps;
  const thinkEnd = (enterFrames + thinkFrames) / fps;
  const elapsed = clamp01((t - enterEnd) / thinkSec) * thinkSec;
  const remaining = Math.max(0, thinkSec - elapsed);
  const pickT = Math.max(0, t - thinkEnd);
  const pickIn = iosSpring(pickT, 0.5, {bounce: 0.12});
  /** Horizontal period of the 140px diagonal stripes is 140 * sqrt(2) px, so this loops without a seam. */
  const stripeShift = (t * 26) % (140 * Math.SQRT2);
  const tickFrac = elapsed - Math.floor(elapsed);
  const tickPulse = t > enterEnd && pickT === 0 ? Math.exp(-tickFrac * 9) * 0.08 : 0;
  const ring = 2 * Math.PI * 118;
  const accent = bonus ? C.gold : level.accent;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Sfx file="whoosh.wav" from={0} frames={40} volume={0.45} />
      {thinkSec >= 3 &&
        [3, 2, 1].map((k) => <Sfx key={k} file="tick.wav" from={Math.round(enterFrames + (thinkSec - k) * fps)} frames={12} volume={0.5} />)}
      <Sfx file="chime.wav" from={enterFrames + thinkFrames} frames={Math.round(1.4 * fps)} volume={0.4} />

      {q.options.map((opt, i) => {
        const delay = i * 0.07;
        const enter = iosSpring(t - delay, 0.65, {bounce: 0.06});
        const centerThird = n === 3 && i === 1;
        const dx = centerThird ? 0 : (i < n / 2 ? -1 : 1) * 1500 * (1 - enter);
        const dy = centerThird ? 1000 * (1 - enter) : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: panelClip(i, n),
              transform: `translate(${dx}px, ${dy}px)`,
              background: `radial-gradient(ellipse at 50% 35%, ${colors[i][0]} 0%, ${colors[i][1]} 100%)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: -400,
                backgroundImage: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.075) 0px, rgba(255,255,255,0.075) 70px, rgba(255,255,255,0) 70px, rgba(255,255,255,0) 140px)',
                transform: `translateX(${stripeShift}px)`,
              }}
            />
            <PanelText text={opt} letter={String.fromCharCode(65 + i)} n={n} i={i} t={t} enter={enter} pickT={pickT} accent={accent} bonus={bonus} />
          </div>
        );
      })}

      {bonus && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: `16px solid ${C.gold}`,
            boxShadow: `inset 0 0 ${60 + 25 * Math.sin(t * 3)}px rgba(246,196,83,0.55)`,
            pointerEvents: 'none',
          }}
        />
      )}
      <SeamLines n={n} pulse={pickT > 0 ? Math.sin(pickT * 9) * 0.5 + 0.5 : 0} />
      <LightString t={t} opacity={0.9} />

      {/* header */}
      <div style={{position: 'absolute', left: 70, top: 66, display: 'flex', gap: 22, ...rise(t, 0.1, 30)}}>
        <div style={{...pill, border: `2px solid ${bonus ? C.gold : 'rgba(255,255,255,0.22)'}`}}>
          {bonus && <GiftIcon size={52} />}
          {label}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 66, display: 'flex', justifyContent: 'center', ...rise(t, 0.15, 30)}}>
        <div style={{...pill, fontSize: q.prompt && q.prompt.length > 26 ? 40 : 46, background: 'rgba(8,12,24,0.62)', textTransform: 'uppercase'}}>{q.prompt ?? 'WOULD YOU RATHER'}</div>
      </div>
      <div style={{position: 'absolute', right: 70, top: 66, display: 'flex', ...rise(t, 0.2, 30)}}>
        <div style={{...pill, color: accent}}>{level.name.toUpperCase()}</div>
      </div>

      {/* timer bauble, then the comment ribbon */}
      <div style={{position: 'absolute', left: W / 2 - 150, top: 1090, width: 300, height: 300, opacity: 1 - pickIn, transform: `scale(${(0.6 + 0.4 * iosSpring(t - 0.3, 0.6, {bounce: 0.2})) * (1 + tickPulse) * (1 - 0.25 * pickIn)})`}}>
        <svg width={300} height={300} viewBox="0 0 300 300">
          <circle cx={150} cy={150} r={140} fill="rgba(8,12,24,0.78)" stroke={C.gold} strokeWidth={6} />
          <circle cx={150} cy={150} r={118} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={16} />
          <circle
            cx={150}
            cy={150}
            r={118}
            fill="none"
            stroke={remaining <= 1.5 ? '#FF5C6C' : C.gold}
            strokeWidth={16}
            strokeLinecap="round"
            strokeDasharray={ring}
            strokeDashoffset={ring * (elapsed / thinkSec)}
            transform="rotate(-90 150 150)"
          />
          <text x={150} y={202} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={150} fill={C.cream}>
            {Math.max(1, Math.ceil(remaining))}
          </text>
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, display: 'flex', justifyContent: 'center', opacity: pickIn, transform: `translateY(${(1 - pickIn) * 70}px)`}}>
        <div style={{...pill, height: 130, padding: '0 70px', fontSize: 64, background: `linear-gradient(180deg, ${C.gold}, ${C.goldDeep})`, color: C.redDeep, border: '4px solid #fff6d6', boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
          COMMENT YOUR PICK
        </div>
      </div>
    </div>
  );
};

/** ---------- End ---------- */
export const EndScreen: React.FC<{frames: number}> = ({frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const leave = clamp01((t - (frames / fps - 0.8)) / 0.8);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - leave}}>
      <Sfx file="success.wav" from={0} frames={90} volume={0.4} />
      <LightString t={t} />
      <HangingBauble x={300} stringLen={170} size={190} color={C.red} t={t} phase={0.8} />
      <HangingBauble x={2260} stringLen={230} size={200} color={C.gold} t={t} phase={2.6} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT_DISPLAY, textTransform: 'uppercase'}}>
        <div style={{...rise(t, 0.2), fontSize: 250, lineHeight: 1.02, color: C.cream, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>Which side</div>
        <div style={{...rise(t, 0.4), fontSize: 250, lineHeight: 1.02, color: C.gold, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>are you on?</div>
        <div style={{...rise(t, 0.8), marginTop: 70, display: 'inline-flex', gap: 30}}>
          <div style={{...pill, height: 120, fontSize: 56, background: 'rgba(8,12,24,0.62)'}}>Comment your hardest pick</div>
          <div style={{...pill, height: 120, fontSize: 56, background: `linear-gradient(180deg, ${C.red}, ${C.redDeep})`, borderColor: C.gold}}>Subscribe for more</div>
        </div>
      </div>
      <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', left: W / 2 - 80, bottom: 70, height: 150, ...rise(t, 1.1, 40)}} />
    </div>
  );
};
