/**
 * Bundle-time discovery of the format and bonus type manifests (webpack `require.context`, like src/Root.tsx).
 * Only `format.json` / `bonus.json` data files are matched; no code from those folders is imported.
 *
 * Checked with a Remotion bundle (docs/progress/4C-engine.md):
 * - webpack rewrites only a literal `require.context('<dir>', deep, /re/)` call, so each one is written out in full
 *   and guarded by try/catch (a `typeof require.context` guard is false at runtime under webpack).
 * - a context on a folder that does not exist fails the build, so both scan `src/quiz` (always there) and the regex
 *   picks `formats/<name>/format.json` and `bonus/<type>/bonus.json`.
 *
 * Outside webpack (vitest, node scripts) `require.context` does not exist: both registries are then empty. Node code
 * builds them with `formatRegistryFrom(ctx)` / `bonusRegistryFrom(ctx)` and a context of its own (see tests/quiz).
 */
import {bonusRegistryFrom, formatRegistryFrom, type ManifestContext, type Registry} from './registry';
import type {BonusTypeManifest, FormatManifest} from './types';

type WebpackRequire = {context(dir: string, deep: boolean, filter: RegExp): ManifestContext};

/** A context over `./<folder>/...` keys seen as `./...` keys. */
export const subContext = (ctx: ManifestContext, folder: string): ManifestContext => {
  const prefix = `./${folder}/`;
  const sub = ((id: string) => ctx(`${prefix}${id.slice(2)}`)) as ManifestContext;
  sub.keys = () => ctx.keys().filter((k) => k.startsWith(prefix)).map((k) => `./${k.slice(prefix.length)}`);
  return sub;
};

const formatsContext = (): ManifestContext | undefined => {
  try {
    return subContext((require as unknown as WebpackRequire).context('..', true, /^\.\/formats\/[^/]+\/format\.json$/), 'formats');
  } catch {
    return undefined;
  }
};

const bonusContext = (): ManifestContext | undefined => {
  try {
    return subContext((require as unknown as WebpackRequire).context('..', true, /^\.\/bonus\/[^/]+\/bonus\.json$/), 'bonus');
  } catch {
    return undefined;
  }
};

let formats: Registry<FormatManifest> | undefined;
let bonusTypes: Registry<BonusTypeManifest> | undefined;

/** Every `src/quiz/formats/<name>/format.json`. */
export const formatRegistry = (): Registry<FormatManifest> => (formats ??= formatRegistryFrom(formatsContext()));

/** Every `src/quiz/bonus/<type>/bonus.json`. */
export const bonusRegistry = (): Registry<BonusTypeManifest> => (bonusTypes ??= bonusRegistryFrom(bonusContext()));
