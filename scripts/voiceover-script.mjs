#!/usr/bin/env node
/** Writes the voiceover script: docs/voiceover-script.md (with [emotion] tags, for ElevenLabs) and public/voiceover/lines.csv (id,text).
 *  Words come from public/christmas/clues/manifest.csv (45), bonus lines from episodes/christmas-word.json. Clip id = file name (public/voiceover/<id>.mp3). */
import fs from 'fs';
const root = new URL('..', import.meta.url).pathname;
const ep = JSON.parse(fs.readFileSync(`${root}episodes/christmas-word.json`, 'utf8'));
const words = fs.readFileSync(`${root}public/christmas/clues/manifest.csv`, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',')[1].trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/'S\b/g, "'s"));
const N = words.length, per = Math.ceil(N / ep.levels.length), pad = (n) => String(n).padStart(2, '0');
const nums = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','twenty-one','twenty-two','twenty-three','twenty-four','twenty-five','twenty-six','twenty-seven','twenty-eight','twenty-nine','thirty','thirty-one','thirty-two','thirty-three','thirty-four','thirty-five','thirty-six','thirty-seven','thirty-eight','thirty-nine','forty','forty-one','forty-two','forty-three','forty-four','forty-five'];
const READ = ['Two clues, one Christmas word. Can you guess it?', "Put the two pictures together. What's the word?", 'Combine both clues. What Christmas word is this?', 'Look closely. Two clues, one word.'];
const REVEAL = (w) => [`It's ${w}!`, `The answer is ${w}.`, `${w}! Did you get it?`, `That's ${w}.`];
const L = [];
const add = (id, tag, text) => L.push({id, tag, text});
add('hook', 'excited', 'Only one in ten people can guess all of these Christmas words. Can you?');
add('rules', 'warm', 'Two clues per question. Guess the word before the timer ends. Score yourself as you go.');
ep.levels.forEach((lv, i) => add(`level_${lv.id}`, 'excited', `Level ${nums[i + 1]}. ${lv.name}.`));
words.forEach((w, i) => {
  const n = i + 1, lv = ep.levels[Math.min(ep.levels.length - 1, Math.floor(i / per))];
  add(`q${pad(n)}_intro`, 'curious', `Question ${nums[n]}.`);
  add(`q${pad(n)}_read`, 'curious', READ[i % 4]);
  add(`q${pad(n)}_reveal`, 'excited', REVEAL(w)[i % 4]);
  if (n % per === 0) add(`score_${lv.id}`, 'warm', `${lv.name} done. Count your correct answers.`);
});
const B = {
  'blur-rush': ['Bonus round! Blur Rush. The faster you guess, the more points.', (d) => `${d.answer}!`],
  'mash-up': ['Bonus round! Mash-Up. Name both words for double points.', (d) => `${d.answerLeft} and ${d.answerRight}.`],
  'odd-one-out': ["Bonus round! Odd One Out. Which one doesn't belong?", (d) => `${d.answer}! That's the odd one out.`],
  'missing-emoji': ['Bonus round! Missing Emoji. What completes the story?', (d) => `The missing piece is ${d.answer}.`],
  'spin-wheel': ['Bonus round! Spin the Wheel. Spin it, then guess it.', (d) => `${d.answer}!`],
};
(ep.bonus ?? []).forEach((b, i) => { add(`b${i + 1}_intro`, 'excited', B[b.type][0]); add(`b${i + 1}_reveal`, 'excited', B[b.type][1](b.data)); });
add('scoreboard', 'warm', `Score yourself. Over ${Math.round(N * 0.85)}, you're a Christmas legend. Over ${Math.round(N * 0.55)}, you're a Christmas pro. Below that, keep practicing.`);
add('outro', 'warm', 'Comment your score below, and subscribe for more Christmas quizzes. Merry Christmas!');
const over = L.filter((l) => l.text.split(/\s+/).length > 14);
fs.writeFileSync(`${root}docs/voiceover-script.md`, `# Voiceover script (${L.length} clips)\n\nFile name = id, saved as public/voiceover/<id>.mp3. Tags in [brackets] are ElevenLabs emotion cues.\nLevels split ${per}/${per}/${N - 2 * per} by order of manifest.csv; bonus lines follow episodes/christmas-word.json.\n\n` + L.map((l) => `- \`${l.id}\` [${l.tag}] ${l.text}`).join('\n') + '\n');
fs.writeFileSync(`${root}public/voiceover/lines.csv`, 'id,text\n' + L.map((l) => `${l.id},"${l.text.replace(/"/g, '""')}"`).join('\n') + '\n');
console.log(`${L.length} lines${over.length ? `; over 14 words: ${over.map((o) => o.id).join(', ')}` : ''}`);
