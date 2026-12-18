import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const SantaFace: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="SantaFace">
<circle {...S} cx="100" cy="98" r="58" fill={C.skin}/>
<path {...S} fill={C.red} d="M44 84 Q52 30 104 26 Q140 26 156 84 Q100 70 44 84Z"/>
<path {...S} fill={C.white} d="M38 82 Q100 66 162 82 Q168 100 150 98 Q100 86 50 98 Q32 100 38 82Z"/>
<circle {...S} cx="158" cy="38" r="14" fill={C.white}/>
<circle cx="78" cy="106" r="6" fill={C.black}/><circle cx="122" cy="106" r="6" fill={C.black}/>
<circle cx="64" cy="124" r="9" fill="#ef9a9a" opacity=".7"/><circle cx="136" cy="124" r="9" fill="#ef9a9a" opacity=".7"/>
<path {...S} fill={C.white} d="M48 132 Q100 118 152 132 Q156 184 100 190 Q44 184 48 132Z"/>
<ellipse {...S} cx="100" cy="124" rx="13" ry="10" fill={C.pink}/>
<path d="M82 144 Q100 154 118 144" stroke={C.line} strokeWidth="4" fill="none" strokeLinecap="round"/>
  </Art>
);
