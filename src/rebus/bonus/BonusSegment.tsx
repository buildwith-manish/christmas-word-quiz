import React from 'react';
import {Sequence, useVideoConfig} from 'remotion';
import type {BonusDef, BonusOf, BonusType} from '../../data/bonus';
import {BONUS_TITLES} from '../../data/bonus';
import {BlurRush} from './BlurRush';
import {BonusCard} from './BonusCard';
import {BONUS_CARD_SEC, CLOCKS} from './clock';
import {MissingPicture} from './MissingPicture';
import {OddOneOut} from './OddOneOut';
import {ScrambleRush} from './ScrambleRush';

type RoundComponent<T extends BonusType> = React.FC<{def: BonusOf<T>}>;

/** One component per round type. A round without a component yet just plays its ribbon card. */
const ROUNDS: {[K in BonusType]?: RoundComponent<K>} = {
  'blur-rush': BlurRush,
  'missing-picture': MissingPicture,
  'odd-one-out': OddOneOut,
  'scramble-rush': ScrambleRush,
};

const renderRound = (bonus: BonusDef): React.ReactNode => {
  switch (bonus.type) {
    case 'blur-rush':
      return ROUNDS['blur-rush'] ? React.createElement(ROUNDS['blur-rush'], {def: bonus}) : null;
    case 'missing-picture':
      return ROUNDS['missing-picture'] ? React.createElement(ROUNDS['missing-picture'], {def: bonus}) : null;
    case 'odd-one-out':
      return ROUNDS['odd-one-out'] ? React.createElement(ROUNDS['odd-one-out'], {def: bonus}) : null;
    case 'scramble-rush':
      return ROUNDS['scramble-rush'] ? React.createElement(ROUNDS['scramble-rush'], {def: bonus}) : null;
    case 'rapid-fire':
      return ROUNDS['rapid-fire'] ? React.createElement(ROUNDS['rapid-fire'], {def: bonus}) : null;
  }
};

/** A bonus segment: the 2.2 s ribbon card, then the round on its own clock. */
export const BonusSegment: React.FC<{bonus: BonusDef}> = ({bonus}) => {
  const {fps} = useVideoConfig();
  const card = Math.round(BONUS_CARD_SEC * fps);
  return (
    <>
      <Sequence durationInFrames={card} name={`Bonus ${bonus.id} card`}>
        <BonusCard bonus={bonus} />
      </Sequence>
      <Sequence from={card} durationInFrames={Math.round(CLOCKS[bonus.type].dur * fps)} name={`Bonus ${bonus.id} ${BONUS_TITLES[bonus.type]}`}>
        {renderRound(bonus)}
      </Sequence>
    </>
  );
};
