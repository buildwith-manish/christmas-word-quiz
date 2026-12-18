import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Angel: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Angel">
<path {...S} fill={C.white} d="M52 120 Q8 96 10 52 Q40 58 62 84Z M148 120 Q192 96 190 52 Q160 58 138 84Z"/>
<ellipse {...S} cx="100" cy="22" rx="30" ry="9" fill="none" stroke={C.goldDark} strokeWidth="7"/>
<ellipse cx="100" cy="22" rx="30" ry="9" fill="none" stroke={C.gold} strokeWidth="3"/>
<circle {...S} cx="100" cy="100" r="52" fill={C.skin}/>
<path {...S} fill="#d8a85a" d="M48 96 Q50 52 100 50 Q150 52 152 96 Q130 72 100 78 Q70 72 48 96Z"/>
<circle cx="80" cy="108" r="6" fill={C.black}/><circle cx="120" cy="108" r="6" fill={C.black}/>
<circle cx="66" cy="124" r="8" fill="#ef9a9a" opacity=".7"/><circle cx="134" cy="124" r="8" fill="#ef9a9a" opacity=".7"/>
<path d="M88 128 Q100 138 112 128" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.white} d="M64 166 Q100 150 136 166 L148 192 H52Z"/>
  </Art>
);
