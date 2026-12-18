import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const LaughingFace: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="LaughingFace">
<circle {...S} cx="100" cy="100" r="76" fill="#ffd45a"/>
<path d="M54 84 Q70 66 86 84 M114 84 Q130 66 146 84" stroke={C.line} strokeWidth="7" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.black} d="M48 112 Q100 112 152 112 Q148 168 100 168 Q52 168 48 112Z"/>
<path d="M60 112 H140 Q138 124 100 124 Q62 124 60 112Z" fill="#fff"/>
<path d="M76 156 Q100 140 124 156 Q112 166 100 166 Q88 166 76 156Z" fill="#e0586c"/>
<path d="M28 98 Q22 108 30 116 M172 98 Q178 108 170 116" stroke="#5aa8e8" strokeWidth="9" strokeLinecap="round" fill="none"/>
  </Art>
);
