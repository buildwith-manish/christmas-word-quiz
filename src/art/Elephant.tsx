import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Elephant: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Elephant">
<path {...S} fill={C.grayDark} d="M54 56 Q10 40 14 96 Q18 140 58 128Z M146 56 Q190 40 186 96 Q182 140 142 128Z"/>
<path {...S} fill={C.gray} d="M58 46 Q100 24 142 46 Q156 96 138 130 Q132 170 118 184 Q108 188 108 176 Q110 150 106 136 H94 Q90 150 92 176 Q92 188 82 184 Q68 170 62 130 Q44 96 58 46Z"/>
<path {...S} fill={C.cream} d="M70 124 Q54 148 66 168 Q74 150 82 134Z M130 124 Q146 148 134 168 Q126 150 118 134Z"/>
<circle cx="78" cy="88" r="7" fill={C.black}/><circle cx="122" cy="88" r="7" fill={C.black}/>
<path d="M94 110 Q100 116 106 110" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
  </Art>
);
