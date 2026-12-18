import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const TinyChild: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="TinyChild">
<g transform="translate(100 108) scale(.78) translate(-100 -108)">
<circle {...S} cx="100" cy="44" r="28" fill={C.skin}/>
<path {...S} fill="#7a4a2a" d="M72 40 Q76 14 104 16 Q130 16 128 42 Q112 28 72 40Z"/>
<circle cx="90" cy="48" r="4" fill={C.black}/><circle cx="110" cy="48" r="4" fill={C.black}/>
<path d="M92 58 Q100 64 108 58" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.green} d="M72 80 H128 L134 134 H66Z"/>
<path d="M70 92 L50 118 M130 92 L150 118" stroke={C.line} strokeWidth="18" strokeLinecap="round"/><path d="M70 92 L50 118 M130 92 L150 118" stroke={C.green} strokeWidth="9" strokeLinecap="round"/>
<circle {...S} cx="48" cy="122" r="7" fill={C.skin} strokeWidth={4}/><circle {...S} cx="152" cy="122" r="7" fill={C.skin} strokeWidth={4}/>
<path {...S} fill={C.blue} d="M66 134 H134 L130 162 H70Z"/>
<rect {...S} x="72" y="160" width="20" height="26" rx="5" fill={C.skin}/><rect {...S} x="108" y="160" width="20" height="26" rx="5" fill={C.skin}/>
</g>
  </Art>
);
