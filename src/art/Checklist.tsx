import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Checklist: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Checklist">
<rect {...S} x="42" y="26" width="116" height="156" rx="14" fill={C.brown}/>
<rect {...S} x="54" y="44" width="92" height="128" rx="6" fill={C.cream}/>
<path {...S} fill={C.gold} d="M78 22 H122 V40 Q100 50 78 40Z"/>
{[68,98,128].map((y,i)=>(<g key={y}>
  <rect {...S} strokeWidth={4} x="62" y={y-9} width="18" height="18" rx="4" fill="#fff"/>
  <path d={`M65 ${y} L70 ${y+6} L79 ${y-8}`} stroke={C.green} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  <line x1="92" y1={y} x2={i===2?124:136} y2={y} stroke={C.grayDark} strokeWidth="6" strokeLinecap="round"/></g>))}
  </Art>
);
