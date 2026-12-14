import React from 'react';
import {Composition} from 'remotion';
import raw from '../../episodes/christmas-wyr.json';
import {buildWyrTimeline, parseWyrEpisode, WYR_FPS} from '../christmas-wyr/timeline';
import {H, W} from './design';
import {WyrIosEpisodeVideo} from './Episode';

/**
 * "Christmas Would You Rather", iOS edition. Same episode data and timing as ChristmasWYR (episodes/christmas-wyr.json),
 * a completely different look: a Christmas-dressed phone interface.
 */
const episode = parseWyrEpisode(raw);
const timeline = buildWyrTimeline(episode);

const ChristmasWyrIosRegister: React.FC = () => (
  <Composition
    id="ChristmasWYRiOS"
    component={WyrIosEpisodeVideo}
    durationInFrames={Math.max(1, timeline.totalFrames)}
    fps={WYR_FPS}
    width={W}
    height={H}
    defaultProps={{episode}}
  />
);

export default ChristmasWyrIosRegister;
