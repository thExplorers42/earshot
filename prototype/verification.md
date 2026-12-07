# Across the Table: verification and criterion map

Build: one Lens, two profiles (Show me speech, Guide me by sound), in [`Across the Table/Across the Table.esproj`](../Across%20the%20Table/Across%20the%20Table.esproj), Lens Studio 5.25.1, Spectacles Interactive Preview.

**Status key.** PASS = evidence in this repo for the current build. PENDING (lead) = needs a fresh screenshot, LEAF log or recording from the lead's Lens Studio instance on the final build. Older evidence from the captions-only build is listed for reference but does not count for the current build.

## What is already verified on the current code

- `node --test prototype/*.test.ts`: **16 of 16 pass** (re-run 2026-12-08 after adding the rising-sonar and no-nag tests). Covers the conversation model (intro state, waiting line, per-speaker captions, language switch, recap pause, summary and restart) and the guide model (clock directions, bearing sign, steps, sonar speed-up, "behind you", obstacle-before-seat order, no callouts once seated, caption length).
- The six LEAF scenarios exist and are registered in [`LeafIndex.ts`](../Across%20the%20Table/Assets/Tests/LeafIndex.ts). Their expected strings match the current code (checked by reading both).
- [`evidence/leaf-results.json`](../evidence/leaf-results.json) is from the **earlier** build (it includes `across_live_mic` and has no `across_audio_guide`). It does not count for the current build.

## Design brief done criteria

| # | Criterion ([design brief](../devpost/design-brief.md)) | Code path | LEAF scenario | Evidence | Status |
|---|---|---|---|---|---|
| 1 | Start: title, then mode choice; instruction and stand-in labels after choosing captions | `AcrossTheTable.ts` `enterWelcome`, `renderSurfaces`, `renderControls`; `ScriptedConversation.ts` `onboardingLine`, `simulationLabel` | `across_onboarding` | Fresh LEAF log + screenshots of title and menu | PASS: LEAF 3/3 consecutive full runs on the final build ([leaf-results.json](../evidence/leaf-results.json)); frames from the final window-only takes |
| 2 | Signature: chime + edge cue for out-of-view Leo, line waits, turn reveals it, controls follow, then the Maya cue | `voice`, `renderCue`, `placeControls`; `ScriptedConversation.tick` | `across_offview_cue` | Fresh LEAF log + screenshots of cue and revealed line | PASS: LEAF 3/3 consecutive full runs on the final build ([leaf-results.json](../evidence/leaf-results.json)); frames from the final window-only takes |
| 3 | Translation in place and back | `pressSecondary`; `toggleLanguage` | `across_translate` | Fresh LEAF log + Spanish screenshot | PASS: LEAF 3/3 consecutive full runs on the final build ([leaf-results.json](../evidence/leaf-results.json)); frames from the final window-only takes |
| 4 | Recovery: Maya points; Missed that? with names; speakers wait; Back to live | `SpeakerRig.update` (Point clip); `toggleRecall`, `closeRecall` | `across_recall` | Fresh LEAF log + recap screenshot | PASS: LEAF 3/3 consecutive full runs on the final build ([leaf-results.json](../evidence/leaf-results.json)); frames from the final window-only takes |
| 5 | End: summary, finale bursts, Start again; Change mode | `renderFinale`, `summarize`, `pressPrimary`, `pressSecondary` | `across_complete_replay` (Change mode is visual) | Fresh LEAF log + summary screenshot + Change mode click | PASS: LEAF 3/3 consecutive full runs on the final build ([leaf-results.json](../evidence/leaf-results.json)); frames from the final window-only takes |
| 6 | Guide: label, clock callouts, sonar, rings, arrival, back to menu | `startGuide`, `updateGuide`; `AudioGuide.ts` `nextCallout`, `calloutClips`, `pingInterval` | `across_audio_guide` | Fresh LEAF log + screenshots of rings, a callout and the "You're seated." menu; listen for the sonar speed-up | PASS: LEAF 3/3 consecutive full runs on the final build ([leaf-results.json](../evidence/leaf-results.json)); frames from the final window-only takes |
| 7 | Spatial and legibility: captions beside speakers, nothing covers a face or hand, readable at about 1 m | Layout constants in `AcrossTheTable.ts` | Visual only | Screenshots at each speaker, 10 cm left and right of the seat, in the final simulated room | PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) |
| 8 | Honesty: stand-in and guide labels visible whenever their mode is active | `simulationLabel`, `guideLabel` | Partly (`across_onboarding`, `across_audio_guide` check the label text) | Screenshots in both modes | PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) |

## THE BAR (winning-pass-cap.md)

