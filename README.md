# Across the Table: your senses, bridged

A Snap Spectacles Lens for one café table and two kinds of guest. If you are Deaf or hard of hearing, it puts each person's words beside that person and tells you when someone out of view starts talking. If you are blind or have low vision, it guides you to your seat by sound. Both profiles are in one Lens, in one scene.

- Demo video: _link to be added after upload_
- Planning docs: [`devpost/`](devpost/) ([design brief](devpost/design-brief.md), [submission text](devpost/submission.md), [video story brief](devpost/video/story-brief.md), [shot list and voiceover](devpost/video/shot-list-and-voiceover.md))
- Verification: [`prototype/verification.md`](prototype/verification.md)
- Credits and licences: [`evidence/CREDITS.md`](evidence/CREDITS.md)

## Run it

1. Install Lens Studio 5.25 (we used 5.25.1).
2. Open `Across the Table/Across the Table.esproj`.
3. Open the Preview panel, choose the Spectacles device, and use Interactive Preview. You don't need Spectacles glasses.
4. Pinch (click) the buttons with the mouse. Turn the preview camera to look left and right.

The background is a **simulated room in Lens Studio Preview**. On glasses, your real room is the background. The Lens places only the café table, the chairs and the two speakers.

Optional, from the repo root: `node --test prototype/*.test.ts` runs the 14 unit tests for the conversation and guide models (Node 23.6 or later, which runs .ts files directly; we used Node 26).

## What it does

**Opening.** The title "Across the Table" grows in with an easeOutBack overshoot and a short sound, with "Your senses, bridged." under it. After about 3 seconds (or one pinch) you get two choices: **Show me speech** and **Guide me by sound**. (`AcrossTheTable.ts`: `enterWelcome`, `renderSurfaces`, `renderControls`)

**Show me speech (Deaf and hard of hearing).** Two seated speakers, Maya and Leo, have a five-line café conversation.
- Each line appears beside the person who said it, with their name and "line N of 5". Position alone tells you who is talking.
- Leo sits 42° to your right, outside the Spectacles view when you start. When a speaker out of view starts a line, a soft chime plays from their side, and an amber edge cue ("Leo →  is speaking") pulses at the edge of the view. Their voice starts 0.35 s after the chime.
- The line **waits** until you turn toward the speaker. Nothing moves on while they are out of view.
- Maya points toward the window as she says "I saved the one by the window."
- **Missed that?** shows up to the last three lines with who said each. The speakers wait while it is open. **Back to live** resumes.
- **Show in Español** switches the visible captions to Spanish in place, and back.
- After line 5, four amber rings burst about 0.28 s apart with a rising sound, and a summary shows: "You followed all 5 lines: 3 from Leo, 2 from Maya. 5 lines started out of view, and the arrow led you to each one." **Start again** replays; **Change mode** goes back to the choice.
(`ScriptedConversation.ts`, `AcrossTheTable.ts`: `voice`, `renderCue`, `renderFinale`)

**Guide me by sound (blind and low vision).** The café moves about 2.5 m ahead and to your left, and an audio guide walks you to your seat.
- A calm synthetic voice says "Audio guide on. Walk slowly toward the tone." Then it gives short callouts with a clock direction and a step count, such as "Your seat, eleven o'clock, three steps." A chair near your path is announced first ("Chair, twelve o'clock, close."), and the table once when it comes within reach. If the seat is behind you, it says "Your seat, behind you. Turn around."
- A sonar ping plays from the seat. It speeds up from 1.6 s to 0.22 s between pings as you get closer.
- Faint amber outline rings mark the seat, the table and a stray chair, so a sighted viewer can see what the audio is doing. The seat ring pulses with each ping. A small heads-up line shows the last callout, with the label **Audio-first mode · simulated scene understanding**.
- Within 55 cm of the seat, the guide says "You're at your seat. Maya is across the table. Leo's chair is on your right." Then the Lens returns to the mode choice, with "You're seated." over it.
(`AudioGuide.ts`, `AcrossTheTable.ts`: `startGuide`, `updateGuide`)

**People and sound.** Maya and Leo are MakeHuman people built with MPFB in Blender. They use Quaternius animation clips (seated idle and seated talking) and a pointing clip we built on top of the talking clip. Their mouths move with visemes driven by the loudness of each line's synthetic voice, and they blink every 2 to 5 seconds. Each voice plays from its speaker as a spatial audio source. A quiet café murmur plays underneath, at half volume during the conversation. (`SpeakerRig.ts`, `tools/humans/build_speaker.py`, `tools/voice/make_voices.py`)

