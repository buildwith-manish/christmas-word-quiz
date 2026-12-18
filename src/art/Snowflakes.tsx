import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const Snowflakes: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="Snowflakes">
<Flake x={100} y={98} r={56} w={5}/>
<Flake x={44} y={40} r={22} w={4}/><Flake x={160} y={44} r={18} w={4}/><Flake x={156} y={160} r={22} w={4}/><Flake x={42} y={158} r={16} w={4}/>
  </Art>
);
