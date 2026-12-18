import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const SantaHatBeard: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="SantaHatBeard">
<path {...S} fill={C.red} d="M44 82 Q54 24 118 22 Q150 22 158 58 Q172 66 168 86 Q100 98 44 82Z"/>
<circle {...S} cx="156" cy="52" r="15" fill={C.white}/>
<path {...S} fill={C.white} d="M36 80 Q100 100 172 82 Q180 98 164 104 Q100 112 40 104 Q24 98 36 80Z"/>
<path {...S} fill={C.white} d="M44 118 Q100 132 156 118 Q168 170 100 190 Q32 170 44 118Z"/>
<path {...S} fill={C.white} d="M72 120 Q100 112 128 120 Q116 140 100 134 Q84 140 72 120Z"/>
<ellipse {...S} cx="100" cy="112" rx="11" ry="9" fill={C.pink}/>
  </Art>
);