## Who it's for

- **Deaf and hard-of-hearing people** in group conversations. Phone captions put every voice in one box below your eyeline, and nothing tells you that someone behind you has started talking.
- **Blind and low-vision people** finding a seat in a busy place. The guide speaks short directions from a fixed point of view (clock face, steps) and uses a tone that speeds up as you close in.

All audiences, settings and copy are our assumptions. We have not tested this with Deaf, hard-of-hearing, blind or low-vision users yet.

## What is real and what is simulated

| Part | In this build |
|---|---|
| Speech in "Show me speech" | **Scripted.** Five fixed lines in English and Spanish. Labelled **Scripted demo · synthetic voices** beside each speaker. |
| Voices | **Synthetic** (Azure AI Foundry gpt-4o-mini-tts), pre-generated, played as spatial audio from each speaker. |
| Spanish | **Pre-written** translations, not a live translation service. |
| Maya and Leo | **Stand-in people**, original archetypes built from CC0 MakeHuman parts. Not modelled on any real person. No real people were filmed. |
| Object recognition in "Guide me by sound" | **Hand-placed markers**, labelled **simulated scene understanding**. The Lens does not recognise anything with the camera. |
| Walking | In Preview you move the preview camera. In the LEAF test the café is moved toward the viewer instead (Preview owns the camera pose). |
| Room | **Simulated room in Lens Studio Preview.** |
| Café props | Real Poly Haven models (table, chairs, tea set, croissant), placed by the Lens. |

## Limitations

- **Live captioning is not shipped.** Snap's on-device speech recognition (AsrModule) needs a signed-in, verified Snap account. In Lens Studio 5.25.1 Preview it refused with "Login to My Lenses is required for testing of the VoiceML API in the Preview panel." and a 401 on the token fetch ([log](evidence/live-mic-asr-preview-log.txt)). We did not sign in, so live ASR is not verified.
- **Our own speech-to-text proxy was explored and not shipped.** Three findings stopped it: the Editor API has no Microphone audio asset type we could create from a script; the CLAD specs-internet notes say internet access disables audio and camera without Extended Permissions; and the AsrModule voice profile applies bystander speech rejection, which works against captioning other people.
- **Scene understanding is hand-authored.** The guide's markers are placed in code. Real object finding would need camera access and a recognition model.
- **Spatial audio needs checking.** A late Preview log warned that an Audio Listener component is missing for spatial audio. Until that is fixed and checked, the voices may not pan by direction in Preview.
- The guide voice itself plays from one fixed spatial source near the café's origin (close to your seat). Direction comes from the spoken clock position, not from where that voice is placed. The sonar is the sound that comes from the seat.
- Speaker identity and direction are fixed in the script. Real diarization and direction-of-arrival on device are not shown.
- Readability, comfort and cue noticeability are untested on physical Spectacles.

## How we built it

### CLAD and the Lens Studio MCP
- Claude Code wrote the TypeScript and drove Lens Studio through the **Lens Studio MCP**, sending direct JSON-RPC calls to the editor's MCP endpoint. [`evidence/mcp-calls.log`](evidence/mcp-calls.log) has 550 log entries, including 89 preview screenshots, 48 preview interactions, 17 preview panel actions, 16 TypeScript recompiles, 11 log collections, and LEAF calls (`leaf_status`, `list_leaf_scenarios`, `run_leaf_scenario`).
- **CLAD skills** we used:
  - `build-mesh` ingest and orientation checks for every GLB (Maya, Leo, CafeTable, CafeChair): [`evidence/clad-mesh-ingest.log`](evidence/clad-mesh-ingest.log).
  - `build-sfx` to make all sound effects (cue chime, sonar ping, UI clicks and toggles, recap whooshes, arrival, finale, café bed): [`Across the Table/tempAssetGen/gen_sfx_cafe.js`](Across%20the%20Table/tempAssetGen/gen_sfx_cafe.js).
  - The plan-lens skill pack for the design brief in `devpost/`.
- UI uses Snap's UI Kit buttons (System 3 theme), so the same buttons work with a mouse in Preview, with LEAF, and with hands on device.

### LEAF scenarios
Registered in [`Assets/Tests/LeafIndex.ts`](Across%20the%20Table/Assets/Tests/LeafIndex.ts):

