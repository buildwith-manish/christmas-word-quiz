import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const PineTree: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="PineTree">
<rect {...S} x="86" y="150" width="28" height="30" rx="4" fill={C.brown}/>
<path {...S} fill={C.greenDark} d="M100 112 L172 158 H28Z"/>
<path {...S} fill={C.green} d="M100 66 L158 120 H42Z"/>
<path {...S} fill="#3f9a68" d="M100 18 L142 76 H58Z"/>
<path d="M82 52 L100 34 M70 100 L88 84 M60 142 L80 130" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".4"/>
  </Art>
);
