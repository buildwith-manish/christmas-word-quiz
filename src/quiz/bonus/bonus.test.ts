import {readFileSync, readdirSync} from 'fs';
import {describe, expect, it} from 'vitest';
import {bonusRegistryFrom, buildTimeline, parseEpisode, type ManifestContext} from '../engine';
import {EMOJI_CLUE_MANIFEST} from '../formats/emoji-clue';
import raw from '../../../episodes/christmas-word.json';

const dir = __dirname;
const types = readdirSync(dir, {withFileTypes: true}).filter((d) => d.isDirectory()).map((d) => d.name);
const ctx = Object.assign((k: string) => JSON.parse(readFileSync(`${dir}/${k.slice(2)}`, 'utf8')), {keys: () => types.map((t) => `./${t}/bonus.json`)}) as unknown as ManifestContext;

describe('bonus rounds', () => {
  const bonusTypes = bonusRegistryFrom(ctx);
  it('registers all five types', () => expect(bonusTypes.names().sort()).toEqual(['blur-rush', 'mash-up', 'missing-emoji', 'odd-one-out', 'spin-wheel']));
  it('episode validates and builds a timeline with 5 bonus segments', () => {
    const ep = parseEpisode(raw, {bonusTypes});
    const tl = buildTimeline(ep, {format: EMOJI_CLUE_MANIFEST, bonusTypes});
    expect(tl.segments.filter((s) => s.kind === 'bonus')).toHaveLength(5);
  });
});
