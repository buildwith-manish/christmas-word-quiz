import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const CandyPile: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="CandyPile">
<ellipse cx="100" cy="170" rx="76" ry="9" fill="#2b1d24" opacity=".15"/>
{[[56,150,-20,C.pink],[100,154,10,C.gold],[146,150,24,'#9acb7c'],[76,122,40,C.red],[124,120,-30,C.blue]].map(([x,y,r,c],i)=>(
<g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path {...S} fill={c as string} d="M-32 -14 L-16 0 L-32 14Z M32 -14 L16 0 L32 14Z" strokeWidth={4}/><ellipse {...S} rx="22" ry="16" fill={c as string} strokeWidth={4}/><path d="M-8 -12 Q-2 0 -8 12" stroke="#fff" strokeWidth="4" fill="none" opacity=".7"/></g>))}
  </Art>
);
