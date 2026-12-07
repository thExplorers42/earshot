# Story brief: Across the Table (v2, two profiles)

Previous version: [`story-brief_v1.md`](story-brief_v1.md) (captions only).

Project in one line, checked against `Across the Table/Assets/Scripts/`: one Spectacles Lens with two profiles at the same café table. **Guide me by sound** walks a blind or low-vision guest to their seat with spoken clock directions, step counts and a sonar ping that speeds up near the seat (`AudioGuide.ts`). **Show me speech** puts each speaker's line beside them, signals an out-of-view speaker with a chime and an edge cue, holds the line until you turn, and offers a "Missed that?" recap, Spanish and an end summary (`ScriptedConversation.ts`). Speech is scripted with synthetic voices. The guide's objects are hand-placed markers.

## The six answers

1. **Whose moment?** Two friends meeting Maya and Leo at a café after work. The first is blind. She is standing at the door of a busy room, and the table is somewhere across it. The second is Deaf. She is already seated, reading Maya's lips, when Leo arrives behind her shoulder and starts talking. (Assumed personas, never shown on screen. We only see what each of them experiences through the Lens.)
2. **Why do today's options fail them?** A cane finds the chair once you hit it. A phone map stops at the front door. And phone captions put every voice into one box in your hand, below your eyeline. Nothing tells you who said it, or that someone you can't see has started talking to you.
3. **The one reframing insight:** *The hard part isn't the words or the room. It's where things are.* Where the seat is from where you stand; where the voice is that you can't see. So the Lens answers "where" first: a clock direction and a tone for one friend, a caption beside the speaker and an arrow to the voice for the other.
4. **What makes it real?**
   - WHO: 430 million people live with disabling hearing loss, and over 700 million (1 in 10) are projected by 2050 ([WHO fact sheet](https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss)). This number goes in the description; the film uses it as a caption only if it fits.
   - The Lens's own sound carries the film: the guide voice, the sonar ping, the cue chime, Maya's and Leo's voices.
   - Every frame is a real Lens Studio Interactive Preview recording of the working Lens.
5. **The one strong example, start to finish:** one evening at one table.
   - The blind friend chooses **Guide me by sound**, hears "Your seat, eleven o'clock, three steps", gets warned about a chair in her way, follows the ping as it speeds up and hears "You're at your seat. Maya is across the table. Leo's chair is on your right."
   - The Lens returns to the menu. The Deaf friend's view picks **Show me speech**. Leo speaks out of view, the chime and the arrow appear, she turns, and his line is waiting beside him. Maya answers and points at the window. A look away, **Missed that?**, and she's back. The conversation ends with "5 lines started out of view, and the arrow led you to each one."
6. **How does the person end?** Both friends are at the table, in the conversation from the first line, and nobody had to stop and help or repeat themselves. Closing line: *"Same table. Same conversation."* Then the name and "Your senses, bridged."

## Choices

- **Hook shape:** a lived moment, in second person, inside the Lens's view from the first frame. We open on the evening simulated room with the guide voice and the ping, so the first thing you notice is that this film starts with your ears. The off-view arrow is the mid-film turn (about 1:15).
- **Register and music:** warm and calm. Café murmur from the Lens's own bed. A soft, sparse piano or acoustic bed under the narration only, ducked under every Lens voice. No dread, no pity.
- **Voice:** a warm, mid-depth, unhurried female or male narrator, conversational. It must sound clearly different from the Lens's guide voice ("sage"), so viewers never confuse narrator and product. Choose a lower, slower voice than "sage".
- **Narration share:** the Lens talks first. The narrator speaks only in the gaps and never repeats a callout or reads a caption aloud.
- **Tech in the story?** No. CLAD, MCP, LEAF, MPFB and the TTS model go in the description and README.
- **Nearest reference:** the Maga demo: one person and one need per beat, the product's own voice in the middle, the second point of view late, ending on connection. From the Aevy short: start inside the moment and give one insight about "where".
- **Real-world footage:** none. All footage is Lens Studio Preview window recordings. No real people.
- **Length target:** 150 s, so both examples reach their payoff without cutting the arrival or the summary.

## Beats

| # | Beat | Time |
|---|---|---|
| 1 | The moment (blind friend, room, sound only) | 0:00–0:15 |
| 2 | The failure and the insight ("where") | 0:15–0:30 |
| 3 | The guide, start to seat | 0:30–1:05 |
| 4 | Handoff: same Lens, same table, the other friend | 1:05–1:15 |
| 5 | The turn: someone she can't see is talking | 1:15–1:35 |
| 6 | The conversation, recap and Spanish | 1:35–2:10 |
| 7 | Payoff and close | 2:10–2:30 |

Full shots and voiceover: [`shot-list-and-voiceover.md`](shot-list-and-voiceover.md).

## Disclosures (upload description and AUDIT.md only, never in the film)

- The voices in the Lens are synthetic (Azure AI Foundry gpt-4o-mini-tts). The narrator voice and music are to be chosen; if AI-generated, say so.
- The conversation is scripted. Maya and Leo are 3D stand-ins built from CC0 MakeHuman parts. No real people appear.
- The guide's "scene understanding" is hand-placed markers. The Lens does not recognise objects.
- The background is a simulated room in Lens Studio Preview. Head turns and walking are preview camera moves.
- The two friends are personas the narration describes. They are never shown.
- Live captioning is not in the Lens: AsrModule needs a signed-in, verified Snap account, which was not verified in Preview.
- Any speed-up, trim or joined take is listed after the cut.

## Stranger test (fill after the cut)

- Problem felt within about 10 s?
- One repeatable line?
- Both examples seen through to their payoff?
- Does the off-view arrow still surprise at 1:15?
- Not yet listened to by a human:
