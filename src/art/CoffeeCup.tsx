import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const CoffeeCup: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="CoffeeCup">
<path d="M72 34 Q60 18 72 6 M100 38 Q88 20 100 4 M128 34 Q116 18 128 6" stroke={C.grayDark} strokeWidth="6" fill="none" strokeLinecap="round" opacity=".7"/>
<path {...S} fill="none" d="M150 80 Q192 78 186 112 Q180 140 148 138"/>
<path {...S} fill={C.cream} d="M30 62 H158 L148 144 Q142 170 100 170 Q56 170 50 144Z"/>
<path d="M36 70 H152" stroke="#8a5232" strokeWidth="14" strokeLinecap="round"/>
<path {...S} fill={C.red} d="M40 104 H148 L144 126 H44Z" strokeWidth={0}/>
<ellipse {...S} cx="100" cy="180" rx="76" ry="9" fill={C.cream}/>
  </Art>
);
