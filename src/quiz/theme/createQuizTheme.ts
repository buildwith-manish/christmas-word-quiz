import {buildGlassTiers, createTheme, midnight, type Canvas, type Theme} from '../../kit/tokens';
import {BASE_TOKENS} from './base';
import {QUIZ_CANVAS, type Orientation} from './canvas';
import {backdropFromAccent, wallpaperFromAccent} from './levels';
import {REF_TO_KIT} from './units';
import {VARIANTS, VARIANT_NAMES, type VariantName} from './variants';
import {BASE_ROLES, type LevelOverride, type LevelSpec, type QuizTheme, type QuizTokens, type TextRoleSpec, type VariantSpec} from './types';

export interface QuizThemeOptions {
  /** A named variant ('base', 'gta6', 'nfl', 'dontsay', 'christmas') or your own VariantSpec. Default 'base'. */
  variant?: VariantName | VariantSpec;
  /** 'landscape' (2560x1440) or 'portrait' (1440x2560), both 60 fps. Or a custom canvas. Default 'landscape'. */
  canvas?: Orientation | Canvas;
  /** From the episode file: per-level changes by level id or index. Others keep the variant's look. */
  levels?: Readonly<Record<string, LevelOverride>> | readonly (LevelOverride | undefined)[];
  /**
   * The episode's levels (`episode.levels`). The theme then has exactly these levels, in this order. A level whose id the
   * variant knows keeps the variant's style for that id; any other id takes the variant's style at its position (wrapping
   * when the episode has more levels than the variant), and the level's own `accent` applies on top. `levels` above wins
   * over the episode's accent.
   */
  episode?: {levels: readonly {id: string; accent?: string}[]};
}

const resolveVariant = (v: VariantName | VariantSpec | undefined): VariantSpec => {
  if (v === undefined) return VARIANTS.base;
  if (typeof v !== 'string') return v;
  const spec = VARIANTS[v];
  if (!spec) throw new Error(`createQuizTheme: unknown variant "${String(v)}". Valid: ${VARIANT_NAMES.join(', ')}`);
  return spec;
};

const completeLevel = (l: LevelSpec): LevelSpec => ({...l, background: l.background ?? backdropFromAccent(l.accent), wallpaper: l.wallpaper ?? wallpaperFromAccent(l.accent)});

const applyOverrides = (levels: readonly LevelSpec[], over: QuizThemeOptions['levels']): LevelSpec[] =>
  levels.map((l, i) => {
    const o = Array.isArray(over) ? over[i] : over ? (over as Record<string, LevelOverride>)[l.id] : undefined;
    if (!o) return completeLevel(l);
    const accentChanged = o.accent !== undefined && o.accent !== l.accent;
    const accent = o.accent ?? l.accent;
    return {
      id: l.id,
      accent,
      background: o.background ?? (accentChanged ? backdropFromAccent(accent) : l.background ?? backdropFromAccent(accent)),
      wallpaper: o.wallpaper ?? (accentChanged ? wallpaperFromAccent(accent) : l.wallpaper ?? wallpaperFromAccent(accent)),
    };
  });

/** The variant's levels re-keyed to the episode's: by id when the variant has it, else by position (wrapping). */
const episodeLevels = (base: readonly LevelSpec[], ep: readonly {id: string}[]): LevelSpec[] =>
  ep.map((l, i) => ({...(base.find((b) => b.id === l.id) ?? base[i % base.length]), id: l.id}));

/** Per-level overrides by position: the episode's accents, then `levels` (by id or position) over them. */
const episodeOverrides = (ep: readonly {id: string; accent?: string}[], over: QuizThemeOptions['levels']): (LevelOverride | undefined)[] =>
  ep.map((l, i) => {
    const o = Array.isArray(over) ? over[i] : over ? (over as Record<string, LevelOverride>)[l.id] : undefined;
    const merged = {...(l.accent ? {accent: l.accent} : {}), ...(o ?? {})};
    return Object.keys(merged).length ? merged : undefined;
  });

