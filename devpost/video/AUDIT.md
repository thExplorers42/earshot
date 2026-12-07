# AUDIT: Earshot demo film (`final.mp4`)

What is real, what is staged and what is AI, shot by shot. Film times are approximate (±0.5 s).

| Film | Source | Real | Staged / AI |
|---|---|---|---|
| 0:00–0:13.5 | `final-captions.mov` 104.0–117.5 s (the Lens's "Start again" replay) | Real Lens frames in Preview: Leo arriving with his caption beside him, then Maya, with the Lens's chime and the speakers' audio | Speakers are scripted 3D characters with TTS voices. Friend VO (f01) and narrator VO (n01) are ElevenLabs AI voices. Shown first, although it was recorded last |
| 0:13.5–0:17 | title card | — | Rendered card: "Earshot" / "Every voice, in sight." |
| 0:17–1:05 | captions take 10.0–58.0 s | In-Lens title and menu, the "Show me speech" pinch, How it works, Leo's off-view cue and chime, the turn to Leo with his caption waiting beside him, Maya's line, the "Missed that?" recap | Pinches and camera turns came from scripted Preview controls (MCP). VO n02, f02, n03, f03 |
| 1:05–1:21 | captions 63.0–79.0 s | Maya line 4, Spanish caption ("Todavía no. Se acabó la sopa: pasta."), Leo's line 5 starting out of view | Spanish is a pre-written translation. VO n04 |
| 1:21–1:39.5 | captions 84.5–103.0 s | Turn to Leo, line 5 caption, finale rings and chime, the "Conversation complete" summary (the Lens's own text: "5 lines started out of view") | VO f04 restates the Lens summary |
| 1:39.5–2:21 | `final-guide.mov` 19.0–60.5 s | Guide mode: the café slides away, "Audio guide on", clock callouts (11 and 12 o'clock), pings, floor rings, the chair warning, the arrival line | The walk was driven by scripted camera moves. Object positions are hand-placed markers ("simulated scene understanding", which the Lens shows on screen). VO n05, n06, f05 |
| 2:21–2:34.6 | four montage cards | Design brief excerpt (`devpost/design-brief.md`), real MCP log lines (`evidence/mcp-calls.log`, with pid, port and paths stripped), LEAF table (`evidence/leaf-results.json`, 18/18), before/after (`evidence/visual-upgrade/*-2-leo-caption.png`) | Card layout is ours. VO n08 |
| 2:34.6–2:39.6 | end card | — | VO n07 |

## Audio
- Lens audio (chimes, sonar pings, Maya/Leo TTS lines, guide callouts) is the real Preview output, recorded window-only. It is ducked under the narration with a sidechain compressor.
- Narration: ElevenLabs `eleven_multilingual_v2`. The narrator is "Brian" (n01–n08) and the friend (the Deaf diner, first person) is "Jessica" (f01–f05). Text: `narration/v2/lines.tsv`.
- Music: a procedurally synthesized bed (`bed.py`: additive plucks, a pad and bass over Cmaj9, Am7, Fmaj7, G6). Not sampled, not AI.

## Known weak spots
- 1:46–1:51: a 4.7 s near-static hold on the distant table while the guide's first callout plays (the picture is still live).
- The ElevenLabs narrator says "CLAD" so it can sound like "Kialad" (heard in an STT check of the mix).
- The Lens UI text is small because the portrait Preview panel fills only 672 of the 1920 px width.

## Not in the film (true of the build)
- No live speech recognition and no live translation. No on-device recording: everything is Lens Studio Preview.
- No speed-ups. Cuts only remove dead holds.

## Build
- Render script: `devpost/video/build_film_v2.sh` (ran on an Azure burst VM). Earlier renderer `build_film.sh` was for the interim takes and is unchanged.
