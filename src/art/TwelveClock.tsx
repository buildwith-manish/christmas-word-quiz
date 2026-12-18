import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const TwelveClock: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="TwelveClock">
<circle {...S} cx="100" cy="100" r="78" fill={C.cream}/>
<circle cx="100" cy="100" r="78" fill="none" stroke={C.red} strokeWidth="9"/>
{Array.from({length:12}).map((_,i)=>{const a=i*30*Math.PI/180;return <line key={i} x1={100+Math.sin(a)*60} y1={100-Math.cos(a)*60} x2={100+Math.sin(a)*68} y2={100-Math.cos(a)*68} stroke={C.line} strokeWidth="5" strokeLinecap="round"/>})}
<path d="M100 100 V44 M100 100 V60" stroke={C.line} strokeWidth="8" strokeLinecap="round"/><circle cx="100" cy="100" r="7" fill={C.red}/>
<path d="M26 40 L10 30 M174 40 L190 30 M16 100 H0 M184 100 H200" stroke={C.gold} strokeWidth="6" strokeLinecap="round"/>
  </Art>
);
