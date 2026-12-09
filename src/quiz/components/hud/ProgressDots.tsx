import React from 'react';
import {ref, textStyle, type QuizTheme} from '../../theme';
import {dotGroups} from './scoreMath';

export interface ProgressDotsProps {
  theme: QuizTheme;
  /** 0-based index of the current round. */
  index: number;
  total: number;
  /** Colour of round i (from the episode's levels). */
  colorOf: (index: number) => string;
  /** Centre-x and centre-y of the row, reference units. */
  at: {x: number; y: number};
  /** Row width, reference units. */
  size: number;
  /** From this many dots up the row is grouped by colour and gets a counter. */
  groupFrom?: number;
}

const GROUP_GAP = 30;
const COUNTER_GAP = 28;
const COUNTER_CHAR_W = 0.62;

/** One dot per round: future dots dim, the current dot is larger, finished dots are filled. Large totals group by colour with a counter. */
export const ProgressDots: React.FC<ProgressDotsProps> = ({theme, index, total, colorOf, at, size, groupFrom = 20}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const {color} = theme.quiz;
  const W = r(size);
  const grouped = total >= groupFrom;
  const dot = (i: number, d: number) => (
    <div style={{width: d, height: d, borderRadius: '50%', background: i <= index ? colorOf(i) : color.fillStrong, opacity: i <= index ? 1 : 0.6, transform: i === index ? 'scale(1.35)' : undefined}} />
  );
  if (!grouped) {
    const pitch = W / Math.max(1, total);
    const d = pitch * 0.42;
    return (
      <div style={{position: 'absolute', left: r(at.x) - W / 2, top: r(at.y) - d * 1.6, width: W, height: d * 3.2, display: 'flex', alignItems: 'center'}}>
        {Array.from({length: total}, (_, i) => (
          <div key={i} style={{width: pitch, display: 'flex', justifyContent: 'center'}}>{dot(i, d)}</div>
        ))}
      </div>
    );
  }
  const groups = dotGroups(total, colorOf);
  const font = 18;
  const counterW = r(font) * COUNTER_CHAR_W * `${total} / ${total}`.length;
  const gap = r(GROUP_GAP);
  const pitch = (W - counterW - r(COUNTER_GAP) - gap * Math.max(0, groups.length - 1)) / Math.max(1, total);
  const d = pitch * 0.6;
  const rowH = Math.max(d * 3.2, r(font) * 1.6);
  const shown = Math.max(0, Math.min(total, index + 1));
  return (
    <div style={{position: 'absolute', left: r(at.x) - W / 2, top: r(at.y) - rowH / 2, width: W, height: rowH, display: 'flex', alignItems: 'center'}}>
      <div style={{flex: 1, display: 'flex', alignItems: 'center'}}>
        {groups.map((g, gi) => (
          <div key={g.start} style={{display: 'flex', alignItems: 'center', marginLeft: gi ? gap : 0}}>
            {Array.from({length: g.length}, (_, k) => (
              <div key={k} style={{width: pitch, display: 'flex', justifyContent: 'center'}}>{dot(g.start + k, d)}</div>
            ))}
          </div>
        ))}
      </div>
      <div style={{...textStyle(theme, 'counter', {color: color.text.secondary, scale: font / 32}), width: counterW, marginLeft: r(COUNTER_GAP), textAlign: 'right', whiteSpace: 'nowrap'}}>
        <span style={{color: color.text.primary}}>{shown}</span> / {total}
      </div>
    </div>
  );
};
