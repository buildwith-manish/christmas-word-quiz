import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const BittenCookie: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="BittenCookie">
<path {...S} fill={C.tan} d="M100 24 Q132 22 150 42 A14 14 0 0 0 164 66 A14 14 0 0 0 172 90 A14 14 0 0 0 176 114 Q168 140 150 156 Q104 188 62 160 Q16 128 26 80 Q36 38 100 24Z"/>
{[[64,78],[96,66],[112,108],[70,124],[104,144],[142,126],[54,102]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="9" ry="7" fill="#5a3a30" transform={`rotate(${i*30} ${x} ${y})`}/>)}
  </Art>
);