const mergeType = (variant: VariantSpec): QuizTokens['type'] => {
  const out: Record<string, TextRoleSpec> = {...BASE_TOKENS.type};
  for (const [name, patch] of Object.entries(variant.type ?? {})) {
    const merged = {...(out[name] ?? ({} as Partial<TextRoleSpec>)), ...patch} as Partial<TextRoleSpec>;
    const missing = (['size', 'weight', 'lineHeight', 'tracking', 'font', 'tabular'] as const).filter((k) => merged[k] === undefined);
    if (missing.length) throw new Error(`variant "${variant.name}": new text role "${name}" is missing ${missing.join(', ')}`);
    out[name] = merged as TextRoleSpec;
  }
  for (const r of BASE_ROLES) if (!out[r]) throw new Error(`variant "${variant.name}": base role "${r}" missing`);
  return out as QuizTokens['type'];
};

/**
 * Builds the quiz theme: a kit theme (createTheme over the kit's `midnight`) whose colours, glass, radius, fonts and
 * canvas come from the base look, plus `theme.quiz` with the quiz tokens (levels, type roles in reference units, glass
 * material, backdrop). Pure: the same options give the same theme.
 *
 * Kit px tokens are authored at a 1080 short side, quiz tokens at 720, so kit values here are reference values x 1.5.
 * @example const theme = createQuizTheme({variant: 'dontsay', canvas: 'portrait', levels: {level1: {accent: '#4DA3FF'}}});
 */
export const createQuizTheme = (options: QuizThemeOptions = {}): QuizTheme => {
  const variant = resolveVariant(options.variant);
  const canvasOpt = options.canvas ?? 'landscape';
  const canvas: Canvas = typeof canvasOpt === 'string' ? {...QUIZ_CANVAS[canvasOpt]} : canvasOpt;
  const orientation: Orientation = canvas.height > canvas.width ? 'portrait' : 'landscape';

  const color = {...BASE_TOKENS.color, ...(variant.colors ?? {})};
  const baseLevels = variant.levels.length ? variant.levels : BASE_TOKENS.levels;
  const ep = options.episode?.levels;
  const levels = ep && ep.length ? applyOverrides(episodeLevels(baseLevels, ep), episodeOverrides(ep, options.levels)) : applyOverrides(baseLevels, options.levels);
  const tokens: QuizTokens = {
    ...BASE_TOKENS,
    color,
    levels,
    type: mergeType(variant),
    font: {text: BASE_TOKENS.font.text, number: variant.numberFont ?? BASE_TOKENS.font.number},
  };

  const r = tokens.radius;
  const accent = levels[0].accent;
  const kit: Theme = createTheme(
    {
      name: `quiz-${variant.name}`,
      canvas,
      colors: {
        background: {deep: color.bg, base: color.bgRaised, lift: '#14141F'},
        text: {primary: '#EBEBEB', secondary: '#999999', tertiary: '#737373'},
        accent,
        accentText: accent,
        onAccent: color.onAccent,
        semantic: {positive: color.positive, warning: color.orange, negative: color.alertSoft},
        tint: {a: color.blue, b: color.purple, c: color.green, d: '#14141F'},
      },
      glass: buildGlassTiers({
        fill: '#FFFFFF', fillFromGain: 1.06, fillToGain: 1.17,
        underlay: color.bg, underlayAlpha: 0,
        highlight: '#FFFFFF', rimGain: tokens.rim.start / 0.6, insetGain: 1,
        ink: '#000000', inkGain: 1,
        shimmer: '#FFFFFF', shimmerAlpha: 0.3,
      }),
      radius: {xs: r.sm * REF_TO_KIT, sm: r.md * REF_TO_KIT, md: r.lg * REF_TO_KIT, lg: r.xl * REF_TO_KIT, xl: r.panel * REF_TO_KIT, xxl: r.card * REF_TO_KIT, pill: 9999},
      fonts: {display: tokens.font.text, body: tokens.font.text},
      weights: {regular: 400, bold: 700, light: 400, medium: 500},
    },
    midnight,
  );
  return {...kit, quiz: {...tokens, variant: variant.name, orientation}};
};
