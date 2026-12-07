# Lens Under Evaluation

**Original prompt (verbatim; lines 1–6 of `.coordination/winning-pass-cap.md` plus §1 of `.coordination/vision-expansion.md`):**

> YOUR UPGRADE: Across the Table. The overlap fix is confirmed: I looked at the new mouse-language.png. Suggested direction; use your judgment:
> - **Signature moment, first 30 s:** someone the user can't see speaks, for example a second fictional diner behind or beside them, or a waiter calling their name. A small edge arrow and a soft pulse appear at the edge of the view. When the user turns toward it, the caption is waiting, anchored beside that speaker. Deaf and hard-of-hearing people miss exactly this today. It's the "out of view → edge hint" habit, done for accessibility.
> - **A real conversation, not one line:** two fictional speakers and 3–5 short turns. Each caption sits beside its own speaker, so position alone shows who's talking, and it fades after a reading window. Add a "missed that?" recall at the table edge: one big pinch brings back the last few lines.
> - **Translation stays:** use a per-speaker or global English/Spanish toggle, and keep the buttons clear of every speaker.
> - **Try real speech recognition:** the pack says Preview can enable live microphone input, and that LensStudio:AsrModule exists (see EasyTeleprompter's README and Docs/api-status.md under learn-specs-context/specs/github/packages). If AsrModule actually transcribes in Preview, add a clearly labeled "Live mic (preview)" mode. Keep scripted mode as the default and the fallback. If it doesn't work, record the exact error and keep "Scripted demo · No mic". Never claim device behavior you haven't verified.
> - **Scope:** sign language and blind navigation stay as future directions.
>
> ## 1. Across the Table → one Lens that turns sound into sight and sight into sound
> Unifying line, for example: *"Your senses, bridged."* Two personas share one Lens through profile modes.
> - **Deaf and hard-of-hearing (built):** captions beside each speaker, the off-view cue and the recall. Real translation comes through our own STT and LLM proxy if the live path works; otherwise it stays scripted.
> - **Blind and low-vision (new): audio wayfinding with spatial sound.**
>   - Within one simple "Describe / Guide me" pinch, the Lens speaks short spatial callouts *from the real direction* of things in the preview scene: "Chair, one step ahead, left." "Doorway, two o'clock." "Step down."
>   - Use TTS (Foundry gpt-4o-mini-tts) and spatial audio sources placed at those objects, plus a gentle sonar tone that rises as you approach the target table.
>   - Recognition is a **labeled stand-in**: pre-placed, hand-authored markers in the scene ("simulated scene understanding"). Live camera vision isn't possible in Preview.
>   - Show it visually in the video with faint outlines and an "audio-first mode" label, because judges watch on a screen.
> - **Story:** a blind diner is guided to the café table by sound, and a Deaf friend follows the conversation through captions, in the same Lens and the same café.

| Field | Value |
|---|---|
| Project | `/Users/saurabh/.t3/worktrees/ar-with-specs/specs-conversation-3f2b86a4a63135cb/Across the Table` (loaded project verified by the runner's project-path probe) |
| Evaluation time | 2026-12-07, 18:22–18:35 UTC |
| Level | medium (no LEAF run by this evaluator) |
| Status | complete (with stated limitations and a contract-budget deviation, see below) |
| Lens Studio | 5.25.1 (per project README and log path); Preview 1, Spectacles Interactive Preview, simulated room |
| Frames directory | `/Users/saurabh/.t3/worktrees/ar-with-specs/specs-conversation-3f2b86a4a63135cb/Across the Table/eval_frames/20261207T182243Z-medium/` |
| Transport | Lens Studio MCP reached through a pid-guarded JSON-RPC runner (`flow.mjs`), not native `mcp__lens-studio__*` tools |
| Device-only items | Real head/body walking for the audio guide, audible spatialization, sonar audibility, display FOV on hardware, real ASR |

**Evaluation limitations.**
- L1: The caller asked for "a handful of frames" covering both profiles and permitted one camera yaw. This exceeds the skill's medium budget (exactly one overview still, no camera moves). Six stills and one yaw (+45°) were taken; the contract validator's medium rules flag this (see `evaluation_result.json`).
- L2: The deterministic `capture_driver.py` was not used; the timeline was executed by the caller's `flow.mjs` runner in two scripted sequences without agent thinking between operations. `capture_config.json` records the executed plan.
- L3: No `scene-graphql` / `asset-graphql` queries were made; the scene was understood from scripts and logs.
- L4: Audio was not heard; all audio statements come from code and log prints.
- L5: Still frames cannot show fades, pulses, lip-sync, or the sonar ring "breathing".
- L6: Preview camera can only rotate in this run; walking toward the seat (guide arrival) was not exercised.
- L7: LEAF results quoted below are pre-existing entries in `evidence/mcp-calls.log`, not run by this evaluator.

## Lens description and current state

### Visual and audio observations

**The scene as a viewer sees it.** The Lens places the user in a dim, warm-toned café-like room. The visible content sits inside a rectangular display window (roughly the middle 70% of the frame height); above and below it the simulated room is darker. This is the Spectacles display area in Preview and is not Lens-authored. Two life-size human stand-ins share the table. Maya, a pale-skinned woman with short dark hair in a cream sweater, sits directly ahead, slightly left. Leo, a dark-skinned man in a light-blue short-sleeved shirt, is about 42° to the right and out of view at the default heading. Both are MakeHuman-style figures. They read clearly as people, with fairly realistic faces and hands, but their clothing is flat and untextured and their eyes look slightly glassy. Ornate dark-wood café chairs, a round table with a croissant on a plate, and wall art made of dot patterns complete the setting. Text is white or warm-amber on the dark room in a clean sans-serif (Atkinson Hyperlegible per code) and is legible in every frame. Controls are two flat grey rounded rectangles stacked to the right of the facing speaker. Overall it reads as a calm, coherent, low-light scene. The people dominate the view because they are close and large: Maya's head-and-torso fills the left half of the default view.

**Per frame (all 397×640, downsampled from 745×1200 Preview captures):**
- `preview_01_title.png` (t≈+5.8 s, default view): Maya ahead-left. To her right, amber "Hi!" and white "Choose how you join the table." with buttons "Show me speech" and "Guide me by sound". The welcome text sits in a right-hand column well away from Maya's face.
- `preview_02_captions_cue.png` (t≈+13.2 s, default view, ~3.4 s after choosing Show me speech): a large amber "Leo →" with white "is speaking" in the upper right of the view. Below it, mint "Scripted demo · synthetic voices" and amber "Maya". The buttons now read "Missed that?" and "Show in Español". Maya is idle. The arrow cue sits about 13° right of centre, inside the view rather than at its outer edge.
- `preview_03_captions_leo.png` (t≈+14.4 s, yaw +45° toward Leo): Leo fills the left half of the view, close and large, cut off at the display-window bottom. Beside him on the right: mint "Scripted demo · synthetic voices", amber "Leo · line 1 of 5", white caption "Hi! Sorry I'm late. Is this seat free?", then "Missed that?" and "Show in Español", which have followed to sit under Leo's caption. The caption was waiting when the view arrived. A faint vertical lighter band (a curtain fold or window-glass edge) crosses Leo's face and shoulder. Leo's facial expression is neutral and slightly frowning.
- `preview_04_captions_later.png` (t≈+20.9 s, default view): Maya is speaking ("Maya · line 2 of 5", "It's yours. I saved the one by the window."), with her mouth open and teeth visible. Her right arm is extended horizontally across the view in the scripted pointing gesture. **The arm passes in front of the "Show in Español" button, partially hiding its label, and extends past the right edge of the view.** The arm looks stiff and straight, like a T-pose limb, and the sleeve is untextured.
- `preview_05_guide_start.png` (t≈+59.9 s on the evaluation clock, default view, ~3.5 s after choosing Guide me by sound): the café has slid forward so the user now sees it from about 2.4 m back. Maya (seated, left) and Leo (standing, centre-right, beside his chair) are smaller. Mint "Audio-first mode · simulated scene understanding" and white "Audio guide on. Walk toward the tone." sit in front of the scene, and a large "Stop guide" button covers the table area. **The callout text runs across Leo's chest and the Stop guide button covers Leo's legs and the table.** A large ornate chair back in the left foreground partly overlaps Maya.
- `preview_06_guide_later.png` (t≈+65.4 s, default view): same composition, with the callout changed to "Your seat, 11 o'clock, three steps." No amber outline rings around the seat, chair, or table are visible in either guide frame. By code they are drawn at floor level, below the display window from this pose.

**Scene-reasonableness checks.**
- *Orientation:* both speakers stand upright and face the user. Text panels face the user. Nothing is upside-down.
- *Alignment to the user:* the captions payoff needs a ~40° turn to the right, which is intended by design and announced by the cue. The default view frames Maya and the controls well. In guide mode the content is placed ahead and is visible without turning.
- *Sizes:* text is readable at all sizes seen. Speakers at ~1 m are large, so their heads and torsos crowd the display (Leo in `preview_03` fills half the view).
- *Inter-object relations:* Maya's pointing arm overlaps the Spanish toggle (`preview_04`). Guide HUD text and the Stop guide button overlap Leo and the table (`preview_05/06`). The foreground chair overlaps Maya in guide mode. No floating or sunk objects were seen.
- *Asset quality:* human figures are mid-fidelity and plausible. Clothing is untextured or flat-shaded. Furniture is detailed (Poly Haven CC0). Style is consistent.
- *Animation:* not assessable from stills. Maya's mouth is open in `preview_04` and her arm is extended, which is consistent with talk and point clips being driven.

**Audio (code and log only, not heard).** Logs show `voice line1 from Leo`, `voice line2 from Maya`, and `voice line3 from Leo`, so synthetic voice clips (`Assets/Audio/Voices/line1–5.mp3`) were triggered from per-speaker AudioComponents with `spatialAudio.enabled = true`. Other configured audio: a cue chime played at the unseen speaker's position, a café ambience bed (ducked while someone speaks), UI clicks and toggles, a finale sound, and in guide mode pre-generated voice clips (`guide_start`, `obj_seat`, `clock_1..12`, `steps_1..3`) spoken from a source moved to the target marker's position, plus a `sonar_ping` whose *interval* shortens as the seat gets nearer (`pingInterval`). The sonar's pitch does not rise. Audibility and the quality of spatialization are **unverified**.

### Experience and progression

**Capture plan (high level).** Sequence 1: refresh Preview, wait for the title to pass, capture the mode choice, pinch "Show me speech", wait for Leo to start talking off-view, capture the default view (cue), turn the preview camera 45° right toward Leo, capture the waiting caption, reset the camera, and after ~6 s capture Maya's reply. Sequence 2: refresh, pinch "Guide me by sound", and capture the guide HUD at about 3.5 s and 9 s. The camera was reset at the end.

**Observed loop.** Title ("Across the Table / Your senses, bridged.", not captured) → mode choice (`preview_01`) → captions profile: short intro, then Leo speaks off-view. An amber "Leo →" cue appears (`preview_02`), and the script holds the conversation until Leo is within 12° of view. On turning, the caption is waiting beside Leo, numbered line 1 of 5 (`preview_03`; log `saw Leo: Hi! Sorry I'm late…`). Back at the default view, Maya answers with her caption beside her (`preview_04`; log `saw Maya…`, `voice line3 from Leo` then queued). Guide profile: the café slides forward, then the audio-first label, intro line, and a repeating seat callout (`preview_05`, `preview_06`).

**Furthest state reached.** Captions: turn 3 of 5 voiced (line 3 started off-view after `preview_04`). Guide: the first directional callout, repeating. Not witnessed by this evaluator: the "Missed that?" recall panel, the Spanish captions, caption fade-out, the end-of-conversation summary and finale, guide obstacle and table callouts, and guide arrival ("You're at your seat"). After the capture, the log shows the guide still running and repeating "Your seat, 11 o'clock, three steps." about every 3.9 s, because the preview user does not walk. The Preview was left in that state; the camera was reset.

### Implementation and checks

- **Structure.** `AcrossTheTable.ts` (867 lines) builds everything at runtime: a world-fixed café root at the wearer's eyes, table and chairs (GLB prefabs), two speaker "surfaces" (Maya ahead, Leo on a stage rotated −42°), each with a caption column (simulation label, name/line counter, caption), a voice source, and a chime source. A shared two-button UIKit control strip follows whichever speaker is faced. A camera-locked edge cue and a guide HUD are also built, along with three guide markers with amber ring outlines. `ScriptedConversation.ts` is a pure, testable model: 5 turns with pre-authored Spanish, a 12 s reading window, 0.8 s fade, a 15 s recall window over the last 3 lines, and a conversation that waits until the speaker is seen. `AudioGuide.ts` is a pure model: clock-face bearing, step counts, an obstacle-first callout priority, a 3.5 s callout gap, and a ping interval. `SpeakerRig.ts` drives talk, point, and sit clips and face morphs (log: "clips [Point, Talk, Sit], face morphs 20").
- **Input wiring.** Buttons use `onTriggerUp` with a 0.8 s debounce. Both pinches during this run resolved and changed state (log `primary → captions / intro`, `audio guide started`).
- **Honest labeling.** Captions show "Scripted demo · synthetic voices". Guide shows "Audio-first mode · simulated scene understanding". There is **no live-mic mode or ASR code** in the current scripts. The README and `evidence/live-mic-asr-preview-log.txt` record that an earlier AsrModule attempt failed in Preview with a 401 and "Login to My Lenses is required…". The label used is "Scripted demo · synthetic voices", not the prompt's literal "Scripted demo · No mic".
- **Logs (this run).** No `E` lines from the Lens. Warnings are engine-level only: a depth-format fallback, and `SceneMaterialBatcher` "batching retries exhausted" for several text visuals. Lens prints are listed above.
- **LEAF.** LEAF not run (medium effort). Pre-existing entries in `evidence/mcp-calls.log` (same Lens Studio instance, pid 36238, 18:16–18:21 UTC, not run by this evaluator): `across_onboarding`, `across_offview_cue`, `across_translate`, `across_recall`, and `across_audio_guide` succeeded. `across_complete_replay` failed at 18:18:25, then succeeded at 18:21:09. `GuideScenario.ts` asserts the label, the intro callout, a clock-face callout, `Outline` visible, and arrival after a scripted `walkTo`. `evidence/leaf-results.json` is stale: it predates the guide and lists a removed `across_live_mic` scenario.
- **Evidence disagreement.** LEAF asserts `Outline` visible in guide mode, but no outline ring is visible in `preview_05/06` from the default pose. The rings are enabled but rendered at floor level, outside the display window.
- **Cleanup.** Not needed: no project, scene, asset, or script changes were made. Preview state changes were limited to refreshes, two pinches, and a camera yaw that was reset.

### Observed failures and limitations

- **F1 — Pointing arm covers a control** (Lens). Maya's line-2 point gesture extends her arm horizontally through the "Show in Español" button and beyond the view edge. Repro: Show me speech → turn to Leo → back to default during line 2. Evidence: `preview_04_captions_later.png`. Impact: the button label is partly hidden while she speaks, which conflicts with "keep the buttons clear of every speaker". Suspected cause: the control strip sits in the caption column at Maya's right, and the point clip's arm sweeps through the same region.
- **F2 — Guide HUD and button overlap a speaker and the table** (Lens). In guide mode the callout text crosses Leo's chest and the Stop guide button covers Leo's legs and the table top. Evidence: `preview_05_guide_start.png`, `preview_06_guide_later.png`. Impact: lower readability and a cluttered "judges watch on a screen" view. The same table is the target of the guidance.
- **F3 — Outline rings not visible from the default guide view** (Lens, partly display FOV). The prompt asks for faint outlines on screen. The code places amber rings at floor level, and none appear in either guide frame. Evidence: `preview_05/06`, `AcrossTheTable.ts` `buildGuideMarkers`. Impact: the visual stand-in for scene understanding is not apparent to a screen viewer without looking down.
- **F4 — Edge cue sits inside the view, not at its edge** (Lens, minor). "Leo →" is placed about 13° right of centre and is fairly large. It reads as an inline label rather than "a small edge arrow". Evidence: `preview_02_captions_cue.png`. The code comment says this is deliberate so it stays inside the Specs display.
- **F5 — Guide repeats the same callout indefinitely when the user does not move** (Lens behaviour, observed in logs). It said "Your seat, 11 o'clock, three steps." more than 15 times at a ~3.9 s cadence after the capture. Impact: repetitive in Preview. On device, walking would change it. Not a crash.
- **F6 — Sonar "rises" by rate, not pitch** (code finding, unverified audibly). `pingInterval` shortens toward the seat, and a single `sonar_ping` clip is reused.
- **F7 — No live-mic mode** (Lens scope). ASR was attempted earlier and documented as failing, as the prompt allows. The scripted label wording differs from "Scripted demo · No mic".
- **F8 — Speakers crowd the display** (Lens, composition). At ~1 m, Maya's or Leo's head and torso fill about half the view (`preview_01–04`), and Leo is cut by the display-window bottom.
- **E1 — Evaluation budget deviation** (evaluation). Six stills and one yaw were taken at medium per the caller's instruction, so the medium contract checks fail.
- **E2 — Unwitnessed flows** (evaluation coverage). Recall, Spanish, fades, completion summary, guide arrival, and all audio were not observed by this evaluator. Pre-existing LEAF entries cover several of them.

### Noteworthy strengths

- The signature moment works as described in Preview. The conversation genuinely waits for the user to turn, and the caption is already beside Leo with a "line 1 of 5" counter when the view arrives (`preview_03`). This is backed by log `saw Leo…` occurring after the turn.
- Captions are per-speaker and spatially anchored. The control strip migrates to whichever speaker is faced (`preview_02` vs `preview_03`).
- Both profiles coexist in one café, chosen from one start screen, and each is visibly labeled as scripted or simulated.
- The conversation and guide logic is separated into pure, Node-testable models, and voice lines are real synthetic audio rather than silent text.

## Expectations vs. realizations

**Phase A expectations (unchanged, written from the prompt only):**

*Intended experience.* "Across the Table" is a single Spectacles accessibility Lens set in a café that "bridges senses" for two personas through profile modes. For a Deaf or hard-of-hearing user it turns sound into sight: a short scripted conversation between two fictional speakers appears as captions anchored beside each speaker, a speaker the user cannot see is announced by an edge arrow and soft pulse, and a "missed that?" recall restores recent lines; English/Spanish translation is available. For a blind or low-vision user it turns sight into sound: a "Describe / Guide me" pinch speaks short spatial callouts from the real direction of hand-authored scene markers ("Chair, one step ahead, left"), with a sonar tone rising as the user approaches the target table, all labeled as simulated. The payoff is the moment the user turns toward an unseen voice and finds the caption already waiting beside that speaker, and (second persona) being guided to the table by sound. The intended feeling is calm, legible, and respectful: inclusion rather than a tech demo.

*Explicit elements:* two fictional speakers; captions beside their own speaker that fade after a reading window; an off-view edge arrow plus soft pulse; a "missed that?" recall at the table edge (one big pinch brings back the last few lines); an English/Spanish toggle with buttons clear of every speaker; "Scripted demo · No mic" by default, and "Live mic (preview)" only if ASR works; profile modes for both personas; blind mode with TTS spatial callouts from object directions, spatial audio sources at objects, a sonar rising on approach, faint outlines, an "audio-first mode" label, and a "simulated scene understanding" label.

*Expected interactions:* pinch to choose a profile; a head turn reveals the waiting caption; pinch recall; pinch the language toggle; pinch Guide me for callouts; approaching changes the sonar.

*Success criteria:* (1) within ~30 s an unseen speaker talks with an edge arrow and pulse, and turning shows the caption anchored beside them; (2) 3–5 turns between two speakers, each caption beside its speaker and fading; (3) a big recall that restores the last few lines; (4) a working EN/ES toggle clear of speakers; (5) a blind/low-vision profile in the same Lens with directional spoken callouts, approach sonar, and audio-first and simulated labels; (6) honest labeling throughout.

*Ambiguities and assumptions:* speakers may be avatars or anchors; TTS may be pre-generated; translation may be scripted; the live-mic mode is conditional; audio cannot be judged from stills; "same café" implies a shared layout; sign language and broader blind navigation are out of scope.

| Requirement or expectation | Observed result and evidence | Status |
|---|---|---|
| Unseen speaker talks within the first 30 s, with an edge arrow and soft pulse | Leo speaks off-view ~3 s after choosing captions (~13 s after load). "Leo → is speaking" is shown (`preview_02`, preview capture). The pulse (alpha and position oscillation) is in code only. The cue sits ~13° in, not at the view edge (F4). | Partial |
| Turning reveals a caption already waiting, anchored beside that speaker | `preview_03` (preview capture after yaw +45°) shows "Leo · line 1 of 5 / Hi! Sorry I'm late…" beside Leo. The log confirms it was revealed on seeing him. | Met |
| Two fictional speakers, 3–5 short turns | Maya and Leo are visible (`preview_01–05`). 5 turns are authored (code). Turns 1–3 were voiced in this run (log). The full 5 were not witnessed here (pre-existing LEAF complete_replay passed at 18:21). | Partial (turns 4–5 unverified by preview) |
| Each caption beside its own speaker; position shows who talks | Leo's caption is beside Leo (`preview_03`) and Maya's beside Maya (`preview_04`) (preview captures). | Met |
| Captions fade after a reading window | Code: 12 s window and 0.8 s fade. Not observable in stills. | Unverified |
| "Missed that?" recall: one big pinch brings back the last few lines | The button is visible (`preview_02–04`). Code shows the last 3 lines for 15 s. The panel was not opened in this run; a pre-existing LEAF `across_recall` passed. The button sits in the caption column at the speaker's side rather than "at the table edge". | Partial |
| English/Spanish toggle, buttons clear of every speaker | The "Show in Español" button is visible. Spanish text was not witnessed (pre-existing LEAF `across_translate` passed). Maya's pointing arm covers the button (`preview_04`, F1). | Partial |
| Scripted mode default, labeled; Live mic (preview) only if ASR works; error recorded | "Scripted demo · synthetic voices" is visible (`preview_02–04`). No live mode exists in the current code. The ASR 401 / My Lenses login error is recorded in `evidence/live-mic-asr-preview-log.txt` and the README. The exact "No mic" wording is not used. | Met (wording differs) |
| Two personas via profile modes in one Lens and one café | Start screen offers "Show me speech" / "Guide me by sound" (`preview_01`). Both profiles run in the same café (`preview_02–06`). | Met |
| Guide pinch produces short spatial callouts from the real direction of things | "Your seat, 11 o'clock, three steps." is shown (`preview_06`) and logged. Code computes the bearing from the marker's position relative to the camera and moves the voice source to the marker. Audible direction was not heard. Only the seat callout was reached (no chair or table callouts without walking). | Partial |
| TTS voice and spatial audio sources at objects | Pre-generated mp3 voice clips with `spatialAudio.enabled` (code and log). Not heard. | Unverified |
| Gentle sonar tone that rises as you approach the target | The `sonar_ping` interval shortens with distance (code). Pitch does not change. Approach was not exercised. | Unverified (design differs: rate, not pitch) |
| Labeled stand-in: "simulated scene understanding" | "Audio-first mode · simulated scene understanding" is visible (`preview_05/06`). | Met |
| Faint outlines visible on screen | Amber floor rings exist in code and LEAF asserts `Outline` visible (pre-existing), but none are visible in `preview_05/06` (F3). | Partial |
| Guided to the café table by sound (arrival) | Not reached: the preview camera was not walked. A pre-existing LEAF `across_audio_guide` (with scripted `walkTo`) passed. | Unverified |
| Calm, legible, respectful feel | Dim warm café, legible Atkinson Hyperlegible text, plain labels (all frames). There is clutter from overlaps in `preview_04–06` (F1, F2), and the speakers crowd the view (F8). | Partial |
| Bonus: line counter ("line N of 5"), control strip following the faced speaker, end summary and finale (code/LEAF) | The counter and strip migration are visible (`preview_02–04`). Summary and finale were not witnessed. | Bonus (counter and strip) |

## Major Issues — Evaluator Must-Fix

No major blockers observed within this evaluation's coverage. Both profiles are reachable from the start screen and the signature captions moment works in Preview.

The following items are not blockers but are the most visible defects:
- **Lens fix, F1:** Maya's pointing gesture covers the "Show in Español" control. This contradicts "keep the buttons clear of every speaker". Minimum correction: move the control strip out of the arm's sweep, or change the point direction.
- **Lens fix, F2/F3:** In guide mode the HUD and Stop button overlap Leo and the table, and the outline rings are not visible from the default view. The audio-first mode's only screen-visible evidence is therefore cluttered and partly missing. Minimum correction: place the HUD clear of speakers, and raise or relocate the outlines into the display region.
- **Evaluation prerequisite, E1/E2:** This medium run exceeded the one-still budget at the caller's request, and it did not witness recall, Spanish, the completion summary, guide arrival, or any audio. Those rely on code and pre-existing LEAF entries only.
