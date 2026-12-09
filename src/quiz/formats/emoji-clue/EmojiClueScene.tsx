import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SPRING, iosSpring} from '../../../kit/motion';
import type {Question, QuestionPhases} from '../../engine';
import {DidYouKnowCard, ScoreHud} from '../../components/hud';
import {ClueReveal, GLASS_TILE, TimerPill, revealBeats} from '../../components/question';
import {IosBackground, glassPanel, levelStyle, ref, textStyle, type QuizTheme} from '../../theme';
import {parseEmojiClueData, type EmojiClueTile} from './types';

export type EmojiClueSceneProps = {
  theme: QuizTheme;
  question: Question;
  /** Local frames for each phase (start at 0). */
  phases: QuestionPhases;
  /** Total questions in the episode (for HUD). */
  totalQuestions: number;
  /** Optional override for current time in seconds (for deterministic tests). */
  t?: number;
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const EMOJI_CLUE_TIMING = {
  enterAtSec: 2 / 30,
  captionFadeSec: 10 / 30,
  timerEnterSec: 12 / 30,
} as const;

const CaptionStar: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flexShrink: 0}}>
    <path
      d="M12 1 C12.9 7.2 16.8 11.1 23 12 C16.8 12.9 12.9 16.8 12 23 C11.1 16.8 7.2 12.9 1 12 C7.2 11.1 11.1 7.2 12 1 Z"
      fill={color}
    />
  </svg>
);

