import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Fireworks: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Fireworks">
{[[100,70,52,'#ffd34d'],[40,142,28,C.pink],[162,132,34,'#7ec8ff']].map(([x,y,r,c],i)=>(
<g key={i} transform={`translate(${x} ${y})`}>
{Array.from({length:12}).map((_,k)=>{const a=k*30*Math.PI/180;return <path key={k} d={`M${Math.cos(a)*(r as number)*0.3} ${Math.sin(a)*(r as number)*0.3} L${Math.cos(a)*(r as number)} ${Math.sin(a)*(r as number)}`} stroke={c as string} strokeWidth="7" strokeLinecap="round"/>})}
{Array.from({length:12}).map((_,k)=>{const a=(k*30+15)*Math.PI/180;return <circle key={k} cx={Math.cos(a)*(r as number)*0.78} cy={Math.sin(a)*(r as number)*0.78} r="4" fill="#fff"/>})}
<circle r="6" fill="#fff"/></g>))}
  </Art>
);
