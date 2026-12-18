import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Scissors: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Scissors">
<g transform="rotate(-20 100 100)">
<path {...S} fill="#e6eaf2" d="M96 104 L72 14 L88 12 L108 98Z"/>
<path {...S} fill="#c3cad6" d="M104 104 L128 14 L112 12 L92 98Z"/>
<circle {...S} cx="100" cy="102" r="8" fill={C.gold}/>
<path {...S} fill={C.red} d="M92 108 Q56 104 54 140 Q56 176 88 164 Q104 150 98 118Z"/>
<path {...S} fill={C.red} d="M108 108 Q144 104 146 140 Q144 176 112 164 Q96 150 102 118Z"/>
<ellipse cx="74" cy="140" rx="10" ry="16" fill="#f4eede" stroke={C.line} strokeWidth="4"/>
<ellipse cx="126" cy="140" rx="10" ry="16" fill="#f4eede" stroke={C.line} strokeWidth="4"/>
</g>
  </Art>
);
