import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Drum: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Drum">
<path {...S} fill={C.red} d="M32 80 V150 Q100 178 168 150 V80Z"/>
<path d="M44 92 L68 150 L92 96 L116 154 L140 96 L156 144" stroke={C.cream} strokeWidth="5" fill="none" strokeLinejoin="round"/>
<ellipse {...S} cx="100" cy="150" rx="68" ry="20" fill="none" stroke={C.gold}/>
<ellipse {...S} cx="100" cy="80" rx="68" ry="22" fill={C.cream}/>
<ellipse cx="100" cy="80" rx="58" ry="16" fill="none" stroke={C.gold} strokeWidth="5"/>
<path d="M52 18 L96 68 M148 18 L104 68" stroke={C.line} strokeWidth="14" strokeLinecap="round"/><path d="M52 18 L96 68 M148 18 L104 68" stroke={C.tan} strokeWidth="7" strokeLinecap="round"/>
  </Art>
);
