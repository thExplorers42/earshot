---
status: draft
---

# Design brief: Across the Table, "Your senses, bridged."

> Draft. Saurabh let an agent answer the plan-lens interview for him, so every audience, setting and design choice here is an **assumption or default**, not something he approved or tested with users. This revision covers the built product: one Lens with two profiles. It replaces the earlier captions-only brief and its live-mic mode, which is no longer in the Lens.

## One Lens, two people at the same table

One café table. Maya sits across from you. Leo sits at the right end. Two kinds of guest use the same Lens:
- **Show me speech** turns sound into sight, for Deaf and hard-of-hearing people (assumed audience).
- **Guide me by sound** turns sight into sound, for blind and low-vision people (assumed audience).

## The signature moments

1. **Captions.** You are reading Maya's face. Leo, outside your view on the right, starts talking. A soft chime plays from his side, and an amber **Leo →  is speaking** cue pulses at the edge of your view. When you turn, his line is waiting beside him: "Hi! Sorry I'm late. Is this seat free?" Missing that someone is talking to you is the gap this fills.
2. **Guide.** The table is across the room. A calm voice says "Your seat, eleven o'clock, three steps." A sonar ping from the seat gets faster as you get closer, and "Chair, twelve o'clock, close." warns you about a chair in your way. At the seat: "You're at your seat. Maya is across the table. Leo's chair is on your right."

## Why it belongs on glasses

- **Share your view:** the Lens knows where you are facing, so it knows when a speaker is out of view and which way to point, and it can give the seat's direction as a clock position from where you face.
- **Draw in the world:** each caption sits beside its speaker at their real position. The guide's outline rings sit on the floor under the real objects.
- **Leave your body free:** heads up, hands free, two large pinch targets. The guide needs no hands at all once started.
- On a phone, every voice shares one scrolling box held below your eyeline, an off-view speaker is invisible, and a walking guide means holding the phone out.

## Product or overlay

- **Intended product (assumption):** an opt-in captioning layer for face-to-face conversations, with the partners' consent, using Spectacles speech recognition and speaker direction; and an audio guide that uses scene understanding to describe and locate objects.
- **What this build is:** a scripted fixture.
  - Five fictional lines in English and Spanish with synthetic voices, labelled **Scripted demo · synthetic voices** beside each speaker.
  - Guide objects are hand-placed markers, labelled **Audio-first mode · simulated scene understanding**.
  - No microphone, camera, recognition, tracking of real people or session history.
- **Live ASR:** not in this build. AsrModule in Preview needs a signed-in, verified Snap account, which we did not verify. An own speech-to-text proxy was explored and not shipped (see README Limitations).

## Where things live (cm, the wearer's eyes at the origin)

- **Café:** table 60 cm ahead, your chair behind you, a stray chair 128 cm behind and a little right. All on the Preview room's floor.
- **Maya:** straight ahead, about 106 cm away. **Leo:** same distance, 42° to the right, outside the roughly 32° Specs view at the start.
- **Captions:** a left-aligned column beside each speaker, about 108 cm away and slightly below eye level. Top to bottom: the stand-in label, the name and line number, then the caption, wrapped to 24 characters per row (32 for longer text).
- **Controls:** two UI Kit buttons (19 × 6.5 cm) under the caption of the speaker you face. When you turn, they glide to the other speaker. In guide mode they sit to the right of the guide line.
- **Edge cue:** fixed to the view about 13° off centre, a little below eye level, on the speaker's side. It pulses and nudges toward them.
- **Guide line:** fixed to the view, lower left. Shows the mode label and the last callout, so sighted companions (and judges) can follow.
- **Outline rings:** faint amber rings on the floor under the seat (34 cm), the stray chair (34 cm) and the table (46 cm). The seat ring pulses with each ping.

## Hands and input

All interactions are UI Kit buttons that work with a mouse pinch in Preview, with LEAF and with hands on device. A pinch during the title skips it. Repeat presses within 0.8 s are ignored.