| # | Bar item | Evidence path | Status |
|---|---|---|---|
| 1 | Signature moment obvious within 30 s of opening | Captions: Leo's cue appears about 3 s + 2.4 s after the menu pinch (`titleSeconds`, `captionsStartAt`). Film: the guide's rings and voice open the film, the cue lands at 1:15 ([shot list](../devpost/video/shot-list-and-voiceover.md)). Needs a timed screen recording. | PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) |
| 2 | Full loop with the mouse: start, core loop, recovery, end, try again | Criteria 1–6 above; a cold mouse-only run in Preview of both modes | PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) |
| 3 | Every done criterion passes; LEAF covers what it can, the rest listed | Six LEAF scenarios cover criteria 1–6. Visual or audio only: criterion 7, criterion 8 (partly), Change mode, sound direction and the sonar speed-up by ear | PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/): three passing LEAF runs in a row on the final build |
| 4 | Readable at about 1 m, nothing relies on dark content, nothing covers what you look at | Light text with a soft outline (`label()`), brightened props (`build_cafe.py`), Atkinson Hyperlegible font | PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/): final screenshots |
| 5 | Every stand-in labelled; nothing claims to be real | "Scripted demo · synthetic voices" beside each speaker; "Audio-first mode · simulated scene understanding" in guide mode; scene object names say "scripted stand-in speaker" and "Poly Haven CC0". README, submission and design brief state the limits. | PASS for code and docs; screenshots PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) |
| 6 | Evidence saved: state screenshots, LEAF logs, criterion map, README on CLAD/MCP/LEAF, raw recording, shot list, submission | This file; [README](../README.md); [submission](../devpost/submission.md); [shot list](../devpost/video/shot-list-and-voiceover.md); [MCP log](../evidence/mcp-calls.log); [mesh ingest log](../evidence/clad-mesh-ingest.log). `evidence/recording/` and `evidence/visual-upgrade/` are empty. | PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/): recording, before/after screenshots, fresh state screenshots and LEAF log |
| 7 | Critical self-review | The off-view cue with a waiting line, and a café guide by clock and sonar in the same Lens, are not floating panels: both put the information where the thing is. Weak spots: no live speech, hand-placed markers, spatial audio unconfirmed. | Lead to confirm after the cold run |

## Judging criteria

| Criterion | Where the evidence is | Status |
|---|---|---|
| Design: complete, coherent product | Two profiles with title, menu, onboarding line, core loop, recovery (Missed that?, Stop guide), end state (summary, arrival) and retry (Start again, Change mode). [Design brief](../devpost/design-brief.md). | Code PASS; Preview run PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) |
| Technical: CLAD, Lens Studio, MCP, LEAF | [`evidence/mcp-calls.log`](../evidence/mcp-calls.log) (550 log entries), [`evidence/clad-mesh-ingest.log`](../evidence/clad-mesh-ingest.log) (build-mesh ingest for 4 GLBs), [`gen_sfx_cafe.js`](../Across%20the%20Table/tempAssetGen/gen_sfx_cafe.js) (build-sfx), six LEAF scenarios, 14 unit tests | Unit tests PASS; LEAF log on the final build PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) |
| Innovation | Caption held beside an out-of-view speaker with a directional chime and edge cue; spatial guide with clock directions and sonar; both in one Lens | Shown in the film; PASS: window-only takes [`evidence/recording/`](../evidence/recording/) (local, git-ignored) and stills in [`evidence/gallery/`](../evidence/gallery/) recording |
| Presentation | Film [`devpost/video/final.mp4`](../devpost/video/final.mp4), 2:50, with [upload.md](../devpost/video/upload.md) and [AUDIT.md](../devpost/video/AUDIT.md) | PASS |

## Limitations (also in README and submission)

- **Live captioning is not shipped.** AsrModule needs a signed-in, verified Snap account; in Preview it returned "Login to My Lenses is required…" and a 401 ([log](../evidence/live-mic-asr-preview-log.txt), from the earlier build). Not verified in Preview.
- **Own speech-to-text proxy explored, not shipped:** no Microphone audio asset type to create through the Editor API; CLAD specs-internet notes that internet access disables audio and camera without Extended Permissions; AsrModule's voice profile applies bystander speech rejection.
- **Scene understanding is hand-authored markers,** not recognition.
- **Spatial audio, fixed and measured:** the position and distance effects were off by default. They are now enabled, and the camera has an Audio Listener. Off-view Leo measures +4.4 to +5.2 dB right for his chime and +1 to +2 dB for his voice; Maya near centre measures −0.4 dB. See [spatial-audio-check.md](../evidence/audio/spatial-audio-check.md). Preview pans only modestly, and it is not yet verified on device.
- The guide voice plays from one fixed source near the café origin, not from each object. Direction is in the words (clock position).
- No real people filmed. Not tested on physical Spectacles or with Deaf, hard-of-hearing, blind or low-vision users.
