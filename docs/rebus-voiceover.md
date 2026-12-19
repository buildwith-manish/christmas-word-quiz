# Guess the Christmas Word (Two Pictures, One Christmas Word): Voiceover Script

108 clips in video order. The clip ID is the audio file name; `docs/rebus-voiceover.csv` is the same text as `id,text`.
Written from this video's own 45 answers (the older `docs/voiceover-script.md` is for the ChristmasWord video and its answers differ).

## How it fits the timeline

| Beat | Length | Voice |
|---|---|---|
| Intro | 5.4 s | `hook`, starts 0.3 s, up to 5 s |
| Level card | 2.6 s | `lN_intro`, starts 0.1 s, up to 2.4 s |
| Question | 10 s | `qNN_read` starts 0.3 s and must end by 3.3 s (the 3-2-1 starts at 3.7 s). Then **silence** while the ticks run. `qNN_reveal` starts 6.9 s, right after the reveal chime, and must end by 9.9 s |
| Bonus (card 2.2 s + round 12.5-13.5 s) | about 15-16 s | `bN_intro` starts 0.2 s on the ribbon card and ends before the countdown is half done; `bN_reveal` starts 0.1 s after the round's reveal |
| Outro | 8.5 s | `scoreboard` at 0.4 s, `outro` at 5.2 s |

Budgets: reads 7 words or fewer, reveals 7 words or fewer (about 2.5 words a second). Record at a brisk, smiling pace, with the answer shouted and the quip one beat softer.

## Opening

| Clip | Tone | Line |
|---|---|---|
| hook | excited | Forty-five picture puzzles. Two pictures each. Can you get them all? |
| hook_alt1 | playful | Only the sharpest Christmas brains crack all forty-five. |
| hook_alt2 | playful | Two pictures. One Christmas word. Forty-five times. |

Use `hook`; the alternates are for A/B testing thumbnails and titles.

## Level 1: Medium (Q1-15)

| Clip | Line |
|---|---|
| l1_intro | Level one. Medium. Warm up! |

| Q | qNN_read (starts 0.3 s) | qNN_reveal (starts 6.9 s) |
|---|---|---|
| 01 | Two pictures. One Christmas word. Go! | Snowflake! Every one's unique. |
| 02 | Join the pictures. What do you get? | Fireplace! Toasty toes. |
| 03 | Look closely. What's the word? | Wishlist! Mine's very long. |
| 04 | Say them together. Hear it? | Ice Skates! Wobbly legs not included. |
| 05 | Picture one plus picture two. Equals? | Snow Globe! Shake it up. |
| 06 | Think fast. What's the word? | Rudolph! That nose, though. |
| 07 | Don't overthink this one. | Letter To Santa! Write early. |
| 08 | Easy points. Can you spot it? | Gift Card! The safe choice. |
| 09 | Mash them together in your head. | Wreath! Hang it high. |
| 10 | Double digits! Say it out loud. | Silver Bells! Ring-a-ding-ding. |
| 11 | Trust your first guess. | Yule Log! Cake, not firewood. |
| 12 | Careful. This one's a little sneaky. | Ugly Sweater! Wear it proudly. |
| 13 | Look at the details. | Toy Soldier! Atten-tion! |
| 14 | Nearly through level one! | Tree Skirt! Yes, trees wear skirts. |
| 15 | Last of the warm-ups. Make it count! | Cookie Cutter! Sharp answer. |

## Level 2: Hard (Q16-30)

| Clip | Line |
|---|---|
| l2_intro | Level two. Hard. Here we go. |

| Q | qNN_read (starts 0.3 s) | qNN_reveal (starts 6.9 s) |
|---|---|---|
| 16 | Same game. Trickier pictures. | Secret Santa! Shhh, don't tell. |
| 17 | Put the pictures in order. | Jingle Bells! Dashing right in. |
| 18 | Forget the obvious. Think wordplay. | White Elephant! Steal that gift. |
| 19 | Read them left to right. | Boxing Day! Left jab, right hook. |
| 20 | Listen carefully. This one's about sound. | Bah Humbug! Scrooge approves. |
| 21 | Join the words, not the pictures. | Turtle Doves! Two of them. |
| 22 | Two pictures. One old favourite. | Calling Birds! Four of them. |
| 23 | Halfway there! What's the word? | Gravy Boat! Smooth sailing. |
| 24 | Stay focused. What do you see? | Honey Ham! Dinner is served. |
| 25 | Slow down. Read each picture. | Little Drummer Boy! Drum solo, please. |
| 26 | Heads up. This one's a stretch. | North Star! Follow it home. |
| 27 | Words hide inside pictures. | Three Kings! Bring gold. |
| 28 | Quick! Say the first word you see. | Deck The Halls! Fa la la! |
| 29 | Take a breath. Then guess. | Last Minute Shopping! We've all been there. |
| 30 | Last of level two. Finish strong! | Naughty Or Nice! Check the list. |

