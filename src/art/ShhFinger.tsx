import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const ShhFinger: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="ShhFinger">
<path {...S} fill="#d94a60" d="M40 128 Q70 104 100 118 Q130 104 160 128 Q130 168 100 164 Q70 168 40 128Z"/>
<path d="M44 130 Q100 138 156 130" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.skin} d="M86 150 V50 Q86 34 100 34 Q114 34 114 50 V150 Q100 160 86 150Z"/>
<path d="M92 48 Q100 42 108 48" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".7"/>
<path d="M92 70 H108 M92 96 H108" stroke="#d9a87c" strokeWidth="4" strokeLinecap="round"/>
  </Art>
);
