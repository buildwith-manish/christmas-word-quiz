import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {lerp, mulberry32} from '../quiz/components/fx/rand';
import {C, H, W} from './design';

/** The night sky behind the hook, level cards and end screen: gradient, far-away glow and falling snow. Pure in the frame. */
export const NightSky: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const flakes = React.useMemo(() => {
    const rnd = mulberry32(2026);
    return Array.from({length: 110}, () => ({
      x0: rnd() * W,
      y0: rnd() * H,
      r: lerp(2, 9, Math.pow(rnd(), 2)),
      speed: lerp(30, 120, rnd()),
      phase: rnd() * Math.PI * 2,
      sway: lerp(10, 40, rnd()),
      alpha: lerp(0.3, 0.85, rnd()),
    }));
  }, []);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="wyr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.night} />
          <stop offset="1" stopColor={C.nightLift} />
        </linearGradient>
        <radialGradient id="wyr-glow" cx="0.5" cy="1.05" r="0.75">
          <stop offset="0" stopColor={C.gold} stopOpacity="0.28" />
          <stop offset="1" stopColor={C.gold} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#wyr-sky)" />
      <rect width={W} height={H} fill="url(#wyr-glow)" />
      {flakes.map((f, i) => {
        const y = ((f.y0 + f.speed * t) % (H + 40)) - 20;
        const x = (((f.x0 + Math.sin(t * 0.6 + f.phase) * f.sway + 12 * t) % W) + W) % W;
        return <circle key={i} cx={x} cy={y} r={f.r} fill="#fff" opacity={f.alpha} />;
      })}
    </svg>
  );
};

/** A string of twinkling lights along the top edge. `opacity` lets the question screens keep it subtle. */
export const LightString: React.FC<{t: number; opacity?: number}> = ({t, opacity = 1}) => {
  const palette = [C.red, C.gold, C.pine, '#FFF3D6', C.blue];
  const swags = 8;
  const per = 6;
  const bulbs: {x: number; y: number; fill: string; glow: number}[] = [];
  const wire: string[] = [];
  const sag = 34;
  for (let s = 0; s < swags; s++) {
    const x0 = (s * W) / swags;
    const x1 = ((s + 1) * W) / swags;
    wire.push(`M ${x0} -10 Q ${(x0 + x1) / 2} ${-10 + 2 * sag} ${x1} -10`);
    for (let k = 0; k < per; k++) {
      const u = (k + 0.5) / per;
      const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const y = (1 - u) * (1 - u) * -10 + 2 * (1 - u) * u * (-10 + 2 * sag) + u * u * -10;
      const idx = s * per + k;
      bulbs.push({x, y: y + 12, fill: palette[idx % palette.length], glow: 0.55 + 0.45 * Math.sin(t * 2.4 + idx * 1.3)});
    }
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>
      <path d={wire.join(' ')} stroke="#0b0b0b" strokeWidth={5} fill="none" />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r={26} fill={b.fill} opacity={0.22 * b.glow} />
          <ellipse cx={b.x} cy={b.y} rx={9} ry={14} fill={b.fill} opacity={0.55 + 0.45 * b.glow} />
        </g>
      ))}
    </svg>
  );
};

/** One hanging ornament that swings from its cap. `swing` is the max angle in degrees. */
export const HangingBauble: React.FC<{x: number; stringLen: number; size: number; color: string; t: number; phase: number; swing?: number}> = ({
  x,
  stringLen,
  size,
  color,
  t,
  phase,
  swing = 7,
}) => {
  const angle = Math.sin(t * 1.5 + phase) * swing;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: -20, width: size, height: stringLen + size + 40, transformOrigin: `${size / 2}px 0px`, transform: `rotate(${angle}deg)`}}>
      <div style={{position: 'absolute', left: size / 2 - 2, top: 0, width: 4, height: stringLen, background: 'rgba(255,255,255,0.55)'}} />
      <div style={{position: 'absolute', left: size / 2 - size * 0.14, top: stringLen - 4, width: size * 0.28, height: size * 0.14, borderRadius: 6, background: `linear-gradient(${C.gold}, ${C.goldDeep})`}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: stringLen + size * 0.1,
          width: size,
          height: size,
          borderRadius: '50%',
          background: `radial-gradient(circle at 32% 28%, #fff 0%, ${color} 22%, ${color} 62%, rgba(0,0,0,0.55) 100%)`,
          boxShadow: `0 ${size * 0.08}px ${size * 0.2}px rgba(0,0,0,0.45)`,
        }}
      />
      <div style={{position: 'absolute', left: size * 0.2, top: stringLen + size * 0.28, width: size * 0.22, height: size * 0.1, borderRadius: '50%', background: 'rgba(255,255,255,0.7)', transform: 'rotate(-35deg)'}} />
    </div>
  );
};

/** A simple wrapped gift, drawn as SVG so the video has no emoji. */
export const GiftIcon: React.FC<{size: number; color?: string}> = ({size, color = C.gold}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{display: 'block'}}>
    <rect x="8" y="26" width="48" height="32" rx="4" fill={C.red} />
    <rect x="5" y="19" width="54" height="12" rx="4" fill={C.redDeep} />
    <rect x="28" y="19" width="8" height="39" fill={color} />
    <path d="M32 19 C20 19 15 6 23 5 C29 4 32 12 32 19 Z" fill={color} />
    <path d="M32 19 C44 19 49 6 41 5 C35 4 32 12 32 19 Z" fill={color} />
  </svg>
);
