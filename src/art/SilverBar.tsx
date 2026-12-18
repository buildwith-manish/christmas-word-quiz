import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const SilverBar: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="SilverBar">
<ellipse cx="100" cy="162" rx="78" ry="9" fill="#2b1d24" opacity=".15"/>
<path {...S} fill="#e6eaf2" d="M52 70 H148 L174 144 H26Z"/>
<path {...S} fill="#c3cad6" d="M26 144 H174 V158 Q100 168 26 158Z"/>
<path d="M66 90 L96 90 M60 110 L80 92" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity=".8"/>
<Sparkle x={158} y={52} r={14} color="#fff"/><Sparkle x={36} y={76} r={8} color="#fff"/>
  </Art>
);
