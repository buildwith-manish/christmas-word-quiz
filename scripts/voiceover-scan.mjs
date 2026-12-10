#!/usr/bin/env node
/** Reads public/voiceover/*.mp3 (needs ffprobe), measures each clip, and writes {id, sec} into episodes/christmas-word.json voice fields.
 *  id -> slot: hook, rules, level_<lv>, score_<lv>, scoreboard, outro, qNN_intro|read|reveal, bN_intro|reveal. Safe to rerun. */
import fs from 'fs';
import {execFileSync} from 'child_process';
const root = new URL('..', import.meta.url).pathname, dir = `${root}public/voiceover`, file = `${root}episodes/christmas-word.json`;
const ep = JSON.parse(fs.readFileSync(file, 'utf8'));
const sec = (f) => Math.round(parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8'})) * 1000) / 1000;
ep.voice = {}; ep.questions.forEach((q) => delete q.voice); (ep.bonus ?? []).forEach((b) => delete b.voice);
const miss = [], set = (o, k, c) => { (o[k] ??= []).push(c); };
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.mp3')).sort()) {
  const id = f.slice(0, -4), c = {id, sec: sec(`${dir}/${f}`)};
  let m;
  if (['hook', 'rules', 'scoreboard', 'outro'].includes(id)) set(ep.voice, id, c);
  else if ((m = id.match(/^(level|score)_(.+)$/))) { const k = m[1] === 'level' ? 'levelCards' : 'scoreCards'; (ep.voice[k] ??= {})[m[2]] = [c]; }
  else if ((m = id.match(/^q(\d+)_(intro|read|reveal)$/)) && ep.questions[+m[1] - 1]) set((ep.questions[+m[1] - 1].voice ??= {}), m[2], c);
  else if ((m = id.match(/^b(\d+)_(intro|reveal)$/)) && ep.bonus?.[+m[1] - 1]) set((ep.bonus[+m[1] - 1].voice ??= {}), m[2], c);
  else miss.push(id);
}
fs.writeFileSync(file, JSON.stringify(ep, null, 2) + '\n');
console.log(`ok${miss.length ? `; no matching slot (question/bonus not in the episode yet): ${miss.join(' ')}` : ''}`);
