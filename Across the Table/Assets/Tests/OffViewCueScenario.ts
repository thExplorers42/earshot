import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { clipWeight, enterCaptions, flat, press, text, title, turnHead, turns, turnGapMs, visible, walkTo } from "./ConversationChecks";

// Criterion 2 (signature): an out-of-view speaker gets an edge cue (and a spatial chime and
// voice from their side); turning reveals the waiting caption beside them.
@component
export class OffViewCueScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await turnHead(this, 0);
    await enterCaptions(interactor);
    expect(visible("Speaker cue")).toBe(true);
    expect(text("Speaker cue text").text).toBe("Leo  →");
    expect(text("Speaker cue hint").text).toBe("is speaking");
    await sleep(800);
    expect(clipWeight("Leo", "Talk") > 0.3).toBe(true); // Leo is talking (synthetic voice playing)
    // The line waits: nothing advances while Leo is out of view.
    await sleep(5000);
    expect(visible("Speaker cue")).toBe(true);
    expect(title("Maya")).toBe("Maya");
    await turnHead(this, 40);
    expect(visible("Speaker cue")).toBe(false);
    expect(title("Leo")).toBe("Leo · line 1 of 5");
    expect(flat("Leo caption")).toBe(turns[0].English);
    // Controls follow the speaker you face.
    const a = findSceneObjectByName("Leo controls anchor").getTransform().getWorldPosition();
    const b = findSceneObjectByName("Controls").getTransform().getWorldPosition();
    expect(a.distance(b) < 3).toBe(true);
    // Next, Maya speaks while out of view on the left.
    await sleep(turnGapMs(turns[0]));
    expect(text("Speaker cue text").text).toBe("←  Maya");
    await turnHead(this, 0);
    await sleep(400); // let one update run after the turn (the reveal happens on the next frame)
    expect(title("Maya")).toBe("Maya · line 2 of 5");
  }
}
