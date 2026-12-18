import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Flame: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Flame">
<ellipse cx="100" cy="176" rx="46" ry="8" fill="#2b1d24" opacity=".15"/>
<path {...S} fill="#ee6a3c" d="M100 18 Q112 52 140 76 Q166 100 158 134 Q150 172 100 174 Q50 172 42 134 Q36 104 60 82 Q70 100 82 100 Q76 56 100 18Z"/>
<path {...S} strokeWidth={4} fill="#f6a43c" d="M100 70 Q110 94 128 110 Q142 128 132 148 Q122 168 100 168 Q78 168 70 148 Q64 128 82 112 Q92 100 100 70Z"/>
<path fill="#fde28a" stroke={C.line} strokeWidth={4} strokeLinejoin="round" d="M100 118 Q110 132 116 144 Q118 158 100 160 Q82 158 84 144 Q90 132 100 118Z"/>
  </Art>
);
