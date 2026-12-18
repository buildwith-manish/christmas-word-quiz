import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const ShoppingBags: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="ShoppingBags">
<g transform="rotate(-8 56 120)"><path {...S} fill={C.green} d="M22 70 H88 L94 176 H18Z"/><path d="M42 70 Q56 40 70 70" stroke={C.line} strokeWidth="5" fill="none"/>
<path {...S} fill={C.gold} d="M28 70 L36 32 H74 L82 70Z"/><path d="M54 32 V70" stroke={C.red} strokeWidth="6"/></g>
<g transform="rotate(6 140 120)"><path {...S} fill={C.red} d="M108 74 H176 L180 176 H104Z"/><path d="M130 74 Q142 44 156 74" stroke={C.line} strokeWidth="5" fill="none"/>
<circle {...S} cx="128" cy="52" r="16" fill="#e8a05a"/><path {...S} fill={C.blue} d="M146 70 L150 30 H170 L166 70Z"/></g>
<path {...S} fill={C.gold} d="M72 92 H126 L132 182 H66Z"/><path d="M90 92 Q99 66 110 92" stroke={C.line} strokeWidth="5" fill="none"/>
<rect {...S} x="82" y="60" width="34" height="34" rx="5" fill={C.pink} transform="rotate(-10 99 77)"/>
  </Art>
);
