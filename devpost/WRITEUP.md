# Earshot

**Every voice, in sight.**

A Snap Spectacles Lens for one café table and two kinds of guest. If you can't hear, it puts each person's words beside that person and tells you when someone out of view starts talking. If you can't see, it walks you to your seat by sound.

- Film: https://youtu.be/Nm-VX64FZ-M (2:50)
- Repo: https://github.com/thExplorers42/earshot
- Team: Saurabh Gupta, Shiwani Mishra

> **What is real and what is simulated**
> **Real:** the Lens, its layout, the spatial audio, the edge cue, the waiting captions, the recap, the guide's callouts and sonar. All of it runs in Lens Studio Preview, and LEAF tests it.
> **Scripted:** Maya and Leo are CC0 MakeHuman stand-ins with synthetic voices and a fixed five-line conversation, labelled "Scripted demo · synthetic voices". The Spanish is pre-written, not live translation.
> **Simulated:** the guide's "scene understanding" is hand-placed markers, labelled as simulated. There is no live speech recognition, and nothing was tested on glasses.

## Who it's for

Deaf and hard-of-hearing people in group conversations, and blind and low-vision people finding a seat in a busy place. These are our assumed audiences. We have not tested with them yet.

## Inspiration

At a family dinner, everyone laughs and she's the last to know why. More than 430 million people live with disabling hearing loss and 2.2 billion with a vision impairment ([WHO](https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss), [WHO](https://www.who.int/news-room/fact-sheets/detail/blindness-and-visual-impairment)). Our mission: **No one left outside a conversation, whether they can't hear, can't see or don't speak the language.**

Talking to people shouldn't be hard just because you can't hear or can't see. Most accessibility tools make you hold a phone and look down, and that breaks the flow of real life.

At a café table, the hard part of hearing loss is often not a missed word. It's missing that someone has started talking to you at all, because they're beside you or behind you. Phone captions put every voice into one box below your eyeline. Nothing points to the person you can't see.

At the same table, a blind friend has a different problem: getting to the empty seat without asking for help.

Glasses know where you're looking, and they can play a sound from a place in the room. We wanted one Lens that uses both.

## What it does

You open the Lens (its title card still shows our working title, "Across the Table") and choose how you join the table: **Show me speech** or **Guide me by sound**.

**Show me speech.** Maya sits across from you. Leo sits 42° to your right, outside the roughly 32° Spectacles view.
- Each line appears **beside the person who said it**, with their name and "line N of 5".
- When Leo starts talking out of view, a soft chime plays from his side and a small amber **"Leo →"** cue appears at the edge of your view. His voice starts 0.35 s later.
- **The conversation waits until you turn.** His line is there beside him when you look.
- **Missed that?** brings back the last 3 lines with names, for 15 seconds. The table waits while you read.
- **Show in Español** switches the captions in place. The translations are written in advance.
- After line 5, amber rings burst and a summary says you followed all five lines. **Start again** replays.

**Guide me by sound.** The café moves about 2.5 m ahead and to your left.
- A calm voice gives short callouts: "Your seat, eleven o'clock, three steps." Each callout plays **from the position of the thing it names**, so the words and the sound agree.
- **Obstacles come first.** A chair near your path is called out before the seat.
- A **sonar ping** plays from the seat. Its pitch rises in 4 steps (659 to 1175 Hz), and the gap between pings shrinks from 1.6 s to 0.22 s as you get closer.
- Faint amber outline rings at seat and table height show a sighted companion what the audio is pointing at. The label reads **Audio-first mode · simulated scene understanding**.
- Within 55 cm of the seat, the voice tells you who is where, and the Lens returns to the mode menu.

## How we built it

**plan-lens → `devpost/design-brief.md` → CLAD via the Lens Studio MCP → LEAF.**

1. **plan-lens.** The plan-lens interview produced the [design brief](design-brief.md): the two signature moments, why glasses, positions in cm and the done criteria. An agent drafted the answers, and every audience assumption is marked as one.
2. **CLAD via the Lens Studio MCP.** Claude Code wrote the TypeScript and drove Lens Studio 5.25.1 through its MCP: recompiles, preview moves, screenshots, log collection and LEAF runs. [`evidence/mcp-calls.log`](../evidence/mcp-calls.log) has 1,012 logged calls, including 116 preview screenshots, 78 preview interactions, 27 recompiles and 102 LEAF scenario runs. We used CLAD `build-mesh` to check every GLB on ingest and `build-sfx` to make every sound effect, including the 4-step sonar.
3. **LEAF.** We wrote 6 LEAF scenarios, one per done criterion: onboarding, off-view cue, Spanish, recap, full conversation and replay, and the audio guide. Preview owns the camera pose, so the scenarios turn and walk by moving the world instead of the head. 6/6 passed in two consecutive full runs on the final build, and 5/6 on a third (`across_offview_cue` flaked once). The final sign-off is in [`prototype/verification.md`](../prototype/verification.md).
4. **Review, then fix.** A CLAD lens-evaluation panel (medium) scored the pre-fix build **6** (critic) and **7** (scientist). We fixed seven of its eight findings: Maya's pointing arm crossed the buttons, the guide label sat over Leo, the rings were invisible, the cue was too big, a callout repeated when you stood still, the sonar didn't rise in pitch, and the speakers filled half the view. The eighth, no live mic, is documented below. We have not re-scored since the fixes.

