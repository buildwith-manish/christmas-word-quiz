#!/usr/bin/env node
/** Measures public/voiceover-dontsay/*.mp3 (needs ffprobe) and writes episodes/christmas-dontsay.voice.json. Rerun after any recording change. */
import fs from 'fs';
import {execFileSync} from 'child_process';
const root = new URL('..', import.meta.url).pathname, dir = `${root}public/voiceover-dontsay`;
const ids = fs.readFileSync(`${root}docs/dontsay-voiceover.csv`, 'utf8').trim().split('\n').slice(1).map((l) => l.split(',')[0]);
const out = {}, missing = [];
for (const id of ids) {
  const f = `${dir}/${id}.mp3`;
  if (!fs.existsSync(f)) { missing.push(id); continue; }
  out[id] = Math.round(parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8'})) * 1000) / 1000;
}
fs.writeFileSync(`${root}episodes/christmas-dontsay.voice.json`, JSON.stringify(out, null, 2) + '\n');
console.log(`${Object.keys(out).length} clips measured, ${missing.length} missing${missing.length ? `: ${missing.join(' ')}` : ''}`);
