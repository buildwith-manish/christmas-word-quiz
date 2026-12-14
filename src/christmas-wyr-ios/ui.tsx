import React from 'react';
import {lerp, mulberry32} from '../quiz/components/fx/rand';
import {iosSpring} from '../kit/motion';
import {FONT_DISPLAY, FONT_TEXT, H, P, W} from './design';

/** ---------- Wallpaper ---------- */
/**
 * The phone wallpaper: a slow mesh of blurred cranberry, pine, gold and ice-blue light on deep night blue, with
 * out-of-focus bokeh and falling snow in two depths. `dim` (0..1) darkens it behind a sheet or dialog.
 */
export const Wallpaper: React.FC<{t: number; dim?: number}> = ({t, dim = 0}) => {
  const flakes = React.useMemo(() => {
    const rnd = mulberry32(1225);
    return Array.from({length: 120}, () => ({
      x0: rnd() * W,
      y0: rnd() * H,
      r: lerp(2.5, 11, Math.pow(rnd(), 2.2)),
      speed: lerp(34, 130, rnd()),
      phase: rnd() * Math.PI * 2,
      sway: lerp(10, 46, rnd()),
      alpha: lerp(0.35, 0.9, rnd()),
    }));
  }, []);
  const bokeh = React.useMemo(() => {
    const rnd = mulberry32(77);
    return Array.from({length: 14}, (_, i) => ({
      x0: rnd() * W,
      y0: rnd() * H,
      r: lerp(70, 170, rnd()),
      speed: lerp(10, 24, rnd()),
      phase: rnd() * 6.28,
      grad: i % 4,
    }));
  }, []);
  const orb = (cx: number, cy: number, r: number, color: string, a: number, px: number, py: number): React.ReactNode => (
    <div
      style={{
        position: 'absolute',
        left: cx - r + Math.sin(t * 0.18 + px) * 120,
        top: cy - r + Math.cos(t * 0.15 + py) * 90,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
        opacity: a,
      }}
    />
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: `linear-gradient(180deg, ${P.night2} 0%, ${P.night} 100%)`}}>
      {orb(300, 1150, 1000, P.cran, 0.55, 0, 1)}
      {orb(2300, 250, 1050, P.pine, 0.5, 2, 3)}
      {orb(1280, 780, 700, P.gold, 0.2, 4, 5)}
      {orb(2250, 1250, 700, P.ice, 0.24, 6, 7)}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <defs>
          {[P.gold, P.cran, P.pine, '#FFF3D6'].map((c, i) => (
            <radialGradient key={i} id={`ios-bokeh-${i}`}>
              <stop offset="0" stopColor={c} stopOpacity="0.85" />
              <stop offset="0.7" stopColor={c} stopOpacity="0.55" />
              <stop offset="1" stopColor={c} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        {bokeh.map((b, i) => {
          const y = (((b.y0 - b.speed * t) % (H + 300)) + H + 300) % (H + 300) - 150;
          const x = b.x0 + Math.sin(t * 0.3 + b.phase) * 40;
          return <circle key={i} cx={x} cy={y} r={b.r} fill={`url(#ios-bokeh-${b.grad})`} opacity={0.2 + 0.08 * Math.sin(t + b.phase)} />;
        })}
        {flakes.map((f, i) => {
          const y = ((f.y0 + f.speed * t) % (H + 40)) - 20;
          const x = (((f.x0 + Math.sin(t * 0.6 + f.phase) * f.sway + 12 * t) % W) + W) % W;
          return <circle key={i} cx={x} cy={y} r={f.r} fill="#fff" opacity={f.alpha} />;
        })}
      </svg>
      <div style={{position: 'absolute', inset: 0, background: `rgba(2,5,14,${dim})`}} />
    </div>
  );
};

/** ---------- String lights ---------- */
/** A sagging wire of glowing bulbs from (x0, y) to (x1, y). Pure in `t`. */
export const Lights: React.FC<{x0: number; x1: number; y: number; sag?: number; count?: number; t: number; phase?: number; scale?: number}> = ({
  x0,
  x1,
  y,
  sag = 36,
  count = 7,
  t,
  phase = 0,
  scale = 1,
}) => {
  const palette = [P.cran, P.gold, P.pine, '#FFF3D6', P.ice];
  const w = x1 - x0;
  const pad = 8;
  const wire = `M 0 ${pad} Q ${w / 2} ${pad + 2 * sag} ${w} ${pad}`;
  const bulbs = Array.from({length: count}, (_, k) => {
    const u = (k + 0.5) / count;
    const bx = 2 * (1 - u) * u * (w / 2) + u * u * w;
    const by = (1 - u) * (1 - u) * pad + 2 * (1 - u) * u * (pad + 2 * sag) + u * u * pad;
    const glow = 0.6 + 0.4 * Math.sin(t * 2.2 + (k + phase) * 1.4);
    return {x: bx, y: by, fill: palette[(k + phase) % palette.length], glow};
  });
  const h = pad + sag + 60 * scale;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: x0, top: y, overflow: 'visible', pointerEvents: 'none'}}>
      <path d={wire} stroke="rgba(8,10,16,0.85)" strokeWidth={4 * scale} fill="none" />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y + 22 * scale} r={34 * scale} fill={b.fill} opacity={0.3 * b.glow} />
          <rect x={b.x - 4 * scale} y={b.y} width={8 * scale} height={9 * scale} fill="#1b1b1b" />
          <ellipse cx={b.x} cy={b.y + 22 * scale} rx={9 * scale} ry={14 * scale} fill={b.fill} opacity={0.62 + 0.38 * b.glow} />
          <ellipse cx={b.x - 3 * scale} cy={b.y + 17 * scale} rx={2.6 * scale} ry={5 * scale} fill="#fff" opacity={0.7} />
        </g>
      ))}
    </svg>
  );
};

