import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Background} from './Background';
import {BONUS_TITLES} from '../data/bonus';
import {BonusSegment} from './bonus/BonusSegment';
import {Hud} from './Hud';
import {Intro} from './Intro';
import {LevelCard} from './LevelCard';
import {Outro} from './Outro';
import {QuestionScene} from './QuestionScene';
import {Snow} from './Snow';
import {VoiceTrack} from '../quiz/sound/VoiceTrack';
import {Watermark} from './Watermark';
import {REBUS_MUSIC} from './audio';
import {buildSegments} from './timeline';
import {buildVoiceCues} from './voice';

export type RebusProps = {
  /** First and last question to include (1..45). Use a small range for a short cut. */
  first: number;
  last: number;
  intro: boolean;
  outro: boolean;
  /** Play the five bonus rounds after Q9, Q18, Q27, Q36 and Q45 (only those inside first..last). */
  bonus: boolean;
};

export const REBUS_DEFAULTS: RebusProps = {first: 1, last: 45, intro: true, outro: true, bonus: true};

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

/** The whole video: persistent stage (gradient, bokeh, snow), scenes in sequence, HUD on top, music and voiceover (public/voiceover) underneath. */
export const ChristmasRebus: React.FC<RebusProps> = ({first, last, intro, outro, bonus}) => {
  const {fps} = useVideoConfig();
  const {segments} = React.useMemo(() => buildSegments({first, last, intro, outro, bonus}), [first, last, intro, outro, bonus]);
  // Watermark: from the first question to the outro, like the main video.
  const watermarkSince = segments.find((s) => s.kind === 'question')?.from ?? 0;
  const watermarkUntil = segments.find((s) => s.kind === 'outro')?.from ?? Number.POSITIVE_INFINITY;
  const voice = React.useMemo(() => buildVoiceCues(segments, fps), [segments, fps]);
  return (
    <AbsoluteFill>
      <Background />
      <Snow />
      {segments.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * fps)} durationInFrames={Math.round(s.dur * fps)} name={s.kind === 'question' ? `Q${s.q.id} ${s.q.answer}` : s.kind === 'level' ? `Level ${s.level.title}` : s.kind === 'bonus' ? `Bonus ${s.bonus.id} ${BONUS_TITLES[s.bonus.type]}` : s.kind}>
          {s.kind === 'intro' ? <Intro /> : s.kind === 'outro' ? <Outro /> : s.kind === 'level' ? <LevelCard level={s.level} /> : s.kind === 'bonus' ? <BonusSegment bonus={s.bonus} /> : <QuestionScene q={s.q} />}
        </Sequence>
      ))}
      <Hud segments={segments} />
      <Music />
      <VoiceTrack cues={voice} />
      <Watermark since={watermarkSince} until={watermarkUntil} />
    </AbsoluteFill>
  );
};
