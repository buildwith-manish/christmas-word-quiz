import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Reindeer: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Reindeer">
<path {...S} d="M62 70 Q40 40 46 20 M46 20 Q40 38 28 44 M52 46 Q42 52 34 48 M138 70 Q160 40 154 20 M154 20 Q160 38 172 44 M148 46 Q158 52 166 48" fill="none" strokeWidth="7"/>
<path {...S} fill={C.brown} d="M58 84 Q30 70 22 84 Q24 108 56 104Z M142 84 Q170 70 178 84 Q176 108 144 104Z"/>
<path {...S} fill={C.brown} d="M58 66 Q100 48 142 66 Q150 110 124 152 Q100 172 76 152 Q50 110 58 66Z"/>
<ellipse {...S} cx="100" cy="142" rx="32" ry="24" fill={C.tan}/>
<ellipse cx="100" cy="134" rx="10" ry="8" fill={C.black}/>
<circle cx="78" cy="98" r="8" fill={C.black}/><circle cx="122" cy="98" r="8" fill={C.black}/>
<circle cx="81" cy="95" r="2.6" fill="#fff"/><circle cx="125" cy="95" r="2.6" fill="#fff"/>
<path d="M92 156 Q100 162 108 156" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
  </Art>
);