/** ---------- Status bar ---------- */
const StatusIcons: React.FC<{color?: string}> = ({color = '#fff'}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
    <svg width={56} height={36} viewBox="0 0 56 36">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 14} y={26 - i * 8} width={9} height={10 + i * 8} rx={3} fill={color} opacity={i === 3 ? 0.4 : 1} />
      ))}
    </svg>
    <svg width={50} height={38} viewBox="0 0 50 38" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round">
      <path d="M4 14 C16 2 34 2 46 14" />
      <path d="M12 22 C20 14 30 14 38 22" />
      <circle cx={25} cy={31} r={3.2} fill={color} stroke="none" />
    </svg>
    <svg width={86} height={40} viewBox="0 0 86 40">
      <rect x={2} y={3} width={72} height={34} rx={11} fill="none" stroke={color} strokeWidth={3} opacity={0.5} />
      <rect x={7} y={8} width={54} height={24} rx={7} fill={P.pine} />
      <rect x={77} y={14} width={5} height={12} rx={2.5} fill={color} opacity={0.5} />
    </svg>
  </div>
);

/** Clock and signal on the left, level name and battery on the right. The Dynamic Island sits between them. */
export const StatusBar: React.FC<{levelName?: string; accent?: string; time?: string}> = ({levelName, accent = P.gold, time = '12:25'}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, pointerEvents: 'none', fontFamily: FONT_TEXT, color: '#fff'}}>
    <div style={{position: 'absolute', left: 96, top: 44, display: 'flex', alignItems: 'center', gap: 28, fontWeight: 700, fontSize: 50, letterSpacing: -0.5}}>
      <span style={{fontVariantNumeric: 'tabular-nums'}}>{time}</span>
      <span style={{fontSize: 34, fontWeight: 600, opacity: 0.7, letterSpacing: 0.4}}>North Pole</span>
    </div>
    <div style={{position: 'absolute', right: 96, top: 44, display: 'flex', alignItems: 'center', gap: 34}}>
      {levelName && <span style={{fontWeight: 700, fontSize: 38, color: accent, letterSpacing: 0.2}}>{levelName}</span>}
      <StatusIcons />
    </div>
  </div>
);

