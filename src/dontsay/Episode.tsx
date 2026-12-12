import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useKitFonts} from '../kit/tokens';
import {QuizMatrixBadge} from '../quiz/components/hud';
import {createQuizTheme} from '../quiz/theme';
import {MusicTrack} from '../quiz/sound/MusicTrack';
import {SfxTrack, type SfxEvent} from '../quiz/sound/SfxTrack';
import {BonusScene, HookScene, LevelScene, RanksScene, RoundScene, TeaserScene} from './scenes';
import {FPS, hasVoice, levels, lineSec, scenes, totalFrames, type Scene} from './timeline';
import {Background, FONT, GOLD, Lights, pop} from './ui';

const theme = createQuizTheme({variant: 'christmas'});
/** Same watermark as main: from the first question until the ranks screen. */
const markFrom = scenes.find((s) => s.kind === 'round')!.from;
const markTo = scenes.find((s) => s.kind === 'ranks')!.from;

const sfxFor = (s: Scene): SfxEvent[] => {
  const out: SfxEvent[] = [{sfx: 'swoosh-soft', at: 0, volume: 0.5}];
  if (s.timerAt !== undefined) {
    for (let left = Math.min(3, s.timerSec!); left >= 1; left--) out.push({sfx: left === 1 ? 'tick-urgent' : 'tick', at: s.timerAt + s.timerSec! - left, volume: 0.6});
  }
  if (s.revealAt !== undefined) out.push({sfx: 'reveal-soft', at: s.revealAt}, {sfx: 'notif', at: s.revealAt + 0.45, volume: 0.45});
  return out;
};

const voiceCues = scenes.flatMap((s) =>
  s.lines.filter((l) => hasVoice(l.id)).map((l) => {
    const from = s.from + Math.round(l.at * FPS);
    return {from, to: from + Math.round(lineSec(l) * FPS), src: `voiceover-dontsay/${l.id}.mp3`};
  }),
);

const View: React.FC<{s: Scene; t: number}> = ({s, t}) => {
  switch (s.kind) {
    case 'hook':
      return <HookScene s={s} t={t} />;
    case 'teaser':
      return <TeaserScene s={s} t={t} />;
    case 'level':
      return <LevelScene s={s} t={t} />;
    case 'round':
      return <RoundScene s={s} t={t} />;
    case 'bonus':
      return <BonusScene s={s} t={t} />;
    case 'ranks':
      return <RanksScene s={s} t={t} />;
  }
};

export const ChristmasDontSay: React.FC = () => {
  useKitFonts();
  const frame = useCurrentFrame();
  const {width} = useVideoConfig();
  const scene = scenes.find((s) => frame < s.from + s.frames) ?? scenes[scenes.length - 1];
  const t = (frame - scene.from) / FPS;
  const level = 'level' in scene ? scene.level : scene.kind === 'ranks' ? 4 : 0;
  return (
    <AbsoluteFill style={{background: '#020806'}}>
      <div style={{position: 'absolute', width: 1280, height: 720, transform: `scale(${width / 1280})`, transformOrigin: '0 0', overflow: 'hidden', color: '#fff', fontFamily: FONT}}>
        <Background t={frame / FPS} accent={scene.kind === 'bonus' ? GOLD : levels[level].accent} flakes={60 + level * 30} />
        <Lights t={frame / FPS} />
        <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, pop(t, 0, 0.3, 0))}}>
          <View s={scene} t={t} />
        </div>
      </div>
      {frame >= markFrom && frame < markTo && (
        <div style={{position: 'absolute', right: 112, top: 103, opacity: Math.min(1, (markTo - frame) / (0.4 * FPS))}}>
          <QuizMatrixBadge theme={theme} frame={frame} since={markFrom / FPS} height={45} quiz="QUIZ" matrix="MATRIX" />
        </div>
      )}
      {scenes.map((s) => (
        <Sequence key={s.from} from={s.from} durationInFrames={s.frames} layout="none">
          <SfxTrack events={sfxFor(s)} fps={FPS} />
        </Sequence>
      ))}
      {voiceCues.map((c) => (
        <Sequence key={c.from} from={c.from} durationInFrames={c.to - c.from} layout="none">
          <Audio src={staticFile(c.src)} />
        </Sequence>
      ))}
      <MusicTrack cues={voiceCues as unknown as React.ComponentProps<typeof MusicTrack>['cues']} totalFrames={totalFrames} />
    </AbsoluteFill>
  );
};
