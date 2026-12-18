// Checks that every voice clip the Christmas WYR iOS edition needs is present under public/voiceover/wyr/ and that the
// durations recorded in episodes/christmas-wyr.json's "voice" block still match the actual mp3s (ffprobe). Exit code 1
// if anything is missing or has drifted (e.g. clips.7z was updated but scripts/sync_wyr_voice.mjs wasn't re-run).
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const voiceDir = path.join(root, 'public/voiceover/wyr');
const ep = JSON.parse(fs.readFileSync(path.join(root, 'episodes/christmas-wyr.json'), 'utf8'));

const expected = {hook: ep.voice?.hook, end: ep.voice?.end};
for (const l of ep.levels) expected[`level_${l.id}`] = ep.voice?.levels?.[l.id];
for (const q of ep.questions) {
  expected[`${q.id}_intro`] = q.voice?.intro;
  expected[`${q.id}_punchline`] = q.voice?.punchline;
}

const TOLERANCE_SEC = 0.05;
const problems = [];
let checked = 0;
for (const [id, recordedSec] of Object.entries(expected)) {
  if (typeof recordedSec !== 'number') {
    problems.push(`${id}: no recorded duration in episodes/christmas-wyr.json`);
    continue;
  }
  const file = path.join(voiceDir, `${id}.mp3`);
  if (!fs.existsSync(file)) {
    problems.push(`${id}: missing public/voiceover/wyr/${id}.mp3`);
    continue;
  }
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file]).toString();
  const actualSec = parseFloat(out.trim());
  if (Math.abs(actualSec - recordedSec) > TOLERANCE_SEC) {
    problems.push(`${id}: episode says ${recordedSec}s but the mp3 is ${actualSec.toFixed(3)}s — run scripts/sync_wyr_voice.mjs`);
  }
  checked += 1;
}

if (problems.length) {
  console.log(`${problems.length} problem(s) of ${Object.keys(expected).length} clips:\n` + problems.join('\n'));
  process.exit(1);
}
console.log(`All ${checked} voice clips present and in sync with episodes/christmas-wyr.json.`);
