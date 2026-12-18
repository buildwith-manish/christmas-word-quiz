import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const XmasTree: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="XmasTree">
<rect {...S} x="86" y="158" width="28" height="22" rx="4" fill={C.brown}/>
<path {...S} fill={C.greenDark} d="M100 94 L170 160 H30Z"/><path {...S} fill={C.green} d="M100 56 L156 118 H44Z"/><path {...S} fill="#3f9a68" d="M100 22 L142 78 H58Z"/>
<path {...S} fill="#ffd34d" strokeWidth={4} d={starPath(100,18,15,7)}/>
<path d="M70 96 Q100 108 134 90 M52 142 Q100 160 150 138" stroke={C.gold} strokeWidth="5" fill="none" strokeLinecap="round"/>
{[[90,66,C.red],[116,100,C.gold],[76,126,C.blue],[126,142,C.red],[56,152,C.gold],[100,128,C.pink]].map(([x,y,c],i)=><circle key={i} {...S} strokeWidth={3} cx={x as number} cy={y as number} r="8" fill={c as string}/>)}
  </Art>
);
