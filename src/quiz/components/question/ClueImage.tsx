import React from 'react';
import {Img} from 'remotion';
import type {QuizTheme} from '../../theme';
import {px} from './common';

export interface ClueImageProps {
  theme: QuizTheme;
  /** Resolved image URL (the format calls staticFile or passes a data URI). The component never builds paths. */
  src: string;
  /** Corner radius, reference units. */
  radius?: number;
  style?: React.CSSProperties;
}

/** One clue image fitted inside its parent (fills it, keeps the aspect ratio, never crops). Draws no text of its own. */
export const ClueImage: React.FC<ClueImageProps> = ({theme, src, radius = 0, style}) => (
  <div style={{width: '100%', height: '100%', borderRadius: px(theme, radius), overflow: 'hidden', ...style}}>
    <Img src={src} style={{width: '100%', height: '100%', objectFit: 'contain', display: 'block'}} />
  </div>
);
