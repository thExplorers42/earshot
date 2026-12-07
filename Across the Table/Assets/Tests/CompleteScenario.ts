import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { clipWeight, enterCaptions, flat, press, text, title, turnHead, turns, turnGapMs, visible, walkTo } from "./ConversationChecks";

// Criterion 5: the whole conversation ends in a summary with the finale, and Start again replays it.
@component
export class CompleteScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await turnHead(this, 0);
    await enterCaptions(interactor);
    for (let i = 0; i < turns.length; i += 1) {
      const leo = turns[i].speaker === "leo";
      expect(text("Speaker cue text").text).toBe(leo ? "Leo  →" : "←  Maya");
      await turnHead(this, leo ? 40 : 0);
      expect(title(leo ? "Leo" : "Maya")).toBe((leo ? "Leo" : "Maya") + " · line " + (i + 1) + " of 5");
      await sleep(turnGapMs(turns[i]));
    }
    // Wait for the summary, then catch the ~1 s finale while it plays.
    let sawBurst = false;
    for (let waited = 0; waited < 9000 && !(sawBurst && title("Leo") === "Conversation complete"); waited += 100) {
      if (visible("Finale burst 1")) sawBurst = true;
      await sleep(100);
    }
    expect(title("Leo")).toBe("Conversation complete");
    expect(sawBurst).toBe(true);
    expect(flat("Leo caption")).toBe("You followed all 5 lines: 3 from Leo, 2 from Maya. 5 lines started out of view, and the arrow led you to each one.");
    expect(text("Primary control label").text).toBe("Start again");
    expect(text("Secondary control label").text).toBe("Change mode");
    await press(interactor, "Primary control");
    await sleep(1900);
    expect(title("Leo")).toBe("Leo · line 1 of 5");
    expect(text("Primary control label").text).toBe("Missed that?");
  }
}
