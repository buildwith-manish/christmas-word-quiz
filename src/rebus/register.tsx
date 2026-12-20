import React from 'react';
import {Composition, Still} from 'remotion';
import {ChristmasRebus, REBUS_DEFAULTS, type RebusProps} from './ChristmasRebus';
import {buildSegments} from './timeline';
import {REBUS_THUMB, REBUS_THUMB_DEFAULTS, RebusThumbnail} from './Thumbnail';

const frames = (fps: number) => ({props}: {props: RebusProps}) => ({durationInFrames: Math.round(buildSegments(props).total * fps)});

/**
 * "Two Pictures, One Christmas Word".
 *  - ChristmasRebus         1920x1080 @ 60 fps: the video.
 *  - ChristmasRebusPreview  same picture at 30 fps; render with the `rebus-preview` preset (scale 0.3334 = 640x360).
 */
const RebusRegister: React.FC = () => (
  <>
    <Composition id="ChristmasRebus" component={ChristmasRebus} fps={60} width={1920} height={1080} durationInFrames={60} defaultProps={REBUS_DEFAULTS} calculateMetadata={frames(60)} />
    <Composition id="ChristmasRebusPreview" component={ChristmasRebus} fps={30} width={1920} height={1080} durationInFrames={30} defaultProps={REBUS_DEFAULTS} calculateMetadata={frames(30)} />
    <Still id="ChristmasRebusThumbnail" component={RebusThumbnail} width={REBUS_THUMB.width} height={REBUS_THUMB.height} defaultProps={REBUS_THUMB_DEFAULTS} />
  </>
);

export default RebusRegister;
