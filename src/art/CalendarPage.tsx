import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const CalendarPage: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="CalendarPage">
<rect {...S} x="30" y="28" width="140" height="150" rx="14" fill={C.cream}/>
<path {...S} fill={C.red} d="M30 42 Q30 28 44 28 H156 Q170 28 170 42 V70 H30Z"/>
<rect {...S} x="58" y="14" width="12" height="28" rx="6" fill={C.gray}/><rect {...S} x="130" y="14" width="12" height="28" rx="6" fill={C.gray}/>
<text x="100" y="58" textAnchor="middle" fontSize="24" fontWeight="700" fill={C.cream} fontFamily="'Fredoka', 'Arial Rounded MT Bold', Helvetica, sans-serif">DEC</text>
<text x="100" y="140" textAnchor="middle" fontSize="64" fontWeight="700" fill={C.line} fontFamily="'Fredoka', 'Arial Rounded MT Bold', Helvetica, sans-serif">26</text>
  </Art>
);
