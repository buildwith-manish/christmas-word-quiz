import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const SnowPile: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="SnowPile">
<ellipse cx="100" cy="168" rx="82" ry="10" fill="#cfdcf0" opacity=".6"/>
<path {...S} fill={C.snow} d="M18 166 Q26 112 62 104 Q78 78 112 88 Q150 90 160 118 Q184 128 182 166 Z"/>
<path d="M40 150 Q70 138 100 150 Q130 138 160 150" fill="none" stroke={C.snowShade} strokeWidth="5" strokeLinecap="round"/>
<Sparkle x={150} y={70} r={10} color={C.blueLight}/><Sparkle x={52} y={74} r={7} color={C.blueLight}/>
  </Art>
);
