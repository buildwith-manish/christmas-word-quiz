import React from 'react';
import {SPRING, iosEase, iosSpring} from '../../kit/motion';
import {IosBackground, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../theme';
import {LevelAd} from './LevelAd';
import {clamp01, exitSpring, riseStyle, springIn, timeOf, type LevelRef} from './shared';

export type LevelCardProps = {
  theme: QuizTheme;
  frame: number;
  /** Length of the card, seconds. The close always ends exactly here. */
  dur: number;
  level: LevelRef;
  /** `launch`: an app icon zooms to fill the screen. `title`: text over the level backdrop. */
  variant?: 'launch' | 'title' | 'ad';
  /** `ad` only: how many levels the episode has (for the progress capsule). */
  levelCount?: number;
  title: string;
  subtitle?: string;
  /** Text inside the launching icon (the level number). */
  badge?: string;
  /** Home-screen grid for the launch variant. */
  grid?: {cols: number; rows: number; iconCol: number; iconRow: number};
};

const DEFAULT_GRID = {cols: 4, rows: 3, iconCol: 2, iconRow: 1};

/** Beats in seconds from the card start (for cues and voice). */
export const levelCardMarks = (dur: number) => ({gridIn: 0.3, press: 0.5, launch: 0.7, text: 1.0, subtitle: 1.15, exit: Math.max(0, dur - 0.5)});

/** The level card. Level name, subtitle and badge come from the episode; colour from the level's accent. */
export const LevelCard: React.FC<LevelCardProps> = ({theme, frame, dur, level, variant = 'launch', title, subtitle, badge, grid = DEFAULT_GRID, levelCount = 3}) => {
  if (variant === 'ad') return <LevelAd theme={theme} frame={frame} dur={dur} level={level} title={title} subtitle={subtitle} levelNumber={Number(badge) || 1} levelCount={levelCount} />;
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const m = levelCardMarks(dur);
  const launching = variant === 'launch';
  const gridP = iosEase(clamp01(t / m.gridIn));
  const pressP = t < m.press ? 0 : iosSpring(Math.min(t, m.launch) - m.press, SPRING.SNAPPY);
  const launchP = launching ? springIn(t, m.launch, SPRING.SMOOTH) : 1;
  const textT = launching ? m.text : 0.2;
  const tp = springIn(t, textT, SPRING.GENTLE);
  const sp = springIn(t, textT + 0.15, SPRING.GENTLE);
  const out = exitSpring(t, dur, 0.5);

  const cellW = L.content.w / grid.cols;
  const cellH = L.content.h / grid.rows;
  const iconSize = Math.min(cellW, cellH) * 0.62;
  const ix = L.content.left + grid.iconCol * cellW + (cellW - iconSize) / 2;
  const iy = L.content.top + grid.iconRow * cellH + (cellH - iconSize) / 2;
  const sq = 1 - 0.08 * pressP * (1 - launchP);
  const rect = {
    left: ix + (0 - ix) * launchP,
    top: iy + (0 - iy) * launchP,
    width: (iconSize + (L.frame.w - iconSize) * launchP) * sq,
    height: (iconSize + (L.frame.h - iconSize) * launchP) * sq,
    radius: radius.xl * (1 - launchP),
  };
  rect.left += ((iconSize + (L.frame.w - iconSize) * launchP) - rect.width) / 2;
  rect.top += ((iconSize + (L.frame.h - iconSize) * launchP) - rect.height) / 2;

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      {launching ? (
        <div style={{position: 'absolute', inset: 0, opacity: gridP * (1 - launchP) * (1 - out)}}>
          {Array.from({length: grid.rows}, (_, row) =>
            Array.from({length: grid.cols}, (_, col) =>
              col === grid.iconCol && row === grid.iconRow ? null : (
                <div
                  key={`${col}-${row}`}
                  style={{
                    position: 'absolute',
                    left: r(L.content.left + col * cellW + (cellW - iconSize) / 2), top: r(L.content.top + row * cellH + (cellH - iconSize) / 2),
                    width: r(iconSize), height: r(iconSize), borderRadius: r(radius.xl),
                    background: `rgba(255,255,255,${theme.quiz.glass.fill})`, border: `${r(1)}px solid ${color.hairline}`,
                  }}
                />
              ),
            ),
          )}
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        {launching ? (
          <div
            style={{
              position: 'absolute', left: r(rect.left), top: r(rect.top), width: r(rect.width), height: r(rect.height), borderRadius: r(rect.radius),
              background: `linear-gradient(160deg, ${lv.accent} 0%, color-mix(in srgb, ${lv.accent} 85%, transparent) 100%)`,
              opacity: gridP, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
            }}
          >
            {badge ? <span style={{...textStyle(theme, 'title', {color: color.onAccent}), opacity: 1 - clamp01(launchP * 3)}}>{badge}</span> : null}
          </div>
        ) : null}
        <div
          style={{
            position: 'absolute', left: r(L.safeX), right: r(L.safeX), top: 0, bottom: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: r(12), textAlign: 'center',
          }}
        >
          <div style={{...textStyle(theme, 'hero', {color: launching ? color.onAccent : color.text.primary}), ...riseStyle(tp, r(24))}}>{title}</div>
          {subtitle ? <div style={{...textStyle(theme, 'body', {color: launching ? color.onAccent : color.text.secondary, scale: 1.2}), ...riseStyle(sp, r(18)), opacity: 0.8 * clamp01(sp)}}>{subtitle}</div> : null}
        </div>
      </div>
    </div>
  );
};
