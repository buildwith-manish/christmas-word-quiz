import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Hallway: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Hallway">
<path {...S} fill="#2a5a47" d="M16 16 L76 62 V138 L16 184Z"/>
<path {...S} fill="#2a5a47" d="M184 16 L124 62 V138 L184 184Z"/>
<path {...S} fill="#f2e3c4" d="M16 16 H184 L124 62 H76Z"/>
<path {...S} fill={C.red} d="M16 184 L76 138 H124 L184 184Z"/>
<rect {...S} x="76" y="62" width="48" height="76" fill="#fff4de"/>
<rect x="88" y="72" width="24" height="66" fill="#f0b94a" opacity=".85"/>
<path d="M44 40 V158 M156 40 V158" stroke="#17402f" strokeWidth="4" opacity=".5"/>
<path d="M100 178 L100 142" stroke={C.cream} strokeWidth="5" opacity=".6"/>
<circle cx="100" cy="26" r="7" fill={C.gold}/>
  </Art>
);
