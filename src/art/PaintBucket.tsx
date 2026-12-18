import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const PaintBucket: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="PaintBucket">
<path d="M42 70 Q100 -6 158 70" fill="none" stroke={C.line} strokeWidth="6"/>
<path {...S} fill={C.gray} d="M40 64 L52 172 Q100 186 148 172 L160 64Z"/>
<path {...S} fill={C.white} d="M34 56 Q100 76 166 56 L166 72 Q100 92 34 72Z"/>
<path {...S} fill={C.white} d="M52 78 Q58 110 66 126 Q74 134 78 120 L82 82Z M118 84 Q122 104 128 150 Q136 160 140 146 L142 82Z"/>
<ellipse {...S} cx="100" cy="58" rx="66" ry="14" fill={C.white}/>
<path d="M60 150 Q100 162 140 150" stroke={C.grayDark} strokeWidth="5" fill="none"/>
  </Art>
);
