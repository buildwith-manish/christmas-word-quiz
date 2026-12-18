import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Sheep: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Sheep">
{[[60,100],[90,84],[122,84],[146,104],[134,128],[100,134],[68,128],[100,108]].map(([x,y],i)=><circle key={i} {...S} cx={x} cy={y} r="30" fill={i===7?'#fffaf0':C.cream}/>)}
<circle cx="100" cy="108" r="28" fill="#fffaf0"/>
<rect {...S} x="76" y="150" width="12" height="30" rx="5" fill={C.black}/><rect {...S} x="112" y="150" width="12" height="30" rx="5" fill={C.black}/>
<ellipse {...S} cx="168" cy="98" rx="20" ry="24" fill="#4a3a40"/>
<path {...S} fill="#4a3a40" d="M154 78 Q134 66 140 90Z M182 78 Q202 68 194 92Z" />
<circle cx="164" cy="94" r="4" fill="#fff"/><circle cx="176" cy="94" r="4" fill="#fff"/>
  </Art>
);
