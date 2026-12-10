import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SPRING, iosEase, iosSpring} from '../../../kit/motion';
import type {Question, QuestionPhases} from '../../engine';
import {CameraRig, FAR_SNOW, NEAR_SNOW, SnowField, SparkleBurst, StringLights} from '../../components/fx';
import {DidYouKnowCard, QuestionChip, ScoreHud} from '../../components/hud';
import {DEFAULT_URGENT_SEC, GLASS_TILE, TimerPill, UrgentEdge, revealBeats} from '../../components/question';
import {SfxTrack, type SfxEvent} from '../../sound/SfxTrack';
import {IosBackground, glassPanel, levelStyle, mixHex, ref, textStyle, type QuizTheme} from '../../theme';
import {PICTURE_REVEAL, PictureReveal} from './PictureReveal';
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
/** 0..1 iOS ease over `dur` seconds from `start`. */
const win = (t: number, start: number, dur: number): number => iosEase(clamp01((t - start) / dur));

/**
 * Seconds on the scene clock. The scene is the question appearing (chip, tiles, timer), the thinking time, and the
 * Christmas reveal (the clues join, gold light, sparkles, lights run along the top). Reveal beats come from the timer.
 */
export const EMOJI_CLUE_TIMING = {
  enterAtSec: 0.15,
  captionFadeSec: 10 / 30,
  timerEnterSec: 0.55,
  chipAtSec: 0.05,
  captionAtSec: 0.1,
  tileStepSec: 0.24,
  /** The reveal sting starts this long after the clues join, with the sparkles. */
  stingAfterJoinSec: 0.12,
} as const;

/** Layout on the 1280 x 720 reference frame. */
const STAGE = {tileCy: 345, pillCy: 568, picturePillCy: 650, joinGap: 20} as const;

/** Enlarges the interface so it stays readable when the 16:9 video is watched on a phone held upright. */
const PHONE = {hud: 1.45, score: 1.15, pill: 1.4, caption: 1.4} as const;

const CaptionStar: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flexShrink: 0}}>
    <path
      d="M12 1 C12.9 7.2 16.8 11.1 23 12 C16.8 12.9 12.9 16.8 12 23 C11.1 16.8 7.2 12.9 1 12 C7.2 11.1 11.1 7.2 12 1 Z"
      fill={color}
    />
  </svg>
);

/** Green to gold to red across the timer's segments (the bar fills from left to right). */
const segmentColors = (theme: QuizTheme, count: number, accent: string): string[] => {
  const {gold, red} = theme.quiz.color;
  return Array.from({length: count}, (_, i) => {
    const k = count === 1 ? 0 : i / (count - 1);
    return k < 0.5 ? mixHex(accent, gold, k * 2) : mixHex(gold, red, (k - 0.5) * 2);
  });
};

const EmojiTileCard: React.FC<{
  theme: QuizTheme;
  tile: EmojiClueTile;
  size: number;
  tone: string;
  /** 0..1 enter spring (it may overshoot a little). */
  enter: number;
  /** -1 leans left as it arrives, 1 leans right. */
  dir: number;
  /** Gentle bob, reference units. */
  bob: number;
  lift: number;
  pulseScale: number;
}> = ({theme, tile, size, tone, enter, dir, bob, lift, pulseScale}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const s = px(size);
  const scale = (0.82 + 0.18 * enter) * pulseScale;
  const rotate = (1 - enter) * dir * 7;
  const dy = (1 - enter) * px(46) + px(bob) + lift;
  const blur = Math.max(0, 1 - enter * 1.15) * px(9);

  return (
    <div
      style={{
        position: 'relative',
        width: s,
        height: s,
        transform: `translateY(${dy}px) rotate(${rotate}deg) scale(${scale})`,
        opacity: clamp01(enter * 1.5),
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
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
        <span style={{fontSize: px(tile.label ? 128 : 156), lineHeight: 1, userSelect: 'none'}}>{tile.emoji ?? '❓'}</span>
        {tile.label ? (
          <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.text.secondary, letterSpacing: px(1.5), textTransform: 'uppercase'}}>{tile.label}</span>
        ) : null}
      </div>
    </div>
  );
};

