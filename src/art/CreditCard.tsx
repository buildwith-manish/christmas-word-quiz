import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const CreditCard: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="CreditCard">
<g transform="rotate(-12 100 100)">
<rect {...S} x="22" y="48" width="156" height="102" rx="14" fill={C.blue}/>
<rect x="22" y="68" width="156" height="20" fill={C.line}/>
<rect {...S} strokeWidth={4} x="40" y="100" width="30" height="24" rx="5" fill={C.gold}/>
<path d="M40 112 H70 M55 100 V124" stroke={C.goldDark} strokeWidth="3"/>
{[0,1,2,3].map(i=><circle key={i} cx={90+i*16} cy="134" r="3.5" fill="#fff"/>)}
<circle cx="150" cy="116" r="10" fill="#e8654a" opacity=".9"/><circle cx="160" cy="116" r="10" fill={C.gold} opacity=".9"/>
</g>
  </Art>
);
