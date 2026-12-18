import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Soldier: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Soldier">
<rect {...S} x="66" y="8" width="68" height="46" rx="8" fill={C.black}/>
<rect x="66" y="22" width="68" height="8" fill={C.gold}/>
<circle {...S} cx="100" cy="72" r="24" fill={C.skin}/>
<circle cx="91" cy="70" r="3.5" fill={C.black}/><circle cx="109" cy="70" r="3.5" fill={C.black}/>
<path d="M90 82 Q100 90 110 82" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
<path {...S} fill={C.red} d="M64 98 H136 L144 150 H56Z"/>
<path d="M136 106 L156 88 L132 72" stroke={C.line} strokeWidth="20" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
<path d="M136 106 L156 88 L132 72" stroke={C.red} strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
<circle {...S} strokeWidth={4} cx="126" cy="68" r="8" fill={C.skin}/>
{[112,126,140].map(y=><circle key={y} cx="100" cy={y} r="4" fill={C.gold}/>)}
<path d="M100 98 V150" stroke={C.cream} strokeWidth="5"/>
<rect {...S} x="64" y="150" width="30" height="34" rx="5" fill={C.blue}/><rect {...S} x="106" y="150" width="30" height="34" rx="5" fill={C.blue}/>
<rect {...S} x="60" y="178" width="38" height="12" rx="5" fill={C.black}/><rect {...S} x="102" y="178" width="38" height="12" rx="5" fill={C.black}/>
  </Art>
);
