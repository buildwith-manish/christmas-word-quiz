import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Ghost: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Ghost">
<path {...S} fill={C.white} d="M44 172 V84 Q44 22 100 22 Q156 22 156 84 V172 Q144 156 132 172 Q116 156 100 172 Q84 156 68 172 Q56 156 44 172Z"/>
<ellipse cx="80" cy="84" rx="9" ry="13" fill={C.black}/><ellipse cx="120" cy="84" rx="9" ry="13" fill={C.black}/>
<ellipse cx="100" cy="116" rx="11" ry="14" fill={C.black}/>
<path d="M54 60 Q58 40 76 34" stroke="#e3ecf8" strokeWidth="7" strokeLinecap="round" fill="none"/>
<path d="M156 110 Q178 100 186 118 Q180 132 160 128" fill={C.white} stroke={C.line} strokeWidth="5" strokeLinejoin="round"/>
  </Art>
);
