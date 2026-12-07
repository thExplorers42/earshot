# Across the Table: edit list (v1, interim takes)

Story: [`story-brief.md`](story-brief.md). Shots and VO script: [`shot-list-and-voiceover.md`](shot-list-and-voiceover.md).
Renderer: [`build_film.sh`](build_film.sh). Beat anchors: [`beats.env`](beats.env) (re-derive with [`derive_beats.sh`](derive_beats.sh)).
Narration: [`narration/`](narration/) (`narration.json` has text, durations and voice).

## Status of the interim takes (read first)

The edit below is laid out on the real Lens timing measured from the two interim takes, but **neither take can be used for the film as recorded**:

1. **The picture freezes.** `take-captions.mov` stops updating 6.4 s in (stuck on the title "Across the Table / Your senses, bridged." for the whole conversation). `take-guide.mov` stops 19.2 s in (stuck on "Your seat, 11 o'clock, three steps."; the turn, walk, chair and arrival never appear). The audio keeps running. Lens Studio stopped redrawing the Preview while the scripted moves ran (likely the window lost focus or was occluded, or another project's Preview took over rendering).
2. **Foreign audio.** Another Lens's voice is mixed into both takes: "Hi, I'm your simulated instructor… heel of one hand on the lower half of the breastbone… pinch the chest in time with the ring" (a CPR trainer). Guide take 24.5–41.8 s. Captions take 2.7–11.7, 30.9–48.3, 66.7–84.2 s. It talks over Leo's line 3, Maya's line 4 and Leo's line 5, and the 2.5 s "ring" beeps after the arrival are probably the same Lens. ScreenCaptureKit records the audio of the whole Lens Studio app, not just one window.

**Re-record both takes** with only *Across the Table* open in Lens Studio (close the other project or quit its Preview), with the Lens Studio window frontmost and uncovered for the whole take (optionally `defaults write com.snap.lensstudio NSAppSleepDisabled -bool YES`; check the bundle id first). Use the same scripts and filenames. Then run `derive_beats.sh`. It warns about frozen spans and foreign speech.

## Format

1920x1080, 30 fps. The portrait Preview viewport (crop `780:1256:1258:212` of the 2048x1536 window recording, which is the area inside the 1-px black border, so no toolbar or editor UI shows) is scaled to 672x1080 and centred over a blurred, darkened copy of itself. 16:9 is safer than vertical for Devpost and YouTube. There are no word cards: only the Lens's own frames plus one lower third at the close.

Sound: the Lens audio runs throughout (levelled to about −21 LUFS) and ducks **8 dB** (×0.398, 0.3 s in and 0.5 s out ramps) under each narration line. Narration is levelled to about −17 LUFS, and the final mix to −16 LUFS with a −1.5 dBTP ceiling. There's no music yet. The brief's soft piano bed would be a later addition (not generated, not licensed).

## Timeline (film length 1:55)

This is shorter than the 2:30 in the shot list because the Lens's real timing leaves no dead air worth keeping. Both examples reach their payoff. To get closer to 2:30, hold longer in the re-record (see the last section) rather than padding in the edit.

Times are film time. "Take" times are from the interim takes. In `build_film.sh` every in/out is computed from the anchors in `beats.env`, never hard-coded.

| Film | Source take, in–out | Picture | Lens audio | Narration |
|---|---|---|---|---|
| 0:00.0–0:42.0 | guide 12.15–54.17 (`G_P−0.3` → `G_ARR+11.75`) | G2: pinch just happened, café slides ~2.5 m away, rings, HUD "Audio guide on. Walk toward the tone." → "Your seat, 11 o'clock, three steps." → turn, walk, chair, seat ring, "You're seated." menu | intro voice 0:00–0:06, seat callout ~0:06–0:09.6, pings, chair callout 0:23.7, "two steps" 0:29.6, arrival 0:30.3–0:37.0 | **vo_01** 0:10.05–0:18.04 (`G_P+9.75`) · **vo_02** 0:18.62–0:22.80 (`G_CHAIR−5.1`) · **vo_03** 0:37.47–0:41.20 (`G_ARR+7.2`) |
| 0:41.7–0:42.4 | dip to black 0.35 s out / 0.35 s in | handoff | crossfade | |
| 0:42.0–1:22.5 | captions 6.05–46.50 (`C_L1−7.95` → `C_RECAP+8`) | C1–C5: title → menu → pinch **Show me speech** → "How it works" → **Leo → is speaking** cue → turn right, Leo's waiting caption → **← Maya** → turn back, Maya points → line 3 cue → **Missed that?** recap → **Back to live** → turn to Leo | chime + Leo line 1 at 0:50.0, Maya line 2 at 1:01.0, Leo line 3 ~1:11.5, recap ~1:14.5 | **vo_04** 0:42.37–0:49.07 (`C_L1−7.6`) · **vo_05** 0:53.57–0:59.71 (`C_L1+3.6`) · **vo_06** 1:06.27–1:09.27 (`C_L2+5.3`) · **vo_07** 1:14.77–1:20.15 (`C_RECAP+0.3`) |
| 1:22.5–1:32.5 | captions 52.00–62.00 (`C_L4−2.5` → `C_L4+7.5`) | C6: turn back to Maya, line 4, **Show in Español**, back to English | Maya line 4 at 1:25.0 | **vo_08** 1:29.07–1:32.36 (`C_L4+4.1`) |
| 1:32.5–1:35.5 | captions 62.50–65.50 (`C_L4+8` → `C_L4+11`) | C7a: turn to Leo | | |
| 1:35.5–1:55.0 | captions 70.50–90.00 (`C_L5−1` → `C_L5+18.5`) | C7b: Leo line 5 "Pasta for me too. My treat today!", four amber ring bursts, **Conversation complete** summary, hold | line 5 at 1:36.5, finale chime ~1:43.4 | **vo_09** 1:45.47–1:48.38 (`C_L5+9.0`) |
| 1:48.8–1:55.0 | (same) | lower third **"Across the Table · Your senses, bridged."** (Noto Sans 44 px, black@45% box, bottom centre, 0.6 s fade-in) over the live summary frame; picture and sound fade out over the last 1.2 s | café bed | |

The cuts at 1:22.5, 1:32.5 and 1:35.5 remove dead holds: the camera resting on Leo after Back to live, and waiting for line 5. Each cut lands on a static hold, so it reads as a cut, not a jump.

## Beats found in the takes (seconds of each raw take)

These come from audio loudness, STT segments (gpt-4o-transcribe-diarize) and scene changes. Picture beats after the freeze can't be seen and are estimated from the scripted sleeps.

**take-guide.mov** (80.7 s)
- 0–5.5 s: leftover caption state (Leo cue). 6.65: reset, title. 9–11.5: menu "Hi! / Choose how you join the table."
- **12.45 pinch "Guide me by sound"** (`G_P`): the café slides away 12.45–13.8. Intro voice "Audio guide on. Walk slowly toward the tone. I'll call out what's around you." ~12.6–18.1.
- **First callout** "Your seat, eleven o'clock, three steps." ~18.3–21.7 (the HUD text shows from 18.0). Picture freezes at 19.2.
- Turn about 21.5–23 (scripted). Walk from about 26 (scripted).
- **Chair callout** "Chair, ten o'clock, close." 35.87–38.1 (`G_CHAIR`). "Two steps." 41.6–42.3.
- **Arrival** "You're at your seat." 42.42 (`G_ARR`), "Maya is across the table." 45.0–46.6, "Leo's chair is on your right." 47.2–49.1.

**take-captions.mov** (112.4 s)
- 0–5.5 s: leftover state. **6.05 reset, title** (picture freezes at 6.4).
- Pinch "Show me speech" ~11.9 (scripted). Chime/cue: quiet tone ~12.0–13.5 (unverified).
- **Leo line 1** "Hi! Sorry I'm late. Is this seat free?" 14.0–17.3 (`C_L1`). Turn to Leo ~18.4–20.4 (scripted), so the waiting caption shows from ~20.4.
- **Maya line 2** "It's yours. I saved the one by the window." 25.0–27.7 (`C_L2`). Turn back ~28–30.
- Leo line 3 "Perfect. Have you ordered yet?" ~35.5–37.8 (`C_L3`, buried under foreign audio).
- **Recap** pinch "Missed that?" ~38.5 (`C_RECAP`, estimated). Back to live ~43. Turn to Leo ~44–46.
- **Maya line 4** "Not yet. The soup's sold out, so pasta." 54.5–58.5 (`C_L4`). **Español** pinch ~56, back to English ~59.7 (estimated).
- Turn to Leo ~63–65. **Leo line 5** "Pasta for me too. My treat today!" ~71.5–74.4 (`C_L5`).
- **Finale + summary** ~78.4 (line 5 end + `finishDelayMs` 4 s, computed).
- "Start again" → line 1 replays ~104–107, Maya ~109–111.

## Re-deriving after a re-record

```bash
cd devpost/video
bash derive_beats.sh /path/take-guide.mov /path/take-captions.mov > beats.env   # report on stderr
```

What it does:
- **Crop:** detects the 1-px black viewport border, so the window can move.
- **`G_P`:** the first burst of scene changes after the title, which is the café sliding away.
- **Voice anchors:** STT phrase matches ("chair", "you're at your seat", "sorry/late", "yours/window", "perfect/ordered", "soup/not yet", "pasta/treat"), each minus 0.35 s.
- **`C_RECAP`:** the scene-change burst after line 3. If there is none, it falls back to line 3 + 3 s.

Any anchor marked fallback or MISSING needs checking by eye: `ffmpeg -ss T -i take -frames:v 1 f.png`. `build_film.sh` refuses to run if a narration anchor falls outside the kept footage, and it warns if two lines overlap.

## Rendering (on Azure, not the Mac)

Stage the inputs in one folder, keeping macOS metadata out:

```bash
STAGE=$(mktemp -d)/film-in; mkdir -p "$STAGE/narration"
cp take-guide.mov take-captions.mov "$STAGE/"
cp devpost/video/beats.env devpost/video/build_film.sh "$STAGE/"
cp devpost/video/narration/vo_0*.mp3 "$STAGE/narration/"
burst run -s d16 -t 45 -i "$STAGE" -o devpost/video/out -- 'bash "$(find $IN -name build_film.sh | head -1)" "$IN" "$OUT"'
```

The result is `out/across-the-table-film.mp4` (rename to `devpost/video/across-the-table-film.mp4`, and keep any previous cut as `across-the-table-film_v<N>-<label>.mp4`). Alongside it come `film-plan.txt` (segments, VO table, loudness, freeze check), `film-vo-only.m4a` and `film-sheet.png`.

For a quick graph check on a Mac, `FAST=1 bash build_film.sh <dir> <out>` renders at 640x360 ultrafast. It is still a full decode of both takes, so it takes minutes; prefer burst. The Homebrew ffmpeg there has no `drawtext`, so FAST mode skips the lower third.

## For the re-record (to make the story land)

- **Hold the Leo cue longer before turning.** Leo's voice plays as soon as the conversation starts (14.0–17.3 s) and the scripted turn starts ~1 s later, so vo_05 ("…missing that someone is talking to you at all") now runs over the turn and Leo's waiting caption. The brief wants it over the cue, with silence for the turn. In the captions script, raise the first `sleep 6500` after the pinch to about **13000**: that leaves ~7.5 s of cue after his voice. No edit change is needed, because vo_05 stays at `C_L1+3.6` and everything after it is anchored to later beats (`C_L2`, `C_RECAP`, `C_L4`, `C_L5`). The film grows by the extra hold.
- **Hold Spanish ~5 s** (`sleep 3500` → `5500` between Español and English). vo_08 lands after Maya's line 4 ends (~4.1 s after onset), so with the current 3.5 s hold the caption flips back to English under the line "In your language, in the same place."
- **Guide gap is tight but fits.** vo_01 + vo_02 sit in the 14 s between the seat callout and the chair callout (0.9 s clear before "Chair"). If the walk reaches the chair sooner in the re-record, `build_film.sh` warns about the overlap. Then walk slower, or drop vo_02's pause.
- **Lens voices are quiet** in the recording (guide voice about −30 dBFS RMS against a −44 dB bed). The build levels them, but check Preview's volume before recording.
- **Picture check before keeping a take:** `derive_beats.sh` prints any frozen span longer than 3 s. A good take has none during the scripted moves.
- The **title card at 0:42** (start of the captions segment) is the Lens's own title "Across the Table / Your senses, bridged." It works as "same Lens" for the handoff, but it pre-empts the closing name. If the lead prefers, start the segment at the menu instead (`C_L1−5.1`), with vo_04 anchored at `C_L1−5.0`. vo_04 is 6.7 s, so it would then overlap Leo's chime by ~1.6 s. The other way is to re-record with a longer menu hold before pinching.
