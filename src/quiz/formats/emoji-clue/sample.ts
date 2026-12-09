import {parseEpisode, type Episode} from '../../engine';

export const SAMPLE_EMOJI_CLUE_RAW = {
  schema: 1,
  format: 'emoji-clue',
  variant: 'base',
  title: 'Guess From the Clues',
  subtitle: 'Food, Films & Everyday Phrases',
  levels: [
    {id: 'easy', name: 'Warm Up', timerSec: 6},
    {id: 'hard', name: 'Tricky Combos', timerSec: 8},
  ],
  questions: [
    {
      id: 'q1',
      level: 'easy',
      prompt: 'Guess the Food',
      answer: 'Hot Dog',
      didYouKnow: 'The term "hot dog" first appeared in American newspapers in the 1890s.',
      data: {
        caption: 'Guess the Food',
        tiles: [{emoji: '🔥'}, {emoji: '🐶'}],
      },
    },
    {
      id: 'q2',
      level: 'easy',
      prompt: 'Guess the Movie',
      answer: 'Finding Nemo',
      data: {
        caption: 'Guess the Movie',
        tiles: [{emoji: '🔍'}, {emoji: '🐠'}],
        subtitle: 'Pixar · 2003',
      },
    },
    {
      id: 'q3',
      level: 'hard',
      prompt: 'Guess the Phrase',
      answer: 'Break a Leg',
      data: {
        caption: 'Star Round · Phrase',
        featured: true,
        tiles: [{emoji: '💔'}, {emoji: '🦵'}],
        pauseSec: 0.4,
      },
    },
  ],
} as const;

export const SAMPLE_EMOJI_CLUE_EPISODE: Episode = parseEpisode(SAMPLE_EMOJI_CLUE_RAW);