/** ---------- Home indicator ---------- */
/** The bar at the bottom of the screen. Its fill is the progress through the episode (0..1). */
export const HomeIndicator: React.FC<{progress: number}> = ({progress}) => (
  <div style={{position: 'absolute', left: W / 2 - 330, bottom: 34, width: 660, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.28)', overflow: 'hidden'}}>
    <div style={{width: `${Math.max(0, Math.min(1, progress)) * 100}%`, height: '100%', borderRadius: 8, background: '#fff'}} />
  </div>
);

/** ---------- Glass ---------- */
/** Large glass surfaces skip backdrop-filter: the wallpaper behind them is already soft, and a full-size blur doubles render time. */
export const glassBase = (tint: string, alpha: number): React.CSSProperties => ({
  background: `linear-gradient(165deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04) 40%), ${tint}`,
  boxShadow: `0 40px 100px rgba(0,0,0,${alpha}), inset 0 3px 0 rgba(255,255,255,0.5), inset 0 0 0 2px rgba(255,255,255,0.2), inset 0 -30px 70px rgba(0,0,0,0.16)`,
});

/** A dark, frosted capsule (chips, pills). */
export const darkGlass: React.CSSProperties = {
  background: 'rgba(14,20,38,0.5)',
  backdropFilter: 'blur(40px) saturate(1.6)',
  WebkitBackdropFilter: 'blur(40px) saturate(1.6)',
  boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28), inset 0 0 0 2px rgba(255,255,255,0.12), 0 20px 60px rgba(0,0,0,0.35)',
};

