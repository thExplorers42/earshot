### Phase A expectations (written from the description only, before inspecting code, scene, or preview)

**Intended experience.** "Across the Table" is a single Spectacles accessibility Lens set in a café that "bridges senses" for two personas through profile modes. For a Deaf or hard-of-hearing user it turns sound into sight: a short scripted conversation between two fictional speakers appears as captions anchored beside each speaker, a speaker the user cannot see is announced by an edge arrow and soft pulse, and a "missed that?" recall restores recent lines; English/Spanish translation is available. For a blind or low-vision user it turns sight into sound: a "Describe / Guide me" pinch speaks short spatial callouts from the real direction of hand-authored scene markers ("Chair, one step ahead, left"), with a sonar tone rising as the user approaches the target table, all labeled as simulated. The payoff is the moment the user turns toward an unseen voice and finds the caption already waiting beside that speaker, and (second persona) being guided to the table by sound. The intended feeling is calm, legible, and respectful: inclusion rather than a tech demo.

**Explicit visual and audio elements.**
- Two fictional speakers (e.g. a second diner behind/beside the user, or a waiter calling the user's name).
- Captions anchored beside their own speaker; position alone indicates who is talking; captions fade after a reading window.
- An off-view cue: a small edge arrow plus a soft pulse at the edge of the view when an unseen speaker talks.
- A "missed that?" recall control at the table edge; one big pinch brings back the last few lines.
- English/Spanish toggle (per-speaker or global); buttons kept clear of every speaker.
- Mode labeling: "Scripted demo · No mic" by default; a "Live mic (preview)" mode only if ASR actually works in Preview.
- Profile modes for the two personas (Deaf/HoH and blind/low-vision).
- Blind mode: TTS spatial callouts from object directions, spatial audio sources at objects, a sonar tone rising with approach to the target table, faint outlines, an "audio-first mode" label, and a "simulated scene understanding" label.

**Expected inputs, interactions, outcomes.**
- Pinch to choose a profile mode.
- Head turn toward an off-view speaker reveals the waiting caption.
- Pinch on recall brings back the last few lines.
- Pinch on a language toggle switches captions between English and Spanish.
- Pinch "Describe / Guide me" triggers spoken spatial callouts.
- Approaching the target table changes the sonar tone.

**Success criteria.**
1. Within the first ~30 s, a speaker outside the view talks, and an edge arrow/pulse appears; turning toward the speaker shows a caption anchored beside that speaker.
2. A conversation of 3–5 turns between two fictional speakers, each caption placed beside its own speaker and fading after a reading window.
3. A large "missed that?" recall that restores the last few lines with one pinch.
4. A working English/Spanish toggle whose buttons do not overlap any speaker.
5. A blind/low-vision profile reachable from the same Lens, with a "Guide me" pinch that produces directional spoken callouts and an approach-based sonar, visibly labeled as audio-first and simulated scene understanding.
6. Honest labeling throughout: scripted mode default ("Scripted demo · No mic"), any live mic mode labeled "(preview)", recognition labeled as simulated.

**Ambiguities and assumptions.**
- (Assumption) "Speakers" could be 3D avatars, simple placeholders, or invisible anchors; the description does not require characters, but captions must be visually attributable to a position.
- (Assumption) Spoken TTS lines may be pre-generated audio assets rather than live TTS; either satisfies "Lens speaks".
- (Ambiguity) Translation may be scripted (pre-authored Spanish) rather than real; the description permits scripted fallback.
- (Ambiguity) The Live mic mode is conditional; its absence is acceptable if the scripted label remains and the failure was recorded.
- (Assumption) Audio quality, spatialization, and sonar cannot be judged from still frames; they will need code/log evidence and remain partly unverified.
- (Interpretation) "Same café" implies both profiles share one scene layout.
- Sign language and blind navigation beyond the described stand-in are explicitly out of scope.
