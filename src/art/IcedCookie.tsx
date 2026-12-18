import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const IcedCookie: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="IcedCookie">
<circle {...S} cx="100" cy="100" r="76" fill={C.tan}/>
<path {...S} strokeWidth={4} fill="#fff" d="M100 44 Q132 40 148 66 Q168 96 148 128 Q126 158 96 152 Q56 148 50 112 Q44 70 74 52 Q86 44 100 44Z"/>
<path d="M76 90 Q100 70 124 90 M72 118 Q100 136 128 118" stroke={C.pink} strokeWidth="7" fill="none" strokeLinecap="round"/>
{[[96,100,C.red],[78,76,C.green],[124,112,C.blue],[110,70,C.gold]].map(([x,y,c],i)=><circle key={i} cx={x as number} cy={y as number} r="5" fill={c as string}/>)}
  </Art>
);
