import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Castle: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Castle">
<path {...S} fill={C.gray} d="M24 176 V86 H44 V70 H56 V86 H72 V96 H128 V86 H144 V70 H156 V86 H176 V176Z"/>
<path {...S} fill={C.grayDark} d="M24 86 V62 H36 V70 H44 V62 H56 V86Z M144 86 V62 H156 V70 H164 V62 H176 V86Z" opacity="0"/>
<path {...S} fill={C.gray} d="M76 176 V60 H92 V50 H108 V60 H124 V176Z"/>
<path {...S} fill={C.red} d="M70 60 L100 14 L130 60Z"/>
<path d="M100 14 V-2" stroke={C.line} strokeWidth="5" strokeLinecap="round"/>
<path {...S} fill={C.gold} d="M100 -2 L116 4 L100 10Z" transform="translate(0 2)"/>
<path {...S} fill="#5a3a30" d="M86 176 V136 Q100 118 114 136 V176Z"/>
<rect {...S} x="94" y="76" width="12" height="22" rx="6" fill={C.black}/>
<rect x="34" y="112" width="12" height="18" rx="6" fill={C.black}/><rect x="154" y="112" width="12" height="18" rx="6" fill={C.black}/>
  </Art>
);
