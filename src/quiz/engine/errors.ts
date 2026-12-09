/**
 * Validation errors. Every problem carries the JSON path it was found at, so a broken episode file reads like
 * `episode.questions[3].answer: must be an option index 0..3, got 5`. All problems are collected, then thrown once.
 */
export type Issue = {path: string; message: string};

export class EpisodeError extends Error {
  readonly issues: Issue[];
  constructor(source: string, issues: Issue[]) {
    super(`${source}: ${issues.length} problem${issues.length === 1 ? '' : 's'}\n${issues.map((i) => `  - ${i.path}: ${i.message}`).join('\n')}`);
    this.name = 'EpisodeError';
    this.issues = issues;
  }
}

/** Collects issues while walking a value. */
export class Issues {
  readonly list: Issue[] = [];
  add(path: string, message: string): void {
    this.list.push({path, message});
  }
  get ok(): boolean {
    return this.list.length === 0;
  }
  throwIfAny(source: string): void {
    if (!this.ok) throw new EpisodeError(source, this.list);
  }
}

/** Edit distance with transpositions ("titel" -> "title" is 1), for "did you mean" hints. */
const distance = (a: string, b: string): number => {
  const d: number[][] = Array.from({length: a.length + 1}, (_, i) => Array.from({length: b.length + 1}, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
};

/** ` (did you mean "x"?)` when one of `known` is close to `got`, else ''. */
export const didYouMean = (got: string, known: readonly string[]): string => {
  let best: string | undefined;
  let bestD = Infinity;
  for (const k of known) {
    const d = distance(got.toLowerCase(), k.toLowerCase());
    if (d < bestD) {
      bestD = d;
      best = k;
    }
  }
  return best !== undefined && bestD <= Math.max(1, Math.floor(best.length / 3)) ? ` (did you mean "${best}"?)` : '';
};

/** Human description of a value's type for messages. */
export const typeOf = (v: unknown): string => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
