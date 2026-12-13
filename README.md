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
