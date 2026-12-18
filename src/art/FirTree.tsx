import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const FirTree: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="FirTree">
<rect {...S} x="88" y="156" width="24" height="26" rx="4" fill={C.brown}/>
<path {...S} fill={C.greenDark} d="M100 22 L128 66 H114 L146 108 H128 L162 158 H38 L72 108 H54 L86 66 H72Z"/>
<path d="M92 50 L100 38 M86 98 L100 76 M72 144 L92 122" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".35"/>
  </Art>
);
