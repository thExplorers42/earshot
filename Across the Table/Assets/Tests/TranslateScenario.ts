import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { clipWeight, enterCaptions, flat, press, text, title, turnHead, turns, turnGapMs, visible, walkTo } from "./ConversationChecks";

// Criterion 3: the language control translates the visible caption in place, and back.
@component
export class TranslateScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await turnHead(this, 0);
    await enterCaptions(interactor);
    await turnHead(this, 40);
    expect(visible("Speaker cue")).toBe(false);
    expect(flat("Leo caption")).toBe(turns[0].English);
    await press(interactor, "Secondary control");
    expect(flat("Leo caption")).toBe(turns[0].Español);
    expect(text("Secondary control label").text).toBe("Show in English");
    expect(title("Leo")).toBe("Leo · line 1 of 5");
    await press(interactor, "Secondary control");
    expect(flat("Leo caption")).toBe(turns[0].English);
    expect(text("Secondary control label").text).toBe("Show in Español");
  }
}
