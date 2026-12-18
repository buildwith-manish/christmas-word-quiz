import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const GameController: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="GameController">
<path {...S} fill={C.blue} d="M52 62 Q100 50 148 62 Q176 70 184 134 Q188 170 164 168 Q146 166 136 144 H64 Q54 166 36 168 Q12 170 16 134 Q24 70 52 62Z"/>
<path {...S} strokeWidth={6} d="M44 98 H76 M60 82 V114" fill="none" stroke={C.cream}/>
<circle {...S} cx="136" cy="86" r="9" fill={C.red}/><circle {...S} cx="156" cy="104" r="9" fill={C.gold}/><circle {...S} cx="116" cy="104" r="9" fill={C.green}/>
<circle {...S} strokeWidth={4} cx="100" cy="116" r="6" fill={C.cream}/>
<path d="M44 70 Q70 62 96 64" stroke="#8fb3ea" strokeWidth="6" strokeLinecap="round" fill="none"/>
  </Art>
);
