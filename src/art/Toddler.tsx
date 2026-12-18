import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Toddler: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Toddler">
<circle {...S} cx="100" cy="44" r="28" fill={C.skin}/>
<path d="M90 20 Q100 8 110 20" stroke="#7a4a2a" strokeWidth="9" fill="none" strokeLinecap="round"/>
<circle cx="89" cy="48" r="4.5" fill={C.black}/><circle cx="111" cy="48" r="4.5" fill={C.black}/>
<circle cx="77" cy="60" r="7" fill="#ef9a9a" opacity=".7"/><circle cx="123" cy="60" r="7" fill="#ef9a9a" opacity=".7"/>
<path d="M92 62 Q100 70 108 62" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.green} d="M74 78 H126 L130 126 H70Z"/>
<path d="M76 88 L44 108 M124 88 L156 70" stroke={C.line} strokeWidth="19" strokeLinecap="round"/><path d="M76 88 L44 108 M124 88 L156 70" stroke={C.green} strokeWidth="9" strokeLinecap="round"/>
<circle {...S} strokeWidth={4} cx="40" cy="112" r="8" fill={C.skin}/><circle {...S} strokeWidth={4} cx="160" cy="66" r="8" fill={C.skin}/>
<path {...S} fill={C.red} d="M70 124 H130 L126 150 H74Z"/>
<path d="M86 150 L66 176 M114 150 L138 168" stroke={C.line} strokeWidth="19" strokeLinecap="round"/><path d="M86 150 L66 176 M114 150 L138 168" stroke={C.skin} strokeWidth="9" strokeLinecap="round"/>
<rect {...S} strokeWidth={4} x="48" y="172" width="30" height="14" rx="7" fill={C.blue}/><rect {...S} strokeWidth={4} x="126" y="162" width="30" height="14" rx="7" fill={C.blue}/>
  </Art>
);
