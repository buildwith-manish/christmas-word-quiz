import type {Canvas} from '../../kit/tokens';

/**
 * Units. Layouts are authored in 1280x720 reference units (the short side is always 720).
 * One reference unit is `min(width, height) / 720` screen px: 2 at 2560x1440 and at 1440x2560.
 * Time is always seconds (the kit converts to frames with the canvas fps).
 */
export const REF_SHORT_SIDE = 720;

/** Reference frame of a landscape canvas (1280x720) and of a portrait one (720x1280). */
export const REF_LANDSCAPE = {w: 1280, h: 720} as const;
export const REF_PORTRAIT = {w: 720, h: 1280} as const;

/** Screen px per reference unit for a canvas. */
export const refScale = (canvas: Pick<Canvas, 'width' | 'height'>): number => Math.min(canvas.width, canvas.height) / REF_SHORT_SIDE;

/** Reference units -> screen px. @example ref(canvas, 24) // 48 at 2560x1440 */
export const ref = (canvas: Pick<Canvas, 'width' | 'height'>, units: number): number => units * refScale(canvas);

/** The reference frame of a canvas: 1280x720 landscape, 720x1280 portrait. */
export const refFrame = (canvas: Pick<Canvas, 'width' | 'height'>): {w: number; h: number} => {
  const s = refScale(canvas);
  return {w: canvas.width / s, h: canvas.height / s};
};

/** 1920x1080 units -> 1280x720 units (multiply by 2/3), rounded to 2 decimals. Used for values copied from 1920x1080 files. */
export const fromHd = (units: number): number => Math.round(((units * 2) / 3) * 100) / 100;

/** guess-the-word ticks (30 per second) -> seconds. */
export const ticksToSeconds = (ticks: number): number => ticks / 30;

/** Kit px tokens are authored at a 1080 short side; reference units are at 720. 1 reference unit = 1.5 kit design px. */
export const REF_TO_KIT = 1.5;
