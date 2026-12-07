import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { clipWeight, enterCaptions, flat, press, text, title, turnHead, turns, turnGapMs, visible, walkTo } from "./ConversationChecks";

// Criterion 6 (audio-first profile): Guide me by sound starts spatial callouts and a sonar
// tone toward your seat; the scene understanding is a labeled stand-in; arriving seats you.
@component
export class GuideScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await turnHead(this, 0);
    await sleep(3300);
    await press(interactor, "Secondary control"); // Guide me by sound
    await sleep(1200);
    expect(visible("Guide mode label")).toBe(true);
    expect(text("Guide mode label").text).toBe("Audio-first mode · simulated scene understanding");
    expect(text("Guide callout text").text).toBe("Audio guide on. Walk toward the tone.");
    expect(text("Primary control label").text).toBe("Stop guide");
    expect(visible("Outline")).toBe(true);
    await sleep(6500); // intro voice, then the first callout
    const first = text("Guide callout text").text;
    expect(first.indexOf("o’clock") > 0 || first.indexOf("behind") > 0).toBe(true);
    await walkTo(0.55);
    await sleep(4000);
    await walkTo(1);
    await sleep(800);
    expect(text("Guide callout text").text).toBe("You’re at your seat. Maya is across the table.");
    expect(title("Maya")).toBe("You’re seated.");
    expect(text("Primary control label").text).toBe("Show me speech");
  }
}
