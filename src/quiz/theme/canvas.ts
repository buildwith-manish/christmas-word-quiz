import type {Canvas} from '../../kit/tokens';

/** The two output canvases, both at 60 fps. */
export const QUIZ_CANVAS = {
  landscape: {fps: 60, width: 2560, height: 1440},
  portrait: {fps: 60, width: 1440, height: 2560},
} as const satisfies Record<string, Canvas>;

export type Orientation = keyof typeof QUIZ_CANVAS;
