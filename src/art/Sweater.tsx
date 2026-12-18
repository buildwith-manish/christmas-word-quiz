import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Sweater: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Sweater">
<path {...S} fill={C.red} d="M70 30 Q100 52 130 30 L168 54 L192 112 L158 126 L150 98 V170 H50 V98 L42 126 L8 112 L32 54Z"/>
<path {...S} fill={C.redDark} d="M70 30 Q100 52 130 30 Q124 22 100 22 Q76 22 70 30Z"/>
<path d="M50 150 H150 M50 160 H150" stroke={C.redDark} strokeWidth="5"/>
<path d="M54 80 H146 M54 108 H146" stroke={C.cream} strokeWidth="9" strokeLinecap="round" opacity=".9"/>
{[60,76,92,108,124,140].map(x=><path key={x} d={`M${x} 70 V120`} stroke={C.redDark} strokeWidth="3" opacity=".5"/>)}
  </Art>
);
