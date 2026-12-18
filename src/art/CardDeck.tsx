import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const CardDeck: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="CardDeck">
<g transform="rotate(-16 100 120)"><rect {...S} x="42" y="34" width="88" height="124" rx="10" fill={C.cream}/><path d="M60 60 L72 78 L60 96 L48 78Z" fill={C.red}/></g>
<g transform="rotate(14 100 120)"><rect {...S} x="70" y="30" width="88" height="124" rx="10" fill={C.cream}/></g>
<g transform="rotate(14 100 120)"><path {...S} fill={C.black} d="M114 62 Q94 86 98 100 Q106 106 112 98 L110 112 H118 L116 98 Q122 106 130 100 Q134 86 114 62Z" transform="translate(0 4)"/></g>
<rect {...S} x="54" y="44" width="88" height="124" rx="10" fill={C.red} transform="translate(0 6)"/>
<rect x="64" y="60" width="68" height="92" rx="6" fill="none" stroke={C.cream} strokeWidth="4" transform="translate(0 6)"/>
<path d="M98 80 L118 108 L98 136 L78 108Z" fill={C.cream} transform="translate(0 6)"/>
  </Art>
);
