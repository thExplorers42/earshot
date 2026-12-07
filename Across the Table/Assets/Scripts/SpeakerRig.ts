// Drives one MakeHuman speaker (built by tools/humans/build_speaker.py): seated idle,
// talking and pointing clips, lip sync from the synthetic voice's loudness envelope plus
// letter-to-viseme shapes, and natural blinks.

import { speech } from "./SpeechData";

const VISEMES = ["sil", "PP", "FF", "TH", "DD", "kk", "CH", "SS", "nn", "RR", "aa", "E", "I", "O", "U"];

/** Letter (or pair) to Meta/Oculus viseme. */
function visemeFor(text: string, i: number): string {
  const c = text[i].toLowerCase();
  const pair = text.slice(i, i + 2).toLowerCase();
  if (pair === "th") return "TH";
  if (pair === "ch" || pair === "sh") return "CH";
  if ("a".includes(c)) return "aa";
  if ("e".includes(c)) return "E";
  if ("iy".includes(c)) return "I";
  if ("o".includes(c)) return "O";
  if ("uw".includes(c)) return "U";
  if ("mbp".includes(c)) return "PP";
  if ("fv".includes(c)) return "FF";
  if ("dtl".includes(c)) return "DD";
  if ("n".includes(c)) return "nn";
  if ("kgqxh".includes(c)) return "kk";
  if ("szc".includes(c)) return "SS";
  if ("jy".includes(c)) return "CH";
  if ("r".includes(c)) return "RR";
  return "sil";
}

function findComponent(object: SceneObject, type: string): Component | null {
  const found = object.getComponent(type as any);
  if (found) return found as Component;
  for (let i = 0; i < object.getChildrenCount(); i += 1) {
    const c = findComponent(object.getChild(i), type);
    if (c) return c;
  }
  return null;
}

function findNamed(object: SceneObject, name: string): SceneObject | null {
  if (object.name === name) return object;
  for (let i = 0; i < object.getChildrenCount(); i += 1) {
    const c = findNamed(object.getChild(i), name);
    if (c) return c;
  }
  return null;
}

export class SpeakerRig {
  readonly root: SceneObject;
  private player: AnimationPlayer | null;
  private face: RenderMeshVisual | null;
  private weights = new Map<string, number>();
  private talk = 0;
  private point = 0;
  private nextBlinkAt = 1 + Math.random() * 2;
  private blinkStart = -10;
  private gazeOffset = Math.random() * 10;
  private clipNames: string[] = [];

  constructor(root: SceneObject) {
    this.root = root;
    this.player = findComponent(root, "Component.AnimationPlayer") as AnimationPlayer | null;
    const body = findNamed(root, "body");
    this.face = body ? (body.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null;
    if (this.player) {
      this.clipNames = this.player.clips.map(c => c.name);
      for (const clip of this.player.clips) {
        clip.playbackMode = PlaybackMode.Loop;
        clip.weight = clip.name === "Sit" ? 1 : 0;
      }
      this.player.playAll();
    }
    print("SpeakerRig " + root.name + ": clips [" + this.clipNames.join(", ") + "], face morphs " +
      (this.face ? this.face.getBlendShapeNames().length : 0));
  }

  private setClip(name: string, weight: number): void {
    if (!this.player) return;
    const clip = this.player.getClip(name);
    if (clip) clip.weight = weight;
  }

  private shape(name: string, weight: number): void {
    if (!this.face) return;
    const w = Math.max(0, Math.min(1, weight));
    if (Math.abs((this.weights.get(name) ?? -1) - w) < 0.01) return;
    this.weights.set(name, w);
    this.face.setBlendShapeWeight(name, w);
  }

  /**
   * @param now seconds
   * @param voice clip id and seconds since it started, or null when silent
   * @param pointing true while this speaker should point (Maya, line 2)
   */
  update(now: number, dt: number, voice: { clip: string; t: number } | null, pointing: boolean): void {
    // Body: blend seated idle, talking and pointing layers.
    const k = 1 - Math.exp(-dt * 5);
    this.talk += ((voice ? 1 : 0) - this.talk) * k;
    this.point += ((pointing ? 1 : 0) - this.point) * k;
    const point = Math.min(this.point, 1);
    const talk = this.talk * (1 - point);
    this.setClip("Point", point);
    this.setClip("Talk", talk);
    this.setClip("Sit", Math.max(0, 1 - talk - point));

    // Mouth: loudness envelope sets how open; the letter being spoken picks the shape.
    let active = "sil";
    let open = 0;
    if (voice) {
      const data = speech[voice.clip];
      if (data && voice.t >= 0 && voice.t * 1000 < data.durationMs) {
        const f = voice.t * 20;
        const i = Math.floor(f);
        const env = data.envelope;
        const a = env[Math.min(i, env.length - 1)] ?? 0;
        const b = env[Math.min(i + 1, env.length - 1)] ?? 0;
        open = a + (b - a) * (f - i);
        const letters = data.text;
        const pos = Math.min(letters.length - 1, Math.floor(voice.t * 1000 / data.durationMs * letters.length));
        active = /[a-z]/i.test(letters[pos]) ? visemeFor(letters, pos) : "sil";
      }
    }
    for (const v of VISEMES) {
      const target = v === active ? 0.25 + 0.75 * open : 0;
      const name = "viseme_" + v;
      const current = this.weights.get(name) ?? 0;
      this.shape(name, current + (target - current) * Math.min(1, dt * 18));
    }
    // A hint of a smile while listening; brows lift a little on louder syllables.
    this.shape("mouthSmileLeft", voice ? 0.08 : 0.22);
    this.shape("mouthSmileRight", voice ? 0.08 : 0.22);
    this.shape("browInnerUp", voice ? 0.25 * open : 0.05 + 0.05 * Math.sin(now * 0.7 + this.gazeOffset));

    // Blinks every 2–5 s, 160 ms each.
    if (now >= this.nextBlinkAt) {
      this.blinkStart = now;
      this.nextBlinkAt = now + 2 + Math.random() * 3;
    }
    const bt = (now - this.blinkStart) / 0.16;
    const blink = bt >= 0 && bt <= 1 ? Math.sin(bt * Math.PI) : 0;
    this.shape("eyeBlinkLeft", blink);
    this.shape("eyeBlinkRight", blink);
  }
}
