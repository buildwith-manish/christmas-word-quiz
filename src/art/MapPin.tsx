import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const MapPin: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="MapPin">
<ellipse cx="100" cy="170" rx="40" ry="10" fill="#2b1d24" opacity=".2"/>
<path {...S} fill={C.red} d="M100 168 Q52 110 52 80 A48 48 0 0 1 148 80 Q148 110 100 168Z"/>
<circle {...S} cx="100" cy="80" r="20" fill={C.cream}/>
<path d="M68 66 Q76 46 96 42" stroke="#ec8394" strokeWidth="6" strokeLinecap="round" fill="none"/>
  </Art>
);
