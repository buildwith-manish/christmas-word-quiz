// Lists every Would You Rather choice image that is missing from public/wyr/. Exit code 1 if any are missing.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ep = JSON.parse(fs.readFileSync(path.join(root, 'episodes/christmas-wyr.json'), 'utf8'));
const missing = [];
let total = 0;
for (const q of ep.questions) {
  q.options.forEach((opt, i) => {
    total += 1;
    const file = `${q.id}_${String.fromCharCode(97 + i)}.png`;
    if (!fs.existsSync(path.join(root, 'public/wyr', file))) missing.push(`${file}  (${opt})`);
  });
}
if (missing.length) {
  console.log(`Missing ${missing.length} of ${total} images in public/wyr/:\n` + missing.join('\n'));
  process.exit(1);
}
console.log(`All ${total} images present.`);
