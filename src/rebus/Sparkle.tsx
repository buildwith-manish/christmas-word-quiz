import React from 'react';
import {RB} from './theme';

/** Four-point sparkle, drawn around (0, 0). Use inside an svg whose viewBox is centred on the origin. */
export const Sparkle: React.FC<{s: number; color?: string}> = ({s, color = RB.goldPale}) => (
  <path d={`M0 ${-s} Q${s * 0.16} ${-s * 0.16} ${s} 0 Q${s * 0.16} ${s * 0.16} 0 ${s} Q${-s * 0.16} ${s * 0.16} ${-s} 0 Q${-s * 0.16} ${-s * 0.16} 0 ${-s}Z`} fill={color} />
);