## Level 3: Very Hard (Q31-45)

| Clip | Line |
|---|---|
| l3_intro | Level three. Very Hard. Good luck. |

| Q | qNN_read (starts 0.3 s) | qNN_reveal (starts 6.9 s) |
|---|---|---|
| 31 | Deep breath. Here we go. | Santa Paws! Who's a good boy? |
| 32 | Experts only. Are you one? | Snow Fort! Snowball fight HQ. |
| 33 | Take your time. But not too much. | Midnight Snack! No judgment. |
| 34 | Think about how they sound. | Sugar Rush! Hold on tight. |
| 35 | Tricky one. Any ideas? | Sweet Tooth! Brush after. |
| 36 | Say both words together. Out loud. | Holly Jolly! Ha ha ha. |
| 37 | A big one. Think first. | Twelve Days! Of Christmas, naturally. |
| 38 | Read the pictures like a riddle. | Christmas Spirit! Boo! Wait, aww. |
| 39 | Ready? Focus. What's the word? | Reindeer Games! Player two: Dasher. |
| 40 | Five to go. What's the word? | Christmas Bonus! Ka-ching! |
| 41 | Sound it out. Carefully. | Ho Ho Ho! Hoe, hoe, hoe. |
| 42 | Three left after this. Stay sharp. | Cup Of Cheer! Cheers! |
| 43 | Two left after this. Stay sharp! | Fairy Lights! Tangled, as always. |
| 44 | Second to last. What's the word? | Hot Toddy! Grown-ups only. |
| 45 | Final question! Finish strong! | New Year's Eve! Ten, nine, eight! |

## Bonus rounds

Each bonus has `bN_intro` then `bN_reveal`. They play after Q9, Q18, Q27, Q36 and Q45 (set in `src/data/bonus.ts`).
The pictures are callbacks to earlier answers, so the reveals own it ("sneaky repeat") instead of pretending they are new.

| ID | Round | bN_intro | bN_reveal |
|---|---|---|---|
| b1 | Blur Rush | Bonus round! Blur Rush. Name the mystery picture before it clears. | Snow Globe! Sneaky repeat. |
| b2 | Missing Picture | Bonus round! Missing Picture. The word is Ugly Sweater. What's missing? | A scowling monster face! Ugly plus sweater. |
| b3 | Odd One Out | Bonus round! Odd One Out. Three belong. One doesn't. | Three foods, one wreath. The wreath's out! |
| b4 | Scramble Rush | Bonus round! Scramble Rush. Unscramble the letters before time's up. | Snow Fort! Tiles, sorted. |
| b5 | Rapid Fire | Final bonus! Rapid Fire. Five flashes. Name them all! | Ice Skates. Yule Log. Calling Birds. Sweet Tooth. Fairy Lights! |

## Ending

| Clip | Tone | Line |
|---|---|---|
| scoreboard | warm | Count your answers out of forty-five. Over thirty-eight, you're a Christmas legend. |
| outro | warm | Comment your score, subscribe, and Merry Christmas! |

## Check before recording

- **Reveal length:** the longest reveals are Q4, Q14, Q25, Q29 and Q37. Time them. Any reveal over 3.0 s runs into the next question's read.
- **Rapid Fire reveal (b5):** five names run about 4 s from 9.2 s, so read them briskly to finish before the round's exit at 12.7 s.
- **Q41 "Hoe, hoe, hoe":** the joke is the spelling. Say it flat, then wink.
- **No song lyrics:** the quips avoid carol refrains on purpose (Q25, Q28).
- **If questions are reordered:** move each reveal line with its answer; `scripts/` has no voice checker for this video yet.
