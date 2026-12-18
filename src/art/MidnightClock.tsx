import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const MidnightClock: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="MidnightClock">
<circle {...S} cx="100" cy="108" r="74" fill={C.cream}/>
<circle {...S} cx="100" cy="108" r="74" fill="none" strokeWidth={9} stroke={C.gold}/>
{Array.from({length:12}).map((_,i)=>{const a=i*30*Math.PI/180;return <line key={i} x1={100+Math.sin(a)*58} y1={108-Math.cos(a)*58} x2={100+Math.sin(a)*64} y2={108-Math.cos(a)*64} stroke={C.line} strokeWidth="5" strokeLinecap="round"/>})}
<path d="M100 108 V58 M100 108 V70" stroke={C.line} strokeWidth="8" strokeLinecap="round"/><circle cx="100" cy="108" r="6" fill={C.red}/>
<path {...S} fill="#f4d56a" d="M150 22 A34 34 0 1 0 186 56 A26 26 0 1 1 150 22Z"/>
<Sparkle x={26} y={34} r={9}/>
  </Art>
);
