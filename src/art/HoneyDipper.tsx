import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const HoneyDipper: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="HoneyDipper">
<g transform="rotate(35 100 100)">
<rect {...S} x="90" y="86" width="20" height="104" rx="9" fill={C.tan}/>
<path {...S} fill={C.gold} d="M62 30 Q100 8 138 30 Q146 80 100 96 Q54 80 62 30Z"/>
<path d="M66 44 H134 M64 62 H136 M74 80 H126" stroke={C.goldDark} strokeWidth="5" strokeLinecap="round"/>
<path {...S} fill="#f6c24a" d="M82 90 Q80 118 86 126 Q94 128 94 118 L96 94Z"/>
</g>
<path {...S} fill="#f6c24a" d="M36 168 Q36 150 50 158 Q60 140 74 158 Q90 150 88 170 Q60 182 36 168Z" strokeWidth={4}/>
  </Art>
);
