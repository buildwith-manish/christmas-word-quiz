import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Compass: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Compass">
<circle {...S} cx="100" cy="102" r="80" fill={C.gold}/>
<circle {...S} cx="100" cy="102" r="62" fill={C.cream}/>
{Array.from({length:12}).map((_,i)=>{const a=i*30*Math.PI/180;return <line key={i} x1={100+Math.sin(a)*52} y1={102-Math.cos(a)*52} x2={100+Math.sin(a)*58} y2={102-Math.cos(a)*58} stroke={C.line} strokeWidth="4" strokeLinecap="round"/>})}
<g transform="rotate(40 100 102)"><path {...S} fill={C.red} d="M100 44 L114 102 H86Z"/><path {...S} fill={C.white} d="M100 160 L114 102 H86Z"/></g>
<circle cx="100" cy="102" r="6" fill={C.line}/>
<rect {...S} x="90" y="12" width="20" height="14" rx="5" fill={C.goldDark}/>
  </Art>
);
