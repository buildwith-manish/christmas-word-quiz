import React from 'react';
import {Composition} from 'remotion';
import {buildTimeline, DEFAULT_FPS} from '../../engine';
import {QUIZ_CANVAS} from '../../theme';
import {EMOJI_CLUE_MANIFEST, EmojiClueEpisode} from './EmojiClueEpisode';
import {SAMPLE_EMOJI_CLUE_EPISODE} from './sample';

const sampleTimeline = buildTimeline(SAMPLE_EMOJI_CLUE_EPISODE, {format: EMOJI_CLUE_MANIFEST});

const EmojiClueRegister: React.FC = () => (
  <Composition
    id="Format-EmojiClue-Preview"
    component={EmojiClueEpisode}
    durationInFrames={Math.max(1, sampleTimeline.totalFrames)}
    fps={DEFAULT_FPS}
    width={QUIZ_CANVAS.landscape.width}
    height={QUIZ_CANVAS.landscape.height}
    defaultProps={{episode: SAMPLE_EMOJI_CLUE_EPISODE}}
  />
);

export default EmojiClueRegister;
