import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Turtle: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Turtle">
<ellipse cx="100" cy="170" rx="70" ry="8" fill="#2b1d24" opacity=".15"/>
<path {...S} fill="#9acb7c" d="M148 112 Q172 112 180 124 Q182 140 168 142Z M42 132 L34 152 H64 L68 134Z M132 134 L140 156 H168 L152 134Z"/>
<path {...S} fill="#9acb7c" d="M50 104 Q22 100 18 124 Q22 142 46 132Z"/>
<circle cx="30" cy="116" r="4" fill={C.black}/>
<path {...S} fill={C.green} d="M42 134 Q38 66 102 62 Q164 66 160 134Z"/>
<path d="M70 98 L102 84 L134 98 L124 130 H80Z M102 84 V64 M70 98 L48 112 M134 98 L156 112 M80 130 L68 140 M124 130 L138 140" stroke={C.greenDark} strokeWidth="5" fill="#3f9a68" strokeLinejoin="round" strokeLinecap="round"/>
  </Art>
);
