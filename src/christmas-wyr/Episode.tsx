import React from 'react';
import {AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {EndScreen, HookScreen, LevelScreen, QuestionScreen} from './screens';
import {NightSky} from './fx';
import {buildWyrTimeline, WYR_FPS, type WyrEpisode} from './timeline';

/** Loads Anton (display) and Inter (text) from public/ before the first frame is taken. */
const useFonts = (): void => {
  const [handle] = React.useState(() => delayRender('christmas-wyr fonts'));
  React.useEffect(() => {
    const faces: ReadonlyArray<readonly [string, string, string]> = [
      ['WyrAnton', 'fonts/Anton-Regular.woff2', '400'],
      ['WyrInter', 'kit/fonts/inter-latin-600-normal.woff2', '600'],
      ['WyrInter', 'kit/fonts/inter-latin-700-normal.woff2', '700'],
    ];
    Promise.all(
      faces.map(async ([family, file, weight]) => {
        const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight});
        await face.load();
        (document.fonts as unknown as {add(f: FontFace): void}).add(face);
      }),
    )
      .then(() => continueRender(handle))
      .catch((e) => cancelRender(e));
  }, [handle]);
};

const BED_SEC = 240;
const MUSIC_BASE = 0.26;
const smooth = (v: number): number => v * v * (3 - 2 * v);

/** Background music: the original 4:00 bed looped back to back, faded in and out, volume computed from the absolute frame. */
const Music: React.FC<{totalFrames: number}> = ({totalFrames}) => {
  const bed = BED_SEC * WYR_FPS;
  const loops = Math.max(1, Math.ceil(totalFrames / bed));
  return (
    <>
      {Array.from({length: loops}, (_, k) => {
        const from = k * bed;
        const dur = Math.min(bed, totalFrames - from);
        if (dur <= 0) return null;
        return (
          <Sequence key={k} from={from} durationInFrames={dur} layout="none">
            <Audio
              src={staticFile('music/christmas-bed.mp3')}
              volume={(f) => {
                const abs = from + f;
                const fin = Math.min(1, abs / (2 * WYR_FPS));
                const fout = Math.min(1, (totalFrames - abs) / (3 * WYR_FPS));
                return MUSIC_BASE * smooth(Math.max(0, fin)) * smooth(Math.max(0, fout));
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

export const WyrEpisodeVideo: React.FC<{episode: WyrEpisode}> = ({episode}) => {
  useFonts();
  const timeline = React.useMemo(() => buildWyrTimeline(episode), [episode]);
  return (
    <AbsoluteFill style={{background: '#0A1626', overflow: 'hidden'}}>
      <NightSky />
      <Music totalFrames={timeline.totalFrames} />
      {timeline.segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.frames} name={seg.kind === 'question' ? seg.q.id : seg.kind}>
          {seg.kind === 'hook' && <HookScreen title={episode.title} subtitle={episode.subtitle} frames={seg.frames} />}
          {seg.kind === 'level' && <LevelScreen level={seg.level} levelNumber={seg.levelNumber} count={seg.count} frames={seg.frames} />}
          {seg.kind === 'question' && <QuestionScreen seg={seg} />}
          {seg.kind === 'end' && <EndScreen frames={seg.frames} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
