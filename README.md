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

## Christmas Would You Rather (branch `christmas-wyr`)

A second video in this repo: composition `ChristmasWYR`, 2560x1440 at 60 fps, about 5 minutes. 45 questions in three levels plus 5 bonus rounds.
All the content is in `episodes/christmas-wyr.json` (levels, timer seconds, timings, and one entry per question with 2 or 3 `options`).
The code is in `src/christmas-wyr/` and registers itself, so nothing else needs editing.

- **Look:** a diagonal candy-cane split screen (red vs pine, a third blue panel for 3-way bonuses), gold ribbon seams with an OR chip, a ring timer bauble, swinging ornaments, a light string and snow. No emoji, no photos, no third-party art.
- **Flow:** hook, then per level a ribbon level card and its questions (slide in, timer, "COMMENT YOUR PICK"), then the end screen.
- **Sound:** the original `christmas-bed.mp3` looped under everything, plus the existing `public/sfx` whoosh, tick and chime.
- **Preview:** `npm run studio`, pick `ChristmasWYR`. Tests: `npm run test:unit`.
- **Render:** Actions > "Render video (chunked)", composition `ChristmasWYR`, preset `preview` first, then `final-1440`. Local: `npm run render:wyr`.

## Christmas Would You Rather, iOS edition (`ChristmasWYRiOS`)

Same episode content as `ChristmasWYR` (`episodes/christmas-wyr.json`: levels, questions, options), a different look and its own voice-aware timing. Code is in `src/christmas-wyr-ios/`; the original look and its `../christmas-wyr/timeline.ts` are untouched.

Only the iOS look and motion: frosted-glass cards, spring animations, glass-bauble A/B/C badges, snowy rims and string lights. No phone chrome (no status bar, island or home indicator). Bonus rounds look and count like normal questions.

The top of every question screen has a centered picture slot (up to 1000x220 px). Put images in `public/` and list them in `src/christmas-wyr-ios/images.ts` (`DEFAULT_TOP_IMAGE` for all questions, `QUESTION_IMAGES` per question id).

`npx remotion studio src/index.ts` then pick `ChristmasWYRiOS`, or `npm run render:ios`. In GitHub Actions use composition `ChristmasWYRiOS`. Fonts are the bundled Inter and Inter Display; no Apple logos, SF fonts or emoji.

### Voiceover

`src/christmas-wyr-ios/timeline.ts` (`buildWyrIosTimeline`) lays the episode out from `episodes/christmas-wyr.json`'s `voice` block (clip lengths in seconds) instead of fixed guesses, and `src/christmas-wyr-ios/voice.tsx` (`VoiceTrack`) plays the matching mp3 from `public/voiceover/wyr/` at every cue:

- **Question intro** (`<id>_intro.mp3`): the timer ring stays at full, paused, for the whole clip, and starts counting down the instant it ends.
- **Question punchline** (`<id>_punchline.mp3`): starts the moment the timer ends (the reveal/"comment your pick" beat), and the reveal hold expands past the episode's default `pickSec` whenever the punchline runs longer.
- **Hook, level cards and the end screen** (`hook.mp3`, `level_<id>.mp3`, `end.mp3`) each stretch past their configured default (`hookSec`, `levelCardSec`, `endSec`) the same way if their own clip runs long.
- The background music bed ducks under every clip (`duckAmountAt` in `voice.tsx`), the same shape as `src/quiz/sound/MusicTrack.tsx` on `main`, just pointed at this format's own cues.

To update the voiceover: drop a new `clips.7z` (one `<id>.wav` per cue — `hook`, `level_cozy`/`level_snow`/`level_impossible`, and `<questionId>_intro`/`<questionId>_punchline` for every question and bonus id in the episode) at the repo root, then run `npm run sync:voice` (needs `7z` and `ffmpeg`/`ffprobe` on PATH). It converts every clip to mp3 under `public/voiceover/wyr/` and rewrites the episode's `voice` block from their measured lengths. `npm run check:voice` verifies the clips on disk still match what's recorded, without needing `clips.7z` or `7z`.

### Music

`public/music/midday-december.mp3` ("Midday, December" — supplied by the channel owner; confirm it allows commercial / YouTube use) loops under the whole video and fades in/out at each loop boundary, same as the other formats' beds, and ducks to about a third of its base volume under every voice clip. Trimmed to 10778 frames (179.63s at 60 fps) and gain-matched to about -19 LUFS. `BED_FRAMES`, `MUSIC_BASE`/`MUSIC_DUCKED` and the duck attack/release in `src/christmas-wyr-ios/Episode.tsx` control the loop length and volume.
