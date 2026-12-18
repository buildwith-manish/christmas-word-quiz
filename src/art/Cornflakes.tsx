import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Cornflakes: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Cornflakes">
{[[62,96,-20],[88,84,15],[116,88,-10],[140,98,25],[75,108,30],[104,104,-25],[128,110,10],[96,92,40]].map(([x,y,r],i)=>(
  <path key={i} {...S} strokeWidth={4} fill={i%2?C.gold:'#f6c969'} transform={`translate(${x} ${y}) rotate(${r})`} d="M-16 -3 Q-12 -13 0 -12 Q14 -14 17 -2 Q14 9 2 9 Q-12 10 -16 -3Z"/>
))}
<path {...S} fill={C.blue} d="M24 112 H176 Q170 172 100 174 Q30 172 24 112Z"/>
<path d="M36 128 H164" stroke={C.blueLight} strokeWidth="6" strokeLinecap="round"/>
<path {...S} fill="#f2f6ff" d="M24 112 Q100 128 176 112 Q100 100 24 112Z"/>
  </Art>
);
