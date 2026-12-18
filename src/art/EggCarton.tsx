import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const EggCarton: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="EggCarton">
<path {...S} fill="#d6c3a0" d="M16 70 H184 L172 150 H28Z"/>
{[0,1,2,3,4,5].map(i=>{const x=36+(i%6)*26;return null})}
{[0,1,2,3,4,5].map(i=>(<g key={i}><ellipse {...S} strokeWidth={4} cx={38+i*25} cy="72" rx="15" ry="20" fill="#f6ead2"/></g>))}
<path {...S} fill="#c8b38c" d="M20 100 H180 L172 150 H28Z"/>
{[0,1,2,3,4,5].map(i=>(<ellipse key={i} cx={38+i*25} cy="120" rx="10" ry="8" fill="#a8946c"/>))}
<path d="M28 102 H172" stroke={C.line} strokeWidth="5" strokeLinecap="round"/>
<text x="100" y="146" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.line} fontFamily="'Fredoka', 'Arial Rounded MT Bold', Helvetica, sans-serif">12</text>
  </Art>
);
