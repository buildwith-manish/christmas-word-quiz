import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {bonusRegistry, buildTimeline, DEFAULT_FPS, type Episode, type FormatManifest} from '../../engine';
import {EndScreen, Hook, LevelCard, RulesSheet, ScoreCard, Scoreboard} from '../../screens';
import {createQuizTheme} from '../../theme';
import type {ParsedEpisode} from '../../engine/schema';
import {parseEmojiClueData} from './types';
import {BonusRound} from '../../bonus';
import {VoiceTrack} from '../../sound/VoiceTrack';
import {MusicTrack} from '../../sound/MusicTrack';
import {QuizMatrixBadge} from '../../components/hud';
import {layoutOf, ref} from '../../theme';
import {EmojiClueScene} from './EmojiClueScene';
import {ChristmasHook} from './ChristmasHook';
import manifestJson from './format.json';

export const EMOJI_CLUE_MANIFEST = manifestJson as FormatManifest;

export type EmojiClueEpisodeProps = {
  episode: Episode;
};

const Watermark: React.FC<{theme: ReturnType<typeof createQuizTheme>; since: number; until: number}> = ({theme, since, until}) => {
  const frame = useCurrentFrame();
  const t = frame / DEFAULT_FPS;
  const L = layoutOf(theme);
  const fade = Math.min(1, Math.max(0, (until - t) / 0.4));
  if (t < since || fade <= 0) return null;
  return (
    <div style={{position: 'absolute', zIndex: 50, right: ref(theme.canvas, L.safeX), top: ref(theme.canvas, L.content.top + 30), pointerEvents: 'none', opacity: fade}}>
      <QuizMatrixBadge theme={theme} frame={frame} since={since} height={45} quiz="QUIZ" matrix="MATRIX" />
    </div>
  );
};

const LocalFrame: React.FC<{render: (frame: number) => React.ReactNode}> = ({render}) => {
  const frame = useCurrentFrame();
  return <>{render(frame)}</>;
};

/** Rank tiers used when the episode gives none: top tier is a perfect-ish score, then thirds of the rest. */
const DEFAULT_RANKS = (n: number) => {
  const hi = Math.ceil(n * 0.9);
  const mid = Math.ceil(n * 0.55);
  return [
    {name: 'Emoji Master', range: `${hi}–${n}`},
    {name: 'Sharp Eye', range: `${mid}–${hi - 1}`},
    {name: 'Clue Rookie', range: `0–${mid - 1}`},
  ];
};

/** Clue pairs for the hook: later questions (levels 2 and 3), so the opening questions aren't spoiled. */
const HOOK_QUESTIONS = [18, 34, 26, 41, 22, 38];
const hookPairs = (episode: Episode): [string, string][] =>
  HOOK_QUESTIONS.map((n) => episode.questions[n - 1])
    .filter(Boolean)
    .map((q) => parseEmojiClueData(q).tiles.map((x) => x.src ?? ''))
    .filter((t) => t.length >= 2 && t[0] && t[1])
    .map((t) => [t[0], t[1]] as [string, string]);

