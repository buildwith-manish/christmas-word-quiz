import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const CashStack: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="CashStack">
<ellipse cx="100" cy="172" rx="72" ry="9" fill="#2b1d24" opacity=".15"/>
{[0,1,2,3].map(i=>(<g key={i}><rect {...S} x="30" y={128-i*28} width="140" height="36" rx="6" fill={i%2?'#8fcf8d':'#a8dca0'}/><rect x="30" y={128-i*28} width="140" height="36" rx="6" fill="none"/><circle cx="100" cy={146-i*28} r="10" fill="none" stroke={C.green} strokeWidth="4"/><path d={`M44 ${136-i*28} v20 M156 ${136-i*28} v20`} stroke={C.green} strokeWidth="4" strokeLinecap="round"/></g>))}
<rect {...S} x="90" y="22" width="20" height="150" rx="3" fill={C.gold} opacity="0"/>
<path {...S} fill={C.cream} d="M84 20 H116 V172 H84Z" opacity="0"/>
  </Art>
);
