import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const FrontDoor: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="FrontDoor">
<rect {...S} x="36" y="22" width="128" height="152" rx="6" fill={C.cream}/>
<rect {...S} x="50" y="36" width="100" height="138" rx="4" fill={C.red}/>
<rect {...S} strokeWidth={4} x="62" y="48" width="76" height="32" rx="5" fill="#f9d98a"/>
<rect {...S} strokeWidth={4} x="62" y="94" width="76" height="62" rx="5" fill={C.redDark}/>
<circle {...S} strokeWidth={4} cx="132" cy="120" r="7" fill={C.gold}/>
<rect {...S} x="28" y="172" width="144" height="14" rx="5" fill={C.gray}/>
  </Art>
);
