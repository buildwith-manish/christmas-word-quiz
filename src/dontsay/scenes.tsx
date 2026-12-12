import React from 'react';
import {clamp01} from '../quiz/components/fx/rand';
import {episode, levels, lineSec, type Scene} from './timeline';
import {Box, Chip, enterStyle, GOLD, glass, GREEN, Hearts, Ink, Lock, pop, RED, Ring} from './ui';

type Of<K extends Scene['kind']> = Extract<Scene, {kind: K}>;
const fit = (s: string, big: number, mid: number, small: number, a: number, b: number) => (s.length <= a ? big : s.length <= b ? mid : small);

/** Words appear one by one over the read-out. */
const Words: React.FC<{text: string; t: number; at: number}> = ({text, t, at}) => (
  <span>
    {text.split(' ').map((w, i) => (
      <span key={i} style={{display: 'inline-block', marginRight: '0.26em', ...enterStyle(t, at + i * 0.09, 12)}}>
        {w}
      </span>
    ))}
  </span>
);

const TopBar: React.FC<{t: number; level: number; count: string}> = ({t, level, count}) => (
  <>
    <Box x={56} y={50} w={150} h={48} style={{...glass(24)}}>
      <Hearts t={t} at={0.1} size={28} />
    </Box>
    <Box x={440} y={50} w={400} h={48} style={{...glass(24), fontSize: 23, fontWeight: 700}}>
      <span style={{color: levels[level].accent, marginRight: 10}}>Level {level + 1}</span> {levels[level].name}
    </Box>
    <Box x={222} y={50} w={150} h={48} style={{...glass(24), fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>{count}</Box>
  </>
);

const PromptCard: React.FC<{t: number; text: string; at: number}> = ({t, text, at}) => (
  <Box x={140} y={116} w={1000} h={172} style={{...glass(36), ...enterStyle(t, 0.05), padding: '0 48px', fontSize: fit(text, 54, 46, 40, 30, 46), fontWeight: 800, lineHeight: 1.15}}>
    <div>
      <Words text={text} t={t} at={at} />
    </div>
  </Box>
);

const Rules: React.FC<{t: number; at: number; rule?: string; banned?: string[]}> = ({t, at, rule, banned}) => (
  <Box x={40} y={302} w={1200} h={48} style={{gap: 12}}>
    {banned && <div style={{...enterStyle(t, at), fontSize: 22, fontWeight: 800, color: RED}}>BANNED</div>}
    {(banned ?? (rule ? [rule] : [])).map((b, i) => (
      <Chip key={b} text={b} tint="255,69,58" style={enterStyle(t, at + i * 0.12)} />
    ))}
  </Box>
);

const CARD = {x: 340, y: 370, w: 600, h: 200};

const Locked: React.FC<{left: number; total: number; counting: boolean}> = ({left, total, counting}) => (
  <>
    {counting ? <div style={{fontSize: 80, fontWeight: 800, lineHeight: 1, color: left <= 1 ? RED : GOLD}}>{Math.max(1, Math.ceil(Math.min(left, total)))}</div> : <Lock size={66} />}
    <div style={{fontSize: 21, fontWeight: 700, letterSpacing: 5, opacity: 0.75}}>MY ANSWER</div>
  </>
);

const Answer: React.FC<{t: number; at: number; text: string; size?: number}> = ({t, at, text, size}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 32, background: 'linear-gradient(180deg, #FFF8E7, #FFE9B0)', color: '#12261C', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 18px', fontSize: size ?? fit(text, 70, 54, 46, 12, 20), fontWeight: 800, lineHeight: 1.1, opacity: clamp01(pop(t, at) * 1.6), transform: `scale(${0.7 + 0.3 * pop(t, at, 0.5, 0.28)})`, boxShadow: '0 22px 54px rgba(255,214,10,0.28)'}}>{text}</div>
);

export const RoundScene: React.FC<{s: Of<'round'>; t: number}> = ({s, t}) => {
  const {round} = s;
  const timerAt = s.timerAt!;
  const revealAt = s.revealAt!;
  const total = s.timerSec!;
  const revealed = t >= revealAt;
  const k = clamp01((t - revealAt) / 0.35);
  const ruleAt = s.lines.find((l) => l.id.endsWith('_rule'))?.at ?? 0.5;
  const banner = pop(t, revealAt + 0.45, 0.55, 0.12);
  return (
    <>
      <TopBar t={t} level={s.level} count={`${round.n} / 45`} />
      <PromptCard t={t} text={round.prompt} at={0.3} />
      <Rules t={t} at={ruleAt} rule={round.rule} banned={round.banned} />
      {!revealed && <Ring {...CARD} left={t < timerAt ? total : revealAt - t} total={total} />}
      <Box {...CARD} style={enterStyle(t, 0.2)}>
        {revealed && <Answer t={t} at={revealAt + 0.08} text={round.answer} />}
        {k < 1 && (
          <div style={{position: 'absolute', inset: 0, opacity: 1 - k, filter: `blur(${k * 18}px)`, transform: `scale(${1 + k * 0.12})`}}>
            <Ink t={t}>
              <Locked left={revealAt - t} total={total} counting={t >= timerAt && !revealed} />
            </Ink>
          </div>
        )}
      </Box>
      {revealed && (
        <Box x={140} y={594} w={1000} h={48} style={{...enterStyle(t, revealAt + 0.5), fontSize: 30, fontWeight: 600, color: '#FFE9B0'}}>{round.quip}</Box>
      )}
      {s.checkIn && t >= revealAt + lineSec(s.lines[s.lines.length - 2]) && (
        <Box x={390} y={650} w={500} h={46} style={{...glass(23, '255,214,10'), ...enterStyle(t, s.lines[s.lines.length - 1].at), fontSize: 23, fontWeight: 700}}>{s.checkIn}</Box>
      )}
      {revealed && (
        <Box x={360} y={40} w={560} h={68} style={{borderRadius: 26, background: 'rgba(245,247,250,0.96)', color: '#111', justifyContent: 'flex-start', gap: 16, padding: '0 20px', transform: `translateY(${(banner - 1) * 130}px)`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>
          <Hearts t={t} at={revealAt + 0.45} size={20} />
          <span style={{fontSize: 27, fontWeight: 700}}>{episode.resultLines[(round.n - 1) % episode.resultLines.length]}</span>
        </Box>
      )}
    </>
  );
};

const Wave: React.FC<{t: number}> = ({t}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 7, height: 70}}>
    {Array.from({length: 17}, (_, i) => (
      <div key={i} style={{width: 9, borderRadius: 5, background: GOLD, height: 14 + 52 * Math.abs(Math.sin(t * 6 + i * 0.8) * Math.sin((Math.PI * (i + 1)) / 18))}} />
    ))}
  </div>
);

export const BonusScene: React.FC<{s: Of<'bonus'>; t: number}> = ({s, t}) => {
  const b = s.bonus;
  const timerAt = s.timerAt!;
  const revealAt = s.revealAt!;
  const revealed = t >= revealAt;
  const left = t < timerAt ? b.timerSec : revealAt - t;
  const counting = t >= timerAt && !revealed;
  const flip = b.type === 'opposite-day' ? pop(t, revealAt, 0.7, 0.1) * 180 : 0;
  return (
    <>
      <TopBar t={t} level={s.level} count="BONUS" />
      <Box x={490} y={108} w={300} h={40} style={{...glass(20, '255,214,10'), ...enterStyle(t, 0), fontSize: 20, fontWeight: 800, letterSpacing: 3, color: GOLD}}>{b.title.toUpperCase()}</Box>
      <Box x={140} y={164} w={1000} h={150} style={{...glass(36), ...enterStyle(t, 0.1), padding: '0 48px', fontSize: fit(b.prompt, 52, 44, 38, 30, 46), fontWeight: 800}}>
        <div>
          <Words text={b.prompt} t={t} at={0.35} />
        </div>
      </Box>
      {b.type === 'triple-lock' ? (
        <>
          {!revealed && <Box x={340} y={546} w={600} h={40} style={{fontSize: 34, fontWeight: 800, color: left <= 1 ? RED : GOLD}}>{counting ? Math.ceil(left) : ''}</Box>}
          {b.answers.map((a, i) => (
            <Box key={a} x={215 + i * 290} y={350} w={270} h={180} style={enterStyle(t, 0.3 + i * 0.15)}>
              {revealed && t >= revealAt + i * 0.55 ? <Answer t={t} at={revealAt + i * 0.55} text={a} size={34} /> : (
                <Ink t={t + i}>
                  <Lock size={64} />
                </Ink>
              )}
            </Box>
          ))}
        </>
      ) : (
        <>
          {!revealed && <Ring {...CARD} left={left} total={b.timerSec} />}
          <Box {...CARD} style={{...enterStyle(t, 0.2), perspective: 1200}}>
            <div style={{position: 'absolute', inset: 0, transform: flip ? `rotateY(${flip > 90 ? flip - 180 : flip}deg)` : undefined}}>
              {(flip ? flip > 90 : revealed) ? <Answer t={t} at={flip ? revealAt : revealAt + 0.08} text={b.answers[0]} /> : (
                <Ink t={t} mirrored={b.type === 'mind-reader'}>
                  {b.type === 'chain-reaction' ? <div style={{fontSize: 150, fontWeight: 800, lineHeight: 1, color: GOLD}}>S</div> : b.type === 'voice-only' ? <Wave t={t} /> : <Locked left={left} total={b.timerSec} counting={counting} />}
                </Ink>
              )}
            </div>
          </Box>
        </>
      )}
      <Box x={440} y={606} w={400} h={54} style={{...enterStyle(t, revealed ? revealAt + 0.6 : 0.5), borderRadius: 27, background: GOLD, color: '#1A1400', fontSize: 25, fontWeight: 800}}>
        {b.score === 'same' ? 'Same as me = 1 point' : 'Different = 1 point'}
      </Box>
    </>
  );
};

export const TeaserScene: React.FC<{s: Of<'teaser'>; t: number}> = ({s, t}) => {
  const left = s.timerSec! - Math.max(0, t - s.timerAt!);
  const [prompt, banned, outro] = s.lines;
  return (
    <>
      <TopBar t={t} level={s.level} count="PEEK" />
      <PromptCard t={t} text={s.round.prompt} at={prompt.at} />
      <Rules t={t} at={banned.at} banned={s.round.banned} />
      <Ring {...CARD} left={left} total={s.timerSec!} />
      <Box {...CARD}>
        <Ink t={t}>
          <Locked left={left} total={s.timerSec!} counting={t >= s.timerAt! && left > 0} />
        </Ink>
      </Box>
      {t >= outro.at && <Box x={240} y={600} w={800} h={60} style={{...glass(30), ...enterStyle(t, outro.at), fontSize: 30, fontWeight: 700}}>{outro.text}</Box>}
    </>
  );
};

export const HookScene: React.FC<{s: Of<'hook'>; t: number}> = ({s, t}) => {
  const line = [...s.lines].reverse().find((l) => t >= l.at) ?? s.lines[0];
  return (
    <>
      <Box x={90} y={90} w={1100} h={210} style={{flexDirection: 'column', fontSize: 74, fontWeight: 800, lineHeight: 1.1, ...enterStyle(t, 0)}}>
        <span style={{fontSize: 28, letterSpacing: 8, color: GOLD, marginBottom: 14}}>CHRISTMAS EDITION</span>
        Don’t Say The Same As Me
      </Box>
      <Box x={560} y={318} w={160} h={44}>
        <Hearts t={t} at={0.4} size={40} />
      </Box>
      <Box key={line.id} x={190} y={400} w={900} h={170} style={{...glass(40), ...enterStyle(t, line.at), padding: '0 44px', fontSize: 40, fontWeight: 700, lineHeight: 1.2}}>{line.text}</Box>
    </>
  );
};

export const LevelScene: React.FC<{s: Of<'level'>; t: number}> = ({s, t}) => {
  const level = levels[s.level];
  return (
    <Box x={240} y={150} w={800} h={420} style={{...glass(48), ...enterStyle(t, 0, 40), flexDirection: 'column', gap: 22}}>
      <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 8, color: level.accent}}>LEVEL {s.level + 1}</div>
      <div style={{fontSize: 78, fontWeight: 800}}>{level.name}</div>
      <Hearts t={t} at={0.5} size={64} />
      <div style={{fontSize: 28, fontWeight: 600, opacity: 0.85}}>{level.timerSec} second timer</div>
    </Box>
  );
};

