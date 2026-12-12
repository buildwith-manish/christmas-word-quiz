/** iOS-glass building blocks, authored in 1280x720 units. Every one is a pure function of `t` (seconds). */
import React from 'react';
import {iosSpring} from '../kit/motion';
import {clamp01, mulberry32} from '../quiz/components/fx/rand';

export const FONT = "'Inter Display', 'Inter', sans-serif";
export const RED = '#FF453A';
export const GOLD = '#FFD60A';
export const GREEN = '#34C759';

export const pop = (t: number, at: number, response = 0.45, bounce = 0.15) => iosSpring(t - at, response, {bounce});

/** Fade + rise + un-blur on a spring. */
export const enterStyle = (t: number, at: number, y = 18): React.CSSProperties => {
  const k = pop(t, at);
  const o = clamp01(k);
  return {opacity: o, transform: `translateY(${(1 - k) * y}px) scale(${0.96 + 0.04 * k})`, filter: o < 0.99 ? `blur(${(1 - o) * 8}px)` : undefined};
};

export const Box: React.FC<{x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', boxSizing: 'border-box', ...style}}>{children}</div>
);

export const glass = (radius = 34, tint = '255,255,255'): React.CSSProperties => ({
  borderRadius: radius,
  background: `linear-gradient(180deg, rgba(${tint},0.17), rgba(${tint},0.07))`,
  border: `1px solid rgba(${tint},0.22)`,
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28), 0 18px 44px rgba(0,0,0,0.38)',
});

export const Background: React.FC<{t: number; accent: string; flakes: number}> = ({t, accent, flakes}) => {
  const rnd = mulberry32(25);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(165deg, #0E3B28 0%, #061A13 55%, #020806 100%)'}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(520px 380px at 18% 30%, rgba(255,69,58,0.24), transparent 70%), radial-gradient(520px 400px at 84% 72%, rgba(255,214,10,0.17), transparent 70%), radial-gradient(640px 420px at 50% 52%, ${accent}22, transparent 70%)`}} />
      <svg width={1280} height={720} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: flakes}, (_, i) => {
          const r = 1 + rnd() * 2.8;
          const speed = 14 + r * 12;
          const x = rnd() * 1280 + Math.sin(t * 0.6 + i) * 12;
          const y = ((rnd() * 740 + speed * t) % 740) - 10;
          return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.18 + rnd() * 0.45} />;
        })}
      </svg>
    </div>
  );
};

export const Lights: React.FC<{t: number}> = ({t}) => (
  <svg width={1280} height={44} style={{position: 'absolute', left: 0, top: 0}}>
    <path d={Array.from({length: 8}, (_, i) => `M${i * 160} 0 Q${i * 160 + 80} 34 ${(i + 1) * 160} 0`).join(' ')} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
    {Array.from({length: 32}, (_, i) => {
      const u = ((i % 4) + 0.5) / 4;
      const x = Math.floor(i / 4) * 160 + u * 160;
      const y = 68 * u * (1 - u) + 5;
      const c = [RED, GOLD, GREEN, '#FFF3D6'][i % 4];
      const light = 0.65 + 0.35 * Math.sin(t * 2.6 + i * 1.7);
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={11} fill={c} opacity={0.2 * light} />
          <ellipse cx={x} cy={y} rx={3.4} ry={5} fill={c} opacity={0.45 + 0.55 * light} />
        </g>
      );
    })}
  </svg>
);

const HEART = 'M12 21C5 15.6 2 12.4 2 8.6 2 5.6 4.3 3.4 7.1 3.4c2 0 3.7 1.1 4.9 2.8 1.2-1.7 2.9-2.8 4.9-2.8C19.7 3.4 22 5.6 22 8.6c0 3.8-3 7-10 12.4Z';

/** Three hearts. They pop in; they are never shown being lost (honour system). */
export const Hearts: React.FC<{t: number; at?: number; size?: number}> = ({t, at = 0, size = 30}) => (
  <div style={{display: 'flex', gap: size * 0.3}}>
    {[0, 1, 2].map((i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" style={{transform: `scale(${pop(t, at + i * 0.1, 0.45, 0.3)})`}}>
        <path d={HEART} fill={RED} />
      </svg>
    ))}
  </div>
);

export const Lock: React.FC<{size: number; color?: string}> = ({size, color = GOLD}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
    <rect x={4.5} y={10.5} width={15} height={11} rx={3} fill={color} />
  </svg>
);

/** Gold countdown ring around a rounded card; turns red in the last second. */
export const Ring: React.FC<{x: number; y: number; w: number; h: number; left: number; total: number}> = ({x, y, w, h, left, total}) => (
  <svg width={w + 24} height={h + 24} style={{position: 'absolute', left: x - 12, top: y - 12, overflow: 'visible'}}>
    <rect x={5} y={5} width={w + 14} height={h + 14} rx={42} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={8} />
    {left > 0 && (
      <rect x={5} y={5} width={w + 14} height={h + 14} rx={42} fill="none" stroke={left <= 1 ? RED : GOLD} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp01(left / total)} 1`} />
    )}
  </svg>
);

/** The hidden-answer surface: dark, with drifting glitter so it reads as "ink". */
export const Ink: React.FC<{t: number; mirrored?: boolean; children?: React.ReactNode}> = ({t, mirrored, children}) => {
  const rnd = mulberry32(7);
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 32, overflow: 'hidden', background: 'radial-gradient(circle at 50% 40%, #1B2430, #05080D 75%)', border: '1px solid rgba(255,255,255,0.14)'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 150}, (_, i) => {
          const x = rnd() * 100;
          const y = rnd() * 100;
          const p = rnd() * 6.28;
          return <circle key={i} cx={`${x + Math.sin(t * 0.7 + p)}%`} cy={`${y + Math.cos(t * 0.9 + p)}%`} r={0.8 + rnd() * 1.4} fill="#CFE3FF" opacity={0.1 + 0.35 * Math.abs(Math.sin(t * 1.8 + p))} />;
        })}
      </svg>
      {mirrored &&
        [1, -1].map((d) => (
          <div key={d} style={{position: 'absolute', top: 0, bottom: 0, width: 110, left: `calc(50% + ${d * ((t * 140) % 300)}px - 55px)`, background: 'linear-gradient(90deg, transparent, rgba(190,160,255,0.28), transparent)'}} />
        ))}
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>{children}</div>
    </div>
  );
};

export const Chip: React.FC<{text: string; tint: string; style?: React.CSSProperties}> = ({text, tint, style}) => (
  <div style={{...glass(22, tint), padding: '8px 20px', fontSize: 24, fontWeight: 600, whiteSpace: 'nowrap', ...style}}>{text}</div>
);
