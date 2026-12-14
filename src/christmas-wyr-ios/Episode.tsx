import React from 'react';
import {AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {buildWyrTimeline, WYR_FPS, type WyrEpisode} from '../christmas-wyr/timeline';
import {EndScreen, HookScreen, LevelScreen, QuestionScreen} from './screens';
import {commentCallIds, P} from './design';
import {Wallpaper} from './ui';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/** Loads Inter and Inter Display from public/ before the first frame is taken. */
const useFonts = (): void => {
  const [handle] = React.useState(() => delayRender('christmas-wyr-ios fonts'));
  React.useEffect(() => {
    const faces: ReadonlyArray<readonly [string, string, string]> = [
      ['IosInter', 'kit/fonts/inter-latin-500-normal.woff2', '500'],
      ['IosInter', 'kit/fonts/inter-latin-600-normal.woff2', '600'],
      ['IosInter', 'kit/fonts/inter-latin-700-normal.woff2', '700'],
      ['IosInterDisplay', 'kit/fonts/inter-display-latin-600-normal.woff2', '600'],
      ['IosInterDisplay', 'kit/fonts/inter-display-latin-700-normal.woff2', '700'],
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

const BED_FRAMES = 10778; // midday-december.mp3, trimmed to a whole frame count at 60 fps (179.6333s)
const MUSIC_BASE = 0.26;
const smooth = (v: number): number => v * v * (3 - 2 * v);

/** The music bed looped back to back, faded in and out at each loop boundary. Volume is computed from the absolute frame. */
const Music: React.FC<{totalFrames: number}> = ({totalFrames}) => {
  const bed = BED_FRAMES;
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
              src={staticFile('music/midday-december.mp3')}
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

/** The wallpaper lives outside the sequences so it never restarts; sheets and dialogs dim it through `dim`. */
const LiveWallpaper: React.FC<{dimAt: (frame: number) => number}> = ({dimAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <Wallpaper t={frame / fps} dim={dimAt(frame)} />;
};

export const WyrIosEpisodeVideo: React.FC<{episode: WyrEpisode}> = ({episode}) => {
  useFonts();
  const timeline = React.useMemo(() => buildWyrTimeline(episode), [episode]);
  const questionTotal = episode.questions.length;
  const indexOf = React.useMemo(() => {
    const m = new Map<string, number>();
    episode.questions.forEach((q, i) => m.set(q.id, i + 1));
    return m;
  }, [episode]);
  const askComment = React.useMemo(() => commentCallIds(episode.questions), [episode]);
  const dimAt = React.useCallback(
    (frame: number): number => {
      const seg = timeline.segments.find((s) => frame >= s.from && frame < s.from + s.frames);
      if (!seg) return 0;
      if (seg.kind === 'level' || seg.kind === 'end') return 0.35;
      return 0;
    },
    [timeline],
  );
  return (
    <AbsoluteFill style={{background: P.night, overflow: 'hidden'}}>
      <LiveWallpaper dimAt={dimAt} />
      <Music totalFrames={timeline.totalFrames} />
      {timeline.segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.frames} name={seg.kind === 'question' ? seg.q.id : seg.kind}>
          {seg.kind === 'hook' && <HookScreen title={episode.title} subtitle={episode.subtitle} frames={seg.frames} />}
          {seg.kind === 'level' && (
            <LevelScreen level={seg.level} levelNumber={seg.levelNumber} count={seg.count} frames={seg.frames} thinkSec={seg.level.thinkSec} />
          )}
          {seg.kind === 'question' && <QuestionScreen seg={seg} num={indexOf.get(seg.q.id) ?? 0} total={questionTotal} askComment={askComment.has(seg.q.id)} />}
          {seg.kind === 'end' && <EndScreen frames={seg.frames} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
