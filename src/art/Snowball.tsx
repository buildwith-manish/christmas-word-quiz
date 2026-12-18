import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Snowball: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Snowball">
<ellipse cx="100" cy="170" rx="56" ry="9" fill="#2b1d24" opacity=".15"/>
<circle {...S} cx="100" cy="98" r="68" fill={C.snow}/>
<path d="M52 108 Q64 150 106 160 Q140 156 158 126 Q140 150 102 148 Q70 144 52 108Z" fill={C.snowShade} opacity=".9"/>
<path d="M62 70 Q74 46 98 40" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none"/>
  </Art>
);
