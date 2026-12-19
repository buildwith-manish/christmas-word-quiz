import {REBUS, type RebusQuestion} from './rebus';

export type BonusType = 'blur-rush' | 'missing-picture' | 'odd-one-out' | 'scramble-rush' | 'rapid-fire';

export interface BlurRushData {
  /** Question whose answer picture is shown through the blur. */
  question: number;
}
export interface MissingPictureData {
  /** Question whose left picture is hidden behind the "?" tag. */
  question: number;
}
export interface OddOneOutData {
  /** Four questions, in grid order (top-left, top-right, bottom-left, bottom-right). */
  items: readonly {question: number; odd?: boolean}[];
  /** Caption shown with the reveal. */
  caption: string;
}
export interface ScrambleRushData {
  question: number;
  /** Letters (no spaces) in the order the tiles start, row by row, four per row. Hard-coded so every render is identical. */
  scrambled: string;
}
export interface RapidFireData {
  /** Questions whose answer pictures flash one after the other. */
  questions: readonly number[];
}

interface Def<T extends BonusType, D> {
  /** 1..5, also the "n of 5" in the ribbon card. */
  id: number;
  type: T;
  /** The bonus plays right after this question (only when that question is part of the cut). */
  afterQuestion: number;
  data: D;
}

export type BonusDef =
  | Def<'blur-rush', BlurRushData>
  | Def<'missing-picture', MissingPictureData>
  | Def<'odd-one-out', OddOneOutData>
  | Def<'scramble-rush', ScrambleRushData>
  | Def<'rapid-fire', RapidFireData>;

export type BonusOf<T extends BonusType> = Extract<BonusDef, {type: T}>;

export const BONUSES: readonly BonusDef[] = [
  {id: 1, type: 'blur-rush', afterQuestion: 9, data: {question: 5}},
  {id: 2, type: 'missing-picture', afterQuestion: 18, data: {question: 12}},
  {
    id: 3,
    type: 'odd-one-out',
    afterQuestion: 27,
    // Honey Ham, Yule Log, Wreath (bottom-left), Midnight Snack.
    data: {items: [{question: 24}, {question: 11}, {question: 9, odd: true}, {question: 33}], caption: 'Foods vs decoration'},
  },
  {id: 4, type: 'scramble-rush', afterQuestion: 36, data: {question: 32, scrambled: 'TORFWONS'}},
  {id: 5, type: 'rapid-fire', afterQuestion: 45, data: {questions: [4, 11, 22, 35, 43]}},
];

export const BONUS_COUNT = BONUSES.length;

export const BONUS_TITLES: Record<BonusType, string> = {
  'blur-rush': 'Blur Rush',
  'missing-picture': 'Missing Picture',
  'odd-one-out': 'Odd One Out',
  'scramble-rush': 'Scramble Rush',
  'rapid-fire': 'Rapid Fire',
};

export const BONUS_PROMPTS: Record<BonusType, string> = {
  'blur-rush': 'What is it?',
  'missing-picture': 'What is the missing picture?',
  'odd-one-out': 'Which one does not belong?',
  'scramble-rush': 'Unscramble the word',
  'rapid-fire': 'Name them all!',
};

export const questionById = (id: number): RebusQuestion => {
  const q = REBUS.find((r) => r.id === id);
  if (!q) throw new Error(`No rebus question with id ${id}`);
  return q;
};
