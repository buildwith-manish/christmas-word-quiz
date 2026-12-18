import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Fairy: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Fairy">
<path {...S} fill="#bfe7f5" d="M96 98 Q40 20 20 64 Q16 96 92 112Z M104 98 Q160 20 180 64 Q184 96 108 112Z" opacity="1"/>
<path {...S} fill="#d9f0fa" d="M96 112 Q40 130 54 164 Q80 160 98 126Z M104 112 Q160 130 146 164 Q120 160 102 126Z"/>
<circle {...S} cx="100" cy="52" r="22" fill={C.skin}/>
<path {...S} fill="#e8a05a" d="M76 50 Q78 24 102 26 Q126 26 126 52 Q112 38 96 40 Q86 42 76 50Z"/>
<circle cx="92" cy="56" r="3.5" fill={C.black}/><circle cx="108" cy="56" r="3.5" fill={C.black}/>
<path d="M94 64 Q100 69 106 64" stroke={C.line} strokeWidth="3.5" fill="none" strokeLinecap="round"/>
<path {...S} fill="#f08ab0" d="M82 82 Q100 74 118 82 L130 132 H70Z"/>
<rect {...S} x="90" y="130" width="8" height="34" rx="4" fill={C.skin} strokeWidth={4}/><rect {...S} x="104" y="130" width="8" height="34" rx="4" fill={C.skin} strokeWidth={4}/>
<Sparkle x={26} y={150} r={10}/><Sparkle x={172} y={140} r={8}/>
  </Art>
);
