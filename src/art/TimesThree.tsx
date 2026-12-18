import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const TimesThree: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="TimesThree">
<text x="100" y="140" textAnchor="middle" fontSize="130" fontWeight="700" fill={C.red} stroke={C.line} strokeWidth="6" paintOrder="stroke" strokeLinejoin="round" fontFamily="'Fredoka', 'Arial Rounded MT Bold', Helvetica, sans-serif">×3</text>
  </Art>
);
