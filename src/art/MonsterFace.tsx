import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const MonsterFace: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="MonsterFace">
<path {...S} fill={C.purple} d="M52 56 L40 22 L74 42 Q100 34 126 42 L160 22 L148 56 Q172 80 166 118 Q158 168 100 172 Q42 168 34 118 Q28 80 52 56Z"/>
<circle {...S} cx="74" cy="88" r="17" fill={C.white}/><circle {...S} cx="126" cy="88" r="17" fill={C.white}/>
<circle cx="78" cy="94" r="7" fill={C.black}/><circle cx="122" cy="94" r="7" fill={C.black}/>
<path d="M52 66 L90 82 M148 66 L110 82" stroke={C.line} strokeWidth="9" strokeLinecap="round"/>
<path {...S} fill={C.black} d="M62 126 Q100 112 138 126 Q132 154 100 154 Q68 154 62 126Z"/>
<path fill="#fff" d="M72 128 L80 140 L88 126Z M112 126 L120 140 L128 128Z"/>
  </Art>
);
