import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const WoodLog: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="WoodLog">
<ellipse cx="100" cy="164" rx="70" ry="9" fill="#2b1d24" opacity=".15"/>
<path {...S} fill={C.brown} d="M44 62 H150 A34 34 0 0 1 150 140 H44Z"/>
<path d="M62 84 Q74 78 86 84 M96 108 Q112 100 128 108 M62 118 Q78 124 92 118" stroke={C.brownDark} strokeWidth="5" fill="none" strokeLinecap="round"/>
<ellipse {...S} cx="46" cy="101" rx="34" ry="39" fill={C.tan}/>
<ellipse cx="46" cy="101" rx="22" ry="26" fill="none" stroke={C.brown} strokeWidth="4"/>
<ellipse cx="46" cy="101" rx="10" ry="13" fill="none" stroke={C.brown} strokeWidth="4"/>
  </Art>
);
