/**
 * Registries for formats and bonus round types. Each format folder (`src/quiz/formats/<name>/format.json`) and each
 * bonus type folder (`src/quiz/bonus/<type>/bonus.json`) carries a JSON manifest; `discover.ts` finds them at bundle
 * time, so adding a folder never means editing a list. The manifests are data, so the engine reads them without
 * importing any code from the later layers.
 */
import {parseBonusTypeManifest, parseFormatManifest} from './schema';
import type {BonusTypeManifest, FormatManifest} from './types';

export type Registry<T> = {
  readonly kind: string;
  names(): string[];
  get(name: string): T | undefined;
  has(name: string): boolean;
  /** Like get, but throws with the registered names when missing. */
  require(name: string): T;
};

export const createRegistry = <T>(kind: string, entries: readonly T[], keyOf: (t: T) => string): Registry<T> => {
  const map = new Map<string, T>();
  for (const e of entries) {
    const k = keyOf(e);
    if (map.has(k)) throw new Error(`${kind} registry: "${k}" is registered twice`);
    map.set(k, e);
  }
  const names = [...map.keys()].sort();
  return {
    kind,
    names: () => [...names],
    get: (n) => map.get(n),
    has: (n) => map.has(n),
    require: (n) => {
      const v = map.get(n);
      if (v === undefined) throw new Error(`${kind} registry: no "${n}"; registered: ${names.join(', ') || '(none)'}`);
      return v;
    },
  };
};

/** The part of webpack's `require.context` the registries use (tests pass a fake built from the file system). */
export type ManifestContext = {keys(): string[]; (id: string): unknown};

/** `./<folder>/<file>.json` -> folder. Only direct children count (no nested folders). */
export const folderOf = (key: string, file: string): string | undefined => {
  const m = new RegExp(`^\\./([^/]+)/${file.replace('.', '\\.')}$`).exec(key);
  return m?.[1];
};

const load = (ctx: ManifestContext, key: string): unknown => {
  const mod = ctx(key) as {default?: unknown} | unknown;
  return mod && typeof mod === 'object' && 'default' in (mod as object) && Object.keys(mod as object).length === 1 ? (mod as {default: unknown}).default : mod;
};

export const formatRegistryFrom = (ctx: ManifestContext | undefined, root = 'src/quiz/formats'): Registry<FormatManifest> => {
  const keys = ctx ? ctx.keys().filter((k) => folderOf(k, 'format.json')).sort() : [];
  const entries = keys.map((k) => parseFormatManifest(load(ctx!, k), `${root}/${k.slice(2)}`, folderOf(k, 'format.json')));
  return createRegistry('format', entries, (f) => f.name);
};

export const bonusRegistryFrom = (ctx: ManifestContext | undefined, root = 'src/quiz/bonus'): Registry<BonusTypeManifest> => {
  const keys = ctx ? ctx.keys().filter((k) => folderOf(k, 'bonus.json')).sort() : [];
  const entries = keys.map((k) => parseBonusTypeManifest(load(ctx!, k), `${root}/${k.slice(2)}`, folderOf(k, 'bonus.json')));
  return createRegistry('bonus type', entries, (b) => b.type);
};
