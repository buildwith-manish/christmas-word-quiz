import type {Question} from '../../engine';

export type EmojiClueTile = {
  /** Emoji glyph(s) to render inside the glass tile (used when `src` is omitted). */
  emoji?: string;
  /** Optional picture URL/path (rendered via GlassTile / ClueReveal). */
  src?: string;
  /** Optional label under the emoji inside the tile. */
  label?: string;
  /** Optional hex glow colour behind this tile; defaults to theme accents. */
  tone?: string;
};

export type EmojiClueData = {
  tiles: EmojiClueTile[];
  /** Wide-tracked caption above the tiles (e.g. category or prompt). */
  caption: string;
  /** Optional featured / star badge next to the caption. */
  featured: boolean;
  /** Optional extra hold before the timer bar morphs into the answer pill (seconds). */
  pauseSec: number;
  /** Number of segments in the timer pill (defaults to 8, or 10 when featured). */
  segments: number;
  /** Optional subtitle shown under the revealed answer. */
  subtitle?: string;
  /** Optional landscape picture shown at the reveal when every tile is a picture (public/ path or URL). */
  answerSrc?: string;
};

export const parseEmojiClueData = (q: Question): EmojiClueData => {
  const raw = (q.data ?? {}) as Record<string, unknown>;
  const rawTiles = Array.isArray(raw.tiles) ? raw.tiles : [];
  const tiles: EmojiClueTile[] = rawTiles.map((item) => {
    if (typeof item === 'string') return {emoji: item};
    if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      return {
        emoji: typeof obj.emoji === 'string' ? obj.emoji : undefined,
        src: typeof obj.src === 'string' ? obj.src : undefined,
        label: typeof obj.label === 'string' ? obj.label : undefined,
        tone: typeof obj.tone === 'string' ? obj.tone : undefined,
      };
    }
    return {emoji: '❓'};
  });

  const featured = raw.featured === true;
  const segments =
    typeof raw.segments === 'number' && Number.isFinite(raw.segments) && raw.segments > 0
      ? Math.round(raw.segments)
      : featured
        ? 10
        : 8;

  return {
    tiles: tiles.length > 0 ? tiles : [{emoji: '🧩'}, {emoji: '💡'}],
    caption: typeof raw.caption === 'string' && raw.caption.trim() ? raw.caption : q.prompt,
    featured,
    pauseSec: typeof raw.pauseSec === 'number' && raw.pauseSec >= 0 ? raw.pauseSec : 0,
    segments,
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle : undefined,
    answerSrc: typeof raw.answerSrc === 'string' && raw.answerSrc ? raw.answerSrc : undefined,
  };
};
