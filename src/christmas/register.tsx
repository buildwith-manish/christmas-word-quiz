import React from 'react';
import {Composition, Still} from 'remotion';
import {Thumbnail, THUMB, THUMB_DEFAULTS} from './Thumbnail';
import {bonusRegistry, buildTimeline, DEFAULT_FPS, parseEpisode} from '../quiz/engine';
import {QUIZ_CANVAS} from '../quiz/theme';
import {EMOJI_CLUE_MANIFEST, EmojiClueEpisode} from '../quiz/formats/emoji-clue';
import raw from '../../episodes/christmas-word.json';

/** The video. Edit episodes/christmas-word.json (questions, levels, timings); nothing else needs to change. */
const episode = parseEpisode(raw, {bonusTypes: bonusRegistry()});
const timeline = buildTimeline(episode, {format: EMOJI_CLUE_MANIFEST, bonusTypes: bonusRegistry()});

const ChristmasWordRegister: React.FC = () => (
  <>
  <Still id="ChristmasThumbnail" component={Thumbnail} width={THUMB.width} height={THUMB.height} defaultProps={THUMB_DEFAULTS} />
  <Composition
    id="ChristmasWord"
    component={EmojiClueEpisode}
    durationInFrames={Math.max(1, timeline.totalFrames)}
    fps={DEFAULT_FPS}
    width={QUIZ_CANVAS.landscape.width}
    height={QUIZ_CANVAS.landscape.height}
    defaultProps={{episode}}
  />
  </>
);

export default ChristmasWordRegister;
