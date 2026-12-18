import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Ham: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Ham">
<ellipse {...S} cx="100" cy="164" rx="84" ry="16" fill={C.cream}/>
<path {...S} fill="#ede0c8" d="M146 60 L176 40 Q192 50 178 66 Q190 82 170 84 L146 86Z"/>
<path {...S} fill="#b5562e" d="M24 120 Q18 60 76 40 Q132 28 160 66 Q176 100 150 140 Q110 168 52 154 Q28 146 24 120Z"/>
<path d="M44 102 Q80 78 134 96 M42 126 Q84 106 142 122 M64 66 Q96 54 138 68" stroke="#e8a064" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".8"/>
<path d="M50 80 L90 140 M90 56 L130 148 M130 62 L74 150" stroke="#8c3d1e" strokeWidth="4" strokeLinecap="round" opacity=".5"/>
  </Art>
);
