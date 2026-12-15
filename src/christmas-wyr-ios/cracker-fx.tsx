import React from 'react';
import {clamp01} from '../quiz/components/fx/rand';
import {H, P, W} from './design';
import {
  CONFETTI_LIFE,
  confettiOffset,
  confettiPieces,
  ribbonEnds,
  ribbonPoint,
  ribbonSag,
  ribbonTangent,
  ribbonThickness,
  snowFlakes,
  snowY,
  SNOW_LIFE,
  whipProgress,
  type Pt,
} from './cracker';

const easeOut = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3);

/** ---------- Ribbon ---------- */

/** One stretch of twisted ribbon: diagonal red and gold bands along the curve, with a soft shadow and a shine. */
const Strip: React.FC<{a: Pt; b: Pt; sag: number; thick: number; s0: number; s1: number}> = ({a, b, sag, thick, s0, s1}) => {
  if (s1 - s0 <= 0.002) return null;
  const len = Math.hypot(b.x - a.x, b.y - a.y) * (s1 - s0);
  const N = Math.max(3, Math.round(len / (thick * 0.72)));
  const skew = thick * 0.46;
  const h = thick / 2;
  const quads: React.ReactNode[] = [];
  const mid: Pt[] = [];
  const hi: Pt[] = [];
  for (let k = 0; k <= N; k++) {
    const s = s0 + ((s1 - s0) * k) / N;
    const p = ribbonPoint(a, b, sag, s);
    const tg = ribbonTangent(a, b, sag, s);
    mid.push(p);
    hi.push({x: p.x + tg.y * thick * 0.26, y: p.y - tg.x * thick * 0.26});
  }
  for (let k = 0; k < N; k++) {
    const sa = s0 + ((s1 - s0) * k) / N;
    const sb = s0 + ((s1 - s0) * (k + 1)) / N;
    const pa = ribbonPoint(a, b, sag, sa);
    const pb = ribbonPoint(a, b, sag, sb);
    const ta = ribbonTangent(a, b, sag, sa);
    const tb = ribbonTangent(a, b, sag, sb);
    const pts = [
      [pa.x + ta.y * h, pa.y - ta.x * h],
      [pb.x + tb.y * h, pb.y - tb.x * h],
      [pb.x - tb.y * h + tb.x * skew, pb.y + tb.x * h + tb.y * skew],
      [pa.x - ta.y * h + ta.x * skew, pa.y + ta.x * h + ta.y * skew],
    ];
    quads.push(<polygon key={k} points={pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')} fill={k % 2 === 0 ? P.cran : P.gold} stroke="rgba(60,10,10,0.28)" strokeWidth={1.5} strokeLinejoin="round" />);
  }
  const line = (pts: Pt[]): string => pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
  return (
    <g>
      <polyline points={line(mid)} fill="none" stroke="rgba(0,0,0,0.38)" strokeWidth={thick * 1.04} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 14)" filter="url(#cracker-blur)" />
      {quads}
      <polyline points={line(hi)} fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth={thick * 0.13} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** A small red bow with a gold knot, where the ribbon is fixed to a card. */
const Bow: React.FC<{at: Pt; angle: number; thick: number; scale: number}> = ({at, angle, thick, scale}) => {
  if (scale <= 0.01) return null;
  const rx = thick * 0.78;
  const ry = thick * 0.44;
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <ellipse cx={0} cy={thick * 0.55} rx={thick * 0.95} ry={thick * 0.3} fill="rgba(0,0,0,0.32)" filter="url(#cracker-blur)" />
      <path d={`M ${-thick * 0.12} ${thick * 0.2} L ${-thick * 0.62} ${thick * 0.95} L ${-thick * 0.3} ${thick * 0.82} L ${-thick * 0.02} ${thick * 1.0} Z`} fill={P.gold} stroke={P.goldDeep} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M ${thick * 0.12} ${thick * 0.2} L ${thick * 0.62} ${thick * 0.95} L ${thick * 0.3} ${thick * 0.82} L ${thick * 0.02} ${thick * 1.0} Z`} fill={P.gold} stroke={P.goldDeep} strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={-thick * 0.62} cy={0} rx={rx} ry={ry} transform={`rotate(-26 ${-thick * 0.62} 0)`} fill={P.cran} stroke={P.cranDeep} strokeWidth={3} />
      <ellipse cx={thick * 0.62} cy={0} rx={rx} ry={ry} transform={`rotate(26 ${thick * 0.62} 0)`} fill={P.cran} stroke={P.cranDeep} strokeWidth={3} />
      <ellipse cx={-thick * 0.66} cy={-thick * 0.1} rx={rx * 0.55} ry={ry * 0.28} transform={`rotate(-26 ${-thick * 0.66} ${-thick * 0.1})`} fill="rgba(255,255,255,0.35)" />
      <circle cx={0} cy={0} r={thick * 0.3} fill={P.gold} stroke={P.goldDeep} strokeWidth={3} />
      <circle cx={-thick * 0.08} cy={-thick * 0.09} r={thick * 0.1} fill="rgba(255,255,255,0.7)" />
    </g>
  );
};

/**
 * The ribbons that join neighbouring cards. They are tied on as the cards arrive, tighten while the timer runs (the
 * cards lean apart) and snap at the bang: each half whips back toward its card and fades, leaving the bows behind.
 */
export const CrackerRibbons: React.FC<{n: number; t: number; enterEnd: number; lean: number; pickT: number}> = ({n, t, enterEnd, lean, pickT}) => {
  const tieRaw = clamp01((t - enterEnd + 0.05) / 0.4);
  if (tieRaw <= 0) return null;
  const tie = easeOut(tieRaw);
  const thick = ribbonThickness(lean);
  const strain = clamp01(lean);
  const whip = whipProgress(pickT);
  const fade = 1 - clamp01((pickT - 0.2) / 0.22);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <filter id="cracker-blur" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      {Array.from({length: n - 1}, (_, j) => {
        const {a, b} = ribbonEnds(j, n, lean);
        const baseSag = ribbonSag(lean);
        const buzz = pickT <= 0 ? Math.sin(t * 52 + j) * 4 * strain * strain : 0;
        const angA = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        return (
          <g key={j}>
            {pickT <= 0 ? (
              <Strip a={a} b={b} sag={baseSag + buzz} thick={thick} s0={0} s1={tie} />
            ) : (
              <g opacity={fade}>
                <Strip a={a} b={b} sag={baseSag + 150 * (1 - whip) * Math.sin(pickT * 52)} thick={thick} s0={0} s1={0.5 * (1 - whip)} />
                <Strip a={a} b={b} sag={baseSag - 150 * (1 - whip) * Math.sin(pickT * 52 + 0.8)} thick={thick} s0={1 - 0.5 * (1 - whip)} s1={1} />
              </g>
            )}
            <Bow at={a} angle={angA * 0.5} thick={ribbonThickness(0) * 0.92} scale={tie} />
            <Bow at={b} angle={angA * 0.5} thick={ribbonThickness(0) * 0.92} scale={tie} />
          </g>
        );
      })}
    </svg>
  );
};

/** ---------- The bang ---------- */

const STAR_CLIP = `polygon(${Array.from({length: 24}, (_, k) => {
  const r = k % 2 === 0 ? 50 : 27;
  const a = (k / 24) * Math.PI * 2 - Math.PI / 2;
  return `${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`;
}).join(', ')})`;
const PIECE_STAR = 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)';
const CONFETTI_COLORS = [P.cran, P.gold, P.pine, '#FFFFFF', P.ice];

const Burst: React.FC<{center: Pt; pickT: number; seed: number}> = ({center, pickT, seed}) => {
  const pieces = React.useMemo(() => confettiPieces(seed, 66), [seed]);
  if (pickT <= 0 || pickT > CONFETTI_LIFE + 0.1) return null;
  const flashSize = 340 + 1500 * easeOut(pickT / 0.4);
  const flashA = Math.exp(-pickT * 6.5);
  const ringK = clamp01(pickT / 0.5);
  const ringR = 90 + 720 * easeOut(ringK);
  const starK = clamp01(pickT / 0.3);
  const starR = 130 + 520 * easeOut(starK);
  const starA = 1 - clamp01((pickT - 0.04) / 0.26);
  return (
    <div style={{position: 'absolute', left: center.x, top: center.y, width: 0, height: 0, pointerEvents: 'none', zIndex: 45}}>
      <div style={{position: 'absolute', left: -flashSize / 2, top: -flashSize / 2, width: flashSize, height: flashSize, borderRadius: '50%', opacity: flashA, background: 'radial-gradient(circle, rgba(255,251,236,0.98), rgba(255,210,94,0.55) 38%, rgba(255,160,60,0) 70%)'}} />
      <div style={{position: 'absolute', left: -starR, top: -starR, width: starR * 2, height: starR * 2, opacity: starA, clipPath: STAR_CLIP, background: 'radial-gradient(circle, #FFFFFF, #FFE9A8 45%, #FFB938)', transform: `rotate(${pickT * 40}deg)`}} />
      <div style={{position: 'absolute', left: -ringR, top: -ringR, width: ringR * 2, height: ringR * 2, borderRadius: '50%', border: `${Math.max(1, 16 * (1 - ringK))}px solid rgba(255,236,170,${0.9 * (1 - ringK)})`, boxShadow: `0 0 ${50 * (1 - ringK)}px rgba(255,210,94,0.9)`}} />
      {pieces.map((p, k) => {
        const o = confettiOffset(p, pickT);
        const a = clamp01((CONFETTI_LIFE - pickT) / 0.4);
        const w = p.shape === 1 ? p.size * 1.8 : p.size;
        const hgt = p.shape === 1 ? p.size * 0.7 : p.size;
        const flip = p.shape === 1 ? Math.cos(p.flip * pickT) : 1;
        const color = CONFETTI_COLORS[p.color];
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: o.x - w / 2,
              top: o.y - hgt / 2,
              width: w,
              height: hgt,
              opacity: a,
              background: color,
              borderRadius: p.shape === 0 ? '50%' : p.shape === 1 ? 3 : 0,
              clipPath: p.shape === 2 ? PIECE_STAR : undefined,
              transform: `rotate(${p.rot + p.spin * pickT}deg) scaleY(${flip})`,
              boxShadow: p.shape === 0 ? `0 0 ${p.size}px ${color}` : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

/** A shower of snow that falls from the top of the screen after the bang. */
const SnowShower: React.FC<{pickT: number}> = ({pickT}) => {
  const flakes = React.useMemo(() => snowFlakes(11, 72, W), []);
  if (pickT <= 0 || pickT > SNOW_LIFE) return null;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 44, overflow: 'hidden'}}>
      {flakes.map((f, k) => {
        const y = snowY(f, pickT);
        if (y > H + 40 || pickT < f.delay) return null;
        const x = f.x + Math.sin(pickT * 3 + f.phase) * f.sway;
        const a = clamp01((pickT - f.delay) / 0.12) * clamp01((SNOW_LIFE - pickT) / 0.5) * 0.92;
        return <div key={k} style={{position: 'absolute', left: x - f.size / 2, top: y - f.size / 2, width: f.size, height: f.size, borderRadius: '50%', background: 'radial-gradient(circle, #FFFFFF, rgba(255,255,255,0.75) 55%, rgba(255,255,255,0) 72%)', opacity: a}} />;
      })}
    </div>
  );
};

/** The bang when the ribbons snap: a flash, a star burst, a shock ring and confetti at each seam, plus a snow shower. */
export const CrackerBang: React.FC<{centers: Pt[]; pickT: number}> = ({centers, pickT}) => {
  if (pickT <= 0) return null;
  const screenFlash = 0.3 * Math.exp(-pickT * 20);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'rgb(255,246,220)', opacity: screenFlash, pointerEvents: 'none', zIndex: 46}} />
      <SnowShower pickT={pickT} />
      {centers.map((c, k) => (
        <Burst key={k} center={c} pickT={pickT} seed={k + 1} />
      ))}
    </>
  );
};

/** Middle of the ribbon between cards `j` and `j + 1` (where the bang happens) once the cards have settled. */
export const bangCenter = (j: number, n: number): Pt => {
  const {a, b} = ribbonEnds(j, n, 0);
  const m = ribbonPoint(a, b, 0, 0.5);
  return {x: m.x, y: m.y};
};

