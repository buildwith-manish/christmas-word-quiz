import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const SantaHat: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="SantaHat">
<path {...S} fill={C.red} d="M30 130 Q36 30 112 24 Q150 22 164 66 Q176 84 174 130Z"/>
<path d="M62 124 Q64 70 100 50" stroke="#e0586c" strokeWidth="9" strokeLinecap="round" fill="none" opacity=".8"/>
<rect {...S} x="22" y="120" width="160" height="38" rx="19" fill={C.white}/>
<circle {...S} cx="164" cy="62" r="19" fill={C.white}/>
  </Art>
);