/** ---------- Bauble badge ---------- */
/** The A / B / C badge: a glass ornament that hangs from the card's top edge on a thin string. */
export const BaubleBadge: React.FC<{letter: string; tint: readonly [string, string]; size: number; swing: number}> = ({letter, tint, size, swing}) => (
  <div style={{position: 'relative', width: size, height: size, transformOrigin: `${size / 2}px -70px`, transform: `rotate(${swing}deg)`}}>
    <div style={{position: 'absolute', left: size / 2 - 2, top: -90, width: 4, height: 70, background: 'rgba(255,255,255,0.7)'}} />
    <div style={{position: 'absolute', left: size / 2 - size * 0.15, top: -24, width: size * 0.3, height: size * 0.17, borderRadius: 8, background: `linear-gradient(${P.gold}, ${P.goldDeep})`}} />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        background: `radial-gradient(circle at 30% 24%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.35) 20%, ${tint[0]} 52%, ${tint[1]} 100%)`,
        boxShadow: `0 ${size * 0.12}px ${size * 0.26}px rgba(0,0,0,0.42), inset 0 -${size * 0.1}px ${size * 0.2}px rgba(0,0,0,0.25), inset 0 0 0 2px rgba(255,255,255,0.4)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        fontSize: size * 0.56,
        color: '#fff',
        textShadow: '0 4px 10px rgba(0,0,0,0.35)',
      }}
    >
      {letter}
    </div>
    <div style={{position: 'absolute', left: size * 0.2, top: size * 0.12, width: size * 0.3, height: size * 0.14, borderRadius: '50%', background: 'rgba(255,255,255,0.65)', transform: 'rotate(-35deg)', filter: 'blur(2px)'}} />
  </div>
);

/** ---------- Dynamic Island ---------- */
export interface IslandProps {
  /** 0 = compact pill, 1 = expanded. Springs overshoot a little, like the real one. */
  open: number;
  width: number;
  height: number;
  children?: React.ReactNode;
}

/** The black pill at the top. Its size is driven by `open`; children fade in once it is mostly open. */
export const Island: React.FC<IslandProps> = ({open, width, height, children}) => {
  const compactW = 360;
  const compactH = 104;
  const w = lerp(compactW, width, open);
  const h = lerp(compactH, height, open);
  const r = Math.min(h / 2, lerp(52, 84, open));
  const content = Math.max(0, Math.min(1, (open - 0.55) / 0.4));
  return (
    <div
      style={{
        position: 'absolute',
        left: W / 2 - w / 2,
        top: 36,
        width: w,
        height: h,
        borderRadius: r,
        background: '#000',
        boxShadow: '0 24px 60px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(255,255,255,0.08)',
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', inset: 0, opacity: content, filter: `blur(${(1 - content) * 10}px)`}}>{children}</div>
      {/* the camera lens */}
      <div style={{position: 'absolute', right: 34, top: compactH / 2 - 18, width: 36, height: 36, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #2a3a66, #070b18 70%)', opacity: 1 - content}} />
    </div>
  );
};

/** Springs a 0..1 value for entrance, with a gentle default. */
export const spring = (t: number, at: number, response = 0.6, bounce = 0.08): number => iosSpring(t - at, response, {bounce});

/** ---------- Snow cap ---------- */
/** A scalloped drift of snow along the top rim of a card. Deterministic per `seed`. */
export const SnowCap: React.FC<{width: number; seed: number}> = ({width, seed}) => {
  const d = React.useMemo(() => {
    const rnd = mulberry32(seed * 131 + 9);
    let x = 20;
    let path = `M ${x} 0`;
    while (x < width - 20) {
      const w = Math.min(lerp(70, 130, rnd()), width - 20 - x);
      const h = lerp(26, 62, rnd());
      path += ` C ${x} ${h * 1.33} ${x + w} ${h * 1.33} ${x + w} 0`;
      x += w;
    }
    return `${path} Z`;
  }, [width, seed]);
  return (
    <svg width={width} height={90} viewBox={`0 0 ${width} 90`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
      <defs>
        <linearGradient id={`snow-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe0f5" />
        </linearGradient>
      </defs>
      <path d={d} fill="rgba(0,0,0,0.18)" transform="translate(0 7)" />
      <path d={d} fill={`url(#snow-${seed})`} />
    </svg>
  );
};

/** A soft tile of tiny snowflakes, laid over a card like wrapping paper. `shift` drifts it. */
export const FlakePaper: React.FC<{width: number; height: number; shift: number}> = ({width, height, shift}) => (
  <svg width={width} height={height} style={{position: 'absolute', inset: 0, opacity: 0.12, pointerEvents: 'none'}}>
    <defs>
      <pattern id="flake-paper" width={180} height={180} patternUnits="userSpaceOnUse" patternTransform={`translate(${shift} ${shift * 0.6})`}>
        <g stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none">
          <g transform="translate(45 45)">
            <path d="M0 -17 V17 M-15 -8.5 L15 8.5 M-15 8.5 L15 -8.5" />
          </g>
          <g transform="translate(135 135)">
            <path d="M0 -17 V17 M-15 -8.5 L15 8.5 M-15 8.5 L15 -8.5" />
          </g>
        </g>
        <circle cx={135} cy={45} r={4} fill="#fff" />
        <circle cx={45} cy={135} r={4} fill="#fff" />
      </pattern>
    </defs>
    <rect width={width} height={height} fill="url(#flake-paper)" />
  </svg>
);

/** A small pill pinned to the bottom-left corner: the level (or bonus) the question belongs to. */
export const LevelChip: React.FC<{name: string; accent: string}> = ({name, accent}) => (
  <div style={{position: 'absolute', left: 96, bottom: 70, height: 84, padding: '0 38px 0 30px', borderRadius: 42, display: 'flex', alignItems: 'center', gap: 20, fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 40, color: '#fff', ...darkGlass}}>
    <div style={{width: 22, height: 22, borderRadius: 11, background: accent, boxShadow: `0 0 18px ${accent}`}} />
    {name}
  </div>
);
