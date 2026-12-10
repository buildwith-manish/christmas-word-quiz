import React from 'react';
import {iosEase} from '../../../kit/motion';
import {ref, type QuizTheme} from '../../theme';
import {clamp01} from './rand';

export interface CameraRigProps {
  theme: QuizTheme;
  /** Scene clock, seconds. */
  t: number;
  /** The scene settles from a slight push-in over this long. */
  settleSec?: number;
  /** The camera creeps in while the timer is urgent (seconds), and lets go at `releaseAt`. */
  urgentFrom?: number;
  urgentTo?: number;
  releaseAt?: number;
  /** One quick punch-in, as the reveal lands. */
  punchAt?: number;
  /** 1 moves like the foreground. Less moves less, so a layer further back gives parallax. */
  depth?: number;
  /** Extra scale so the drift never shows an edge. A full-frame background needs about 0.04. */
  overscan?: number;
  children: React.ReactNode;
}

/** Camera move of one layer, as numbers. Pure: exported so a test can check it. */
export const cameraState = (t: number, o: Omit<CameraRigProps, 'theme' | 'children'>): {scale: number; x: number; y: number; rot: number} => {
  const depth = o.depth ?? 1;
  const settle = 0.045 * (1 - iosEase(clamp01(t / (o.settleSec ?? 1.4))));
  const creep =
    o.urgentFrom !== undefined && o.urgentTo !== undefined && o.urgentTo > o.urgentFrom
      ? 0.03 * iosEase(clamp01((t - o.urgentFrom) / (o.urgentTo - o.urgentFrom))) * (1 - iosEase(clamp01((t - (o.releaseAt ?? Infinity)) / 0.6)))
      : 0;
  const punch = o.punchAt !== undefined && t >= o.punchAt ? 0.028 * Math.pow(Math.sin(Math.PI * clamp01((t - o.punchAt) / 0.7)), 2) : 0;
  return {
    scale: (1 + (o.overscan ?? 0)) * (1 + (settle + creep + punch) * depth),
    x: depth * 5 * Math.sin(t * 0.35),
    y: depth * 3.5 * Math.cos(t * 0.27),
    rot: depth * 0.08 * Math.sin(t * 0.31),
  };
};

/**
 * One camera for a layer of the scene: a slow push-in as the question lands, a gentle drift, a creep-in while the timer
 * is urgent and a punch on the reveal. Give the background a smaller `depth` than the foreground for parallax.
 */
export const CameraRig: React.FC<CameraRigProps> = ({theme, children, ...o}) => {
  const s = cameraState(o.t, o);
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 46%', transform: `translate(${ref(theme.canvas, s.x)}px, ${ref(theme.canvas, s.y)}px) rotate(${s.rot}deg) scale(${s.scale})`}}>{children}</div>
  );
};
