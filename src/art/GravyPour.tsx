import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const GravyPour: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="GravyPour">
<ellipse {...S} cx="100" cy="164" rx="84" ry="16" fill={C.cream}/>
<ellipse cx="108" cy="162" rx="46" ry="9" fill="#8a5232"/>
<path {...S} fill="#8a5232" d="M114 74 Q108 120 112 156 H124 Q122 116 126 74Z" strokeWidth={4}/>
<g transform="rotate(-38 56 56)">
<path {...S} fill={C.cream} d="M30 28 H106 L98 110 Q68 120 40 110Z"/>
<path {...S} fill={C.cream} d="M106 28 L130 20 L112 44Z"/>
<path d="M40 40 H98" stroke="#8a5232" strokeWidth="9" strokeLinecap="round"/>
<path {...S} fill="none" d="M30 44 Q4 44 8 76 Q12 96 36 94"/>
</g>
  </Art>
);
