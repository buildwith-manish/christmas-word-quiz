import {clueImage} from './clueImages';

export type RebusLevel = 'medium' | 'hard' | 'veryHard';

export interface RebusPicture {
  /** Short plain-English description of the picture (also used as alt text). */
  label: string;
  /** Key of the SVG art component in src/art/index.ts (used when there is no image). */
  art: string;
  /** Real picture, relative to public/ (see clueImages.ts). When set it is drawn instead of the SVG art. */
  image?: string;
}

export interface RebusQuestion {
  id: number;
  level: RebusLevel;
  answer: string;
  /** Extra answers that are also correct. */
  alsoAccept?: string[];
  left: RebusPicture;
  right: RebusPicture;
}

const q = (
  id: number,
  level: RebusLevel,
  answer: string,
  left: [string, string],
  right: [string, string],
  alsoAccept?: string[],
): RebusQuestion => ({
  id,
  level,
  answer,
  left: {label: left[0], art: left[1], image: clueImage(id, 'a')},
  right: {label: right[0], art: right[1], image: clueImage(id, 'b')},
  ...(alsoAccept ? {alsoAccept} : {}),
});

export const REBUS: readonly RebusQuestion[] = [
  // Medium 1-15
  q(1, 'medium', 'Snowflake', ['pile of fresh snow', 'SnowPile'], ['bowl of cornflakes', 'Cornflakes']),
  q(2, 'medium', 'Fireplace', ['roaring flame', 'Flame'], ['map location pin', 'MapPin']),
  q(3, 'medium', 'Wishlist', ['wishing well', 'WishingWell'], ['checklist clipboard', 'Checklist']),
  q(4, 'medium', 'Ice Skates', ['block of ice', 'IceBlock'], ['pair of roller skates', 'RollerSkates']),
  q(5, 'medium', 'Snow Globe', ['falling snowflakes', 'Snowflakes'], ['world globe on a stand', 'WorldGlobe']),
  q(6, 'medium', 'Rudolph', ['reindeer', 'Reindeer'], ['glowing red nose', 'RedNose']),
  q(7, 'medium', 'Letter To Santa', ['sealed envelope with a wish', 'WishEnvelope'], ['red hat with white beard', 'SantaHatBeard']),
  q(8, 'medium', 'Gift Card', ['gift box', 'GiftBox'], ['credit card', 'CreditCard']),
  q(9, 'medium', 'Wreath', ['green leafy ring', 'LeafRing'], ['front door', 'FrontDoor']),
  q(10, 'medium', 'Silver Bells', ['silver bar', 'SilverBar'], ['handbell', 'Handbell']),
  q(11, 'medium', 'Yule Log', ['wooden log', 'WoodLog'], ['plain chocolate roll cake', 'RollCake']),
  q(12, 'medium', 'Ugly Sweater', ['scowling monster face', 'MonsterFace'], ['knitted sweater', 'Sweater']),
  q(13, 'medium', 'Toy Soldier', ['wooden toy block', 'ToyBlock'], ['saluting soldier', 'Soldier']),
  q(14, 'medium', 'Tree Skirt', ['pine tree', 'PineTree'], ['skirt', 'Skirt']),
  q(15, 'medium', 'Cookie Cutter', ['iced cookie', 'IcedCookie'], ['scissors', 'Scissors']),
  // Hard 16-30
  q(16, 'hard', 'Secret Santa', ['finger on lips', 'ShhFinger'], ['Santa face', 'SantaFace']),
  q(17, 'hard', 'Jingle Bells', ['jingling keys', 'Keys'], ['handbell', 'Handbell']),
  q(18, 'hard', 'White Elephant', ['white paint bucket', 'PaintBucket'], ['elephant', 'Elephant']),
  q(19, 'hard', 'Boxing Day', ['boxing gloves', 'BoxingGloves'], ['calendar page', 'CalendarPage']),
  q(20, 'hard', 'Bah Humbug', ['sheep', 'Sheep'], ['bug with a humming music note', 'HummingBug']),
  q(21, 'hard', 'Turtle Doves', ['turtle', 'Turtle'], ['dove', 'Dove']),
  q(22, 'hard', 'Calling Birds', ['old telephone', 'OldPhone'], ['bird', 'Bird']),
  q(23, 'hard', 'Gravy Boat', ['gravy pouring', 'GravyPour'], ['small sailboat', 'Sailboat']),
  q(24, 'hard', 'Honey Ham', ['honey dipper', 'HoneyDipper'], ['roasted ham', 'Ham']),
  q(25, 'hard', 'Little Drummer Boy', ['tiny child', 'TinyChild'], ['drum', 'Drum']),
  q(26, 'hard', 'North Star', ['compass', 'Compass'], ['glowing star', 'GlowStar']),
  q(27, 'hard', 'Three Kings', ['three gold crowns', 'ThreeCrowns'], ['camel', 'Camel'], ['Three Wise Men']),
  q(28, 'hard', 'Deck The Halls', ['deck of cards', 'CardDeck'], ['long hallway', 'Hallway']),
  q(29, 'hard', 'Last Minute Shopping', ['almost-empty hourglass', 'Hourglass'], ['overloaded shopping bags', 'ShoppingBags']),
  q(30, 'hard', 'Naughty Or Nice', ['tiny devil', 'Devil'], ['angel with halo', 'Angel']),
  // Very Hard 31-45
  q(31, 'veryHard', 'Santa Paws', ['Santa hat', 'SantaHat'], ['dog paw', 'DogPaw']),
  q(32, 'veryHard', 'Snow Fort', ['snowball', 'Snowball'], ['castle', 'Castle']),
  q(33, 'veryHard', 'Midnight Snack', ['clock showing 12 with a moon', 'MidnightClock'], ['cookie with a bite out', 'BittenCookie']),
  q(34, 'veryHard', 'Sugar Rush', ['sugar cubes', 'SugarCubes'], ['child sprinting', 'SprintingChild']),
  q(35, 'veryHard', 'Sweet Tooth', ['candy pile', 'CandyPile'], ['tooth', 'Tooth']),
  q(36, 'veryHard', 'Holly Jolly', ['holly leaves and berries', 'Holly'], ['laughing face', 'LaughingFace']),
  q(37, 'veryHard', 'Twelve Days', ['carton of a dozen eggs', 'EggCarton'], ['sunrise', 'Sunrise']),
  q(38, 'veryHard', 'Christmas Spirit', ['fir tree', 'FirTree'], ['ghost', 'Ghost']),
  q(39, 'veryHard', 'Reindeer Games', ['reindeer', 'Reindeer'], ['game controller', 'GameController']),
  q(40, 'veryHard', 'Christmas Bonus', ['decorated Christmas tree', 'XmasTree'], ['stack of cash', 'CashStack']),
  q(41, 'veryHard', 'Ho Ho Ho', ['one garden hoe', 'GardenHoe'], ['"×3" symbol', 'TimesThree']),
  q(42, 'veryHard', 'Cup Of Cheer', ['coffee cup', 'CoffeeCup'], ['confetti cheering crowd', 'CheeringCrowd']),
  q(43, 'veryHard', 'Fairy Lights', ['fairy with wings', 'Fairy'], ['string of bulbs', 'BulbString']),
  q(44, 'veryHard', 'Hot Toddy', ['thermometer near flames', 'HotThermometer'], ['toddler (walking child)', 'Toddler']),
  q(45, 'veryHard', "New Year's Eve", ['clock striking 12', 'TwelveClock'], ['fireworks', 'Fireworks']),
];

export const LEVELS: readonly {key: RebusLevel; title: string; ornament: 'silver' | 'gold' | 'ruby'; from: number; to: number}[] = [
  {key: 'medium', title: 'Medium', ornament: 'silver', from: 1, to: 15},
  {key: 'hard', title: 'Hard', ornament: 'gold', from: 16, to: 30},
  {key: 'veryHard', title: 'Very Hard', ornament: 'ruby', from: 31, to: 45},
];