| Scenario id | What it checks |
|---|---|
| `across_onboarding` | Title, then the greeting and the two profile choices; no cue or caption yet; the instruction and the stand-in labels after choosing captions |
| `across_offview_cue` | Leo talks out of view: edge cue "Leo  →", his talk animation runs, the line waits, turning reveals it, the controls follow him, then the "←  Maya" cue |
| `across_translate` | Español in place and back |
| `across_recall` | Maya points; Missed that? shows the last 2 lines with names; speakers wait; Back to live resumes |
| `across_complete_replay` | All five lines, the summary text, the finale burst, Start again |
| `across_audio_guide` | Guide mode label, first callout with a clock direction, walking to the seat, the arrival line, back to the mode choice |

The scenarios simulate head turns and walking by moving the Lens's world-fixed root, because Preview sets the camera pose every frame.

### Pure models and unit tests
`ScriptedConversation.ts` and `AudioGuide.ts` use no Lens Studio APIs, so the same files run in the Lens and under `node --test` ([`prototype/conversation.test.ts`](prototype/conversation.test.ts), [`prototype/guide.test.ts`](prototype/guide.test.ts), 14 tests).

### Asset build scripts (all written for this project)
- [`tools/humans/build_speaker.py`](tools/humans/build_speaker.py): headless Blender + MPFB. Builds each speaker from a spec in [`tools/humans/speakers/`](tools/humans/speakers/) with a game-engine skeleton, CC0 clothing and hair, Visemes 02 and Faceunits 01 face morphs, and a world-space retarget of Quaternius UAL1 `Sitting_Idle_Loop` and `Sitting_Talking_Loop`. The Point clip is the talking loop with one arm aimed by code.
- [`tools/cafe/build_cafe.py`](tools/cafe/build_cafe.py): imports Poly Haven models, places a table with two cups, saucers and a croissant on a plate, decimates to budget, brightens dark albedo for the additive display, and exports CafeTable.glb and CafeChair.glb.
- [`tools/voice/make_voices.py`](tools/voice/make_voices.py): calls gpt-4o-mini-tts for 28 clips, then writes `SpeechData.ts` with each clip's length and a 20 Hz loudness envelope for lip sync. The API key is read at run time and never stored.

## What we learned

- Holding a line until the wearer sees it changes the problem. A caption that waits beside its speaker, plus an edge cue, solves "I didn't know you were talking to me", which a scrolling transcript cannot.
- The Spectacles display is additive. Dark colours vanish, so all text is light, with a soft dark outline for bright rooms, and dark prop textures were brightened.
- Preview owns the camera pose, so automated tests have to move the world, not the head.
- One pinch can arrive as two trigger events in Preview. The buttons ignore a second press within 0.8 s.
- Text auto-wrap did not reflow after runtime resizing, so the Lens wraps captions itself (24 or 32 characters per row).
- Live speech recognition on Spectacles depends on account sign-in and permissions that a hackathon Preview build may not have. Designing the scripted fixture first kept the product testable.

## What's next

- Live captions with AsrModule on device, once tested with a signed-in, verified Snap account. Live ASR requires a signed-in, verified Snap account and is not verified in Preview.
- Speaker direction from the device's microphones, so the cue points to real voices.
- Real scene understanding for the guide (camera access and a recognition model), keeping the same clock-and-steps callouts.
- Testing with Deaf, hard-of-hearing, blind and low-vision people, on glasses, before any more features.
- Sign-language translation only with Deaf signers and language-specific co-design.

## Disclosures

### AI assistance
- **Code and docs:** Claude (Claude Code) wrote the Lens TypeScript, the LEAF scenarios, the build scripts and these documents, and drove Lens Studio through the MCP. Saurabh Gupta directed the work and reviews it.
- **Voices:** all spoken lines are synthetic, made with Azure AI Foundry gpt-4o-mini-tts (voices "ash" for Leo, "coral" for Maya, "sage" for the guide).
- **Sound effects:** generated in code with the CLAD `build-sfx` engine (AI-assisted, procedural; no recorded samples).
- **3D people:** built by our script from CC0 MakeHuman parts; no generative image or 3D model was used for them.

### Pre-existing work
- Pre-existing code: none. Everything in this repo was written during the event.
- Technique credit: the MPFB build and Quaternius retarget approach follows a technique from Saurabh's earlier Meta VR work. It was written fresh here, and no code was copied.
- Third-party assets (all CC0 or OFL) are listed with authors in [`evidence/CREDITS.md`](evidence/CREDITS.md). Snap's UI Kit and LEAF packages come with Lens Studio.
