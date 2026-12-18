import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Background} from './Background';
import {Hud} from './Hud';
import {Intro} from './Intro';
import {LevelCard} from './LevelCard';
import {Outro} from './Outro';
import {QuestionScene} from './QuestionScene';
import {Snow} from './Snow';
import {REBUS_MUSIC} from './audio';
import {buildSegments} from './timeline';

export type RebusProps = {
  /** First and last question to include (1..45). Use a small range for a Shorts cut. */
  first: number;
  last: number;
  intro: boolean;
  outro: boolean;
};

export const REBUS_DEFAULTS: RebusProps = {first: 1, last: 45, intro: true, outro: true};

const Music: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const {fadeInSec, fadeOutSec, volume, file} = REBUS_MUSIC;
  const ease = (v: number) => v * v * (3 - 2 * v);
  return (
    <Audio
      src={staticFile(file)}
      loop
      loopVolumeCurveBehavior="extend"
      volume={(f) => volume * ease(Math.min(1, f / (fadeInSec * fps))) * ease(Math.max(0, Math.min(1, (durationInFrames - f) / (fadeOutSec * fps))))}
    />
  );
};

/** The whole video: persistent stage (gradient, bokeh, snow), scenes in sequence, HUD on top, music underneath. */
export const ChristmasRebus: React.FC<RebusProps> = ({first, last, intro, outro}) => {
  const {fps} = useVideoConfig();
  const {segments} = React.useMemo(() => buildSegments({first, last, intro, outro}), [first, last, intro, outro]);
  return (
    <AbsoluteFill>
      <Background />
      <Snow />
      {segments.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * fps)} durationInFrames={Math.round(s.dur * fps)} name={s.kind === 'question' ? `Q${s.q.id} ${s.q.answer}` : s.kind === 'level' ? `Level ${s.level.title}` : s.kind}>
          {s.kind === 'intro' ? <Intro /> : s.kind === 'outro' ? <Outro /> : s.kind === 'level' ? <LevelCard level={s.level} /> : <QuestionScene q={s.q} />}
        </Sequence>
      ))}
      <Hud segments={segments} />
      <Music />
    </AbsoluteFill>
  );
};
