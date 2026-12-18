import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Devil: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Devil">
<path {...S} fill={C.red} d="M54 60 L40 18 L80 44Z M146 60 L160 18 L120 44Z"/>
<circle {...S} cx="100" cy="104" r="58" fill="#e8483c"/>
<path d="M60 84 L88 94 M140 84 L112 94" stroke={C.line} strokeWidth="8" strokeLinecap="round"/>
<circle cx="76" cy="102" r="7" fill={C.black}/><circle cx="124" cy="102" r="7" fill={C.black}/>
<path {...S} fill={C.black} d="M66 128 Q100 156 134 128 Q100 136 66 128Z"/>
<path fill="#fff" d="M80 133 L86 140 L92 134Z M108 134 L114 140 L120 133Z"/>
<path d="M100 164 V190 M88 178 L100 164 L112 178" stroke={C.line} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </Art>
);
