# christmas-word-quiz

"Don't Say The Same As Me", Christmas edition: 45 rounds + 5 bonus rounds (Remotion 4.0.548, 2560x1440, 60 fps).

## Edit the video
Questions, answers, rules, timers and ranks: `episodes/christmas-dontsay.json`. Code: `src/dontsay/`.

## Voiceover
`docs/dontsay-voiceover.csv` lists every line with its file name. Put recordings in `public/voiceover-dontsay/<id>.mp3`
and their lengths in `episodes/christmas-dontsay.voice.json` (`{"q01_read": 1.8, ...}`); the timing follows them.
Until then the video uses estimated timings with no voice.

## Music
A looped background bed (`public/music/christmas-bed.mp3`, original, see `public/music/README.md`) plays under the whole video and ducks under the voiceover. Levels: `MUSIC_DEFAULTS` in `src/quiz/sound/MusicTrack.tsx`.

## Render
GitHub: Actions > "Render video (chunked)" > Run workflow, composition `ChristmasDontSay`, preset `final-1440`
(or `preview` for a quick half-size check). It renders in parallel chunks, joins them and normalises audio to -14 LUFS.
Upload: Actions > "Upload Video to YouTube (Private)" (needs the secrets that workflow lists).

## Layers
`src/kit` -> `src/quiz/theme` -> `src/quiz/engine` -> `src/quiz/components`, `screens` -> `src/quiz/formats/emoji-clue`
-> `src/christmas` (the composition). A layer never imports a later one.

## Rules
Components are pure functions of the frame (no `Math.random`, no wall clock). Remotion and all `@remotion/*`
stay at exactly 4.0.548. No Apple logos, SF fonts or unlicensed art or music. Push straight to `main`.
Never write tokens into the repo or the git remote URL.