export const EmojiClueEpisode: React.FC<EmojiClueEpisodeProps> = ({episode}) => {
  const theme = createQuizTheme({variant: episode.variant, episode});
  const timeline = buildTimeline(episode, {format: EMOJI_CLUE_MANIFEST, bonusTypes: bonusRegistry()});
  const firstLevel = episode.levels[0]?.id ?? 0;
  const copy = (episode as ParsedEpisode).copy;
  const hookCopy = copy?.hook;
  const hookTiles = (episode.questions[0] ? parseEmojiClueData(episode.questions[0]).tiles : []).map((x) => x.emoji ?? '').filter(Boolean).slice(0, 4);

  return (
    <AbsoluteFill>
      <MusicTrack cues={timeline.voice} totalFrames={timeline.totalFrames} />
      <VoiceTrack cues={timeline.voice} />
      <Watermark theme={theme} since={(timeline.segments.find((s) => s.kind === 'question')?.from ?? 0) / DEFAULT_FPS} until={(timeline.segments.find((s) => s.kind === 'scoreboard' || s.kind === 'outro')?.from ?? timeline.totalFrames) / DEFAULT_FPS} />
      {timeline.segments.map((seg, idx) => {
        const duration = Math.max(1, seg.to - seg.from);
        const durSec = duration / DEFAULT_FPS;

        if (seg.kind === 'hook') {
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <LocalFrame
                render={(frame) =>
                  episode.variant === 'christmas' ? (
                    <ChristmasHook
                      theme={theme}
                      frame={frame}
                      dur={durSec}
                      pairs={hookPairs(episode)}
                      title={episode.title}
                      count={`${episode.questions.length} CHRISTMAS WORDS`}
                      chips={[`${episode.questions.length} words`, `${episode.levels.length} levels`, `${episode.bonus?.length ?? 0} bonus rounds`]}
                    />
                  ) : (
                  <Hook
                    theme={theme}
                    frame={frame}
                    dur={durSec}
                    level={firstLevel}
                    variant="lock"
                    lockSec={1.6}
                    tiles={hookTiles}
                    notification={hookCopy?.notification ?? {appName: 'CLUE', title: 'Guess the word', body: hookTiles.join(' ') || '🎄🎬', timeLabel: 'now', icon: '🎄'}}
                    eyebrow={hookCopy?.eyebrow ?? 'Can you get them all?'}
                    facts={hookCopy?.facts ?? [`${episode.questions.length} clues`, 'No pausing', 'Score yourself']}
                    title={episode.title}
                    subtitle={episode.subtitle ?? `${episode.questions.length} Emoji & Picture Clues`}
                  />
                  )
                }
              />
            </Sequence>
          );
        }
        if (seg.kind === 'bonus') {
          const phases = Object.fromEntries(Object.entries(seg.phases).map(([k, v]) => [k, {from: (v.from - seg.from) / DEFAULT_FPS, to: (v.to - seg.from) / DEFAULT_FPS}]));
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <LocalFrame render={(frame) => <BonusRound theme={theme} frame={frame} dur={durSec} level={seg.level.id} bonus={seg.bonus} phases={phases} />} />
            </Sequence>
          );
        }
        if (seg.kind === 'rules') {
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <LocalFrame
                render={(frame) => (
                  <RulesSheet
                    theme={theme}
                    frame={frame}
                    dur={durSec}
                    level={firstLevel}
                    heading="How to Play"
                    rows={[
                      {icon: 'rule', label: 'Clues', value: 'Combine the emoji or picture tiles'},
                      {icon: 'timer', label: 'Timer', value: 'Call out the answer before the bar fills'},
                      {icon: 'points', label: 'Score', value: 'Track your score across every level'},
                    ]}
                  />
                )}
              />
            </Sequence>
          );
        }
        if (seg.kind === 'levelCard') {
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <LocalFrame
                render={(frame) => (
                  <LevelCard
                    theme={theme}
                    frame={frame}
                    dur={durSec}
                    level={seg.level.id}
                    badge={String(seg.level.index + 1)}
                    title={seg.level.name}
                    variant="ad"
                    levelCount={episode.levels.length}
                    subtitle={(() => { const n = episode.questions.filter((q) => q.level === seg.level.id).length; return `${n} ${n === 1 ? 'word' : 'words'} · ${seg.level.timerSec} s timer`; })()}
                  />
                )}
              />
            </Sequence>
          );
        }
        if (seg.kind === 'question') {
          const localPhases = {
            intro: {from: seg.phases.intro.from - seg.from, to: seg.phases.intro.to - seg.from},
            read: {from: seg.phases.read.from - seg.from, to: seg.phases.read.to - seg.from},
            timer: {from: seg.phases.timer.from - seg.from, to: seg.phases.timer.to - seg.from},
            reveal: {from: seg.phases.reveal.from - seg.from, to: seg.phases.reveal.to - seg.from},
            ...(seg.phases.dyk
              ? {dyk: {from: seg.phases.dyk.from - seg.from, to: seg.phases.dyk.to - seg.from}}
              : {}),
            hold: {from: seg.phases.hold.from - seg.from, to: seg.phases.hold.to - seg.from},
          };
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <EmojiClueScene
                theme={theme}
                question={seg.question}
                phases={localPhases}
                totalQuestions={episode.questions.length}
              />
            </Sequence>
          );
        }
        if (seg.kind === 'scoreCard') {
          const played = episode.questions.filter((q) => {
            const qLvl = episode.levels.find((l) => l.id === q.level);
            return (qLvl?.index ?? 0) <= seg.level.index;
          }).length;
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <LocalFrame
                render={(frame) => (
                  <ScoreCard
                    theme={theme}
                    frame={frame}
                    dur={durSec}
                    level={seg.level.id}
                    heading={`${seg.level.name} Complete`}
                    played={played}
                    total={episode.questions.length}
                    levels={episode.levels.slice(0, seg.level.index + 1).map((l) => {
                      const count = episode.questions.filter((q) => q.level === l.id).length;
                      return {level: l.id, label: l.name, done: count, total: count};
                    })}
                  />
                )}
              />
            </Sequence>
          );
        }
        if (seg.kind === 'scoreboard') {
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <LocalFrame
                render={(frame) => (
                  <Scoreboard
                    theme={theme}
                    frame={frame}
                    dur={durSec}
                    level={firstLevel}
                    heading={copy?.scoreboard?.heading ?? 'Final Rank'}
                    ranks={copy?.scoreboard?.ranks ?? DEFAULT_RANKS(episode.questions.length)}
                  />
                )}
              />
            </Sequence>
          );
        }
        if (seg.kind === 'outro') {
          return (
            <Sequence key={idx} from={seg.from} durationInFrames={duration}>
              <LocalFrame
                render={(frame) => (
                  <EndScreen
                    theme={theme}
                    frame={frame}
                    dur={durSec}
                    level={firstLevel}
                    variant="headline"
                    slots={false}
                    eyebrow={copy?.outro?.eyebrow}
                    headline={copy?.outro?.headline ?? episode.title}
                    lines={(copy?.outro?.lines ?? [{text: 'Thanks for playing! Drop your score below.'}]).map((ln, i) => ({text: ln.text, at: ln.at ?? 0.4 + i * 1.2, ...(ln.icon && {icon: ln.icon})}))}
                  />
                )}
              />
            </Sequence>
          );
        }
        return null;
      })}
    </AbsoluteFill>
  );
};
