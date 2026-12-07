import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
  arriveCm, bearing, calloutClips, calloutText, clockHour, newGuideState, nextCallout, pingInterval, sonarClip, stepsClip,
} from "../Across the Table/Assets/Scripts/AudioGuide.ts";
import { turns } from "../Across the Table/Assets/Scripts/ScriptedConversation.ts";

test("clock positions: ahead is 12, right is 3, left is 9", () => {
  strictEqual(clockHour(0), 12);
  strictEqual(clockHour(90), 3);
  strictEqual(clockHour(-90), 9);
  strictEqual(clockHour(-35), 11);
  strictEqual(clockHour(58), 2);
});

test("bearing is positive to the right", () => {
  ok(bearing({ id: "x", kind: "seat", right: 50, ahead: 50 }) > 0);
  ok(bearing({ id: "x", kind: "seat", right: -50, ahead: 50 }) < 0);
});

test("distances become steps", () => {
  strictEqual(stepsClip(60), "steps_1");
  strictEqual(stepsClip(150), "steps_2");
  strictEqual(stepsClip(400), "steps_many");
});

test("sonar speeds up as you approach", () => {
  ok(pingInterval(300) > pingInterval(100));
  ok(pingInterval(arriveCm) >= 0.22);
  ok(pingInterval(2000) <= 1.6);
});

test("a seat behind you asks you to turn around", () => {
  deepStrictEqual(calloutClips({ id: "seat", kind: "seat", right: 10, ahead: -200 }), ["obj_seat", "behind"]);
});

test("a nearby chair ahead is announced before the seat, then the seat", () => {
  const state = newGuideState();
  const markers = [
    { id: "seat", kind: "seat" as const, right: -60, ahead: 220 },
    { id: "stray", kind: "chair" as const, right: -45, ahead: 80 },
  ];
  const first = nextCallout(state, markers, 0, false)!;
  strictEqual(first.id, "stray");
  deepStrictEqual(calloutClips(first), ["obj_chair", "clock_11", "close"]);
  strictEqual(calloutText(calloutClips(first)), "Chair, 11 o’clock, close.");
  strictEqual(nextCallout(state, markers, 1000, false), null, "callouts keep a gap");
  strictEqual(nextCallout(state, markers, 5000, false)!.id, "seat");
});

test("no callouts once seated", () => {
  strictEqual(nextCallout(newGuideState(), [{ id: "seat", kind: "seat", right: 5, ahead: 20 }], 0, false), null);
});

test("every caption fits the 32-characters-per-row, 2-row limit", () => {
  const wrap = (value: string, max: number) => {
    const lines: string[] = [];
    let line = "";
    for (const word of value.split(" ")) {
      if (line && line.length + 1 + word.length > max) { lines.push(line); line = word; } else line = line ? line + " " + word : word;
    }
    if (line) lines.push(line);
    return lines;
  };
  for (const t of turns) for (const text of [t.English, t.Español]) {
    const rows = wrap(text, 24);
    ok(rows.length <= 2, `${text} → ${rows.length} rows`);
    ok(rows.every(r => r.length <= 32), text);
  }
});

test("sonar pitch rises in steps as the seat gets closer", () => {
  deepStrictEqual([400, 200, 120, 60].map(sonarClip), ["sonar_ping_1", "sonar_ping_2", "sonar_ping_3", "sonar_ping_4"]);
});

test("standing still, the same seat callout does not nag every gap", () => {
  const state = newGuideState();
  const markers = [{ id: "seat", kind: "seat" as const, right: -60, ahead: 220 }];
  strictEqual(nextCallout(state, markers, 0, false)!.id, "seat");
  strictEqual(nextCallout(state, markers, 4000, false), null);
  strictEqual(nextCallout(state, markers, 8000, false)!.id, "seat");
});