export const EmojiClueScene: React.FC<EmojiClueSceneProps> = ({theme, question, phases, totalQuestions, t: tProp}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = tProp ?? frame / fps;
  const px = (n: number) => ref(theme.canvas, n);
  const T = EMOJI_CLUE_TIMING;

  const data = parseEmojiClueData(question);
  const lvl = levelStyle(theme, question.level);
  const accent = lvl.accent;
  const {gold} = theme.quiz.color;

  const revealStart = phases.reveal.from / fps;
  const timerStart = phases.timer.from / fps;
  const timerEnd = phases.timer.to / fps;
  const timerSec = Math.max(0.5, timerEnd - timerStart);
  const dykStart = phases.dyk ? phases.dyk.from / fps : Number.POSITIVE_INFINITY;
  const dykDur = phases.dyk ? (phases.dyk.to - phases.dyk.from) / fps : 0;

  const beats = revealBeats(revealStart, data.pauseSec);
  const joinAt = beats.glide;
  const hasAllImages = data.tiles.every((tile) => Boolean(tile.src));
  /* pictures: the light and sound hit when the clues have merged, and the word waits for the answer card */
  const hitAt = hasAllImages ? joinAt + PICTURE_REVEAL.flashAt : joinAt;
  const morphDelay = hasAllImages ? PICTURE_REVEAL.morphDelaySec : 0;
  const morph = {from: beats.morph.from + morphDelay, to: beats.morph.to + morphDelay};
  const pillCy = hasAllImages ? STAGE.picturePillCy : STAGE.pillCy;
  /* the large answer card takes the whole frame, so the chip and score step out of its way */
  const hudOpacity = hasAllImages ? 1 - clamp01((t - hitAt) / 0.25) : 1;
  const burstY = hasAllImages ? PICTURE_REVEAL.card.cy : STAGE.tileCy;

  const captionIn = iosSpring(t - T.captionAtSec, SPRING.SMOOTH);
  const captionOut = 1 - clamp01((t - revealStart) / T.captionFadeSec);
  const captionOpacity = clamp01(captionIn * captionOut);

  const tileCount = data.tiles.length;
  const tileSize = tileCount <= 2 ? 300 : tileCount === 3 ? 240 : 200;
  const gap = tileCount <= 2 ? 56 : 36;

  /* reveal: the clues slide together, light flashes at the seam, gold takes over the tiles */
  const join = clamp01(iosSpring(t - joinAt, SPRING.SMOOTH, {bounce: 0.1}));
  const gapNow = gap - (gap - STAGE.joinGap) * join;
  const lift = -join * px(18);
  const goldK = win(t, joinAt + 0.04, 0.5);
  const seamK = clamp01((t - (joinAt + 0.08)) / 0.7);
  const seam = Math.pow(Math.sin(Math.PI * seamK), 2);
  const pulseT = t >= beats.pulse ? clamp01((t - beats.pulse) / GLASS_TILE.pulseSec) : 0;
  const pulseScale = pulseT > 0 && pulseT < 1 ? 1 + Math.sin(pulseT * Math.PI) * 0.05 : 1;

  const defaultTones = [accent, theme.quiz.color.green, gold];
  const barColors = segmentColors(theme, data.segments, accent);

  const pillIn = iosSpring(t - T.timerEnterSec, SPRING.SNAPPY, {bounce: 0.1});
  const shine = {progress: clamp01((t - (morph.from + 0.18)) / 0.9), color: gold};
  const glow = {color: gold, amount: win(t, morph.from + 0.1, 0.5)};

  const urgentFrom = Math.max(timerStart, timerEnd - DEFAULT_URGENT_SEC);
  const cam = {t, urgentFrom, urgentTo: timerEnd, releaseAt: joinAt, punchAt: hitAt + 0.05};

  /*
   * A quiet mix in one key (E major): two glass notes as the clues land (B and E above), no ticking, three soft low
   * thumps in the last seconds, then one clean note when the clues join and a faint glass shimmer as the word appears.
   */
  const sounds: SfxEvent[] = [
    {sfx: 'swish', at: 0, volume: 0.18},
    {sfx: 'tile', at: T.enterAtSec, volume: 0.32},
    {sfx: 'tile', at: T.enterAtSec + T.tileStepSec, volume: 0.32, rate: 1.335},
    ...[3, 2, 1].map((back): SfxEvent => ({sfx: 'thump', at: timerEnd - back, volume: 0.4, rate: 1.042})),
    ...(hasAllImages ? [{sfx: 'swish', at: joinAt + PICTURE_REVEAL.mergeFrom, volume: 0.2} as SfxEvent] : []),
    {sfx: 'reveal-soft', at: hitAt + T.stingAfterJoinSec, volume: 0.34},
    {sfx: 'shimmer', at: morph.from + 0.2, volume: 0.22},
  ];

  return (
    <AbsoluteFill>
      {/* far layer: backdrop and faint snow move least (parallax) */}
      <CameraRig theme={theme} depth={0.3} overscan={0.05} {...cam}>
        <IosBackground theme={theme} accent={accent} background={lvl.background} frame={frame} />
        <SnowField theme={theme} t={t} layers={FAR_SNOW} seed={11} />
      </CameraRig>

      <CameraRig theme={theme} depth={0.6} overscan={0.02} {...cam}>
        <StringLights theme={theme} t={t} enterAt={0.1} sweepAt={hitAt + 0.1} />
      </CameraRig>

      {/* the scene: caption, clues, timer, reveal light */}
      <CameraRig theme={theme} depth={1} {...cam}>
        <div
          style={{
            position: 'absolute',
            top: px(130),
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
          {data.featured ? <CaptionStar size={px(26)} color={gold} /> : null}
          <span style={{...textStyle(theme, 'label', {scale: PHONE.caption}), color: theme.quiz.color.text.primary, letterSpacing: px(3), textTransform: 'uppercase', textAlign: 'center'}}>{data.caption}</span>
          {data.featured ? <CaptionStar size={px(26)} color={gold} /> : null}
        </div>

        {hasAllImages ? (
          <PictureReveal
            theme={theme}
            t={t}
            joinAt={joinAt}
            srcs={data.tiles.map((tile) => tile.src!)}
            tones={data.tiles.map((tile, i) => tile.tone ?? defaultTones[i % defaultTones.length])}
            answerSrc={data.answerSrc}
            enterAt={T.enterAtSec}
            stepSec={T.tileStepSec}
          />
        ) : (
          <>
            {/* light that flashes at the seam where the clues join */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: px(STAGE.tileCy),
                width: px(520),
                height: px(420),
                marginLeft: -px(260),
                marginTop: -px(210),
                opacity: seam,
                background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${mixHex('#FFFFFF', gold, 0.35)}CC 0%, ${gold}44 38%, transparent 72%)`,
                pointerEvents: 'none',
              }}
            />
            <div style={{position: 'absolute', left: 0, right: 0, top: px(STAGE.tileCy - tileSize / 2), height: px(tileSize), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: px(gapNow)}}>
              {data.tiles.map((tile, i) => {
                const enter = iosSpring(t - (T.enterAtSec + i * T.tileStepSec), SPRING.SNAPPY, {bounce: 0.18});
                const tone = mixHex(tile.tone ?? defaultTones[i % defaultTones.length], gold, goldK);
                return (
                  <EmojiTileCard
                    key={i}
                    theme={theme}
                    tile={tile}
                    size={tileSize}
                    tone={tone}
                    enter={enter}
                    dir={i % 2 === 0 ? -1 : 1}
                    bob={Math.sin(t * 1.1 + i * 1.7) * 3 * clamp01(enter)}
                    lift={lift}
                    pulseScale={pulseScale}
                  />
                );
              })}
            </div>
          </>
        )}

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: px(pillCy - 44),
            height: px(88),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: clamp01(pillIn * 1.4),
            transform: `translateY(${(1 - pillIn) * px(24)}px) scale(${(0.94 + 0.06 * pillIn) * PHONE.pill})`,
          }}
        >
          <TimerPill
            theme={theme}
            t={t}
            start={timerStart}
            duration={timerSec}
            segments={data.segments}
            accent={accent}
            title={question.answer}
            morphAt={morph.from}
            colors={barColors}
            shine={shine}
            glow={glow}
          />
          {data.subtitle && t >= morph.to ? (
            <div style={{position: 'absolute', top: px(80), ...textStyle(theme, 'caption'), color: theme.quiz.color.text.secondary, opacity: clamp01((t - morph.to) / 0.3)}}>{data.subtitle}</div>
          ) : null}
        </div>

        <SparkleBurst theme={theme} t={t} at={hitAt + T.stingAfterJoinSec} origin={{x: 640, y: burstY}} count={30} seed={7} reach={hasAllImages ? [340, 560] : [110, 330]} />
        <SparkleBurst theme={theme} t={t} at={morph.from + 0.22} origin={{x: 640, y: pillCy}} count={18} seed={19} reach={[80, 220]} lifeSec={1.1} />
      </CameraRig>

      {/* a few big flakes in front of the scene */}
      <CameraRig theme={theme} depth={1.35} {...cam}>
        <SnowField theme={theme} t={t} layers={NEAR_SNOW} seed={29} wind={9} />
      </CameraRig>

      {/* HUD stays put: the camera moves the world, not the interface */}
      <AbsoluteFill style={hudOpacity < 1 ? {opacity: hudOpacity} : undefined}>
        <QuestionChip theme={theme} frame={frame} number={question.number} total={totalQuestions} levelName={lvl.id.charAt(0).toUpperCase() + lvl.id.slice(1)} stars={lvl.index + 1} at={T.chipAtSec} scale={PHONE.hud} />
        <ScoreHud theme={theme} frame={frame} score={question.number - 1} total={totalQuestions} scale={PHONE.score} />
      </AbsoluteFill>
      <UrgentEdge theme={theme} t={t} start={timerStart} duration={timerSec} peak={0.35} />

      {question.didYouKnow && dykDur > 0 ? (
        <DidYouKnowCard theme={theme} frame={frame} text={question.didYouKnow} at={dykStart} dur={dykDur} outSec={0.35} accent={accent} left={140} top={hasAllImages ? 420 : 590} width={1000} label="Did you know" />
      ) : null}

      <SfxTrack events={sounds} fps={fps} />
    </AbsoluteFill>
  );
};
