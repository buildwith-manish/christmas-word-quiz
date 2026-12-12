import React from 'react';
import {Composition} from 'remotion';
import {ChristmasDontSay} from '../dontsay/Episode';
import {FPS, totalFrames} from '../dontsay/timeline';

/** The video. Edit episodes/christmas-dontsay.json; nothing else needs to change. */
const ChristmasDontSayRegister: React.FC = () => <Composition id="ChristmasDontSay" component={ChristmasDontSay} durationInFrames={totalFrames} fps={FPS} width={2560} height={1440} />;

export default ChristmasDontSayRegister;
