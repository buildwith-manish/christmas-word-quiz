import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const HummingBug: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="HummingBug">
<ellipse {...S} cx="86" cy="110" rx="46" ry="52" fill={C.red}/>
<path d="M86 58 V162" stroke={C.line} strokeWidth="5"/>
{[[64,92],[108,92],[60,126],[112,126]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8" fill={C.black}/>)}
<path {...S} fill={C.black} d="M62 62 Q86 34 110 62Z"/>
<path d="M72 44 Q64 24 52 22 M100 44 Q108 24 120 22" stroke={C.line} strokeWidth="5" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.gold} d="M146 44 V96 A12 10 0 1 1 138 90 V58 L168 50 V90 A12 10 0 1 1 160 84 V46Z"/>
<path d="M132 120 Q140 128 132 136 M146 114 Q158 128 146 142" stroke={C.gold} strokeWidth="5" fill="none" strokeLinecap="round"/>
  </Art>
);
