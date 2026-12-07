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

## Recut v2 (02:37 IST, 8 Dec): this is now final.mp4; v1 is kept as final_v1.mp4
- **New opening:** the friend's family-dinner memory, spoken over a designed card. No dinner was filmed. Then a card with WHO figures: 430 million people with disabling hearing loss and 2.2 billion with a vision impairment (WHO fact sheets on deafness and hearing loss, and on blindness and vision impairment).
- **New vision beat:** Earshot's own mission line, over a card with four real stills from the recording.
- **Cards:** all are new HTML designs (Fraunces, Inter and IBM Plex Mono), rendered as stills. The build cards show real artefacts: the design brief, MCP log lines with timestamps converted to IST, the LEAF results, and the before/after pair.
- **Voices:** the six new lines use ElevenLabs eleven_v3 (Brian and Jessica). The middle lines are reused from v1.
- **Edit:** about 4 s cut from the guide walk, where a callout repeated. Nothing was sped up. The new narration plays at 1.05× tempo.
- **Checks:** duration 169.9 s, −15.9 LUFS. A transcription of the final mix (gpt-4o-transcribe-diarize) heard every line in order with no overlaps. The one static stretch is 107.0–111.7 s, early in the guide. Nobody has listened to the film by ear.

## Recut v3 (03:08 IST): this is now final.mp4; v2 is kept as final_v2.mp4
- **Opening:** two AI-generated photoreal stills (FLUX.2-pro) of one hard-of-hearing girl at a family dinner, animated with a push-in, grain and a "[ laughter ]" caption. No real person is shown.
- **Cards:** every card is in the Skills Atlas "lumen" style. A lumen stage plate replaces the black sides behind the Preview footage. The cue timecodes on the cards are decorative, not synced to the edit.
- **Narration and audio:** identical to v2 (transcription verified). The narration runs through the vision and process cards and the end.
- **File:** 94 MB at 4.3 Mbps, so it fits under GitHub's 100 MB file limit.
