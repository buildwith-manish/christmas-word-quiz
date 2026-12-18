import React from 'react';
import {DISPLAY, RB, UI} from './theme';
import {textSpring} from './motion';

/** The answer in gold, revealed letter by letter, blur to sharp. No overshoot. */
export const AnswerText: React.FC<{text: string; t: number; start: number; x: number; y: number; width: number; size: number; also?: string[]}> = ({text, t, start, x, y, width, size, also}) => {
  const fit = Math.min(size, (width * 0.9) / (Math.max(6, text.length) * 0.56));
  const chars = [...text];
  const subP = textSpring(t, start + chars.length * 0.045 + 0.1, 0.5);
  return (
    <div style={{position: 'absolute', left: x - width / 2, top: y - fit * 0.62, width, textAlign: 'center'}}>
      <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: fit, lineHeight: 1.1, whiteSpace: 'nowrap', letterSpacing: '0.01em'}}>
        {chars.map((c, i) => {
          const p = textSpring(t, start + i * 0.045, 0.45);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                whiteSpace: 'pre',
                opacity: p,
                transform: `translateY(${(1 - p) * 20}px) scale(${0.94 + 0.06 * p})`,
                color: RB.gold,
                backgroundImage: `linear-gradient(180deg, ${RB.goldPale} 0%, ${RB.gold} 48%, ${RB.goldDeep} 100%)`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: p < 0.995 ? `blur(${(1 - p) * 16}px) drop-shadow(0 4px 0 rgba(0,0,0,0.28))` : 'drop-shadow(0 4px 0 rgba(0,0,0,0.28))',
              }}
            >
              {c === ' ' ? '\u00A0' : c}
            </span>
          );
        })}
      </div>
      {also && also.length > 0 ? (
        <div style={{marginTop: 10, fontFamily: UI, fontWeight: 500, fontSize: Math.max(26, fit * 0.28), color: RB.cream, opacity: 0.85 * subP, transform: `translateY(${(1 - subP) * 8}px)`}}>
          Also accepted: {also.join(', ')}
        </div>
      ) : null}
    </div>
  );
};
