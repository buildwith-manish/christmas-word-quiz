import React from 'react';
import {AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {WyrEpisode} from '../christmas-wyr/timeline';
import {buildWyrIosTimeline, WYR_IOS_FPS, type WyrVoice} from './timeline';
import {EndScreen, HookScreen, LevelScreen, QuestionScreen} from './screens';
import {commentCallIds, P} from './design';
import {Wallpaper, Watermark} from './ui';
import {duckAmountAt, VoiceTrack} from './voice';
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
const MUSIC_DUCKED = 0.09;
const DUCK_ATTACK_SEC = 0.25;
const DUCK_RELEASE_SEC = 0.6;
const smooth = (v: number): number => v * v * (3 - 2 * v);

/**
 * The music bed looped back to back, faded in and out at the start/end of the episode, and ducked under every voice
 * clip (hook, level cards, question intros and punchlines, end) so the narration stays clear.
 */
const Music: React.FC<{totalFrames: number; voiceCues: readonly {from: number; to: number}[]}> = ({totalFrames, voiceCues}) => {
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
                const fin = Math.min(1, abs / (2 * WYR_IOS_FPS));
                const fout = Math.min(1, (totalFrames - abs) / (3 * WYR_IOS_FPS));
                const duck = duckAmountAt(abs, voiceCues, WYR_IOS_FPS, DUCK_ATTACK_SEC, DUCK_RELEASE_SEC);
                const level = MUSIC_BASE + (MUSIC_DUCKED - MUSIC_BASE) * duck;
                return level * smooth(Math.max(0, fin)) * smooth(Math.max(0, fout));
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

/**
 * Channel watermark, same behaviour as the main branch: it animates in once when the first question starts, stays
 * pinned top-right through every question, and fades out just before the end screen. It lives outside the
 * sequences so its intro never replays.
 */
const LiveWatermark: React.FC<{since: number; until: number}> = ({since, until}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const fade = Math.min(1, Math.max(0, (until - t) / 0.4));
  if (t < since || fade <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 50, opacity: fade, pointerEvents: 'none'}}>
      <Watermark t={t - since} />
    </div>
  );
};

/** The wallpaper lives outside the sequences so it never restarts; sheets and dialogs dim it through `dim`. */
const LiveWallpaper: React.FC<{dimAt: (frame: number) => number}> = ({dimAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <Wallpaper t={frame / fps} dim={dimAt(frame)} />;
};

export const WyrIosEpisodeVideo: React.FC<{episode: WyrEpisode; voice: WyrVoice}> = ({episode, voice}) => {
  useFonts();
  const timeline = React.useMemo(() => buildWyrIosTimeline(episode, voice), [episode, voice]);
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
      <Music totalFrames={timeline.totalFrames} voiceCues={timeline.voiceCues} />
      <VoiceTrack cues={timeline.voiceCues} />
      <LiveWatermark
        since={(timeline.segments.find((s) => s.kind === 'question')?.from ?? 0) / WYR_IOS_FPS}
        until={(timeline.segments.find((s) => s.kind === 'end')?.from ?? timeline.totalFrames) / WYR_IOS_FPS}
      />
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
