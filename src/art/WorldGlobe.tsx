import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const WorldGlobe: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="WorldGlobe">
<path {...S} fill={C.brown} d="M64 176 H136 L126 162 H74Z"/>
<path d="M44 96 A56 56 0 0 0 156 96" fill="none" stroke={C.line} strokeWidth="5" strokeLinecap="round"/>
<circle {...S} cx="100" cy="86" r="56" fill={C.blue}/>
<path {...S} strokeWidth={4} fill={C.green} d="M72 54 Q92 46 104 58 Q96 74 84 76 Q70 78 64 70Z M108 84 Q132 76 140 96 Q134 116 118 124 Q104 112 108 84Z"/>
<path d="M100 30 Q70 86 100 142 M100 30 Q130 86 100 142 M46 86 H154" stroke="#fff" strokeWidth="3" fill="none" opacity=".5"/>
<path d="M62 56 Q70 42 86 38" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".7"/>
  </Art>
);
