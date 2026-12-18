import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const GiftBox: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="GiftBox">
<ellipse cx="100" cy="176" rx="64" ry="8" fill="#2b1d24" opacity=".15"/>
<rect {...S} x="40" y="86" width="120" height="86" rx="8" fill={C.red}/>
<rect {...S} x="32" y="64" width="136" height="30" rx="8" fill="#d94a60"/>
<rect {...S} x="88" y="64" width="24" height="108" fill={C.gold}/>
<path {...S} fill={C.gold} d="M100 64 Q60 14 56 44 Q60 68 100 64Z M100 64 Q140 14 144 44 Q140 68 100 64Z"/>
<circle {...S} cx="100" cy="62" r="11" fill={C.goldDark}/>
  </Art>
);
