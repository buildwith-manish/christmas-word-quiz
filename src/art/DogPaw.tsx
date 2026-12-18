import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const DogPaw: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="DogPaw">
<path {...S} fill="#c8895a" d="M100 94 Q132 96 144 128 Q152 158 124 164 Q108 160 100 166 Q92 160 76 164 Q48 158 56 128 Q68 96 100 94Z"/>
<path d="M100 120 Q112 122 114 134 Q112 150 100 148 Q88 150 86 134 Q88 122 100 120Z" fill="#5a3a30" stroke={C.line} strokeWidth="4" strokeLinejoin="round"/>
{[[46,92,-24],[76,60,-8],[124,60,8],[154,92,24]].map(([x,y,r],i)=><ellipse key={i} {...S} cx={x} cy={y} rx="17" ry="24" fill="#c8895a" transform={`rotate(${r} ${x} ${y})`}/>)}
{[[46,96],[76,66],[124,66],[154,96]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="8" ry="11" fill="#5a3a30"/>)}
  </Art>
);
