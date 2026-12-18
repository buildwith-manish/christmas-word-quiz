import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const WishingWell: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="WishingWell">
<path {...S} fill={C.gray} d="M44 108 H156 V164 Q100 178 44 164Z"/>
{[[62,124],[92,130],[122,124],[78,150],[110,152],[140,146]].map(([x,y],i)=><rect key={i} x={x-12} y={y-8} width="24" height="14" rx="5" fill={i%2?C.grayDark:'#d3d9e3'} opacity=".8"/>)}
<ellipse {...S} cx="100" cy="108" rx="56" ry="12" fill={C.grayDark}/>
<rect {...S} x="48" y="52" width="10" height="58" fill={C.brown}/><rect {...S} x="142" y="52" width="10" height="58" fill={C.brown}/>
<path {...S} fill={C.red} d="M32 56 L100 18 L168 56Z"/>
<line {...S} x1="100" y1="56" x2="100" y2="88" strokeWidth={3}/>
<path {...S} fill={C.tan} d="M88 88 H112 L108 104 H92Z"/>
<Sparkle x={168} y={110} r={11}/><Sparkle x={28} y={100} r={8}/>
  </Art>
);
