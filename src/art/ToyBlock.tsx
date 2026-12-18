import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const ToyBlock: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="ToyBlock">
<ellipse cx="100" cy="172" rx="62" ry="9" fill="#2b1d24" opacity=".15"/>
<path {...S} fill="#f0cf94" d="M40 66 L76 36 H160 L124 66Z"/>
<path {...S} fill={C.tan} d="M40 66 H124 V160 H40Z"/>
<path {...S} fill="#c8975c" d="M124 66 L160 36 V130 L124 160Z"/>
<path {...S} strokeWidth={6} fill="none" stroke={C.red} d="M64 138 L82 88 L100 138 M70 122 H94"/>
  </Art>
);
