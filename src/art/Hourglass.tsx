import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Hourglass: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Hourglass">
<rect {...S} x="40" y="14" width="120" height="16" rx="7" fill={C.brown}/><rect {...S} x="40" y="170" width="120" height="16" rx="7" fill={C.brown}/>
<path {...S} fill="#e7f3fb" d="M52 30 H148 Q148 90 112 100 Q148 110 148 170 H52 Q52 110 88 100 Q52 90 52 30Z"/>
<path fill={C.gold} d="M64 160 Q100 118 136 160 V168 H64Z"/>
<path fill={C.gold} d="M90 56 Q100 46 110 56 L102 70 H98Z"/><path d="M100 70 V120" stroke={C.gold} strokeWidth="3"/>
<path {...S} fill="none" d="M52 30 H148 Q148 90 112 100 Q148 110 148 170 H52 Q52 110 88 100 Q52 90 52 30Z"/>
  </Art>
);
