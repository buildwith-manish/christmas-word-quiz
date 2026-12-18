import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const IceBlock: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="IceBlock">
<ellipse cx="100" cy="172" rx="70" ry="9" fill="#2b1d24" opacity=".15"/>
<path {...S} fill="#d9efff" d="M34 70 L60 42 H166 L140 70Z"/>
<path {...S} fill="#a9d6f5" d="M34 70 H140 V164 H34Z"/>
<path {...S} fill="#86bde8" d="M140 70 L166 42 V136 L140 164Z"/>
<path d="M48 86 V120" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".85"/>
<path d="M60 134 L112 82" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6"/>
<Sparkle x={168} y={30} r={11} color="#fff"/>
  </Art>
);
