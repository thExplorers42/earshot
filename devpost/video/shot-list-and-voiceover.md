# Across the Table: 150-second shot list and voiceover (v2)

Previous version: [`shot-list-and-voiceover_v1.md`](shot-list-and-voiceover_v1.md) (captions only). Story: [`story-brief.md`](story-brief.md).

**All footage is Lens Studio Interactive Preview, recorded window-only** (ScreenCaptureKit `SCContentFilter(desktopIndependentWindow:)` on the Lens Studio window, or Lens Studio's own preview capture; never a region or full-screen recording). No real people. Check every frame for foreign content before keeping a file.

**Sound:** record the Preview audio (Lens voices, chime, sonar, café bed). The narrator is added in the edit and ducks under every Lens sound. The narrator never reads a caption or repeats a guide callout.

**No disclaimers in the film.** The in-scene labels (**Scripted demo · synthetic voices**, **Audio-first mode · simulated scene understanding**) are part of the Lens and stay visible. Every other disclosure goes in the upload description (see [`story-brief.md`](story-brief.md)).

## Timeline

| Time | Beat | Picture (shot id) | Voiceover / sound |
|---|---|---|---|
| 0:00–0:08 | The moment | **G2**: the guide has just started. The café is across the room. Faint amber rings glow on the floor; the guide line reads "Audio-first mode · simulated scene understanding / Audio guide on. Walk toward the tone." | Lens only: café murmur, then the guide: "Audio guide on. Walk slowly toward the tone. I'll call out what's around you." |
| 0:08–0:15 | The failure | Hold **G2** as the first sonar pings start (slow, about 1.5 s apart). | **VO:** "Your friends are somewhere across this café. A cane finds the chair when you hit it. A map stops at the door." |
| 0:15–0:30 | The insight | **G3**: first callout appears on the guide line. Slow turn toward the seat ring. | Lens: "Your seat, eleven o'clock, three steps." (exact words depend on where you stand) **VO** (after it): "What you need is where things are, from where you stand." |
| 0:30–0:50 | The guide works | **G4**: walk forward. A chair callout appears ("Chair, … close."). Step around it. The pings get faster. | Lens: chair callout, pings speeding up. No VO. |
| 0:50–1:05 | Arrival | **G5**: the seat ring is under you. The guide line changes to "You're at your seat. Maya is across the table." Maya looks back from across the table. The menu returns, titled "You're seated." | Lens: arrival chime, then "You're at your seat. Maya is across the table. Leo's chair is on your right." **VO:** "Seated. No one had to get up and fetch her." |
| 1:05–1:15 | Handoff | **C1**: same table, the menu "Show me speech / Guide me by sound". Pinch **Show me speech**. "How it works: Captions sit beside each voice." | **VO:** "Same Lens, same table. Her friend can't hear the room. She reads lips." |
| 1:15–1:35 | The turn | **C2**: Maya is quiet. A chime from the right. The amber **Leo  →  is speaking** cue pulses at the right edge. Hold 3 s. Then a slow turn right (**C3**): Leo's line is already waiting beside him, "Hi! Sorry I'm late. Is this seat free?" His mouth moves with his voice. | Lens: chime, Leo's voice. **VO** (over the cue, before the turn): "The hardest part isn't missing a word. It's missing that someone is talking to you at all." Silence for the turn. |
| 1:35–1:50 | The conversation | **C4**: the cue flips to **←  Maya**. Turn back: Maya points toward the window, "It's yours. I saved the one by the window." | Lens: chime, Maya's voice. **VO** (once): "The words sit with the person who said them." |
| 1:50–2:02 | Recovery | **C5**: Leo's line 3 cue. Pinch **Missed that?** The last lines appear with who said each. Pinch **Back to live**; the cue returns. Turn to Leo. | Lens: recap whoosh. **VO:** "Looked away? One pinch, and the table waits while you catch up." |
| 2:02–2:10 | Language | **C6**: on Maya's line 4, pinch **Show in Español**. Same caption, same place, in Spanish. Pinch back. | **VO:** "In your language, in the same place." |
| 2:10–2:22 | Payoff | **C7**: Leo's line 5, "Pasta for me too. My treat today!" Then the four amber ring bursts and **Conversation complete**: "You followed all 5 lines… 5 lines started out of view, and the arrow led you to each one." | Lens: finale chime. **VO:** "Same table. Same conversation." |
| 2:22–2:30 | Close | Hold **C7**. "Across the Table · Your senses, bridged." as a lower-third caption over the live frame (not a card). | Music out under the café murmur. |

## Shots to record in Preview (in this order)

Set up first: open `Across the Table/Across the Table.esproj`, Spectacles device, Interactive Preview, the evening simulated room. Reset the preview before each take (`PreviewPanelTool reset`). Times are what the Lens needs; record a few seconds of handle on both ends.

### Guide takes (mode: Guide me by sound)

| Id | What to do | Lens timing | Record |
|---|---|---|---|
| G1 | From reset, wait for the title "Across the Table / Your senses, bridged." (2.8 s) and the menu. Pinch **Guide me by sound**. | Title 2.8 s | 6 s (spare; the film starts at G2) |
| G2 | Right after the pinch, hold still while the café slides about 2.5 m away (1.4 s) and the intro voice plays. Keep the rings and the guide line in frame. | Intro voice 5.8 s; first ping at 6.5 s | 12 s |
| G3 | Wait for the first callout, then turn slowly toward the seat ring. | First callout about 6 s after the pinch; callouts at least 3.5 s apart | 10 s |
| G4 | Walk toward the seat with the preview camera controls, slowly, passing close to the stray chair so its callout fires. Pings speed up from 1.6 s to 0.22 s. | Callouts every 3.5 s or more | 20–25 s (trim in the edit) |
| G5 | Step onto the seat ring (within 55 cm) and face Maya. Hold through the arrival line and the "You're seated." menu. | Arrival line 6 s | 12 s |

### Caption takes (mode: Show me speech)

Start each caption take from the menu, facing Maya. Leo sits 42° to the right; a turn of about 40° puts him in view.

| Id | What to do | Lens timing | Record |
|---|---|---|---|
| C1 | Pinch **Show me speech**. Hold on "How it works · Captions sit beside each voice." | Conversation starts 2.4 s later | 4 s |
| C2 | Do not turn. Hold on Maya while the chime and **Leo  →  is speaking** cue pulse at the right edge. | The line waits as long as you don't turn | 5 s |
| C3 | Slow turn right, about 40° over 2 s. Hold on Leo's waiting caption while he speaks. | His line stays 4.8 s before the next speaker | 6 s |
| C4 | Hold until the **←  Maya** cue appears, then turn back to Maya and hold through her point. | Maya's line 5.0 s; she points for about 3 s | 8 s |
| C5 | Hold for Leo's line 3 cue. Pinch **Missed that?**, hold 4 s on the recap, pinch **Back to live**, then turn to Leo. | Recap closes itself after 15 s | 12 s |
| C6 | On Maya's line 4 (turn back to her), pinch **Show in Español**, hold 3 s, pinch **Show in English**. | Line 4 audio 4.5 s; reading window resets on switch | 8 s |
| C7 | Turn to Leo for line 5, hold, then hold through the finale bursts and the summary. | Line 5 gap 4.5 s, then 4 s to the summary; bursts 0.28 s apart | 15 s |
| C8 (spare) | Pinch **Start again**, and the Leo cue appears again. | | 5 s |

Record the caption takes as one continuous run if possible (C1–C7 is about 70 s of Lens time), and cut the gaps in the edit.

## Voiceover script (read slowly, warm, about 60 words in all)

1. (0:08) "Your friends are somewhere across this café. A cane finds the chair when you hit it. A map stops at the door."
2. (0:22) "What you need is where things are, from where you stand."
3. (0:58) "Seated. No one had to get up and fetch her."
4. (1:06) "Same Lens, same table. Her friend can't hear the room. She reads lips."
5. (1:18) "The hardest part isn't missing a word. It's missing that someone is talking to you at all."
6. (1:40) "The words sit with the person who said them."
7. (1:52) "Looked away? One pinch, and the table waits while you catch up."
8. (2:04) "In your language, in the same place."
9. (2:15) "Same table. Same conversation."

## Accuracy notes

- Only built features appear. Live captioning is not shown; it is not in the Lens.
- Guide callout wording depends on where the camera stands. Use the words the Lens actually says in the take, and keep the VO clear of them.
- Walking in G4 uses the preview camera controls. Lead to confirm that Interactive Preview camera movement covers about 2.5 m smoothly; if not, use a shorter walk and more of G5.
- A late Preview log warned that spatial audio needs an Audio Listener. Check the recording by ear: if voices don't come from their side, don't say or imply they do.
- The WHO number is cited in the upload description: <https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss>.
