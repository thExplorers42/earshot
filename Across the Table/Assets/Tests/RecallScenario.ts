import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { clipWeight, enterCaptions, flat, press, text, title, turnHead, turns, turnGapMs, visible, walkTo } from "./ConversationChecks";

// Criterion 4 (recovery): Missed that? brings back the last lines with who said them; the
// speakers wait; Back to live resumes. Maya really points as she offers the seat.
@component
export class RecallScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await turnHead(this, 0);
    await enterCaptions(interactor);
    await turnHead(this, 40);
    await sleep(turnGapMs(turns[0]));
    await turnHead(this, 0);
    expect(clipWeight("Maya", "Point") > 0.5).toBe(true);
    await press(interactor, "Primary control"); // Missed that?
    expect(title("Maya")).toBe("Missed that? · Last 2 lines");
    expect(flat("Maya caption")).toBe("Leo · " + turns[0].English + " Maya · " + turns[1].English);
    expect(text("Primary control label").text).toBe("Back to live");
    await sleep(turnGapMs(turns[1]) + 1000);
    expect(visible("Speaker cue")).toBe(false);
    expect(title("Leo")).toBe("Leo");
    await press(interactor, "Primary control"); // Back to live
    expect(text("Primary control label").text).toBe("Missed that?");
    expect(title("Maya")).toBe("Maya · line 2 of 5");
  }
}
