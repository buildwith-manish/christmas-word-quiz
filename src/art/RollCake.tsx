import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const RollCake: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="RollCake">
<ellipse {...S} cx="100" cy="158" rx="86" ry="18" fill={C.cream}/>
<path {...S} fill="#6e3f2a" d="M46 60 H146 A34 34 0 0 1 146 128 H46Z"/>
<path d="M66 76 H132 M60 94 H140 M66 112 H132" stroke="#8a5238" strokeWidth="5" strokeLinecap="round"/>
<ellipse {...S} cx="46" cy="94" rx="32" ry="34" fill="#f6e6c8"/>
<path d="M46 94 Q52 86 58 94 Q58 106 46 108 Q30 106 28 92 Q30 76 46 74 Q64 76 68 94" fill="none" stroke="#6e3f2a" strokeWidth="6" strokeLinecap="round"/>
  </Art>
);
