# Guess the Christmas Word: Voiceover Script

110 clips in video order. Each clip ID is the audio file name.

## Opening

| Clip | Tone | Line |
|---|---|---|
| hook | excited | Only one in ten people can guess all of these Christmas words. Can you? |
| rules | warm | Two clues per question. Guess the word before the timer ends. Score yourself as you go. |

Each question has two clips: `qNN_read`, then `qNN_reveal` after the timer.

## Level 1: Jingle Bells

| Clip | Line |
|---|---|
| level_easy | Level one. Jingle Bells. |

| Q | qNN_read | qNN_reveal |
|---|---|---|
| 01 | Two clues, one Christmas word. Can you guess it? | It's Snowman! |
| 02 | Put these two pictures together. What do you get? | Candy Cane! Sweet, right? |
| 03 | Here's your next pair. What's the word? | Peppermint! Did you get it? |
| 04 | Look closely. What are these two telling you? | That's Fruitcake. |
| 05 | Picture one, plus picture two. Equals? | Pine Cone! Nice one if you got it. |
| 06 | Think fast. What word do these make? | The answer is Sleigh Bell. |
| 07 | Two pictures, one festive answer. Go! | Toy Box! Easy points. |
| 08 | Combine them in your head. What's the word? | Gingerbread! Smells like Christmas. |
| 09 | Here's an easy one. Or is it? | Candlelight! Did you see it? |
| 10 | Say the clues out loud. Hear it yet? | Cookie Jar! Hands off the cookies. |
| 11 | What Christmas word is hiding in these two? | Sugar Plum! Sweet dreams. |
| 12 | Mix these together. What comes out? | Hot Chocolate! Warm and cozy. |
| 13 | Two clues, one answer. You've got this. | Gift Tag! Give yourself a point. |
| 14 | Put your thinking hat on. What's the word? | Evergreen! Just like the tree. |
| 15 | Last one of level one. Can you get it? | North Pole! How did you do? |

| Clip | Line |
|---|---|
| score_easy | Jingle Bells done. Count your correct answers. |

## Level 2: Snow Globe

| Clip | Line |
|---|---|
| level_medium | Level two. Snow Globe. |

| Q | qNN_read | qNN_reveal |
|---|---|---|
| 16 | Things are getting trickier. What's this one? | Reindeer! Was that one yours? |
| 17 | Read the pictures left to right. What's the word? | Mistletoe! Got it? |
| 18 | Don't overthink it. What do these spell out? | Cranberry! Tart and tasty. |
| 19 | Here's a sneaky one. Can you crack it? | Icicle! Cool answer. |
| 20 | Two clues. One word. Your move. | Nutcracker! Crunch time. |
| 21 | Look again. What are these two hiding? | Eggnog! Cheers if you got it. |
| 22 | What festive word do these pictures make? | Jack Frost! Nipping at your nose. |
| 23 | The clock is ticking. Can you work it out? | Tinsel! Nice and shiny. |
| 24 | This one trips a lot of people up. What is it? | Carol! As in a Christmas carol. |
| 25 | Join the clues together. What's the answer? | Advent! Counting down the days. |
| 26 | Halfway through level two. What's this one? | The Grinch! Did he steal your point? |
| 27 | Sound it out. What Christmas word is it? | Santa Claus! Ho ho ho! |
| 28 | Picture puzzle time. Name that word! | Stocking! Hang it up. |
| 29 | Think outside the box. What do these make? | Chimney! Santa's front door. |
| 30 | Final question of level two. Make it count! | It was Shepherd! |

| Clip | Line |
|---|---|
| score_medium | Snow Globe done. Count your correct answers. |

## Level 3: Frozen Peak

| Clip | Line |
|---|---|
| level_hard | Level three. Frozen Peak. |

| Q | qNN_read | qNN_reveal |
|---|---|---|
| 31 | Welcome to the hard level. What's this one? | Blizzard! That one was a storm. |
| 32 | Only the experts get this. Do you? | Mince Pie! Tasty one. |
| 33 | Take your time, but not too much. What's the word? | Wrapping Paper! Well done if you got it. |
| 34 | These two don't look related, but they are. What is it? | December! The best month of the year. |
| 35 | Tough one. Can you see it? | Firewood! Keep that fire going. |
| 36 | Check every detail. What's the answer? | The Polar Express! All aboard! |
| 37 | This one's a real head-scratcher. Any ideas? | Home Alone! A true classic. |
| 38 | Put on your Christmas thinking cap. What's the word? | Silent Night! Beautiful. |
| 39 | Big one coming. What do these pictures make? | Santa's Workshop! That was a big one. |
| 40 | Can you crack this before the timer runs out? | Elf On The Shelf! He's watching. |
| 41 | Short and sweet. What's the word? | Mitten! Keep those hands warm. |
| 42 | Here's a classic with a twist. What is it? | Frankincense! That was a hard one. |
| 43 | Only three left. Can you get this one? | Partridge! In a pear tree. |
| 44 | Second to last. What Christmas word is this? | Lapland! Snowy and magical. |
| 45 | The final question! Can you finish strong? | Marshmallow! And that's the final answer. |

| Clip | Line |
|---|---|
| score_hard | Frozen Peak done. Count your correct answers. |

## Bonus rounds

Each bonus has `bN_intro` then `bN_reveal`. They play after whichever question is set in `afterQuestion`.

| ID | Round | bN_intro | bN_reveal |
|---|---|---|---|
| b1 | Blur Rush | Bonus round! Blur Rush. The faster you guess, the more points. | Angel! |
| b2 | Odd One Out | Bonus round! Odd One Out. Which one doesn't belong? | Easter Bunny! That's the odd one out. |
| b3 | Mash-Up | Bonus round! Mash-Up. Name both words for double points. | Snow and Queen. |
| b4 | Missing Emoji | Bonus round! Missing Emoji. What completes the story? | The missing piece is Sleigh. |
| b5 | Spin the Wheel | Bonus round! Spin the Wheel. Spin it, then guess it. | Star! |

## Ending

| Clip | Tone | Line |
|---|---|---|
| scoreboard | warm | Score yourself. Over 38, you're a Christmas legend. Over 25, you're a Christmas pro. Below that, keep practicing. |
| outro | warm | Comment your score below, and subscribe for more Christmas quizzes. Merry Christmas! |

## Fix before recording

- **Unique lines:** every question now has its own read and reveal line. The reveals mention the answer, so if questions are reordered, move the reveal lines with their answers.
- **Repeated answers:** b1 now reveals "Angel" (was "Snowman", also Q1) and b5 now reveals "Star" (was "Stocking", also Q28). b4 still reveals "Sleigh", which is close to Q6 "Sleigh Bell".
- **Level 3 name:** the level is now called "Frozen Peak" (was "North Pole", which is also the answer to Q15); `level_hard` and `score_hard` updated to match.
- **Order mismatch:** this script follows `manifest.csv` (Q2 is Candy Cane), but the current episode has Q2 as Reindeer. Rebuild the episode from the manifest so the clips line up.
