import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const RedNose: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="RedNose">
<circle cx="100" cy="100" r="86" fill="#ff7a6b" opacity=".22"/><circle cx="100" cy="100" r="66" fill="#ff7a6b" opacity=".3"/>
<ellipse {...S} cx="100" cy="124" rx="56" ry="42" fill={C.tan}/>
<circle {...S} cx="100" cy="92" r="34" fill="#e8283c"/>
<circle cx="88" cy="80" r="10" fill="#ff9aa2"/><circle cx="84" cy="76" r="4" fill="#fff"/>
{[[30,40],[170,44],[26,112],[176,108]].map(([x,y],i)=><Sparkle key={i} x={x} y={y} r={9} color="#ffd36a"/>)}
  </Art>
);
