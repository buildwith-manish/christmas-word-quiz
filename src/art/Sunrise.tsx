import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Sunrise: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Sunrise">
<path d="M100 22 V42 M46 40 L58 56 M154 40 L142 56 M20 84 H40 M160 84 H180" stroke={C.gold} strokeWidth="9" strokeLinecap="round"/>
<path {...S} fill="#ffb347" d="M42 128 A58 58 0 0 1 158 128Z"/>
<path {...S} fill="#ffd45a" d="M64 128 A36 36 0 0 1 136 128Z" strokeWidth={0}/>
<rect {...S} x="14" y="128" width="172" height="48" rx="10" fill="#4f86d6"/>
<path d="M36 146 H88 M110 146 H162 M58 162 H142" stroke={C.blueLight} strokeWidth="6" strokeLinecap="round"/>
  </Art>
);