**The rest of the stack:**
- **People.** A headless Blender + MPFB script builds Maya and Leo from CC0 MakeHuman parts (about 28–31k triangles each). It adds visemes and blinks and retargets Quaternius CC0 sit and talk clips. The café uses Poly Haven CC0 props, each 23.5k triangles or fewer, brightened for the additive display.
- **Voices.** 28 synthetic clips from Azure AI Foundry gpt-4o-mini-tts, with a 20 Hz loudness envelope that drives the lip sync.
- **Interface.** UI Kit capsule buttons, so the same buttons work with a mouse in Preview, with LEAF, and with hands on device. The font is Atkinson Hyperlegible.
- **Tests.** The conversation and guide logic use no Lens APIs, so 16 `node --test` unit tests run the same files.

## Designing for the hardware

- **Narrow view (about 32°).** Leo starts outside it on purpose. The edge cue and the chime from his side solve "I didn't know you were talking to me", and the line waits for you instead of scrolling away.
- **Additive display.** Black is transparent, so all text is light with a soft outline, and the prop textures are brightened. In Preview, bright parts of the simulated room show through Lens content (the curtain fold behind Leo, for example). That's the simulated optics, not a mesh.
- **Hands free.** The menu has two large pinch targets, and once the guide starts it needs no hands at all.

## Challenges we ran into

- **Live speech recognition.** Snap's on-device ASR needs a signed-in, verified Snap account. In Preview it refused with "Login to My Lenses is required…" and a 401. We also tried our own speech-to-text proxy and dropped it, for three reasons:
  - the Editor API exposes no microphone audio asset for us to create;
  - CLAD's specs-internet notes say internet access disables audio without Extended Permissions;
  - the ASR voice profile rejects bystander speech, and other people's speech is exactly what captions need.

  So we shipped a scripted conversation and labelled it as one.
- **Spatial audio that didn't pan.** Turning spatial audio on wasn't enough. Position and distance effects default to off. After we enabled them, a window-only recording measured Leo's off-view chime **+4.4 to +5.2 dB louder on the right**, his voice +1–2 dB, and Maya near centre −0.4 dB ([check](../evidence/audio/spatial-audio-check.md)).
- **Testing head turns.** Preview rewrites the camera every frame, so the tests rotate the café instead of the head.
- **Double pinches.** One click could arrive as two presses, so the buttons ignore a repeat within 0.8 s.

## Accomplishments that we're proud of

- The off-view moment: a chime from the side, a small arrow, and a line waiting beside the person who said it.
- Two very different access needs in one Lens, one café and one two-button menu.
- A sonar you can hear getting closer, in both pitch and speed.
- Every stand-in is labelled in the scene, not only in the write-up.

## What we learned

- Accessibility means simple. Too much text or audio overwhelms, so the guide says one short callout at a time, and each person's caption shows only their latest line, with older ones dimmed.
- In a group, holding a caption until it is seen matters more than speed.
- Clock directions and step counts are short enough to hear while walking. A tone that rises and speeds up does the rest.
- Live speech on Spectacles depends on account and permission steps. Building the scripted fixture first kept the product testable.

## What's next

- Live captions on device with a signed-in, verified Snap account, and speaker direction from the glasses' microphones.
- Real scene understanding for the guide, with the same callouts.
- Testing with Deaf, hard-of-hearing, blind and low-vision people, on glasses, before adding more features.
- Sign-language support only with Deaf signers and co-design.

## Built with

`clad`, `lens-studio`, `lens-studio-mcp`, `specs`, `spectacles-ui-kit`, `spectacles-interaction-kit`, `leaf`, `typescript`, `claude-code`, `spatial-audio`, `blender`, `mpfb`, `makehuman`, `quaternius`, `poly-haven`, `azure-ai-foundry`, `gpt-4o-mini-tts`, `node.js`, `atkinson-hyperlegible`

## For judges

