#!/usr/bin/env node
/** Writes the voiceover script: docs/voiceover-script.md (with [emotion] tags, for ElevenLabs) and public/voiceover/lines.csv (id,text).
 *  Words come from public/christmas/clues/manifest.csv (45), bonus lines from episodes/christmas-word.json. Clip id = file name (public/voiceover/<id>.mp3). */
import fs from 'fs';
const root = new URL('..', import.meta.url).pathname;
const ep = JSON.parse(fs.readFileSync(`${root}episodes/christmas-word.json`, 'utf8'));
const words = fs.readFileSync(`${root}public/christmas/clues/manifest.csv`, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',')[1].trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/'S\b/g, "'s"));
const N = words.length, per = Math.ceil(N / ep.levels.length), pad = (n) => String(n).padStart(2, '0');
const nums = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','twenty-one','twenty-two','twenty-three','twenty-four','twenty-five','twenty-six','twenty-seven','twenty-eight','twenty-nine','thirty','thirty-one','thirty-two','thirty-three','thirty-four','thirty-five','thirty-six','thirty-seven','thirty-eight','thirty-nine','forty','forty-one','forty-two','forty-three','forty-four','forty-five'];
const READ = [
  "Let's start easy. Two clues, one Christmas word.", 'Two pictures. One word. Take your time.', 'What do these two have in common?', 'Look at both clues, then say it out loud.', 'Two clues again. Which word fits?',
  'Think Christmas. Two clues, one answer.', "Warming up nicely. What's the word?", 'Put these two together and trust your gut.', 'Two clues, go!', 'Quick one. Two clues, one word.',
  'Say your answer before the timer ends.', "Don't overthink it. Two clues, one word.", 'What word hides behind these two?', 'Nearly done with level one. Two clues, go.', 'Last one of level one. Make it count.',
  'Level two starts here. Two clues, one word.', "Now it gets trickier. What's the word?", 'Two clues. Think carefully.', 'Blend the two pictures into one word.', "Halfway there. Don't slow down now.",
  'Two clues, one festive word. Go!', 'Trust your first instinct.', 'What word connects both clues?', 'Short on time? Say it anyway.', 'Past the halfway mark. Keep it up.',
  'Stay sharp. Two clues, one word.', 'Look closely at both pictures.', 'Two clues. What word do they make?', 'Almost through level two. Two clues, go.', 'Last one of level two. Name it!',
  'Final level. The clues get sneakier.', 'Two clues. Take a breath, then guess.', 'What word do these two clues build?', 'Stay focused. Two clues, one word.', "Think wintery. What's the word?",
  'Look twice. Two clues, one word.', "Don't blink. What word is this?", 'Two clues. Quiet your mind and answer.', "Nearly there. What's the word?", 'Five to go. Two clues, one word.',
  'Four left. Keep your streak alive.', 'Three left. Two clues, one word.', 'Two left. Stay focused!', "Second to last. What's the word?", 'Final question. Two clues, one word. Make it count.',
];
const REVEAL = [
  'Snowman! A classic first step.', 'Candy Cane! Sweet and striped.', 'Peppermint! Cool and fresh.', 'Fruitcake! Love it or leave it.', 'Pine Cone! Straight from the forest floor.',
  'Sleigh Bell! Can you hear it jingle?', 'Toy Box! Time to dig in.', 'Gingerbread! Smells like the holidays.', 'Candlelight! Warm, soft and glowing.', 'Cookie Jar! Who left the lid off?',
  'Sugar Plum! A sweet one.', 'Hot Chocolate! Marshmallows are not optional.', 'Gift Tag! Who is it for?', 'Evergreen! Stays green all winter long.', "North Pole! Level one, done.",
  "Reindeer! Santa's flying team.", 'Mistletoe! Hang it up and see what happens.', 'Cranberry! Tart, red and festive.', 'Icicle! Pointy, shiny and freezing.', 'Nutcracker! A soldier with a strong jaw.',
  'Eggnog! Creamy, spiced and festive.', "Jack Frost! Winter's sneakiest artist.", 'Tinsel! Shiny strands everywhere.', 'Carol! Sing it loud.', 'Advent! One door at a time.',
  "Grinch! Somebody's grumpy.", 'Santa Claus! The big man himself.', 'Stocking! Hung up and ready to fill.', "Chimney! Santa's favorite entrance.", 'Shepherd! Watching the flock by night.',
  'Blizzard! Stay inside.', 'Mince Pie! A classic holiday bite.', 'Wrapping Paper! Tear it open.', 'December! The month it all happens.', 'Firewood! Keep the fire going.',
  'Polar Express! All aboard.', 'Home Alone! A holiday movie favorite.', 'Silent Night! Quiet and peaceful.', "Santa's Workshop! Busy elves, busy hands.", 'Elf On The Shelf! Where did he hide today?',
  'Mitten! Warm hands, cold day.', 'Frankincense! A very old gift.', "Partridge! Don't forget the pear tree.", 'Lapland! Where many say Santa lives.', 'Marshmallow! A sweet finish.',
];
const L = [];
const add = (id, tag, text) => L.push({id, tag, text});
add('hook', 'excited', `${N === 45 ? 'Forty-five' : N} Christmas words. Two clues each. Think you can get them all?`);
add('rules', 'warm', 'Each question shows two clues. Name the Christmas word before the timer runs out. Keep your own score.');
const LEVEL = ['Fifteen warm-up words.', 'Fifteen trickier words.', 'Fifteen tough ones.'];
ep.levels.forEach((lv, i) => add(`level_${lv.id}`, 'excited', `Level ${nums[i + 1]}. ${lv.name}. ${LEVEL[i] ?? ''}`.trim()));
const SCORE = [(n) => `${n} done. Count your points before we move on.`, (n) => `${n} done. Two levels down, one to go.`, (n) => `${n} done. That's every word!`];
words.forEach((w, i) => {
  const n = i + 1, li = Math.min(ep.levels.length - 1, Math.floor(i / per)), lv = ep.levels[li];
  add(`q${pad(n)}_intro`, 'curious', n === N ? 'Final question.' : n === 1 ? 'Question one. Here we go.' : `Question ${nums[n]}.`);
  add(`q${pad(n)}_read`, 'curious', READ[i] ?? 'Two clues, one word.');
  add(`q${pad(n)}_reveal`, 'excited', REVEAL[i] ?? `It's ${w}!`);
  if (n % per === 0) add(`score_${lv.id}`, 'warm', (SCORE[li] ?? SCORE[0])(lv.name));
});
const B = {
  'blur-rush': ['Bonus round! Blur Rush. The sooner you guess, the more points you earn.', (d) => `${d.answer}! Did you get it before the blur cleared?`],
  'mash-up': ['Bonus round! Mash-Up. Two clues, two words, double the points.', (d) => `${d.answerLeft} and ${d.answerRight}! Both right means double points.`],
  'odd-one-out': ["Bonus round! Odd One Out. Three belong together. One doesn't.", (d) => `It's ${d.answer}! That one didn't fit.`],
  'missing-emoji': ['Bonus round! Missing Emoji. Finish the story.', (d) => `The missing piece: ${d.answer}!`],
  'spin-wheel': ['Bonus round! Spin the Wheel. Wherever it lands, you guess.', (d) => `${d.answer}! The wheel knew.`],
};
(ep.bonus ?? []).forEach((b, i) => { add(`b${i + 1}_intro`, 'excited', B[b.type][0]); add(`b${i + 1}_reveal`, 'excited', B[b.type][1](b.data)); });
add('scoreboard', 'warm', `Time to score yourself. Over ${nums[Math.round(N * 0.85)]}: Christmas legend. Over ${nums[Math.round(N * 0.55)]}: Christmas pro. Under that? Watch again and practice.`);
add('outro', 'warm', `That's all ${nums[N]}! Comment your score, and subscribe for more Christmas quizzes. Merry Christmas!`);
const over = L.filter((l) => l.text.split(/\s+/).length > 14);
fs.writeFileSync(`${root}docs/voiceover-script.md`, `# Voiceover script (${L.length} clips)\n\nFile name = id, saved as public/voiceover/<id>.mp3. Tags in [brackets] are ElevenLabs emotion cues.\nLevels split ${per}/${per}/${N - 2 * per} by order of manifest.csv; bonus lines follow episodes/christmas-word.json.\n\n` + L.map((l) => `- \`${l.id}\` [${l.tag}] ${l.text}`).join('\n') + '\n');
fs.writeFileSync(`${root}public/voiceover/lines.csv`, 'id,text\n' + L.map((l) => `${l.id},"${l.text.replace(/"/g, '""')}"`).join('\n') + '\n');
console.log(`${L.length} lines${over.length ? `; over 14 words: ${over.map((o) => o.id).join(', ')}` : ''}`);
