# YouTube upload: Earshot demo film

**File:** `devpost/video/final.mp4` (1920×1080, 30 fps, H.264 + AAC, 2:40)
**Thumbnail:** `devpost/video/thumbnail.png`

## Title

Earshot: Every voice, in sight. A Spectacles Lens for Deaf and blind diners at the same café table

## Description

A Deaf diner misses the joke at a café, and a blind friend is late to the table. Then the same café, bridged.

Earshot is a Snap Spectacles Lens with two modes for the same table:
- **Show me speech** (Deaf and hard-of-hearing): each line appears as a caption beside the person who said it. When someone starts talking out of view, a chime plays from their side and an amber edge cue ("Leo → is speaking") points to them, and their line waits beside them until you turn. "Missed that?" recaps the last three lines. "Show in Español" switches the captions to Spanish. A short summary closes the conversation.
- **Guide me by sound** (blind and low-vision): clock directions from where you face ("Your seat, 11 o'clock, three steps"), a sonar ping from the seat that quickens as you get close, outline rings on the floor under objects, a warning for the chair in the way, and an arrival callout ("You're at your seat. Maya is across the table.").

Built with CLAD: plan-lens wrote the design brief, CLAD built the Lens through the Lens Studio MCP, and LEAF checked it (18/18 scenario runs passed, three full passes in a row).

**Disclosures (what is real, staged or AI):**
- Recorded in the Lens Studio 5.25.1 Interactive Preview on a Mac, not on Spectacles hardware. The camera moves (turning toward a speaker, walking to the seat) and the pinches were driven by scripted Preview controls.
- The café conversation is scripted. Maya and Leo are 3D characters, and their voices are synthetic (TTS). There is no live speech recognition in this build: the captions show pre-written lines timed to the synthetic audio.
- The Spanish captions are pre-written translations, not live machine translation.
- The speaker positions, the seat, the chair and the table are hand-placed markers in the scene ("simulated scene understanding"). No real-world object detection runs.
- The narrator and the friend's voice are AI voices (ElevenLabs: "Brian" for the narrator, "Jessica" for the friend), reading a script we wrote.
- The music bed is procedurally synthesized (a short Python script that generates plucked notes and a pad). It is not a recording and not AI-generated music.
- No footage was sped up or slowed down. Dead holds were cut out, and the order was rearranged in two places: the opening shot comes from the Lens's "Start again" replay, and the captions mode is shown before the guide mode.
- The build-montage cards show real artefacts: an excerpt of the design brief, real lines from the MCP call log (the timestamps are real; process ids and local paths were removed), the LEAF results table, and before/after Preview captures from the visual pass.

## Chapters

0:00 A café, and a voice I can't place
0:13 Earshot
0:17 Show me speech: a voice from out of view
0:38 Captions beside each voice
0:58 Missed that? and Español
1:21 The summary
1:39 Guide me by sound: to the table
2:21 Built with CLAD

## Tags

Earshot, Snap Spectacles, Spectacles, Lens Studio, AR, augmented reality, accessibility, Deaf, hard of hearing, captions, blind, low vision, audio navigation, assistive technology, CLAD, LEAF, Lens Studio MCP, hackathon, smart glasses
