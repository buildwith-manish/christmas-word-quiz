import React from 'react';

export type OrnamentKind = 'silver' | 'gold' | 'ruby';

const STOPS: Record<OrnamentKind, [string, string, string]> = {
  silver: ['#fbfcff', '#b9c1cf', '#6f7889'],
  gold: ['#fff0b8', '#f0c050', '#a8761a'],
  ruby: ['#ff9aa8', '#c8243f', '#6e0f24'],
};

/** Level badge: a glossy bauble with a gold cap. Silver = Medium, gold = Hard, ruby = Very Hard. */
export const Ornament: React.FC<{kind: OrnamentKind; size: number}> = ({kind, size}) => {
  const [hi, mid, lo] = STOPS[kind];
  const id = `orn-${kind}`;
  return (
    <svg viewBox="0 0 120 140" width={size} height={(size * 140) / 120} style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <radialGradient id={id} cx="34%" cy="30%" r="80%">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
      </defs>
      <path d="M60 12 Q60 0 72 0" stroke="#e7c872" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="60" cy="86" r="50" fill={`url(#${id})`} />
      <path d="M14 92 Q60 118 106 92" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M22 70 Q60 92 98 70" stroke="#000000" strokeOpacity="0.12" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="40" cy="62" rx="14" ry="9" fill="#ffffff" fillOpacity="0.55" transform="rotate(-32 40 62)" />
      <rect x="45" y="26" width="30" height="20" rx="5" fill="#e9c15a" stroke="#a8761a" strokeWidth="2" />
      <rect x="49" y="30" width="22" height="4" rx="2" fill="#fff3c4" fillOpacity="0.8" />
    </svg>
  );
};
