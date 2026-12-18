/**
 * Audio config for ChristmasRebus. Files already live in the repo, so nothing is downloaded:
 * - music: public/music/hearthside-morning.mp3 (the channel's own track). Drop another file in public/music/ and change `file`.
 * - SFX: public/sfx/*.wav (CC0 Kenney sounds + synthesized ones, see public/sfx/README.md). Names are in QuestionScene SFX lists.
 */
export const REBUS_MUSIC = {
  file: 'music/hearthside-morning.mp3',
  volume: 0.22,
  fadeInSec: 2,
  fadeOutSec: 3,
} as const;
