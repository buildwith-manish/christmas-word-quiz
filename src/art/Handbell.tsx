import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Handbell: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Handbell">
<path {...S} fill={C.gray} d="M100 30 Q150 30 154 112 Q154 124 170 140 Q172 150 160 150 H40 Q28 150 30 140 Q46 124 46 112 Q50 30 100 30Z"/>
<path d="M62 70 Q66 46 88 42" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity=".8"/>
<circle {...S} cx="100" cy="164" r="11" fill={C.grayDark}/>
<rect {...S} x="90" y="8" width="20" height="30" rx="9" fill={C.brown}/>
  </Art>
);
