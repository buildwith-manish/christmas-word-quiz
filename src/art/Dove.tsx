import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Dove: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Dove">
<path {...S} fill={C.white} d="M54 118 L14 150 Q30 118 22 96 Q44 104 62 108Z"/>
<ellipse {...S} cx="98" cy="118" rx="52" ry="30" fill={C.white} transform="rotate(-8 98 118)"/>
<circle {...S} cx="146" cy="92" r="19" fill={C.white}/>
<path {...S} fill="#f0944a" d="M162 88 L186 96 L162 102Z"/>
<circle cx="150" cy="88" r="4.5" fill={C.black}/>
<path {...S} fill={C.snow} d="M70 112 Q50 44 124 26 Q116 64 130 106 Q100 130 70 112Z"/>
<path d="M84 98 Q82 66 104 48 M100 104 Q98 76 116 60" stroke={C.snowShade} strokeWidth="5" fill="none" strokeLinecap="round"/>
<path d="M156 118 Q170 124 176 138 Q160 136 150 126" fill="#9acb7c" stroke={C.line} strokeWidth="4" strokeLinejoin="round"/>
  </Art>
);
