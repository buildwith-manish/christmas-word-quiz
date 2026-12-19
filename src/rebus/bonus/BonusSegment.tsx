import React from 'react';
import {Sequence, useVideoConfig} from 'remotion';
import type {BonusDef, BonusOf, BonusType} from '../../data/bonus';
import {BONUS_TITLES} from '../../data/bonus';
import {BlurRush} from './BlurRush';
import {BonusCard} from './BonusCard';
import {BONUS_CARD_SEC, CLOCKS} from './clock';
import {MissingPicture} from './MissingPicture';
import {OddOneOut} from './OddOneOut';
import {RapidFire} from './RapidFire';
import {ScrambleRush} from './ScrambleRush';

type RoundComponent<T extends BonusType> = React.FC<{def: BonusOf<T>}>;

/** One component per round type; adding a BonusType without a round is a compile error. */
const ROUNDS: {[K in BonusType]: RoundComponent<K>} = {
  'blur-rush': BlurRush,
  'missing-picture': MissingPicture,
  'odd-one-out': OddOneOut,
  'scramble-rush': ScrambleRush,
  'rapid-fire': RapidFire,
};

const renderRound = (bonus: BonusDef): React.ReactNode => {
  switch (bonus.type) {
    case 'blur-rush':
      return React.createElement(ROUNDS['blur-rush'], {def: bonus});
    case 'missing-picture':
      return React.createElement(ROUNDS['missing-picture'], {def: bonus});
    case 'odd-one-out':
      return React.createElement(ROUNDS['odd-one-out'], {def: bonus});
    case 'scramble-rush':
      return React.createElement(ROUNDS['scramble-rush'], {def: bonus});
    case 'rapid-fire':
      return React.createElement(ROUNDS['rapid-fire'], {def: bonus});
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
