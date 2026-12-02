# Build Log — ch01-opening

- Installed `cth9191/animate` skill and migrated Ch 1 opening to native `pieces/ch01-opening/` pixel-art canvas pipeline.
- Reused `faster-whisper` timestamps from `tts/output/01_ch01_anim.mp3` (73.72s) and transparent PNG cutouts in `pieces/ch01-opening/assets/`.
- Fixed HUD zone label x-offset (`668px`), Scene 3 `MAIN QUEST 90D` badge width, and Scene 6 single-line caption wrapping after visual inspection of `look_check.png`.
- Exported `renders/final.mp4` (1920x1080, 24fps, 74.50s, 6.43 MB) and `renders/share.mp4` (5.11 MB).
- Review metrics: 1788 frames decoded, 0 flat frames, integrated loudness `-14.4 LUFS`, true peak `-1.5 dBFS`, payoff fanfare peak at `66.7s (-9.3 dBFS)`.
- Status: Approved by user; ready for next animation segments (Ch 4, Ch 5, Ch 7).
