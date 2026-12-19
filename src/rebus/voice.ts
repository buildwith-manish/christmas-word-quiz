import type {VoiceCue} from '../quiz/engine';
import {BONUS_CARD_SEC, CLOCKS} from './bonus/clock';
import {Q, type LevelDef, type Segment} from './timeline';
import {VOICE_SEC} from './voiceClips';

/** Clip ids follow docs/rebus-voiceover.csv; the file is public/voiceover/<id>.mp3 (played by quiz/sound/VoiceTrack). */
const LEVEL_CLIP: Record<LevelDef['key'], string> = {medium: 'l1_intro', hard: 'l2_intro', veryHard: 'l3_intro'};
const pad = (n: number) => String(n).padStart(2, '0');
/** Silence kept between two clips when one has to wait for the previous to finish. */
const GAP_SEC = 0.1;

/** Where each clip wants to start, in seconds from the start of its segment. */
const wanted = (s: Segment): {id: string; at: number}[] => {
  switch (s.kind) {
    case 'intro':
      return [{id: 'hook', at: 0.3}];
    case 'level':
      return [{id: LEVEL_CLIP[s.level.key], at: 0.3}];
    case 'question':
      return [
        {id: `q${pad(s.q.id)}_read`, at: 0.3},
        {id: `q${pad(s.q.id)}_reveal`, at: Q.reveal + 0.05},
      ];
    case 'bonus':
      return [
        {id: `b${s.bonus.id}_intro`, at: 0.2},
        {id: `b${s.bonus.id}_reveal`, at: BONUS_CARD_SEC + CLOCKS[s.bonus.type].reveal + 0.05},
      ];
    case 'outro':
      return [
        {id: 'scoreboard', at: 0.3},
        {id: 'outro', at: 0.3},
      ];
  }
};

/**
 * Voice cues for a timeline, in absolute frames. A clip never starts before the previous one has ended (plus GAP_SEC),
 * so a long clip (Level 3 card, the Rapid Fire answers) pushes the next one back instead of talking over it.
 */
export const buildVoiceCues = (segments: readonly Segment[], fps: number): VoiceCue[] => {
  const cues: VoiceCue[] = [];
  let free = 0;
  segments.forEach((s, segment) => {
    for (const w of wanted(s)) {
      const sec = VOICE_SEC[w.id];
      if (sec === undefined) throw new Error(`No voice clip "${w.id}" in VOICE_SEC`);
      const start = Math.max(s.from + w.at, free);
      const from = Math.round(start * fps);
      const to = from + Math.ceil(sec * fps) + 1;
      cues.push({id: w.id, sec, from, to, slot: w.id, segment});
      free = to / fps + GAP_SEC;
    }
  });
  return cues;
};
