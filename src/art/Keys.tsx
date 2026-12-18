import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Keys: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Keys">
<circle cx="100" cy="46" r="26" fill="none" stroke={C.line} strokeWidth="13"/>
<circle cx="100" cy="46" r="26" fill="none" stroke={C.gray} strokeWidth="6"/>
{[[-30,C.gold],[0,C.grayDark],[30,'#d98a6a']].map(([a,c],i)=>(
<g key={i} transform={`rotate(${a} 100 60)`}>
  <path {...S} fill={c as string} d="M90 60 H110 V140 H102 V150 H110 V160 H102 V170 H90Z"/>
  <circle {...S} cx="100" cy="72" r="9" fill={C.cream}/>
</g>))}
<path d="M28 100 Q22 118 30 134 M172 100 Q178 118 170 134" stroke={C.gold} strokeWidth="6" fill="none" strokeLinecap="round"/>
  </Art>
);
