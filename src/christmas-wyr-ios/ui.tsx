import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp01, lerp, mulberry32} from '../quiz/components/fx/rand';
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

/**
 * Channel watermark, same design as the main-branch QuizMatrixBadge: the still bulb on a frosted disc with
 * "QUIZ" / "MATRIX" stacked on its right. The bulb pops in first, then each word slides out of it.
 * Pinned top-right.
 */
export const Watermark: React.FC<{t: number; height?: number}> = ({t, height = 110}) => {
  const size = height * 1.1;
  const logoIn = spring(t, 0.1, 0.6, 0.2);
  const word = (text: string, i: number, weight: 600 | 500, color: string) => {
    const p = spring(t, 0.45 + i * 0.15, 0.6, 0.1);
    return <span style={{display: 'block', fontWeight: weight, color, opacity: clamp01(p * 1.6), transform: `translateX(${-(1 - clamp01(p)) * 40}px)`}}>{text}</span>;
  };
  return (
    <div
      style={{
        position: 'absolute',
        right: 96,
        top: 52,
        height,
        display: 'flex',
        alignItems: 'center',
        gap: height * 0.14,
        opacity: 0.92,
        fontFamily: FONT_TEXT,
        fontSize: height * 0.32,
        lineHeight: 1.12,
        letterSpacing: '0.18em',
        whiteSpace: 'pre',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div style={{position: 'relative', width: size, height: size, margin: `${-size * 0.14}px 0`, flex: 'none', opacity: clamp01(logoIn * 1.6), transform: `scale(${0.7 + 0.3 * logoIn})`}}>
        <div
          style={{
            position: 'absolute',
            inset: ((1 - 0.94) / 2) * size,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 24%, rgba(255,255,255,0.30), rgba(255,255,255,0.11) 55%, rgba(255,255,255,0.05))',
            boxShadow: 'inset 0 5px 4px rgba(255,255,255,0.40), inset 0 -10px 25px rgba(255,255,255,0.05)',
          }}
        />
        <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', inset: 0, width: size, height: size}} />
      </div>
      <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {word('QUIZ', 0, 600, '#FFFFFF')}
        {word('MATRIX', 1, 500, 'rgba(255,255,255,0.72)')}
      </div>
    </div>
  );
};

/** ---------- Bauble pop ---------- */
/** How long (s) the bauble itself swells before it bursts. */
export const POP_SWELL = 0.09;
/** How long (s) the particles live. Shorter than the pick phase (1.4 s) so everything has settled before the next question. */
export const POP_LIFE = 1.3;

/** Scale of a bauble `t` seconds after its pop was triggered: a quick swell, then gone (null = hidden). */
export const baubleScale = (t: number): number | null => (t <= 0 ? 1 : t < POP_SWELL ? 1 + (t / POP_SWELL) * 0.32 : null);

interface Particle {
  vx: number;
  vy: number;
  size: number;
  spin: number;
  rot: number;
  shape: 0 | 1 | 2;
  color: number;
}

/**
 * The burst that follows a bauble's pop: a shock ring, then small shards, glitter and sparkles that fly out, slow down
 * and fall. Deterministic per `seed`. Draw it in an unclipped layer, centered on the bauble. `t` is seconds since the pop.
 */
export const BaublePop: React.FC<{t: number; seed: number; tint: readonly [string, string]; size: number}> = ({t, seed, tint, size}) => {
  const parts = React.useMemo<Particle[]>(() => {
    const rnd = mulberry32(seed * 977 + 31);
    return Array.from({length: 76}, () => {
      const ang = rnd() * Math.PI * 2;
      const speed = 320 + rnd() * 1000;
      const r = rnd();
      return {
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 180,
        size: 10 + rnd() * 20,
        spin: (rnd() - 0.5) * 900,
        rot: rnd() * 360,
        shape: (r < 0.45 ? 0 : r < 0.8 ? 1 : 2) as 0 | 1 | 2,
        color: Math.floor(rnd() * 5),
      };
    });
  }, [seed]);
  if (t <= 0 || t > POP_LIFE + 0.1) return null;
  const colors = [tint[0], tint[1], P.gold, '#FFFFFF', '#FFE9A8'];
  const ring = clamp01(t / 0.32);
  const ringR = size * (0.5 + ring * 1.6);
  const flash = clamp01(1 - t / 0.22);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -size * 1.1, top: -size * 1.1, width: size * 2.2, height: size * 2.2, borderRadius: '50%', opacity: flash, background: `radial-gradient(circle, rgba(255,255,255,0.95), ${tint[0]}88 45%, transparent 70%)`}} />
      <div
        style={{
          position: 'absolute',
          left: -ringR,
          top: -ringR,
          width: ringR * 2,
          height: ringR * 2,
          borderRadius: '50%',
          border: `${Math.max(1, 10 * (1 - ring))}px solid rgba(255,255,255,${0.85 * (1 - ring)})`,
          boxShadow: `0 0 ${40 * (1 - ring)}px ${tint[0]}`,
        }}
      />
      {parts.map((p, k) => {
        const drag = (1 - Math.exp(-3 * t)) / 3;
        const x = p.vx * drag;
        const y = p.vy * drag + 0.5 * 1500 * t * t;
        const a = clamp01((POP_LIFE - t) / 0.45);
        const w = p.shape === 1 ? p.size * 1.9 : p.size;
        const h = p.shape === 1 ? p.size * 0.7 : p.size;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x - w / 2,
              top: y - h / 2,
              width: w,
              height: h,
              opacity: a,
              background: colors[p.color],
              borderRadius: p.shape === 0 ? '50%' : p.shape === 1 ? 3 : 0,
              clipPath: p.shape === 2 ? 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)' : undefined,
              transform: `rotate(${p.rot + p.spin * t}deg)`,
              boxShadow: p.shape === 0 ? `0 0 ${p.size}px ${colors[p.color]}` : undefined,
            }}
          />
        );
      })}
    </div>
  );
};
