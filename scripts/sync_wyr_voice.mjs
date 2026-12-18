// Rebuilds the Christmas WYR iOS voiceover from a freshly-dropped clips.7z: extracts it, converts every clip to mp3
// under public/voiceover/wyr/, measures each one's length, and writes those lengths into episodes/christmas-wyr.json's
// "voice" block (top-level hook/end/levels, plus each question's voice.intro/voice.punchline).
//
// Run after replacing clips.7z (e.g. a new "Voiceover Sync (Colab)" push): `node scripts/sync_wyr_voice.mjs`.
// Needs `7z` (p7zip; preinstalled on GitHub's ubuntu runners) and `ffmpeg`/`ffprobe` on PATH.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const clipsArchive = path.join(root, 'clips.7z');
const voiceDir = path.join(root, 'public/voiceover/wyr');
const episodePath = path.join(root, 'episodes/christmas-wyr.json');

const run = (cmd, args) => execFileSync(cmd, args, {stdio: ['ignore', 'pipe', 'inherit']}).toString();

const requireTool = (cmd, args, name) => {
  try {
    run(cmd, args);
  } catch (e) {
    console.error(`"${name}" is required on PATH and could not be run: ${e.message}`);
    process.exit(1);
  }
};

if (!fs.existsSync(clipsArchive)) {
  console.error(`Not found: ${clipsArchive}`);
  process.exit(1);
}
requireTool('ffmpeg', ['-version'], 'ffmpeg');
requireTool('ffprobe', ['-version'], 'ffprobe');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wyr-voice-'));
try {
  run('7z', ['x', '-y', `-o${tmp}`, clipsArchive]);
} catch (e) {
  console.error('7z extraction failed (is p7zip installed?):', e.message);
  process.exit(1);
}

const clipsDir = fs.existsSync(path.join(tmp, 'clips')) ? path.join(tmp, 'clips') : tmp;
const wavs = fs.readdirSync(clipsDir).filter((f) => f.endsWith('.wav'));
if (wavs.length === 0) {
  console.error(`No .wav files found in ${clipsDir}`);
  process.exit(1);
}

fs.mkdirSync(voiceDir, {recursive: true});
const durations = {};
for (const f of wavs) {
  const id = f.slice(0, -4);
  const mp3Path = path.join(voiceDir, `${id}.mp3`);
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(clipsDir, f), '-codec:a', 'libmp3lame', '-q:a', '2', mp3Path]);
  const out = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path]);
  durations[id] = Math.round(parseFloat(out.trim()) * 1000) / 1000;
}
fs.rmSync(tmp, {recursive: true, force: true});

const ep = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
const need = (id) => {
  if (!(id in durations)) throw new Error(`clips.7z is missing "${id}.wav"`);
  return durations[id];
};

ep.voice = {
  hook: need('hook'),
  end: need('end'),
  levels: Object.fromEntries(ep.levels.map((l) => [l.id, need(`level_${l.id}`)])),
};
for (const q of ep.questions) {
  q.voice = {intro: need(`${q.id}_intro`), punchline: need(`${q.id}_punchline`)};
}

fs.writeFileSync(episodePath, JSON.stringify(ep, null, 2) + '\n');

const expected = 2 + ep.levels.length + 2 * ep.questions.length;
console.log(`Wrote ${wavs.length} clips to public/voiceover/wyr/ (expected ${expected}) and updated episodes/christmas-wyr.json's voice block.`);
if (wavs.length !== expected) {
  console.log('Clip count does not match the episode — run scripts/check_wyr_voice.mjs for the details.');
}
