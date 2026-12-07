import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
  ScriptedConversation, readWindowMs, recallWindowMs, finishDelayMs, turnGapMs, turns,
} from "../Across the Table/Assets/Scripts/ScriptedConversation.ts";

const gap = (i: number) => turnGapMs(turns[i]);

test("opens in an intro state with no captions and a Start control", () => {
  const c = new ScriptedConversation();
  const v = c.view(0);
  strictEqual(v.phase, "intro");
  strictEqual(v.primaryLabel, "Start conversation");
  deepStrictEqual(v.captions, { maya: null, leo: null });
  strictEqual(v.unseenSpeaker, null);
});

test("an out-of-view speaker's line waits until the wearer turns toward them", () => {
  const c = new ScriptedConversation();
  c.start(0);
  c.tick(1_000, ["maya"]);
  let v = c.view(1_000);
  strictEqual(v.unseenSpeaker, "leo");
  strictEqual(v.captions.leo?.waiting, true);
  // Long after: still waiting, nothing advances while Leo is out of view.
  c.tick(60_000, ["maya"]);
  strictEqual(c.view(60_000).turnNumber, 1);
  const revealed = c.tick(61_000, ["leo"]);
  strictEqual(revealed?.speaker, "leo");
  v = c.view(61_500);
  strictEqual(v.unseenSpeaker, null);
  strictEqual(v.captions.leo?.waiting, false);
  strictEqual(v.captions.leo?.opacity, 1);
  strictEqual(v.captions.leo?.text, turns[0].English);
});

test("after the reading gap the next speaker talks; captions sit with their own speaker", () => {
  const c = new ScriptedConversation();
  c.start(0);
  c.tick(0, ["leo"]);
  c.tick(gap(0), ["leo"]);
  const v = c.view(gap(0));
  strictEqual(v.turnNumber, 2);
  strictEqual(v.unseenSpeaker, "maya");
  strictEqual(v.captions.maya?.text, turns[1].English);
  ok(v.captions.leo && !v.captions.leo.current && v.captions.leo.opacity < 1, "older Leo line is dimmed");
  // The older caption fades out after its reading window.
  strictEqual(c.view(readWindowMs + 1).captions.leo, null);
});

test("language switch translates captions and renews the reading window", () => {
  const c = new ScriptedConversation();
  c.start(0);
  c.tick(0, ["leo"]);
  c.toggleLanguage(10_000);
  const v = c.view(15_000);
  strictEqual(v.language, "Español");
  strictEqual(v.captions.leo?.text, turns[0].Español);
  ok((v.captions.leo?.opacity ?? 0) > 0, "still readable 15 s after first seen");
});

test("Missed that? shows the last lines, pauses the speakers, then closes", () => {
  const c = new ScriptedConversation();
  c.start(0);
  let t = 0;
  for (let i = 0; i < 3; i += 1) {
    c.tick(t, [turns[i].speaker]);
    t += gap(i);
  }
  c.tick(t, ["maya", "leo"]);
  c.primary(t);
  let v = c.view(t + 10);
  strictEqual(v.recallOpen, true);
  strictEqual(v.primaryLabel, "Back to live");
  deepStrictEqual(v.recallLines, turns.slice(1, 4).map(x => (x.speaker === "maya" ? "Maya" : "Leo") + " · " + x.English));
  // Speakers wait while the recap is open.
  c.tick(t + 10_000, ["maya", "leo"]);
  strictEqual(c.view(t + 10_000).turnNumber, 4);
  c.primary(t + 10_000);
  v = c.view(t + 10_001);
  strictEqual(v.recallOpen, false);
  strictEqual(v.primaryLabel, "Missed that?");
  // Recap auto-closes after its window.
  c.primary(t + 20_000);
  strictEqual(c.view(t + 20_000 + recallWindowMs + 1).recallOpen, false);
});

test("the conversation ends with a full transcript and can start again", () => {
  const c = new ScriptedConversation();
  c.start(0);
  let t = 0;
  for (let i = 0; i < turns.length; i += 1) {
    c.tick(t, []); // each line starts while the wearer looks elsewhere
    t += 1_000;
    c.tick(t, [turns[i].speaker]);
    t += gap(i);
  }
  c.tick(t, ["maya", "leo"]);
  c.tick(t + finishDelayMs, ["maya", "leo"]);
  let v = c.view(t + finishDelayMs);
  strictEqual(v.phase, "complete");
  ok(v.summary.startsWith("You followed all 5 lines"), v.summary);
  ok(v.summary.includes("5 lines started out of view"), v.summary);
  strictEqual(v.primaryLabel, "Start again");
  deepStrictEqual(v.captions, { maya: null, leo: null });
  c.primary(t + finishDelayMs + 1);
  v = c.view(t + finishDelayMs + 1);
  strictEqual(v.phase, "talking");
  strictEqual(v.turnNumber, 1);
  strictEqual(v.unseenSpeaker, "leo");
});
