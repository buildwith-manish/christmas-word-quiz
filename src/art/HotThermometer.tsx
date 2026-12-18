import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const HotThermometer: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="HotThermometer">
<path {...S} fill="#ee6a3c" d="M20 190 Q18 150 40 140 Q36 120 50 108 Q54 128 66 124 Q64 156 80 168 Q92 190 20 190Z" opacity="0"/>
<path {...S} fill="#ee6a3c" d="M110 182 Q92 160 106 134 Q112 150 126 144 Q124 118 146 100 Q150 130 170 148 Q182 170 168 182Z" transform="translate(-10 0)"/>
<path fill="#fde28a" stroke={C.line} strokeWidth="4" strokeLinejoin="round" d="M122 182 Q112 166 124 152 Q130 164 142 158 Q158 172 150 182Z"/>
<rect {...S} x="36" y="20" width="32" height="118" rx="16" fill={C.cream}/>
<circle {...S} cx="52" cy="152" r="26" fill={C.red}/>
<rect x="46" y="58" width="12" height="94" rx="6" fill={C.red}/>
{[40,58,76,94].map(y=><path key={y} d={`M72 ${y} H86`} stroke={C.line} strokeWidth="4" strokeLinecap="round"/>)}
  </Art>
);
