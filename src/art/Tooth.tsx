import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Tooth: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Tooth">
<path {...S} fill={C.white} d="M56 36 Q80 24 100 38 Q120 24 144 36 Q166 56 154 98 Q150 128 142 160 Q136 184 120 176 Q108 166 106 130 H94 Q92 166 80 176 Q64 184 58 160 Q50 128 46 98 Q34 56 56 36Z"/>
<path d="M62 54 Q72 44 88 46" stroke="#cfdcf0" strokeWidth="7" strokeLinecap="round" fill="none"/>
<path d="M126 60 Q140 70 138 96" stroke="#e1e9f5" strokeWidth="6" strokeLinecap="round" fill="none"/>
<Sparkle x={168} y={34} r={12} color="#cfe6ff"/>
  </Art>
);
