import type React from 'react';
import type {ArtProps} from './_kit';
import {Angel} from './Angel';
import {Bird} from './Bird';
import {BittenCookie} from './BittenCookie';
import {BoxingGloves} from './BoxingGloves';
import {BulbString} from './BulbString';
import {CalendarPage} from './CalendarPage';
import {Camel} from './Camel';
import {CandyPile} from './CandyPile';
import {CardDeck} from './CardDeck';
import {CashStack} from './CashStack';
import {Castle} from './Castle';
import {Checklist} from './Checklist';
import {CheeringCrowd} from './CheeringCrowd';
import {CoffeeCup} from './CoffeeCup';
import {Compass} from './Compass';
import {Cornflakes} from './Cornflakes';
import {CreditCard} from './CreditCard';
import {Devil} from './Devil';
import {DogPaw} from './DogPaw';
import {Dove} from './Dove';
import {Drum} from './Drum';
import {EggCarton} from './EggCarton';
import {Elephant} from './Elephant';
import {Fairy} from './Fairy';
import {FirTree} from './FirTree';
import {Fireworks} from './Fireworks';
import {Flame} from './Flame';
import {FrontDoor} from './FrontDoor';
import {GameController} from './GameController';
import {GardenHoe} from './GardenHoe';
import {Ghost} from './Ghost';
import {GiftBox} from './GiftBox';
import {GlowStar} from './GlowStar';
import {GravyPour} from './GravyPour';
import {Hallway} from './Hallway';
import {Ham} from './Ham';
import {Handbell} from './Handbell';
import {Holly} from './Holly';
import {HoneyDipper} from './HoneyDipper';
import {HotThermometer} from './HotThermometer';
import {Hourglass} from './Hourglass';
import {HummingBug} from './HummingBug';
import {IceBlock} from './IceBlock';
import {IcedCookie} from './IcedCookie';
import {Keys} from './Keys';
import {LaughingFace} from './LaughingFace';
import {LeafRing} from './LeafRing';
import {MapPin} from './MapPin';
import {MidnightClock} from './MidnightClock';
import {MonsterFace} from './MonsterFace';
import {OldPhone} from './OldPhone';
import {PaintBucket} from './PaintBucket';
import {PineTree} from './PineTree';
import {RedNose} from './RedNose';
import {Reindeer} from './Reindeer';
import {RollCake} from './RollCake';
import {RollerSkates} from './RollerSkates';
import {Sailboat} from './Sailboat';
import {SantaFace} from './SantaFace';
import {SantaHat} from './SantaHat';
import {SantaHatBeard} from './SantaHatBeard';
import {Scissors} from './Scissors';
import {Sheep} from './Sheep';
import {ShhFinger} from './ShhFinger';
import {ShoppingBags} from './ShoppingBags';
import {SilverBar} from './SilverBar';
import {Skirt} from './Skirt';
import {SnowPile} from './SnowPile';
import {Snowball} from './Snowball';
import {Snowflakes} from './Snowflakes';
import {Soldier} from './Soldier';
import {SprintingChild} from './SprintingChild';
import {SugarCubes} from './SugarCubes';
import {Sunrise} from './Sunrise';
import {Sweater} from './Sweater';
import {ThreeCrowns} from './ThreeCrowns';
import {TimesThree} from './TimesThree';
import {TinyChild} from './TinyChild';
import {Toddler} from './Toddler';
import {Tooth} from './Tooth';
import {ToyBlock} from './ToyBlock';
import {Turtle} from './Turtle';
import {TwelveClock} from './TwelveClock';
import {WishEnvelope} from './WishEnvelope';
import {WishingWell} from './WishingWell';
import {WoodLog} from './WoodLog';
import {WorldGlobe} from './WorldGlobe';
import {XmasTree} from './XmasTree';

export type ArtComponent = React.FC<ArtProps>;

/** Picture components keyed by the `art` field in src/data/rebus.ts. */
export const ART: Record<string, ArtComponent> = {
  Angel,
  Bird,
  BittenCookie,
  BoxingGloves,
  BulbString,
  CalendarPage,
  Camel,
  CandyPile,
  CardDeck,
  CashStack,
  Castle,
  Checklist,
  CheeringCrowd,
  CoffeeCup,
  Compass,
  Cornflakes,
  CreditCard,
  Devil,
  DogPaw,
  Dove,
  Drum,
  EggCarton,
  Elephant,
  Fairy,
  FirTree,
  Fireworks,
  Flame,
  FrontDoor,
  GameController,
  GardenHoe,
  Ghost,
  GiftBox,
  GlowStar,
  GravyPour,
  Hallway,
  Ham,
  Handbell,
  Holly,
  HoneyDipper,
  HotThermometer,
  Hourglass,
  HummingBug,
  IceBlock,
  IcedCookie,
  Keys,
  LaughingFace,
  LeafRing,
  MapPin,
  MidnightClock,
  MonsterFace,
  OldPhone,
  PaintBucket,
  PineTree,
  RedNose,
  Reindeer,
  RollCake,
  RollerSkates,
  Sailboat,
  SantaFace,
  SantaHat,
  SantaHatBeard,
  Scissors,
  Sheep,
  ShhFinger,
  ShoppingBags,
  SilverBar,
  Skirt,
  SnowPile,
  Snowball,
  Snowflakes,
  Soldier,
  SprintingChild,
  SugarCubes,
  Sunrise,
  Sweater,
  ThreeCrowns,
  TimesThree,
  TinyChild,
  Toddler,
  Tooth,
  ToyBlock,
  Turtle,
  TwelveClock,
  WishEnvelope,
  WishingWell,
  WoodLog,
  WorldGlobe,
  XmasTree,
};

export const getArt = (key: string): ArtComponent => {
  const c = ART[key];
  if (!c) throw new Error(`Unknown art key: ${key}`);
  return c;
};
