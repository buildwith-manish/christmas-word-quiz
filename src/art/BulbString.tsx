import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const BulbString: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="BulbString">
<path d="M8 46 Q56 96 100 52 Q144 8 192 62" stroke={C.line} strokeWidth="5" fill="none" strokeLinecap="round"/>
{[[28,62,C.red],[64,82,C.gold],[100,56,C.green],[138,34,C.blue],[170,56,C.pink]].map(([x,y,c],i)=>(<g key={i}><rect {...S} strokeWidth={4} x={(x as number)-7} y={y as number} width="14" height="12" rx="3" fill={C.grayDark}/><path {...S} strokeWidth={4} fill={c as string} d={`M${(x as number)-11} ${(y as number)+10} Q${(x as number)-16} ${(y as number)+42} ${x as number} ${(y as number)+44} Q${(x as number)+16} ${(y as number)+42} ${(x as number)+11} ${(y as number)+10}Z`}/><circle cx={(x as number)-4} cy={(y as number)+26} r="3.5" fill="#fff" opacity=".8"/></g>))}
  </Art>
);
