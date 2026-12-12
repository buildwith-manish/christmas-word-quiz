# Background music

| File | Source | Licence |
| --- | --- | --- |
| christmas-bed.mp3 | Synthesized from scratch by `scripts/synth_music.py` (celesta-style bells, harp arpeggios, pad, bass, sleigh bells, reverb). An original composition: no samples and no existing tune. | Original, free to use |

- 4:00 exactly (76 bars at 76 bpm), stereo, about -19 LUFS. The reverb tail is wrapped onto the start, so it loops without a seam.
- `src/quiz/sound/MusicTrack.tsx` plays it for the whole video, ducks it under every voice clip and fades it in and out.
  Levels are `MUSIC_DEFAULTS` in that file.
- To change the music, edit the chord and melody lines in `scripts/synth_music.py` and run `python3 scripts/synth_music.py`
  (needs numpy, scipy, ffmpeg). It also rewrites `src/quiz/sound/musicBed.json` (the loop length).

## Current track

| File | Source | Licence |
| --- | --- | --- |
| hearthside-morning.mp3 | "The Hearthside Morning", an instrumental the channel owner generated and supplied. Loop edit: cut at 176.0 s (10560 frames at 60 fps), the last 4.5 s of ring-out added onto the first 4.5 s so it loops without a seam, gain -6.8 dB (about -19 LUFS). | Per the owner's generator plan: confirm it allows commercial / YouTube use. |

`src/quiz/sound/musicBed.json` points at this file. The earlier synthesized bed (`christmas-bed.mp3`) is kept as a fallback: set `file` back to it and `sec` to 240.
