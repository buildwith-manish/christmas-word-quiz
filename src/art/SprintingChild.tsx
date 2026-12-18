import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const SprintingChild: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="SprintingChild">
<g transform="rotate(8 100 100)">
<circle {...S} cx="112" cy="36" r="22" fill={C.skin}/>
<path {...S} fill="#7a4a2a" d="M90 34 Q94 10 120 12 Q138 14 134 36 Q118 22 90 34Z"/>
<circle cx="120" cy="38" r="4" fill={C.black}/><path d="M118 48 Q126 52 130 46" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.red} d="M84 62 H130 L136 112 H80Z"/>
<path d="M86 70 L52 86 L40 70 M126 70 L158 54 L170 66" stroke={C.line} strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
<path d="M86 70 L52 86 L40 70 M126 70 L158 54 L170 66" stroke={C.skin} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
<path {...S} fill={C.blue} d="M80 112 H136 L140 130 H76Z"/>
<path d="M92 132 L70 160 L40 160 M126 132 L148 150 L172 176" stroke={C.line} strokeWidth="20" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
<path d="M92 132 L70 160 L40 160 M126 132 L148 150 L172 176" stroke={C.skin} strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
</g>
<path d="M14 80 H34 M8 106 H32 M16 132 H34" stroke={C.grayDark} strokeWidth="6" strokeLinecap="round"/>
  </Art>
);
