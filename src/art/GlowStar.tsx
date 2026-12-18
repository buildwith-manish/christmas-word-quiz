import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const GlowStar: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="GlowStar">
<circle cx="100" cy="100" r="92" fill="#ffe08a" opacity=".22"/><circle cx="100" cy="100" r="70" fill="#ffe08a" opacity=".3"/>
<path {...S} fill="#ffd34d" strokeWidth={6} d={starPath(100,102,64,30)}/>
<path d="M82 78 L96 56" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".8"/>
<Sparkle x={34} y={46} r={9} color="#fff3c4"/><Sparkle x={170} y={150} r={9} color="#fff3c4"/>
  </Art>
);
