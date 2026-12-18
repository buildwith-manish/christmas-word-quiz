import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const BoxingGloves: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="BoxingGloves">
<g transform="rotate(14 130 110)">
<path {...S} fill={C.redDark} d="M104 40 Q150 30 162 70 Q170 104 156 120 L116 124 Q100 100 104 40Z"/>
<rect {...S} x="108" y="118" width="52" height="36" rx="6" fill={C.cream}/>
</g>
<g transform="rotate(-14 70 110)">
<path {...S} fill={C.red} d="M96 40 Q50 30 38 70 Q30 104 44 120 L84 124 Q100 100 96 40Z"/>
<path {...S} fill="#e0586c" d="M44 70 Q38 92 52 98 Q64 84 60 66Z"/>
<rect {...S} x="40" y="118" width="52" height="36" rx="6" fill={C.cream}/>
<path d="M50 132 H82 M50 142 H82" stroke={C.grayDark} strokeWidth="4" strokeLinecap="round"/>
</g>
  </Art>
);