| Criterion | Where it's answered |
|---|---|
| **Design**: a complete, coherent product | [What it does](#what-it-does): title, menu, two full loops, recovery (Missed that?, Stop guide), end states and retry. [Design brief](design-brief.md) |
| **Technical**: CLAD, Lens Studio, MCP, LEAF | [How we built it](#how-we-built-it): the pipeline, 1,012 MCP calls, 6 LEAF scenarios, 16 unit tests, the eval panel and its fixes |
| **Innovation** | A caption that waits beside an out-of-view speaker, and a guide whose voice comes from the thing it names. Both are in [What it does](#what-it-does) |
| **Presentation** | The film (https://youtu.be/Nm-VX64FZ-M), the [gallery captions](#gallery-captions) and [What is real and what is simulated](#earshot) |

## Gallery captions

Use these in this order. The captions read as a storyboard.

1. `evidence/visual-upgrade/after-3-choose-mode.png`: Open Earshot at the café table and choose how you join it: Show me speech, or Guide me by sound.
2. `evidence/visual-upgrade/after-4-guide-mode-hero.png`: In Guide me by sound, a calm voice gives the seat's clock direction and step count ("Your seat, 11 o'clock, three steps.") under the label "Audio-first mode · simulated scene understanding".
3. `evidence/visual-upgrade/after-5-cafe-table-props.png`: The café is at real scale, built from Poly Haven CC0 props (table, tea set, croissant) and brightened so it holds up on the additive display.
4. `evidence/visual-upgrade/after-1-maya-edge-cue.png`: In Show me speech you're facing Maya when Leo, out of view on your right, starts talking: a chime plays from his side and "Leo →" appears.
5. `evidence/visual-upgrade/after-2-leo-caption.png`: Turn, and Leo's line is waiting beside him: "Hi! Sorry I'm late. Is this seat free?", line 1 of 5, labelled "Scripted demo · synthetic voices".
6. `evidence/visual-upgrade/before-2-leo-caption.png` next to `after-2-leo-caption.png`: Design pass: blocky placeholder diners became MakeHuman CC0 people with lip sync, blinks and seated animation.

The `after-*` frames were captured before the eval fixes. In `after-4`, the guide label still sits across Leo (since moved), and the amber rings aren't visible yet. If possible, swap in final-build frames from the recording for 2 and 4, and add final-build frames of Missed that?, Español, the summary and the guide rings.

**Earlier build: `evidence/states/`.** These are from the placeholder-character build, which still had a live-mic button and the label "Scripted demo · Stand-in speakers · No mic". Don't use them as current gallery images. Captions for reference or a "before" strip:

| File | Caption | Use? |
|---|---|---|
| 01-onboarding | Earlier build: the onboarding line before the first conversation. | Before only |
| 02-edge-cue-leo-out-of-view | Earlier build: facing Maya, the "Leo → is speaking" cue appears as Leo talks out of view. | Before only |
| 03-turning-toward-leo | Earlier build: turning toward Leo, the cue still leading. | Before only |
| 04-leo-caption-waiting-revealed | Earlier build: Leo's first line, waiting beside him when you turn. | Before only |
| 05/06-leo-view-left/right-10cm | Earlier build: Leo's caption checked 10 cm left and right of the seat. | Evidence only |
| 07-edge-cue-maya-left | Earlier build: the "← Maya" cue when Maya speaks while you face Leo. | Before only |
| 08-maya-points-to-window | Earlier build: Maya points toward the window as she says "I saved the one by the window." | Before only |
| 09/10-maya-view-left/right-10cm | Earlier build: Maya's caption checked 10 cm left and right of the seat. | Evidence only |
| 11-spanish | Earlier build: the captions switched to Spanish in place. | Before only |
| 12-cue-leo-line3 | Earlier build: the cue returns for Leo's third line. | Before only |
| 13-missed-that-recap | Earlier build: Missed that? shows the last 3 lines with who said each. | Before only |
| 14-back-to-live-cue-returns | Earlier build: Back to live, and the next cue returns. | Before only |
| 15–17 (lines 3–5) | Earlier build: later lines, with older lines dimmed. | Before only |
| 18-conversation-complete-summary | Earlier build: the end summary ("You followed all 5 lines…"), shown next to a live-mic button that no longer exists. | Don't use |
| 19-live-mic-unavailable-honest-error | Earlier build: the live-mic attempt showing an honest "unavailable" error. That mode was removed. | Don't use |
| 20-back-to-scripted-summary | Earlier build: back to the scripted summary after the live-mic attempt. | Don't use |
| 21-summary-at-maya / 22-start-again-cue | Earlier build: the summary at Maya, then Start again bringing the first cue back. | Before only |

## Disclosures

- **Scripted demo.** The five lines and their Spanish versions are written in advance. The Lens uses no microphone, no camera recognition and no live translation.
- **Synthetic voices.** All speech comes from Azure AI Foundry gpt-4o-mini-tts.
- **Stand-in people.** Maya and Leo are original archetypes built from CC0 MakeHuman parts. No real people were filmed or modelled.
- **Simulated scene understanding.** The guide's objects are hand-placed markers.
- **Simulated room.** The background is Lens Studio Preview's simulated room. Nothing was tested on physical Spectacles.
- **AI assistance.** Claude (Claude Code) wrote the Lens code, tests, build scripts and these documents, and drove Lens Studio through the MCP. Saurabh Gupta directed the work. Sound effects were generated in code with CLAD `build-sfx`.
- **Assets.** All assets are CC0 or OFL. See [`evidence/CREDITS.md`](../evidence/CREDITS.md).
