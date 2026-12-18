import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const RollerSkates: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="RollerSkates">
<path {...S} fill={C.cream} d="M44 40 H96 V96 Q150 96 164 118 V138 H44Z"/>
<path {...S} fill={C.red} d="M44 106 H164 V138 H44Z"/>
<path d="M44 40 H96 V62 H44Z" fill={C.red} stroke={C.line} strokeWidth="5" strokeLinejoin="round"/>
{[60,76,92].map(y=><line key={y} x1="100" y1={y-6} x2="114" y2={y-2} stroke={C.line} strokeWidth="4" strokeLinecap="round"/>)}
<rect {...S} x="46" y="138" width="116" height="12" rx="5" fill={C.grayDark}/>
{[62,88,124,148].map(x=><g key={x}><circle {...S} cx={x} cy="162" r="13" fill={C.gold}/><circle cx={x} cy="162" r="4" fill={C.line}/></g>)}
  </Art>
);