const EmojiTileCard: React.FC<{
  theme: QuizTheme;
  tile: EmojiClueTile;
  size: number;
  tone: string;
  enterProgress: number;
  pulseScale: number;
}> = ({theme, tile, size, tone, enterProgress, pulseScale}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const s = px(size);
  const scale = (0.86 + 0.14 * enterProgress) * pulseScale;
  const lift = (1 - enterProgress) * px(22);

  return (
    <div
      style={{
        position: 'relative',
        width: s,
        height: s,
        transform: `translateY(${lift}px) scale(${scale})`,
        opacity: clamp01(enterProgress * 1.4),
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -px(28),
          borderRadius: px(44),
          background: `radial-gradient(circle, ${tone}44 0%, transparent 70%)`,
          filter: `blur(${px(18)}px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          ...glassPanel(theme, 32, {accent: tone}),
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: px(12),
        }}
      >
        <span
          style={{
            fontSize: px(tile.label ? 128 : 156),
            lineHeight: 1,
            userSelect: 'none',
          }}
        >
          {tile.emoji ?? '❓'}
        </span>
        {tile.label ? (
          <span
            style={{
              ...textStyle(theme, 'caption'),
              color: theme.quiz.color.text.secondary,
              letterSpacing: px(1.5),
              textTransform: 'uppercase',
            }}
          >
            {tile.label}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export const EmojiClueScene: React.FC<EmojiClueSceneProps> = ({
  theme,
  question,
  phases,
  totalQuestions,
  t: tProp,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = tProp ?? frame / fps;
  const px = (n: number) => ref(theme.canvas, n);

  const data = parseEmojiClueData(question);
  const lvl = levelStyle(theme, question.level);
  const accent = lvl.accent;

  const revealStart = phases.reveal.from / fps;
  const timerStart = phases.timer.from / fps;
  const timerSec = Math.max(0.5, (phases.timer.to - phases.timer.from) / fps);
  const dykStart = phases.dyk ? phases.dyk.from / fps : Number.POSITIVE_INFINITY;
  const dykDur = phases.dyk ? (phases.dyk.to - phases.dyk.from) / fps : 0;

  const beats = revealBeats(revealStart, data.pauseSec);
  const captionIn = iosSpring(t - EMOJI_CLUE_TIMING.enterAtSec, SPRING.SMOOTH);
  const captionOut = 1 - clamp01((t - revealStart) / EMOJI_CLUE_TIMING.captionFadeSec);
  const captionOpacity = clamp01(captionIn * captionOut);

  const hasAllImages = data.tiles.every((tile) => Boolean(tile.src));
  const tileCount = data.tiles.length;
  const tileSize = tileCount <= 2 ? 300 : tileCount === 3 ? 240 : 200;
  const gap = tileCount <= 2 ? 56 : 36;
  const glideProgress = clamp01((t - beats.glide) / 0.45);
  const tilesLift = -glideProgress * px(26);

  const pulseT = t >= beats.pulse ? clamp01((t - beats.pulse) / GLASS_TILE.pulseSec) : 0;
  const pulseScale = pulseT > 0 && pulseT < 1 ? 1 + Math.sin(pulseT * Math.PI) * 0.05 : 1;

  const defaultTones = [accent, theme.quiz.color.green, theme.quiz.color.gold];

  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={accent} background={lvl.background} frame={frame} />

      <ScoreHud theme={theme} frame={frame} score={question.number - 1} total={totalQuestions} />

      {/* Wide-tracked caption above the tiles */}
      <div
        style={{
          position: 'absolute',
          top: px(108),
          left: px(80),
          right: px(80),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: px(10),
          opacity: captionOpacity,
          transform: `translateY(${(1 - captionIn) * px(14)}px)`,
        }}
      >
        {data.featured ? <CaptionStar size={px(18)} color={theme.quiz.color.gold} /> : null}
        <span
          style={{
            ...textStyle(theme, 'label'),
            color: theme.quiz.color.text.secondary,
            letterSpacing: px(3),
            textTransform: 'uppercase',
            textAlign: 'center',
          }}
        >
          {data.caption}
        </span>
        {data.featured ? <CaptionStar size={px(18)} color={theme.quiz.color.gold} /> : null}
      </div>

      {/* Main clue stage: either image ClueReveal or emoji glass tiles + TimerPill */}
      {hasAllImages ? (
        <ClueReveal
          theme={theme}
          tiles={data.tiles.map((tile, i) => ({
            src: tile.src!,
            tone: tile.tone ?? defaultTones[i % defaultTones.length],
          }))}
          title={question.answer}
          start={revealStart}
          timerSec={timerSec}
          segments={data.segments}
          accent={accent}
          pauseSec={data.pauseSec}
          t={t}
          enterAt={EMOJI_CLUE_TIMING.enterAtSec}
          tileSize={tileSize}
          gap={gap}
        />
      ) : (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: px(44),
            paddingTop: px(40),
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: px(gap),
              transform: `translateY(${tilesLift}px)`,
            }}
          >
            {data.tiles.map((tile, i) => {
              const enter = iosSpring(t - (EMOJI_CLUE_TIMING.enterAtSec + i * 0.12), SPRING.SNAPPY);
              return (
                <EmojiTileCard
                  key={i}
                  theme={theme}
                  tile={tile}
                  size={tileSize}
                  tone={tile.tone ?? defaultTones[i % defaultTones.length]}
                  enterProgress={enter}
                  pulseScale={pulseScale}
                />
              );
            })}
          </div>

          <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: px(12)}}>
            <TimerPill
              theme={theme}
              t={t}
              start={timerStart}
              duration={timerSec}
              segments={data.segments}
              accent={accent}
              title={question.answer}
              morphAt={beats.morph.from}
            />
            {data.subtitle && t >= beats.morph.to ? (
              <div
                style={{
                  ...textStyle(theme, 'caption'),
                  color: theme.quiz.color.text.secondary,
                  opacity: clamp01((t - beats.morph.to) / 0.3),
                }}
              >
                {data.subtitle}
              </div>
            ) : null}
          </div>
        </AbsoluteFill>
      )}

      {question.didYouKnow && dykDur > 0 ? (
        <DidYouKnowCard
          theme={theme}
          frame={frame}
          text={question.didYouKnow}
          at={dykStart}
          dur={dykDur}
          outSec={0.35}
          accent={accent}
          left={140}
          top={590}
          width={1000}
          label="Did you know"
        />
      ) : null}
    </AbsoluteFill>
  );
};
