import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const WishEnvelope: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="WishEnvelope">
<rect {...S} x="26" y="64" width="148" height="106" rx="12" fill={C.cream}/>
<path {...S} fill="#f1e0bd" d="M26 76 L100 128 L174 76 V160 Q174 170 164 170 H36 Q26 170 26 160Z"/>
<path {...S} fill={C.cream} d="M26 74 Q26 64 38 64 H162 Q174 64 174 74 L100 128Z"/>
<circle {...S} cx="100" cy="124" r="17" fill={C.red}/>
<path d="M100 134 L91 125 Q89 117 96 116 Q100 116 100 120 Q100 116 104 116 Q111 117 109 125Z" fill={C.cream}/>
<Sparkle x={150} y={32} r={14}/><Sparkle x={52} y={36} r={10}/><Sparkle x={104} y={22} r={8}/>
  </Art>
);
