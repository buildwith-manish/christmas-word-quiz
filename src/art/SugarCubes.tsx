import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const SugarCubes: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="SugarCubes">
<ellipse cx="100" cy="172" rx="76" ry="9" fill="#2b1d24" opacity=".15"/>
{[[30,112,0],[88,112,0],[58,64,0],[130,64,0]].map(([x,y],i)=>i<3?(
<g key={i}><path {...S} fill="#fff" d={`M${x} ${y+14} L${x+14} ${y} H${x+58} L${x+44} ${y+14}Z`}/><rect {...S} x={x} y={y+14} width="44" height="44" fill="#fffaf0"/><path {...S} fill="#e6ebf5" d={`M${x+44} ${y+14} L${x+58} ${y} V${y+44} L${x+44} ${y+58}Z`}/></g>):null)}
<g transform="translate(112 112)"><path {...S} fill="#fff" d="M0 14 L14 0 H58 L44 14Z"/><rect {...S} x="0" y="14" width="44" height="44" fill="#fffaf0"/><path {...S} fill="#e6ebf5" d="M44 14 L58 0 V44 L44 58Z"/></g>
<Sparkle x={160} y={36} r={11} color="#fff"/><Sparkle x={30} y={42} r={8} color="#fff"/>
  </Art>
);
