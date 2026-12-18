import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const ThreeCrowns: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="ThreeCrowns">
{[[100,50,1.2],[46,110,.8],[154,110,.8]].map(([x,y,s],i)=>(
<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
  <path {...S} fill={C.gold} d="M-40 54 L-46 -6 L-22 20 L0 -22 L22 20 L46 -6 L40 54Z"/>
  <rect {...S} x="-42" y="44" width="84" height="16" rx="5" fill={C.goldDark}/>
  <circle {...S} strokeWidth={3} cx="0" cy="30" r="7" fill={C.red}/><circle cx="-24" cy="32" r="4" fill={C.blue}/><circle cx="24" cy="32" r="4" fill={C.green}/>
</g>))}
  </Art>
);
