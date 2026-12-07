// Pure model for the audio-first guide (blind and low-vision profile). No Lens APIs here,
// so it also runs under `node --test`. Scene understanding is a labeled stand-in: the
// objects are hand-placed markers in the café scene, not camera recognition.

export type GuideKind = "seat" | "chair" | "table";

/** A marker in the wearer's view space: x to the right, ahead = positive forward (cm). */
export type GuideMarker = { id: string; kind: GuideKind; right: number; ahead: number };

export const guideLabel = "Audio-first mode · simulated scene understanding";
/** Horizontal distance from the seat at which the wearer has arrived (cm). */
export const arriveCm = 55;
/** Obstacles nearer than this, roughly ahead, are announced before the seat (cm). */
export const obstacleCm = 110;
/** One step, for spoken distances (cm). */
export const stepCm = 70;
export const calloutGapMs = 3_500;

export function distanceCm(m: GuideMarker): number {
  return Math.hypot(m.right, m.ahead);
}

/** Bearing in degrees, 0 = straight ahead, + = to the right, range (-180, 180]. */
export function bearing(m: GuideMarker): number {
  return Math.atan2(m.right, m.ahead) * 180 / Math.PI;
}

/** Clock-face direction: 12 ahead, 3 right, 9 left. */
export function clockHour(bearingDeg: number): number {
  const h = Math.round(((bearingDeg % 360) + 360) % 360 / 30) % 12;
  return h === 0 ? 12 : h;
}

export function stepsClip(cm: number): string {
  const steps = Math.max(1, Math.round(cm / stepCm));
  return steps <= 3 ? "steps_" + steps : "steps_many";
}

/** Sonar ping interval: slow when far, fast when close (seconds). */
/** Sonar clip whose pitch rises in four steps as you approach (far → near). */
export function sonarClip(cm: number): string {
  const step = cm > 250 ? 1 : cm > 170 ? 2 : cm > 100 ? 3 : 4;
  return "sonar_ping_" + step;
}

export function pingInterval(cm: number): number {
  return Math.max(0.22, Math.min(1.6, 0.22 + (cm - arriveCm) / 220));
}

/** Clip ids for one spoken callout about a marker, e.g. ["obj_chair", "clock_11", "close"]. */
export function calloutClips(m: GuideMarker): string[] {
  const b = bearing(m);
  const object = "obj_" + m.kind;
  if (Math.abs(b) > 120 && m.kind === "seat") return [object, "behind"];
  const d = distanceCm(m);
  return [object, "clock_" + clockHour(b), m.kind === "chair" && d < obstacleCm ? "close" : stepsClip(d)];
}

/** Matching caption text for the clips (shown small for sighted companions and judges). */
export function calloutText(clips: string[]): string {
  const words: Record<string, string> = {
    obj_table: "Table", obj_chair: "Chair", obj_seat: "Your seat", behind: "behind you. Turn around.",
    steps_1: "one step", steps_2: "two steps", steps_3: "three steps", steps_many: "a few steps", close: "close",
  };
  const parts = clips.map(c => c.startsWith("clock_") ? c.slice(6) + " o’clock" : words[c] ?? c);
  return parts.length === 2 ? parts[0] + ", " + parts[1] : parts.join(", ") + ".";
}

export type GuideState = { lastCalloutMs: number; lastId: string; tableAnnounced: boolean };

export function newGuideState(): GuideState {
  return { lastCalloutMs: Number.NEGATIVE_INFINITY, lastId: "", tableAnnounced: false };
}

/**
 * Which marker to announce now, if any. Priority: a nearby obstacle roughly ahead,
 * then the table once when it comes within reach, then the seat on a steady cadence.
 */
export function nextCallout(state: GuideState, markers: GuideMarker[], nowMs: number, speaking: boolean): GuideMarker | null {
  if (speaking || nowMs - state.lastCalloutMs < calloutGapMs) return null;
  const seat = markers.find(m => m.kind === "seat");
  if (!seat || distanceCm(seat) <= arriveCm) return null;
  const obstacle = markers
    .filter(m => m.kind === "chair" && distanceCm(m) < obstacleCm && Math.abs(bearing(m)) < 70)
    .sort((a, b) => distanceCm(a) - distanceCm(b))[0];
  const table = markers.find(m => m.kind === "table");
  let pick: GuideMarker = seat;
  if (obstacle && state.lastId !== obstacle.id) pick = obstacle;
  else if (table && !state.tableAnnounced && distanceCm(table) < 170) pick = table;
  if (pick.id === state.lastId && pick.kind === "seat" && nowMs - state.lastCalloutMs < calloutGapMs * 2.2) return null;
  state.lastCalloutMs = nowMs;
  state.lastId = pick.id;
  if (pick.kind === "table") state.tableAnnounced = true;
  return pick;
}
