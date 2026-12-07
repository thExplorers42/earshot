import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { clipWeight, enterCaptions, flat, press, text, title, turnHead, turns, turnGapMs, visible, walkTo } from "./ConversationChecks";

// Criterion 1: a graceful start — title, then one greeting with two profile choices, then one
// instruction on the object it is about. Nothing is speaking and no cue is shown yet.
@component
export class OnboardingScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await turnHead(this, 0);
    await sleep(500);
    // LEAF can attach a few seconds after the Lens starts; the ~3 s title may already be over.
    if (title("Maya") === "Across the Table") {
      expect(flat("Maya caption")).toBe("Your senses, bridged.");
      expect(visible("Primary control")).toBe(false);
      await sleep(2900);
    } else {
      print("OnboardingScenario: attached after the title card; checking the greeting");
    }
    expect(title("Maya")).toBe("Hi!");
    expect(flat("Maya caption")).toBe("Choose how you join the table.");
    expect(text("Primary control label").text).toBe("Show me speech");
    expect(text("Secondary control label").text).toBe("Guide me by sound");
    expect(visible("Speaker cue")).toBe(false);
    expect(visible("Leo caption")).toBe(false);
    await press(interactor, "Primary control");
    expect(title("Maya")).toBe("How it works");
    expect(flat("Maya caption")).toBe("Captions sit beside each voice.");
    expect(text("Maya simulation label").text).toBe("Scripted demo · synthetic voices");
    expect(text("Leo simulation label").text).toBe("Scripted demo · synthetic voices");
    expect(clipWeight("Maya", "Sit") > 0.5).toBe(true);
  }
}
