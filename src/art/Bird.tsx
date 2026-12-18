import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Bird: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Bird">
<path d="M20 160 H182" stroke={C.brown} strokeWidth="9" strokeLinecap="round"/>
<path {...S} fill="#4f86d6" d="M28 70 L62 86 L44 108Z"/>
<path {...S} fill={C.blue} d="M46 98 Q54 52 102 52 Q146 54 150 100 Q152 140 108 146 Q62 148 46 98Z"/>
<path {...S} fill="#f2e3c4" d="M96 104 Q138 90 148 112 Q140 144 108 146 Q94 130 96 104Z"/>
<path {...S} fill="#3c6cb8" d="M62 94 Q84 70 112 96 Q92 128 64 118Z"/>
<path {...S} fill="#f0944a" d="M146 70 L176 80 L146 90Z"/>
<circle cx="132" cy="72" r="5" fill={C.black}/>
<path d="M92 150 V162 M112 150 V162" stroke={C.line} strokeWidth="5" strokeLinecap="round"/>
  </Art>
);
