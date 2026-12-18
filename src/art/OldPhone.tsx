import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const OldPhone: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="OldPhone">
<path {...S} fill={C.red} d="M44 94 Q100 70 156 94 L178 162 Q178 172 168 172 H32 Q22 172 22 162Z"/>
<circle {...S} cx="100" cy="126" r="30" fill={C.cream}/>
<circle cx="100" cy="126" r="10" fill={C.redDark}/>
{Array.from({length:8}).map((_,i)=>{const a=(i*30+30)*Math.PI/180+Math.PI/2;return <circle key={i} cx={100+Math.cos(a)*21} cy={126+Math.sin(a)*21} r="4.5" fill={C.red}/>})}
<path {...S} fill={C.redDark} d="M26 64 Q30 40 56 48 Q60 66 52 80 Q34 84 26 64Z M174 64 Q170 40 144 48 Q140 66 148 80 Q166 84 174 64Z"/>
<path {...S} fill="none" d="M52 56 Q100 26 148 56"/>
  </Art>
);
