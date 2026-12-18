import React from 'react';
import {Composition} from 'remotion';
import raw from '../../episodes/christmas-wyr.json';
import {parseWyrEpisode} from '../christmas-wyr/timeline';
import {buildWyrIosTimeline, parseWyrVoice, WYR_IOS_FPS} from './timeline';
import {H, W} from './design';
import {WyrIosEpisodeVideo} from './Episode';

/**
 * "Christmas Would You Rather", iOS edition. Same episode data and timing as ChristmasWYR (episodes/christmas-wyr.json),
 * a completely different look: a Christmas-dressed phone interface. Its own timeline (./timeline.ts) stretches every
 * segment to fit the matching voice clip under public/voiceover/wyr/ (see episodes/christmas-wyr.json's "voice" block):
 * the shared ../christmas-wyr/timeline.ts, used by the original (non-iOS) look, is untouched.
 */
const episode = parseWyrEpisode(raw);
const voice = parseWyrVoice(raw);
const timeline = buildWyrIosTimeline(episode, voice);

const ChristmasWyrIosRegister: React.FC = () => (
  <Composition
    id="ChristmasWYRiOS"
    component={WyrIosEpisodeVideo}
    durationInFrames={Math.max(1, timeline.totalFrames)}
    fps={WYR_IOS_FPS}
    width={W}
    height={H}
    defaultProps={{episode, voice}}
  />
);

export default ChristmasWyrIosRegister;
