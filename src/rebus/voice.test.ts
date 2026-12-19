import fs from 'fs';
import {describe, expect, it} from 'vitest';
import {OUTRO_CTA_AT, Q, buildSegments} from './timeline';
import {CLOCKS, RAPID_WORD_AT} from './bonus/clock';
import {buildVoiceCues} from './voice';
import {VOICE_SEC} from './voiceClips';

const dir = `${process.cwd()}/public/voiceover`;

describe('rebus voiceover', () => {
  it('lets every clip finish inside the scene it belongs to', () => {
    const {segments} = buildSegments();
    for (const c of buildVoiceCues(segments, 60)) {
      const s = segments[c.segment];
      expect(c.to / 60, c.id).toBeLessThanOrEqual(s.from + s.dur + 1e-6);
    }
  });
  it('starts a round\'s clips only once the intro clip is done, before the play window opens', () => {
    const {segments} = buildSegments();
    const cues = buildVoiceCues(segments, 60);
    for (const s of segments) {
      if (s.kind !== 'bonus') continue;
      const intro = cues.find((c) => c.id === `b${s.bonus.id}_intro`)!;
      expect(intro.to / 60, intro.id).toBeLessThan(s.from + 2.2 + CLOCKS[s.bonus.type].playStart);
    }
  });
  it('speaks the Rapid Fire answers where RAPID_WORD_AT says', () => {
    expect(RAPID_WORD_AT).toHaveLength(5);
    expect(RAPID_WORD_AT[4] + 1).toBeLessThan(VOICE_SEC.b5_reveal);
  });
  it('says the sign-off after the scoreboard line', () => {
    const {segments} = buildSegments();
    const cues = buildVoiceCues(segments, 60);
    const out = segments.find((s) => s.kind === 'outro')!;
    expect(cues.find((c) => c.id === 'outro')!.from / 60).toBeCloseTo(out.from + OUTRO_CTA_AT, 1);
  });
  it('has one mp3 per clip, and nothing else, in public/voiceover', () => {
    const mp3 = fs.readdirSync(dir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
    expect(mp3).toEqual(Object.keys(VOICE_SEC).sort());
    expect(mp3).toHaveLength(106);
  });
  it('lines.csv lists the same ids', () => {
    const ids = fs.readFileSync(`${dir}/lines.csv`, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',')[0]);
    expect([...ids].sort()).toEqual(Object.keys(VOICE_SEC).sort());
  });
  for (const fps of [30, 60]) {
    it(`plays every clip once, in order, without overlap and inside the video at ${fps} fps`, () => {
      const {segments, total} = buildSegments();
      const cues = buildVoiceCues(segments, fps);
      expect(cues).toHaveLength(106);
      expect(new Set(cues.map((c) => c.id)).size).toBe(106);
      for (let i = 1; i < cues.length; i++) expect(cues[i].from, cues[i].id).toBeGreaterThanOrEqual(cues[i - 1].to);
      expect(cues[cues.length - 1].to).toBeLessThanOrEqual(Math.round(total * fps));
    });
  }
  it('keeps each question\'s read before its countdown ends and its reveal at the reveal', () => {
    const {segments} = buildSegments({bonus: false});
    const cues = buildVoiceCues(segments, 60);
    const q1 = segments.find((s) => s.kind === 'question')!;
    const read = cues.find((c) => c.id === 'q01_read')!;
    const reveal = cues.find((c) => c.id === 'q01_reveal')!;
    expect(read.from / 60).toBeGreaterThanOrEqual(q1.from);
    expect(reveal.from / 60 - q1.from).toBeCloseTo(Q.reveal + 0.15, 1);
  });
  it('plays only what is on screen for a cut: no hook, bonus or outro clips', () => {
    const {segments} = buildSegments({first: 1, last: 2, intro: false, outro: false});
    expect(buildVoiceCues(segments, 60).map((c) => c.id)).toEqual(['l1_intro', 'q01_read', 'q01_reveal', 'q02_read', 'q02_reveal']);
  });
});
