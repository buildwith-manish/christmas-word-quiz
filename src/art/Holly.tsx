import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Holly: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Holly">
<path {...S} fill={C.green} d="M100 108 Q64 90 56 62 Q72 62 76 48 Q88 58 94 46 Q104 60 100 108Z" transform="rotate(-30 100 108)"/>
<g transform="translate(0 6)">
<path {...S} fill="#3f9a68" d="M98 104 Q56 118 22 100 Q28 88 20 76 Q38 78 44 66 Q56 78 66 68 Q76 82 88 76 Q92 90 98 104Z"/>
<path {...S} fill={C.green} d="M102 104 Q144 118 178 100 Q172 88 180 76 Q162 78 156 66 Q144 78 134 68 Q124 82 112 76 Q108 90 102 104Z"/>
<path d="M98 104 Q60 100 36 94 M102 104 Q140 100 164 94" stroke={C.greenDark} strokeWidth="4" fill="none" strokeLinecap="round"/>
</g>
{[[86,112],[114,112],[100,136]].map(([x,y],i)=><g key={i}><circle {...S} cx={x} cy={y} r="17" fill="#e0344a"/><circle cx={x-5} cy={y-5} r="4.5" fill="#ff9aa2"/></g>)}
  </Art>
);
