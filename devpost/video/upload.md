# YouTube upload: Earshot demo film

**File:** `devpost/video/final.mp4` (1920×1080, 30 fps, H.264 + AAC, 2:50)
**Thumbnail:** `devpost/video/thumbnail.png`

## Title

Earshot: Every voice, in sight. A Spectacles Lens for Deaf and blind diners at the same café table

## Description

At a family dinner, everyone laughs and she's the last to know why. More than 430 million people live with disabling hearing loss, and 2.2 billion with a vision impairment (World Health Organization). Earshot is a first step toward a simple goal: no one left outside a conversation, whether they can't hear, can't see or don't speak the language.

Sources: WHO fact sheet "Deafness and hearing loss" https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss · WHO fact sheet "Blindness and vision impairment" https://www.who.int/news-room/fact-sheets/detail/blindness-and-visual-impairment

Earshot is a Snap Spectacles Lens with two modes for the same table:
- **Show me speech** (Deaf and hard-of-hearing): each line appears as a caption beside the person who said it. When someone starts talking out of view, a chime plays from their side and an amber edge cue ("Leo → is speaking") points to them, and their line waits beside them until you turn. "Missed that?" recaps the last three lines. "Show in Español" switches the captions to Spanish. A short summary closes the conversation.
- **Guide me by sound** (blind and low-vision): clock directions from where you face ("Your seat, 11 o'clock, three steps"), a sonar ping from the seat that quickens as you get close, outline rings on the floor under objects, a warning for the chair in the way, and an arrival callout ("You're at your seat. Maya is across the table.").

Built with CLAD: plan-lens wrote the design brief, CLAD built the Lens through the Lens Studio MCP, and LEAF checked it (18/18 scenario runs passed, three full passes in a row).

**Disclosures (what is real, staged or AI):**
- Recorded in the Lens Studio 5.25.1 Interactive Preview on a Mac, not on Spectacles hardware. The camera moves (turning toward a speaker, walking to the seat) and the pinches were driven by scripted Preview controls.
- The café conversation is scripted. Maya and Leo are 3D characters, and their voices are synthetic (TTS). There is no live speech recognition in this build: the captions show pre-written lines timed to the synthetic audio.
- The Spanish captions are pre-written translations, not live machine translation.
- The speaker positions, the seat, the chair and the table are hand-placed markers in the scene ("simulated scene understanding"). No real-world object detection runs.
- The narrator and the friend's voice are AI voices (ElevenLabs eleven_v3 and eleven_multilingual_v2: "Brian" for the narrator, "Jessica" for the friend), reading a script we wrote. The family-dinner opening shows two AI-generated photoreal stills (FLUX.2-pro), animated with a slow push-in. They are not footage of a real person or a real dinner.
- The music bed is procedurally synthesized (a short Python script that generates plucked notes and a pad). It is not a recording and not AI-generated music.
- No footage was sped up or slowed down. Dead holds were cut out (including about 4 s of the guide walk), and the order was rearranged in one place: the captions mode is shown before the guide mode.
- The vision card shows four stills from the recording. The build-montage cards show real artefacts: an excerpt of the design brief, real lines from the MCP call log (the timestamps are real; process ids and local paths were removed), the LEAF results table, and before/after Preview captures from the visual pass.

## Chapters

0:00 Everyone laughs, and she's the last to know
0:15 430 million, 2.2 billion
0:29 Earshot
0:33 Show me speech: a voice from out of view
0:57 Captions beside each voice
1:12 Missed that? and Español
1:34 The summary
1:40 Guide me by sound: to the table
2:17 No one left outside a conversation
2:32 Built with CLAD

## Tags

Earshot, Snap Spectacles, Spectacles, Lens Studio, AR, augmented reality, accessibility, Deaf, hard of hearing, captions, blind, low vision, audio navigation, assistive technology, CLAD, LEAF, Lens Studio MCP, hackathon, smart glasses
