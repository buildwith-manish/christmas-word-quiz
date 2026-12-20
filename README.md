# christmas-word-quiz

"Guess the Christmas Word": one emoji-clue quiz video, built with Remotion 4.0.548 (2560x1440, 60 fps).
A lean export of [ios-quiz-kit](https://github.com/buildwith-manish/ios-quiz-kit): only the files the
`emoji-clue` format imports, with the `christmas` look. No other formats, bonus rounds or thumbnails.

## Edit the video
Everything is in `episodes/christmas-word.json`: title, levels (timer seconds), and one entry per question
(`answer`, and `data.tiles` for the emoji clues). Nothing is hard-coded in the components.

## Run
```bash
npm ci
npm run studio        # preview the ChristmasWord composition
npm run typecheck && npm run test:unit
```

## Music
A looped background bed (`public/music/christmas-bed.mp3`, original, see `public/music/README.md`) plays under the whole video and ducks under the voiceover. Levels: `MUSIC_DEFAULTS` in `src/quiz/sound/MusicTrack.tsx`.

## Render
GitHub: Actions > "Render video (chunked)" > Run workflow, composition `ChristmasWord`, preset `final-1440`
(or `preview` for a quick half-size check). It renders in parallel chunks, joins them and normalises audio to -14 LUFS.
Upload: Actions > "Upload Video to YouTube (Private)" (needs the secrets that workflow lists).

## Layers
`src/kit` -> `src/quiz/theme` -> `src/quiz/engine` -> `src/quiz/components`, `screens` -> `src/quiz/formats/emoji-clue`
-> `src/christmas` (the composition). A layer never imports a later one.

## Rules
Components are pure functions of the frame (no `Math.random`, no wall clock). Remotion and all `@remotion/*`
stay at exactly 4.0.548. No Apple logos, SF fonts or unlicensed art or music. Push straight to `main`.
Never write tokens into the repo or the git remote URL.

## Thumbnail

`npx remotion still src/index.ts ChristmasThumbnail thumbnails/christmas-word-thumbnail.jpg --scale=1.5 --image-format=jpeg --jpeg-quality=95` renders the 1920x1080 YouTube thumbnail (under YouTube's 2 MB limit). Edit `src/christmas/Thumbnail.tsx` (`THUMB_DEFAULTS`: heading and the two clue pictures). To use another question, make the two sticker pictures with `python3 scripts/make_thumb_stickers.py public/christmas/clues/rNN_a.png public/christmas/thumb/rNN_a_sticker.png`. The heading font is Anton (SIL OFL, `public/fonts/Anton-OFL.txt`).

## Bonus rounds (Two Pictures, One Christmas Word)
Five bonus rounds play inside the `ChristmasRebus` video, each after its question and each opened by a 2.2 s
"BONUS ROUND n of 5" ribbon card. Data: `src/data/bonus.ts`. Components: `src/rebus/bonus/` (shared `BonusFrame`: title pill, timer ring, reveal).

| # | Round | After | Picture(s) | Play window |
|---|-------|-------|------------|-------------|
| 1 | Blur Rush | Q9 | Q5 Snow Globe, blur 40 px to 0 | 6 s |
| 2 | Missing Picture | Q18 | Q12 Ugly Sweater, "?" tag flips to the monster face | 5 s |
| 3 | Odd One Out | Q27 | Honey Ham, Yule Log, Wreath, Midnight Snack | 6 s |
| 4 | Scramble Rush | Q36 | Q32 Snow Fort, SNOW / FORT tiles | 6 s |
| 5 | Rapid Fire | Q45 | Q4, Q11, Q22, Q35, Q43, 1.5 s each | 7.5 s |

A round only plays when its question is inside `first`..`last`, so a short cut (`last: 6`) has none. Turn them all off
with the `bonus` prop (`--props='{"bonus":false}'`, or `bonus` in the Studio props panel); the video is then 499.9 s.
With them it is 585.4 s (every scene is as long as its voiceover needs). Answer pictures come from `src/data/answerImages.ts` (question id to file in `public/christmas/answers/`).

**Previewing.** `npm run rebus:preview` renders frames 0-899 of `ChristmasRebusPreview` (30 fps), the first 30 s, which ends
before Q1 is done, so it never reaches a bonus round. To preview one, render its frame range (30 fps, ribbon card included):

| Round | Frames |
|-------|--------|
| 1 Blur Rush | 3102-3602 |
| 2 Missing Picture | 6543-7028 |
| 3 Odd One Out | 9864-10364 |
| 4 Scramble Rush | 13335-13835 |
| 5 Rapid Fire | 16671-17246 |

    npx remotion render src/index.ts ChristmasRebusPreview out/bonus1.mp4 --scale=0.3334 --crf=30 --x264-preset=veryfast --frames=3102-3602

For a quick look at one round in both layouts without rendering the whole video, cut the range to the question before it, for example
`--props='{"first":18,"last":18,"intro":false,"outro":false}'` (the round starts 16.2 s in).

## Voiceover (Two Pictures, One Christmas Word)
106 clips in `public/voiceover/<id>.mp3`, ids and text in `public/voiceover/lines.csv` (same as `docs/rebus-voiceover.csv`, minus the `hook_alt` lines). `clips.7z` holds the raw WAV takes (`line_001` to `line_106`, in script order).
`src/rebus/voice.ts` places them: `hook` on the intro, `lN_intro` on each level card, `qNN_read` at the start of a question and `qNN_reveal` at the reveal, `bN_intro` / `bN_reveal` in each bonus round, then `scoreboard` and `outro`. Sync: the level card lasts as long as its clip, a question is 10.5 s so the longest reveal clip finishes before the scene leaves, each bonus round has a 3 s intro so its intro clip ends before the play window opens, the five Rapid Fire answers pop as `b5_reveal` names them (`RAPID_WORD_AT` in `src/rebus/bonus/clock.ts`), and the outro's Comment and Subscribe pills pop on those words of the sign-off. `src/rebus/voice.test.ts` checks that no clip overlaps another or runs past its scene. `VOICE_SEC` in `src/rebus/voiceClips.ts` holds each clip's length; a clip that would overlap the previous one waits for it. If you re-record a clip, update its length there.

## Clue pictures
Each question's two pictures are `public/christmas/clues/hNN_a.png` (left) and `hNN_b.png` (right), 2048x2048 transparent PNGs for all 45 questions, listed in `src/data/clueImages.ts`. The code-drawn SVG art in `src/art` is only a fallback for a question that isn't listed there (the test checks every listed file exists).

## Answer pictures
`public/christmas/answers/christmas_NN_*.png` (3:2, mapped by question id in `src/data/answerImages.ts`). At every question's reveal the two tags merge, fade out, and the answer picture settles in their place in a large gold frame (1080 px wide) with the answer word below it (`Q.pic` in `timeline.ts`, `layout.pic` / `answerAfter` in `layout.ts`). The video is landscape only (1920x1080). The bonus rounds use the same pictures.

## Rendering (4K)
Actions > "Render video (chunked)" > Run workflow on this branch: composition `ChristmasRebus`, preset `rebus-final-4k` (3840x2160, 60 fps, CRF 17, loudness -14 LUFS). The channel watermark (the bulb with "QUIZ MATRIX", same badge as the main video) is on from the first question to the outro (`src/rebus/Watermark.tsx`).
