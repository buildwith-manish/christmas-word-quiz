import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Skirt: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Skirt">
<path {...S} fill={C.redDark} d="M60 40 H140 L148 56 H52Z"/>
<path {...S} fill={C.red} d="M52 56 H148 L184 166 Q100 186 16 166Z"/>
<path d="M76 60 L52 168 M100 60 V176 M124 60 L148 168" stroke={C.redDark} strokeWidth="5" strokeLinecap="round" opacity=".6"/>
<path d="M30 148 Q100 168 170 148" stroke={C.cream} strokeWidth="7" strokeLinecap="round" fill="none"/>
  </Art>
);
