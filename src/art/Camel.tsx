import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Camel: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Camel">
<ellipse cx="100" cy="182" rx="70" ry="7" fill="#2b1d24" opacity=".15"/>
<path {...S} fill="#d2a060" d="M44 98 Q42 70 66 68 Q78 46 94 68 Q104 56 118 70 Q144 70 146 98 L150 96 Q160 60 154 40 Q164 26 182 36 Q192 46 182 54 L170 56 Q172 92 154 122 L150 134 Q96 148 44 134Z"/>
<path {...S} fill="#d2a060" d="M52 132 V176 H68 V136Z M82 138 V178 H98 V140Z M124 140 V178 H140 V138Z M150 132 V176 H164 V128Z"/>
<path {...S} fill="#d2a060" d="M44 110 Q28 118 34 138"/>
<circle cx="176" cy="42" r="3.5" fill={C.black}/>
<path d="M60 112 Q96 126 140 112" stroke="#a9763a" strokeWidth="5" fill="none" strokeLinecap="round"/>
  </Art>
);