| State | Button 1 | Button 2 |
|---|---|---|
| Title (about 3 s) | (hidden) | (hidden) |
| Mode choice | Show me speech | Guide me by sound |
| Captions, talking | Missed that? → Back to live | Show in Español / Show in English |
| Captions, complete | Start again | Change mode |
| Guide | Stop guide | (hidden) |

## When things show

- **Opening:** the title "Across the Table" grows in with an overshoot and a sound, with "Your senses, bridged." under it. Then "Hi! Choose how you join the table." with the two buttons.
- **Captions start:** one instruction beside Maya, "Captions sit beside each voice." The conversation starts 2.4 s later.
- **Speaker out of view:** the chime and the edge cue. The voice starts 0.35 s after the chime. The line waits until you turn (assumption: scripted speakers wait for the wearer).
- **Speaker in view:** the caption settles in with a small overshoot and stays readable for 12 s. The next speaker talks after max(2.5 s + 60 ms per character, the audio length + 1.2 s). An older line from the other speaker stays dimmed until it fades.
- **Missed that?:** up to the last three lines, with who said each, beside the speaker you face. Speakers wait. It closes after 15 s or on **Back to live**, and time spent reading doesn't count against the current line.
- **Language:** switching translates visible captions in place and gives them a fresh reading window.
- **End:** four amber ring bursts 0.28 s apart with a rising chime, then "Conversation complete: You followed all 5 lines: 3 from Leo, 2 from Maya. 5 lines started out of view, and the arrow led you to each one."
- **Guide:** the café moves about 2.5 m ahead-left. The intro line, then a callout every 3.5 s or more, never over another callout. The sonar interval goes from 1.6 s (far) to 0.22 s (close). Within 55 cm of the seat, the arrival line plays and the Lens returns to the mode choice titled "You're seated."
- **Stop guide** puts the café back and returns to the mode choice.

## Done criteria (each checkable in Interactive Preview)

1. **Start:** the title, then the mode choice with two buttons. No caption, cue or stand-in label yet. Choosing captions shows the one instruction and the labels beside both speakers. *(LEAF `across_onboarding`)*
2. **Signature:** Leo talks out of view, with the chime, the **Leo  →** cue and his talk animation. Nothing advances while he stays out of view. Turning reveals his line and hides the cue, and the controls follow him. Then **←  Maya** appears. *(LEAF `across_offview_cue`)*
3. **Translation:** Español in place, and back. *(LEAF `across_translate`)*
4. **Recovery:** Maya points on line 2. **Missed that?** shows the recent lines with names, speakers wait, **Back to live** resumes. *(LEAF `across_recall`)*
5. **End and retry:** all five lines lead to the summary and the finale bursts. **Start again** restarts at line 1. **Change mode** returns to the choice. *(LEAF `across_complete_replay`; Change mode visual)*
6. **Guide:** the guide label, callouts with a clock direction, the sonar, the outline rings, the arrival line and the return to the mode choice. *(LEAF `across_audio_guide`; sound is checked by ear)*
7. **Spatial and legibility (visual):** captions stay beside their speaker; no text or button covers a face or hand; text is readable at about 1 m in the simulated room.
8. **Honesty (visual):** the stand-in labels and the guide label are visible whenever their mode is active.

## Out of scope

- Live ASR, live translation, real speaker diarization and direction-of-arrival.
- Real scene understanding for the guide.
- Sign-language translation, which needs Deaf signers and language-specific co-design.

## Risks and open questions

- Readability, comfort, cue noticeability and the guide's pacing need testing on glasses with Deaf, hard-of-hearing, blind and low-vision people.
- Real conversations don't wait. Holding a line until it is seen suits captions, but the pacing for live speech is unproven.
- Clock directions assume the wearer knows which way they face. Step length (70 cm) is a guess.
- Spatial audio in Preview needs an Audio Listener check (a late log warned it was missing).

## Build notes for CLAD
- Spectacles target, UI Kit buttons only, real-world scale in cm, bright text (the display is additive).
- Label every stand-in in the scene. Don't record, identify or follow people.
- Cover each criterion with LEAF where possible, and list the visual and audio-only checks.
