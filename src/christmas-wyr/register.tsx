import React from 'react';
import {Composition} from 'remotion';
import raw from '../../episodes/christmas-wyr.json';
import {H, W} from './design';
import {WyrEpisodeVideo} from './Episode';
import {buildWyrTimeline, parseWyrEpisode, WYR_FPS} from './timeline';

/** "Christmas Would You Rather". Edit episodes/christmas-wyr.json (questions, levels, timings); nothing else needs to change. */
const episode = parseWyrEpisode(raw);
const timeline = buildWyrTimeline(episode);

const ChristmasWyrRegister: React.FC = () => (
  <Composition
    id="ChristmasWYR"
    component={WyrEpisodeVideo}
    durationInFrames={Math.max(1, timeline.totalFrames)}
    fps={WYR_FPS}
    width={W}
    height={H}
    defaultProps={{episode}}
  />
);

export default ChristmasWyrRegister;
