# Devpost submission: Earshot

The full write-up with gallery captions and the For-judges table is in [`WRITEUP.md`](WRITEUP.md). This file holds the short field-by-field text.

## Project name
Earshot

(Working title during the build: "Across the Table". The Lens Studio folder, the code and the Lens's own title card still use it.)

## Tagline
Every voice, in sight.

## Inspiration
At a café table, the hard part of hearing loss is often not a missed word. It is missing that someone has started talking to you at all, because they are beside you or behind you. Phone captions don't help: every voice goes into one box below your eyeline, and nothing points to the person you can't see. At the same table, a blind friend has a different problem: getting to the empty seat without help. Glasses know where you are looking and can play sound from a place in the room. We wanted one Lens that uses both.

## What it does
You open the Lens and choose how you join the table.

**Show me speech** (Deaf and hard of hearing). Maya sits across from you, and Leo sits 42° to your right, out of view. When Leo starts talking, a soft chime plays from his side and a small amber "Leo →" cue pulses at the edge of your view. His voice starts 0.35 s later. His line waits beside him until you turn. Each caption sits next to the person who said it, with their name and line number. Maya points to the window as she offers the seat. **Missed that?** brings back up to the last three lines with names for 15 seconds, and the speakers wait while you read. **Show in Español** switches the captions in place (pre-written translations). After five lines, four rings burst with a rising chime, and a summary tells you that you followed all five lines and found each out-of-view speaker. **Start again** replays it.

**Guide me by sound** (blind and low vision). The café moves about 2.5 m away, and a calm voice guides you to your seat with clock directions and step counts: "Your seat, eleven o'clock, three steps." Each callout plays from the object it names. A chair near your path is called out first. A sonar ping from the seat rises in pitch in four steps (659 to 1175 Hz) and speeds up from 1.6 s to 0.22 s between pings as you get closer. Faint outline rings show sighted viewers what the audio is pointing at, under the label **Audio-first mode · simulated scene understanding**. Within 55 cm of the seat, the voice tells you who is where, and the Lens returns to the mode choice.

The speech is scripted and labelled **Scripted demo · synthetic voices** beside each speaker.

## How we built it
- **Lens Studio 5.25.1**, Spectacles target, Interactive Preview. TypeScript components, UI Kit buttons, spatial audio sources and blend-shape lip sync.
- **Pipeline:** plan-lens → `devpost/design-brief.md` → CLAD via the Lens Studio MCP → LEAF.
- **CLAD skills:** `build-mesh` ingest and orientation checks for the four GLBs, `build-sfx` for every sound effect (including the 4-step sonar), the plan-lens pack for the design brief, and a `lens-evaluation` panel (critic 6, scientist 7 on the pre-fix build; seven of eight findings fixed, the eighth, no live mic, documented).
- **Lens Studio MCP:** Claude Code drove the editor with direct JSON-RPC calls to its MCP endpoint: 1,012 logged calls, including 27 TypeScript recompiles, 78 preview interactions, 116 preview screenshots, 46 log collections and 102 LEAF scenario runs. All calls are in `evidence/mcp-calls.log`.
- **LEAF:** six scenarios cover onboarding, the off-view cue, translation, the Missed that? recap, the full conversation with replay, and the audio guide. They move the Lens's world root to simulate head turns and walking, because Preview owns the camera pose. 6/6 passed in two consecutive full runs on the final build and 5/6 on a third (`across_offview_cue` flaked once); final sign-off in `prototype/verification.md`.
- **Pure models:** the conversation and guide logic use no Lens APIs, so 16 `node --test` unit tests (16/16 pass) run the same files.
- **People:** a headless Blender + MPFB script builds Maya and Leo from CC0 MakeHuman parts with Visemes 02 and Faceunits 01 face morphs, and retargets Quaternius Universal Animation Library sit and talk clips. A pointing clip is built on top of the talking clip.
- **Voices:** Azure AI Foundry gpt-4o-mini-tts makes 28 clips. A script measures each one and writes a 20 Hz loudness envelope that drives the visemes.
- **Café:** a Blender script places Poly Haven CC0 models (table, chairs, tea set, croissant) and brightens them for the additive display.
- **Font:** Atkinson Hyperlegible, made by the Braille Institute for low-vision readers.

## Challenges we ran into
- **Live speech recognition.** AsrModule in Preview refused with "Login to My Lenses is required…" and a 401. Live ASR requires a signed-in, verified Snap account, and we did not verify it in Preview. We looked at our own speech-to-text proxy. We stopped because the Editor API exposes no Microphone audio asset type to create, the CLAD specs-internet notes say internet access disables audio and camera without Extended Permissions, and the AsrModule voice profile applies bystander speech rejection, which works against captioning other people. So we shipped a scripted conversation, clearly labelled.
- **Spatial audio that didn't pan.** Position and distance effects default to off. After the fix, Leo's off-view chime measured +4.4 to +5.2 dB right over left, his voice +1–2 dB, and Maya near centre −0.4 dB.
- **Testing head turns.** Preview sets the camera every frame, so LEAF tests rotate and move the world instead of the head.
- **Double pinches.** One pinch sometimes arrived as two trigger events, so buttons ignore a repeat within 0.8 s.
- **The additive display.** Dark colours disappear on Spectacles. All text is light with a soft outline, and dark prop textures were brightened.

## Accomplishments that we're proud of
- The off-view moment: a chime from the side, an edge cue, and a line that waits for you beside the person who said it.
- Two very different access needs in one Lens and one café, with the same simple two-button menu.
- Real people models with lip sync from the voice's loudness, and blinks, not floating text alone.
- Every stand-in is labelled in the scene.

## What we learned
- Holding a caption until it is seen matters more than speed in a group conversation.
- Clock directions and step counts are short enough to say while someone is walking. A tone that speeds up does the rest.
- Spectacles' display, field of view (about 32°) and Preview's camera ownership shape every layout and test choice.
- Live speech on Spectacles depends on account and permission steps a Preview build may not have. Building a scripted fixture first kept the product testable.

## What's next
- Live captions with AsrModule on device. Live ASR requires a signed-in, verified Snap account; not verified in Preview.
- Speaker direction from the device's microphones, so the cue points to real voices.
- Real scene understanding for the guide, with the same callouts.
- Testing with Deaf, hard-of-hearing, blind and low-vision people on glasses.
- Sign-language translation only with Deaf signers and language-specific co-design.

## Built with
Lens Studio 5.25.1 · Snap Spectacles · TypeScript · Lens Studio MCP · CLAD (build-mesh, build-sfx, plan-lens, lens-evaluation) · LEAF · UI Kit · Interaction Kit · Claude Code · Blender 5.2 · MPFB / MakeHuman · Quaternius Universal Animation Library · Poly Haven · Azure AI Foundry gpt-4o-mini-tts · Node.js test runner · Atkinson Hyperlegible

## Disclosures
- **Scripted demo.** The five conversation lines and their Spanish versions are written in advance. No microphone, camera or live translation is used.
- **Synthetic voices.** All speech is made with Azure AI Foundry gpt-4o-mini-tts.
- **Stand-in people.** Maya and Leo are original 3D archetypes built from CC0 MakeHuman parts. No real people were filmed or modelled.
- **Simulated scene understanding.** The guide's objects are hand-placed markers, not camera recognition.
- **Simulated room.** The background in the video is a simulated room in Lens Studio Preview.
- **AI assistance.** Claude (Claude Code) wrote the Lens code, tests, build scripts and documents and drove Lens Studio through the MCP. Sound effects were generated in code with CLAD build-sfx.
- **Pre-existing work.** No pre-existing code. The MPFB and retarget technique follows Saurabh Gupta's earlier Meta VR work and was written fresh. Assets are CC0 or OFL; see `evidence/CREDITS.md`.
- **Known gaps.** Spatial audio pans modestly in Preview (about 5 dB for the chime) and is unheard on device. Comfort and readability are untested on physical Spectacles. No live ASR.
