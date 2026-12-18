import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Sailboat: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Sailboat">
<path d="M100 20 V138" stroke={C.line} strokeWidth="7" strokeLinecap="round"/>
<path {...S} fill={C.cream} d="M106 26 Q150 70 158 128 H106Z"/>
<path {...S} fill="#f8d4da" d="M94 44 Q64 80 50 128 H94Z"/>
<path {...S} fill={C.red} d="M32 134 H168 L146 166 H54Z"/>
<path d="M18 176 Q34 164 50 176 T82 176 T114 176 T146 176 T182 176" stroke={C.blue} strokeWidth="7" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.gold} d="M100 20 L118 26 L100 34Z"/>
  </Art>
);