/** Three concentric score rings beside the rank ladder. */
export const RanksScene: React.FC<{s: Of<'ranks'>; t: number}> = ({t}) => (
  <>
    <Box x={140} y={70} w={1000} h={70} style={{...enterStyle(t, 0), fontSize: 48, fontWeight: 800}}>Add up your points</Box>
    <svg width={400} height={400} style={{position: 'absolute', left: 110, top: 210}}>
      {[RED, GREEN, GOLD].map((c, i) => (
        <g key={c} transform="rotate(-90 200 200)" fill="none" strokeWidth={34}>
          <circle cx={200} cy={200} r={170 - i * 42} stroke={c} opacity={0.18} />
          <circle cx={200} cy={200} r={170 - i * 42} stroke={c} strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp01(pop(t, 0.3 + i * 0.25, 1.6, 0)) * (0.92 - i * 0.14)} 1`} />
        </g>
      ))}
      <text x={200} y={218} textAnchor="middle" fill="#fff" fontSize={52} fontWeight={800}>/50</text>
    </svg>
    {episode.ranks.map(([lo, hi, name], i) => (
      <Box key={String(name)} x={580} y={185 + i * 92} w={590} h={76} style={{...glass(26), ...enterStyle(t, 0.8 + i * 0.3), justifyContent: 'space-between', padding: '0 30px', fontSize: 30, fontWeight: 700}}>
        <span>{name}</span>
        <span style={{color: GOLD, fontVariantNumeric: 'tabular-nums'}}>
          {lo}–{hi}
        </span>
      </Box>
    ))}
  </>
);
