import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const GardenHoe: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="GardenHoe">
<g transform="rotate(32 100 100)">
<rect {...S} x="92" y="10" width="16" height="140" rx="7" fill={C.tan}/>
<path {...S} fill={C.gray} d="M60 150 H140 Q148 150 148 160 V176 H128 V164 H72 V176 H52 V160 Q52 150 60 150Z"/>
<rect {...S} x="86" y="140" width="28" height="22" rx="5" fill={C.grayDark}/>
</g>
<path d="M20 170 H70 M130 178 H180" stroke={C.brown} strokeWidth="7" strokeLinecap="round"/>
<path d="M40 150 q-6 -16 6 -22 M160 160 q6 -16 -6 -22" stroke={C.green} strokeWidth="6" fill="none" strokeLinecap="round"/>
  </Art>
);
