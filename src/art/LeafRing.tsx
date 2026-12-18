import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const LeafRing: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="LeafRing">
{Array.from({length:18}).map((_,i)=>{const a=i*20;return(
<g key={i} transform={`rotate(${a} 100 100) translate(100 38)`}>
 <path {...S} strokeWidth={4} fill={i%2?C.green:'#3f9a68'} transform="rotate(30)" d="M0 -22 Q16 -4 0 20 Q-16 -4 0 -22Z"/>
</g>)})}
<circle cx="100" cy="100" r="34" fill="none" stroke={C.greenDark} strokeWidth="6" opacity=".35"/>
  </Art>
);
