# Background music

| File | Source | Licence |
| --- | --- | --- |
| christmas-bed.mp3 | Synthesized from scratch by `scripts/synth_music.py` (celesta-style bells, harp arpeggios, pad, bass, sleigh bells, reverb). An original composition: no samples and no existing tune. | Original, free to use |

- 4:00 exactly (76 bars at 76 bpm), stereo, about -19 LUFS. The reverb tail is wrapped onto the start, so it loops without a seam.
- `src/quiz/sound/MusicTrack.tsx` plays it for the whole video, ducks it under every voice clip and fades it in and out.
  Levels are `MUSIC_DEFAULTS` in that file.
- To change the music, edit the chord and melody lines in `scripts/synth_music.py` and run `python3 scripts/synth_music.py`
  (needs numpy, scipy, ffmpeg). It also rewrites `src/quiz/sound/musicBed.json` (the loop length).
