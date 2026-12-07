import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { System3 } from "UIKit.lspkg/Scripts/Themes/System-3.0/System3";
import { ThemeService } from "UIKit.lspkg/Scripts/Themes/ThemeService";
import {
  arriveCm, calloutClips, calloutText, distanceCm, GuideMarker, guideLabel, newGuideState, nextCallout, pingInterval, sonarClip,
} from "./AudioGuide";
import { loadSounds, loadVoices } from "./AudioAssets";
import {
  ConversationView, onboardingLine, ScriptedConversation, simulationLabel, Speaker, speakers,
} from "./ScriptedConversation";
import { SpeakerRig } from "./SpeakerRig";

// Across the Table — "Your senses, bridged."
// One Lens, two profiles: captions beside each voice (Deaf and hard-of-hearing) and an
// audio-first guide to your seat (blind and low-vision). Units: cm; the wearer's eyes are
// the root's origin; the root is world-fixed.

const white = new vec4(1, 1, 1, 1);
const mint = new vec4(0.64, 1, 0.88, 1);
const warm = new vec4(1, 0.84, 0.45, 1);
const amber = new vec4(1, 0.63, 0.21, 1);
const radiansToDegrees = 180 / Math.PI;
/** A speaker counts as seen when they are this close to the centre of view. */
const inViewDegrees = 12;
/** Controls follow whichever speaker is within this angle of the view. */
const facingDegrees = 26;
const leoStageYawDegrees = -42;
/** Left edge of the caption column, in caption-area space. */
const columnLeft = -8.5;
/** Default floor height below the wearer's eyes when the room height is unknown (seated). */
const seatedEyeCm = 122;
/** Speaker placement in stage space (each stage faces the wearer). */
const speakerAt = new vec3(-14, 0, -128);
const chairBehindCm = 12;
/** Leo is taller; his seated pose sits this much higher than the chair. */
const leoDropCm = 8.5;
const tableAt = new vec3(16, 0, -76);
const wearerSeatAt = new vec3(0, 0, 20);
const strayChairAt = new vec3(18, 0, 128);
/** Where the guide starts you: the whole café shifted ahead-left (cm). */
const guideStartOffset = new vec3(-70, 0, -240);
/** Voices start just after the soft cue chime. */
const voiceDelay = 0.35;
const titleSeconds = 2.8;

type App = "welcome" | "captions" | "guide";

type Surface = {
  speaker: Speaker;
  stage: SceneObject;
  focus: SceneObject;
  display: SceneObject;
  controlsAnchor: SceneObject;
  label: Text;
  name: Text;
  caption: Text;
  rig: SpeakerRig | null;
  voice: AudioComponent;
  chime: AudioComponent;
  shownText: string;
  shownAt: number;
};

type Control = { object: SceneObject; text: Text; shownAt: number };

function findCamera(object: SceneObject): SceneObject | null {
  if (object.getComponent("Component.Camera")) return object;
  for (let index = 0; index < object.getChildrenCount(); index += 1) {
    const camera = findCamera(object.getChild(index));
    if (camera) return camera;
  }
  return null;
}

function setText(label: Text, value: string): void {
  if (label.text !== value) label.text = value;
  if (label.enabled !== !!value) label.enabled = !!value;
}

function setColor(label: Text, color: vec4, alpha: number): void {
  const c = label.textFill.color;
  if (Math.abs(c.w - alpha) > 0.01 || c.x !== color.x || c.y !== color.y) {
    label.textFill.color = new vec4(color.x, color.y, color.z, alpha);
  }
}

function setEnabled(object: SceneObject, enabled: boolean): void {
  if (object.enabled !== enabled) object.enabled = enabled;
}

function child(parent: SceneObject, name: string, position: vec3): SceneObject {
  const object = global.scene.createSceneObject(name);
  object.setParent(parent);
  object.getTransform().setLocalPosition(position);
  return object;
}

/** Overshoot ease for arrivals (easeOutBack). */
function easeOutBack(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/** Greedy word wrap; Text auto-wrap did not reflow after resizing at runtime. */
export function wrap(value: string, maxChars: number): string {
  return value.split("\n").map(paragraph => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.split(" ")) {
      if (line && line.length + 1 + word.length > maxChars) {
        lines.push(line);
        line = word;
      } else {
        line = line ? line + " " + word : word;
      }
    }
    if (line) lines.push(line);
    return lines.join("\n");
  }).join("\n");
}

function ringMesh(): RenderMesh {
  const builder = new MeshBuilder([
    { name: "position", components: 3 },
    { name: "normal", components: 3, normalized: true },
  ]);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;
  const segments = 64;
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    for (const r of [0.92, 1]) builder.appendVerticesInterleaved([Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, 1]);
  }
  for (let i = 0; i < segments; i += 1) {
    const a = i * 2;
    builder.appendIndices([a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3]);
  }
  builder.updateMesh();
  return builder.getMesh();
}

@component
export class AcrossTheTable extends BaseScriptComponent {
  private readonly conversation = new ScriptedConversation();
  private font: Font | null = null;
  private voices: Record<string, AudioTrackAsset> = {};
  private sounds: Record<string, AudioTrackAsset> = {};
  private ring!: RenderMesh;
  private glow!: Material;
  private surfaces: Surface[] = [];
  private camera: SceneObject | null = null;
  private world!: SceneObject;
  private cueHost: SceneObject | null = null;
  private cueText: Text | null = null;
  private cueHint: Text | null = null;
  private hud: SceneObject | null = null;
  private hudText: Text | null = null;
  private hudLabel: Text | null = null;
  private controls!: SceneObject;
  private primary!: Control;
  private secondary!: Control;
  private ui!: AudioComponent;
  private bed!: AudioComponent;
  private facing: Speaker = "maya";
  private controlsPlaced = false;
  private lastTime = 0;
  private lastPressAt = Number.NEGATIVE_INFINITY;
  private floorY = -seatedEyeCm;
  /** The café's resting pose: its origin at the wearer's eyes. */
  private home = vec3.zero();

  private app: App = "welcome";
  private appSince = 0;
  private welcomeSkipTitle = false;
  private greeting = "";
  private captionsStartAt = Number.POSITIVE_INFINITY;
  private voicedIndex = -1;
  private chimedIndex = -1;
  private wasComplete = false;
  private finaleAt = Number.NEGATIVE_INFINITY;
  private bursts: SceneObject[] = [];

  // Audio guide
  private guide = newGuideState();
  private worldTarget: vec3 | null = null;
  private worldFrom = vec3.zero();
  private worldMoveAt = 0;
  private markers: { id: string; kind: "seat" | "chair" | "table"; object: SceneObject; ring: SceneObject }[] = [];
  private sonar!: AudioComponent;
  private callout!: AudioComponent;
  private calloutQueue: string[] = [];
  private calloutBusy = false;
  private calloutShown = "";
  private nextPingAt = 0;
  private arrived = false;
  private seatedAt = Number.NEGATIVE_INFINITY;

  onAwake(): void {
    ThemeService.getInstance().setTheme(System3);
    try {
      this.font = requireAsset("../Fonts/Atkinson Hyperlegible.ttf") as Font;
    } catch (error) {
      print("AcrossTheTable font unavailable: " + error);
    }
    this.voices = loadVoices();
    this.sounds = loadSounds();
    this.ring = ringMesh();
    const base = requireAsset("../Materials/CafeProp.mat") as Material;
    this.glow = base.clone();
    this.glow.mainPass.baseColor = new vec4(amber.x, amber.y, amber.z, 1);

    const root = this.getSceneObject();
    this.world = child(root, "Café (world-fixed content)", vec3.zero());
    this.createEvent("OnStartEvent").bind(() => this.build());
    this.createEvent("UpdateEvent").bind(() => this.update(getTime()));
  }

  private build(): void {
    for (let index = 0; index < global.scene.getRootObjectsCount(); index += 1) {
      const object = global.scene.getRootObject(index);
      if (object === this.getSceneObject()) continue;
      this.camera = findCamera(object);
      if (this.camera) break;
    }
    const cam = this.camera ? this.camera.getTransform().getWorldPosition() : vec3.zero();
    // Simulated rooms put the floor at world y = 0, so the café stands on the real floor.
    this.floorY = cam.y > 60 && cam.y < 200 ? -cam.y : -seatedEyeCm;
    print("AcrossTheTable camera at " + cam.toString() + ", floor " + this.floorY.toFixed(1) + " cm below the eyes");
    // The café's origin is the wearer's eyes, facing where they face at start.
    if (this.camera) {
      const forward = this.camera.getTransform().forward;
      const yaw = Math.atan2(forward.x, forward.z);
      this.world.getTransform().setWorldPosition(cam);
      this.world.getTransform().setWorldRotation(quat.fromEulerAngles(0, yaw, 0));
    }
    this.home = this.world.getTransform().getWorldPosition();

    const leoStage = child(this.world, "Leo side of the table", vec3.zero());
    leoStage.getTransform().setLocalRotation(quat.fromEulerAngles(0, leoStageYawDegrees / radiansToDegrees, 0));
    this.buildCafe();
    this.surfaces = [this.buildSurface(this.world, "maya"), this.buildSurface(leoStage, "leo")];
    this.buildControls();
    this.buildCueAndHud();
    this.buildGuideMarkers();

    // Spatial voices need a listener on the wearer's head.
    if (this.camera && !this.camera.getComponent("Component.AudioListenerComponent")) {
      this.camera.createComponent("Component.AudioListenerComponent");
    }
    this.ui = this.audio(this.camera ?? this.getSceneObject(), "UI sounds", false);
    this.bed = this.audio(this.world, "Café ambience", false);
    this.bed.audioTrack = this.sounds["cafe_bed"];
    this.bed.volume = 0.16;
    this.bed.fadeInTime = 2;
    this.bed.play(-1);
    this.enterWelcome(getTime(), false);
    print("AcrossTheTable ready");
  }

  // ---------------------------------------------------------------- building

  private audio(parent: SceneObject, name: string, spatial: boolean, at = vec3.zero()): AudioComponent {
    const object = child(parent, name, at);
    const audio = object.createComponent("Component.AudioComponent") as AudioComponent;
    if (spatial) {
      try {
        audio.spatialAudio.enabled = true;
        // Panning and distance are separate effects and are off by default.
        audio.spatialAudio.positionEffect.enabled = true;
        audio.spatialAudio.distanceEffect.enabled = true;
        audio.spatialAudio.distanceEffect.minDistance = 60;
        audio.spatialAudio.distanceEffect.maxDistance = 1500;
      } catch (error) {
        print("AcrossTheTable spatial audio unavailable: " + error);
      }
    }
    return audio;
  }

  private play(audio: AudioComponent, clip: string, volume = 1): void {
    const track = this.voices[clip] ?? this.sounds[clip];
    if (!track) {
      print("AcrossTheTable missing audio " + clip);
      return;
    }
    if (audio.isPlaying()) audio.stop(false);
    audio.audioTrack = track;
    audio.volume = volume;
    audio.play(1);
  }

  private label(object: SceneObject, value: string, width: number, height: number, size: number, fill: vec4): Text {
    const text = object.createComponent("Component.Text") as Text;
    if (this.font) text.font = this.font;
    text.text = value;
    text.size = size;
    text.weight = 700;
    text.depthTest = false;
    text.layoutRect = Rect.create(-width / 2, width / 2, -height / 2, height / 2);
    text.horizontalOverflow = HorizontalOverflow.Overflow;
    text.horizontalAlignment = HorizontalAlignment.Left;
    text.verticalAlignment = VerticalAlignment.Center;
    text.textFill.mode = TextFillMode.Solid;
    text.textFill.color = fill;
    // A soft dark outline keeps light text legible over bright room areas in Preview.
    text.outlineSettings.enabled = true;
    text.outlineSettings.size = 0.12;
    text.outlineSettings.fill.color = new vec4(0.08, 0.06, 0.05, 0.55);
    return text;
  }

  private instance(parent: SceneObject, prefab: ObjectPrefab, name: string, at: vec3, yawDegrees: number): SceneObject {
    const holder = child(parent, name, at);
    holder.getTransform().setLocalRotation(quat.fromEulerAngles(0, yawDegrees / radiansToDegrees, 0));
    prefab.instantiate(holder);
    return holder;
  }

  private buildCafe(): void {
    const table = requireAsset("../GeneratedMeshes/CafeTable.glb") as ObjectPrefab;
    const chair = requireAsset("../GeneratedMeshes/CafeChair.glb") as ObjectPrefab;
    const floor = this.floorY;
    this.instance(this.world, table, "Café table (Poly Haven CC0)", new vec3(tableAt.x, floor, tableAt.z), 180);
    this.instance(this.world, chair, "Your seat (Poly Haven CC0)", new vec3(wearerSeatAt.x, floor, wearerSeatAt.z), 0);
    this.instance(this.world, chair, "Empty chair (Poly Haven CC0)", new vec3(strayChairAt.x, floor, strayChairAt.z), 145);
  }

  private buildSurface(stage: SceneObject, speaker: Speaker): Surface {
    const name = speakers[speaker];
    const floor = this.floorY;
    const chair = requireAsset("../GeneratedMeshes/CafeChair.glb") as ObjectPrefab;
    const prefab = speaker === "maya"
      ? requireAsset("../GeneratedMeshes/Maya.glb") as ObjectPrefab
      : requireAsset("../GeneratedMeshes/Leo.glb") as ObjectPrefab;
    this.instance(stage, chair, name + "'s chair (Poly Haven CC0)", new vec3(speakerAt.x, floor, speakerAt.z - chairBehindCm), 180);
    const drop = speaker === "leo" ? leoDropCm : 0;
    const person = this.instance(stage, prefab, name + " · scripted stand-in speaker (MakeHuman CC0)",
      new vec3(speakerAt.x, floor - drop, speakerAt.z), 0);
    let rig: SpeakerRig | null = null;
    try {
      rig = new SpeakerRig(person);
    } catch (error) {
      print("AcrossTheTable speaker rig failed for " + name + ": " + error);
    }
    const headY = floor + 116;
    const voice = this.audio(stage, name + " voice (synthetic)", true, new vec3(speakerAt.x, headY, speakerAt.z - 6));
    const chime = this.audio(stage, name + " cue chime", true, new vec3(speakerAt.x, headY, speakerAt.z - 6));

    const display = child(stage, name + " caption area", new vec3(21, 4, -130));
    // Seated across the table (~1.3 m): scale the caption column so its angular size stays the same.
    display.getTransform().setLocalScale(new vec3(1.2, 1.2, 1.2));
    const focus = child(stage, name + " view target", new vec3(speakerAt.x, 2, speakerAt.z - 6));
    const labelText = this.label(child(display, name + " simulation label", new vec3(columnLeft + 18, 10, 0)), simulationLabel, 36, 4, 40, mint);
    const nameText = this.label(child(display, name + " name", new vec3(columnLeft + 17, 6.2, 0)), name, 34, 4, 58, warm);
    const caption = this.label(child(display, name + " caption", new vec3(columnLeft + 14.5, -1.2, 0)), "", 29, 13, 72, white);
    caption.enabled = false;
    const controlsAnchor = child(display, name + " controls anchor", new vec3(0, -12.5, 0));
    return {
      speaker, stage, focus, display, controlsAnchor, label: labelText, name: nameText, caption, rig, voice, chime,
      shownText: "", shownAt: 0,
    };
  }

  /** One control strip that sits under the caption of the speaker you face. */
  private buildControls(): void {
    this.controls = child(this.getSceneObject(), "Controls", vec3.zero());
    this.primary = this.button("Primary control", 0, () => this.pressPrimary());
    this.secondary = this.button("Secondary control", -7.5, () => this.pressSecondary());
  }

  private button(name: string, y: number, press: () => void): Control {
    const object = child(this.controls, name, new vec3(0, y, 0));
    const control = object.createComponent(Button.getTypeName()) as Button;
    // Spectacles Prism look, capsule shape; labels in the caption accent.
    control.setVariant({ shape: "Capsule", style: "Prism" });
    control.size = new vec3(19, 6.5, 1);
    // Debounce: one pinch can arrive as two trigger-ups (seen in Preview).
    control.onTriggerUp.add(() => {
      const now = getTime();
      if (now - this.lastPressAt < 0.8) {
        print("AcrossTheTable ignored repeat press on " + name);
        return;
      }
      this.lastPressAt = now;
      this.play(this.ui, "ui_click", 0.7);
      press();
    });
    const text = this.label(child(object, name + " label", new vec3(0, 0, 0.65)), "", 17.5, 5.5, 54, warm);
    text.horizontalAlignment = HorizontalAlignment.Center;
    return { object, text, shownAt: -10 };
  }

  private buildCueAndHud(): void {
    if (!this.camera) {
      print("AcrossTheTable edge cue unavailable: scene camera not found");
      return;
    }
    // Edge hint: fixed to the view, at the edge nearest the out-of-view speaker,
    // ~13° off centre so it stays inside the Specs display.
    this.cueHost = child(this.camera, "Speaker cue", new vec3(19, 14, -63));
    this.cueText = this.label(child(this.cueHost, "Speaker cue text", new vec3(-6, 1.1, 0)), "", 13, 4, 64, warm);
    this.cueHint = this.label(child(this.cueHost, "Speaker cue hint", new vec3(-6, -1.6, 0)), "", 13, 2.6, 40, white);
    setEnabled(this.cueHost, false);
    // Guide HUD: what the audio guide just said, for sighted companions and judges.
    this.hud = child(this.camera, "Guide HUD", new vec3(3, 15, -63));
    this.hudLabel = this.label(child(this.hud, "Guide mode label", new vec3(0, 2.6, 0)), guideLabel, 30, 3, 36, mint);
    this.hudText = this.label(child(this.hud, "Guide callout text", new vec3(0, -0.6, 0)), "", 30, 3.4, 56, white);
    setEnabled(this.hud, false);
  }

  private buildGuideMarkers(): void {
    const floor = this.floorY;
    const add = (id: string, kind: "seat" | "chair" | "table", at: vec3, radius: number) => {
      const object = child(this.world, "Guide marker · " + id, at);
      const ring = child(object, "Outline", new vec3(0, 1, 0));
      ring.getTransform().setLocalRotation(quat.fromEulerAngles(-Math.PI / 2, 0, 0));
      ring.getTransform().setLocalScale(new vec3(radius, radius, 1));
      const visual = ring.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
      visual.mesh = this.ring;
      visual.mainMaterial = this.glow;
      setEnabled(ring, false);
      this.markers.push({ id, kind, object, ring });
    };
    add("seat", "seat", new vec3(wearerSeatAt.x, floor + 45, wearerSeatAt.z), 34);
    add("stray chair", "chair", new vec3(strayChairAt.x, floor + 45, strayChairAt.z), 34);
    add("table", "table", new vec3(tableAt.x, floor + 75, tableAt.z), 46);
    const seat = this.markers[0].object;
    this.sonar = this.audio(seat, "Sonar (seat)", true);
    this.callout = this.audio(this.world, "Guide voice", true);
    this.callout.setOnFinish(() => this.playNextCallout());
  }

  // ---------------------------------------------------------------- app flow

  private enterWelcome(now: number, skipTitle: boolean): void {
    this.app = "welcome";
    this.appSince = now;
    this.welcomeSkipTitle = skipTitle;
    this.captionsStartAt = Number.POSITIVE_INFINITY;
    if (!skipTitle) this.play(this.ui, "arrive", 0.8);
  }

  private titleDone(now: number): boolean {
    return this.welcomeSkipTitle || now - this.appSince >= titleSeconds;
  }

  private pressPrimary(): void {
    const now = getTime();
    if (this.app === "welcome") {
      if (!this.titleDone(now)) {
        this.welcomeSkipTitle = true; // a pinch skips ahead
        return;
      }
      this.startCaptions(now);
    } else if (this.app === "captions") {
      const view = this.conversation.view(now * 1000);
      if (view.phase === "complete") {
        this.startCaptions(now);
        return;
      }
      if (view.phase !== "talking") return;
      this.play(this.ui, view.recallOpen ? "recap_close" : "recap_open", 0.7);
      this.conversation.primary(now * 1000);
    } else {
      this.stopGuide(now, false);
    }
    print("AcrossTheTable primary → " + this.app + " / " + this.conversation.view(now * 1000).phase);
  }

  private pressSecondary(): void {
    const now = getTime();
    if (this.app === "welcome") {
      if (!this.titleDone(now)) {
        this.welcomeSkipTitle = true;
        return;
      }
      this.startGuide(now);
    } else if (this.app === "captions") {
      const view = this.conversation.view(now * 1000);
      if (view.phase === "complete") {
        this.stopVoices();
        this.greeting = "Choose how you join the table.";
        this.enterWelcome(now, true);
        return;
      }
      this.play(this.ui, view.language === "English" ? "ui_toggle_on" : "ui_toggle_off", 0.7);
      this.conversation.toggleLanguage(now * 1000);
      print("AcrossTheTable language → " + this.conversation.view(now * 1000).language);
    }
  }

  private startCaptions(now: number): void {
    this.app = "captions";
    this.appSince = now;
    this.voicedIndex = -1;
    this.chimedIndex = -1;
    this.wasComplete = false;
    this.conversation.reset();
    // One instruction, on the object it is about, then the conversation begins.
    this.captionsStartAt = now + 2.4;
  }

  private startGuide(now: number): void {
    this.app = "guide";
    this.appSince = now;
    this.guide = newGuideState();
    this.arrived = false;
    this.calloutQueue = [];
    this.calloutShown = "";
    this.nextPingAt = now + 6.5;
    this.moveWorld(now, this.home.add(this.world.getTransform().getWorldRotation().multiplyVec3(guideStartOffset)));
    this.queueCallout(["guide_start"], "Audio guide on. Walk toward the tone.");
    print("AcrossTheTable audio guide started");
  }

  private stopGuide(now: number, arrived: boolean): void {
    this.calloutQueue = [];
    if (this.callout.isPlaying()) this.callout.stop(false);
    if (!arrived) this.moveWorld(now, this.home);
    this.greeting = arrived ? "You’re seated. Choose a mode." : "Choose how you join the table.";
    this.enterWelcome(now, true);
  }

  private moveWorld(now: number, target: vec3): void {
    this.worldFrom = this.world.getTransform().getWorldPosition();
    this.worldTarget = target;
    this.worldMoveAt = now;
  }

  private stopVoices(): void {
    for (const s of this.surfaces) if (s.voice.isPlaying()) s.voice.stop(true);
  }

  // ---------------------------------------------------------------- frame loop

  private update(now: number): void {
    if (!this.surfaces.length) return;
    const dt = this.lastTime ? Math.min(0.1, now - this.lastTime) : 0;
    this.lastTime = now;

    if (this.worldTarget) {
      const t = Math.min(1, (now - this.worldMoveAt) / 1.4);
      const k = t * t * (3 - 2 * t);
      this.world.getTransform().setWorldPosition(vec3.lerp(this.worldFrom, this.worldTarget, k));
      if (t >= 1) this.worldTarget = null;
    }

    const headings = this.surfaces.map(surface => this.heading(surface));
    const inView = this.surfaces.filter((_, i) => Math.abs(headings[i]) <= inViewDegrees).map(s => s.speaker);
    let best = -1;
    for (let i = 0; i < this.surfaces.length; i += 1) {
      if (Math.abs(headings[i]) <= facingDegrees && (best < 0 || Math.abs(headings[i]) < Math.abs(headings[best]))) best = i;
    }
    if (best >= 0) this.facing = this.surfaces[best].speaker;

    if (this.app === "captions" && now >= this.captionsStartAt) {
      this.captionsStartAt = Number.POSITIVE_INFINITY;
      this.conversation.start(now * 1000);
    }
    if (this.app === "captions") {
      const revealed = this.conversation.tick(now * 1000, inView);
      if (revealed) print("AcrossTheTable saw " + speakers[revealed.speaker] + ": " + revealed.English);
    }
    const view = this.conversation.view(now * 1000);
    this.voice(view, now);
    this.renderCue(view, headings, now);
    this.renderSurfaces(view, now);
    this.renderControls(view, now);
    this.placeControls(dt);
    this.renderFinale(view, now);
    this.updateGuide(now);
    this.bed.volume = view.speech && this.app === "captions" ? 0.08 : 0.16;

    for (const surface of this.surfaces) {
      if (!surface.rig) continue;
      const s = view.speech;
      const mine = this.app === "captions" && s && s.speaker === surface.speaker;
      const t = mine ? now - s!.startedAtMs / 1000 - voiceDelay : -1;
      const talking = mine && t >= 0 && t * 1000 < s!.audioMs;
      surface.rig.update(now, dt, talking ? { clip: s!.clip, t } : null, !!(mine && s!.points && t > -0.3 && t < 3.4));
    }
  }

  /** Start each line's synthetic voice (and the soft cue chime) from its speaker. */
  private voice(view: ConversationView, now: number): void {
    const s = view.speech;
    if (this.app !== "captions" || !s) return;
    const surface = this.surfaces.find(x => x.speaker === s.speaker)!;
    if (this.chimedIndex !== s.index && view.unseenSpeaker === s.speaker) {
      this.chimedIndex = s.index;
      this.play(surface.chime, "cue_chime", 0.55);
    }
    if (this.voicedIndex !== s.index && now - s.startedAtMs / 1000 >= voiceDelay) {
      this.voicedIndex = s.index;
      this.play(surface.voice, s.clip, 1);
      print("AcrossTheTable voice " + s.clip + " from " + speakers[s.speaker]);
    }
  }

  /** Horizontal angle of a point from the centre of view, + is to the right. */
  private headingTo(point: vec3): number {
    if (!this.camera) return 0;
    const local = this.camera.getTransform().getInvertedWorldTransform().multiplyPoint(point);
    return Math.atan2(local.x, -local.z) * radiansToDegrees;
  }

  private heading(surface: Surface): number {
    if (!this.camera) return surface.speaker === "maya" ? 0 : -leoStageYawDegrees;
    return this.headingTo(surface.focus.getTransform().getWorldPosition());
  }

  private renderCue(view: ConversationView, headings: number[], now: number): void {
    if (!this.cueHost || !this.cueText || !this.cueHint) return;
    const index = this.surfaces.findIndex(s => s.speaker === view.unseenSpeaker);
    const show = this.app === "captions" && !view.recallOpen && index >= 0 && Math.abs(headings[index]) > inViewDegrees;
    setEnabled(this.cueHost, show);
    if (!show) return;
    const right = headings[index] > 0;
    const name = speakers[this.surfaces[index].speaker];
    setText(this.cueText, right ? name + "  →" : "←  " + name);
    setText(this.cueHint, "is speaking");
    const nudge = 0.8 * Math.sin(now * 6);
    this.cueHost.getTransform().setLocalPosition(new vec3((right ? 19 : -19) + (right ? nudge : -nudge), 14, -63));
    setColor(this.cueText, warm, 0.8 + 0.2 * Math.sin(now * 6));
  }

  private renderSurfaces(view: ConversationView, now: number): void {
    for (const surface of this.surfaces) {
      const name = speakers[surface.speaker];
      const faced = surface.speaker === this.facing;
      let title = name;
      let text = "";
      let alpha = 1;
      let long = false;
      let titleColor = warm;
      let showLabel = true;

      if (this.app === "welcome") {
        showLabel = false;
        if (faced) {
          if (!this.titleDone(now)) {
            title = "Across the Table";
            text = "Your senses, bridged.";
          } else {
            title = this.welcomeSkipTitle && this.greeting ? this.greeting.split(".")[0] + "." : "Hi!";
            text = this.welcomeSkipTitle && this.greeting ? this.greeting.split(". ").slice(1).join(". ") || "Choose a mode."
              : "Choose how you join the table.";
          }
          long = true;
        } else {
          title = "";
        }
      } else if (this.app === "guide") {
        showLabel = false;
        title = "";
      } else {
        const caption = view.captions[surface.speaker];
        if (view.phase === "intro" && faced) {
          title = "How it works";
          text = onboardingLine;
          long = true;
        } else if (view.phase === "complete" && faced) {
          title = "Conversation complete";
          text = view.summary;
          long = true;
          titleColor = amber;
        } else if (view.recallOpen && faced) {
          title = view.recallLines.length === 1 ? "Missed that? · Last line" : "Missed that? · Last " + view.recallLines.length + " lines";
          text = view.recallLines.map(entry => wrap(entry, 32)).join("\n\n");
          long = true;
        } else if (caption) {
          text = caption.text;
          alpha = caption.opacity;
          if (caption.current) title = name + " · line " + view.turnNumber + " of " + view.turnCount;
        }
      }

      const size = long ? 56 : 80;
      if (surface.caption.size !== size) surface.caption.size = size;
      if (!(view.recallOpen && faced && this.app === "captions")) text = wrap(text, long ? 32 : 24);
      // Captions arrive with a small easeOutBack settle.
      if (text !== surface.shownText) {
        if (text && !surface.shownText) surface.shownAt = now;
        surface.shownText = text;
      }
      const s = 0.92 + 0.08 * easeOutBack((now - surface.shownAt) / 0.35);
      surface.caption.getSceneObject().getTransform().setLocalScale(new vec3(s, s, 1));
      surface.caption.getSceneObject().getTransform().setLocalPosition(new vec3(columnLeft + 14.5, long ? 0.8 : -1.2, 0));
      surface.name.getSceneObject().getTransform().setLocalPosition(new vec3(columnLeft + 17, long ? 10.6 : 6.6, 0));
      surface.label.getSceneObject().getTransform().setLocalPosition(new vec3(columnLeft + 18, long ? 13.8 : 10.2, 0));
      setText(surface.label, showLabel ? simulationLabel : "");
      setText(surface.name, title);
      setColor(surface.name, titleColor, 1);
      setText(surface.caption, text);
      setColor(surface.caption, white, alpha);
      if (this.app === "welcome" && faced && !this.titleDone(now)) {
        const t = easeOutBack((now - this.appSince) / 0.6);
        surface.name.getSceneObject().getTransform().setLocalScale(new vec3(t, t, 1));
      } else {
        surface.name.getSceneObject().getTransform().setLocalScale(vec3.one());
      }
    }
  }

  private renderControls(view: ConversationView, now: number): void {
    let first = "";
    let second = "";
    if (this.app === "welcome") {
      if (this.titleDone(now)) {
        first = "Show me speech";
        second = "Guide me by sound";
      }
    } else if (this.app === "guide") {
      first = "Stop guide";
    } else if (view.phase === "talking") {
      first = view.primaryLabel;
      second = view.language === "English" ? "Show in Español" : "Show in English";
    } else if (view.phase === "complete") {
      first = "Start again";
      second = "Change mode";
    }
    for (const [control, text, y] of [[this.primary, first, 0], [this.secondary, second, -7.5]] as [Control, string, number][]) {
      const show = !!text;
      if (show && !control.object.enabled) control.shownAt = now;
      setEnabled(control.object, show);
      setText(control.text, text);
      // Targets pulse in: a quick overshoot when they appear.
      const s = easeOutBack((now - control.shownAt) / 0.45);
      control.object.getTransform().setLocalScale(new vec3(s, s, s));
      control.object.getTransform().setLocalPosition(new vec3(0, y, 0));
    }
  }

  private placeControls(dt: number): void {
    let target: Transform | null = null;
    if (this.app === "guide" && this.hud) {
      target = this.hud.getTransform();
    } else {
      const surface = this.surfaces.find(s => s.speaker === this.facing);
      if (surface) target = surface.controlsAnchor.getTransform();
    }
    if (!target) return;
    const transform = this.controls.getTransform();
    const k = this.controlsPlaced ? 1 - Math.exp(-dt * 7) : 1;
    this.controlsPlaced = true;
    let goal = target.getWorldPosition();
    if (this.app === "guide") goal = goal.add(target.right.uniformScale(-3)).add(target.up.uniformScale(-7.5));
    transform.setWorldPosition(vec3.lerp(transform.getWorldPosition(), goal, k));
    transform.setWorldRotation(quat.slerp(transform.getWorldRotation(), target.getWorldRotation(), k));
  }

  // ---------------------------------------------------------------- finale

  private renderFinale(view: ConversationView, now: number): void {
    const complete = this.app === "captions" && view.phase === "complete";
    if (complete && !this.wasComplete) {
      this.finaleAt = now;
      this.play(this.ui, "finale", 0.9);
      this.stopVoices();
    }
    this.wasComplete = complete;
    if (!this.bursts.length) {
      for (let i = 0; i < 4; i += 1) {
        const burst = child(this.getSceneObject(), "Finale burst " + (i + 1), vec3.zero());
        const visual = burst.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
        visual.mesh = this.ring;
        visual.mainMaterial = this.glow;
        burst.enabled = false;
        this.bursts.push(burst);
      }
    }
    const surface = this.surfaces.find(s => s.speaker === this.facing);
    for (let i = 0; i < this.bursts.length; i += 1) {
      const t = (now - this.finaleAt - i * 0.28) / 0.9;
      const on = complete && t >= 0 && t <= 1 && !!surface;
      setEnabled(this.bursts[i], on);
      if (!on) continue;
      const anchor = surface!.display.getTransform();
      const tr = this.bursts[i].getTransform();
      tr.setWorldPosition(anchor.getWorldPosition().add(anchor.right.uniformScale(4)).add(anchor.forward.uniformScale(-1)));
      tr.setWorldRotation(anchor.getWorldRotation());
      const r = (6 + 18 * t) * (1 + 0.12 * i);
      tr.setLocalScale(new vec3(r, r, 1));
    }
    if (complete && surface) {
      const pulse = Math.max(0, 1 - Math.abs(((now - this.finaleAt) % 0.28) / 0.14 - 1)) * (now - this.finaleAt < 1.2 ? 1 : 0);
      const s = 1 + 0.08 * pulse;
      surface.name.getSceneObject().getTransform().setLocalScale(new vec3(s, s, 1));
    }
  }

  // ---------------------------------------------------------------- audio guide

  private guideMarkers(): GuideMarker[] {
    if (!this.camera) return [];
    const cam = this.camera.getTransform();
    const inv = cam.getInvertedWorldTransform();
    return this.markers.map(m => {
      const p = inv.multiplyPoint(m.object.getTransform().getWorldPosition());
      return { id: m.id, kind: m.kind, right: p.x, ahead: -p.z };
    });
  }

  private queueCallout(clips: string[], text: string): void {
    this.calloutQueue.push(...clips);
    this.calloutShown = text;
    if (!this.calloutBusy) this.playNextCallout();
  }

  private playNextCallout(): void {
    const clip = this.calloutQueue.shift();
    if (!clip) {
      this.calloutBusy = false;
      return;
    }
    this.calloutBusy = true;
    this.play(this.callout, clip, 1);
  }

  private updateGuide(now: number): void {
    const guiding = this.app === "guide";
    if (this.hud) setEnabled(this.hud, guiding || now - this.seatedAt < 6);
    for (const m of this.markers) setEnabled(m.ring, guiding);
    if (!guiding) {
      if (this.hudText && now - this.seatedAt < 6) setText(this.hudText, this.calloutShown);
      return;
    }
    if (this.hudText) setText(this.hudText, this.calloutShown);
    const markers = this.guideMarkers();
    const seat = markers.find(m => m.kind === "seat");
    if (!seat || this.worldTarget) return;
    const d = distanceCm(seat);
    // Rings breathe with the sonar so the audio is visible on a screen.
    for (const m of this.markers) {
      const phase = Math.max(0, 1 - (now - (this.nextPingAt - pingInterval(d))) / 0.4);
      const base = m.kind === "table" ? 46 : 34;
      const s = base * (1 + (m.kind === "seat" ? 0.18 * phase : 0));
      m.ring.getTransform().setLocalScale(new vec3(s, s, 1));
    }
    if (!this.arrived && d <= arriveCm) {
      this.arrived = true;
      this.seatedAt = now;
      this.calloutQueue = [];
      this.queueCallout(["guide_arrive"], "You’re at your seat. Maya is across the table.");
      this.play(this.ui, "arrive", 0.8);
      // Settle the café so the seat sits exactly where you are.
      const cam = this.camera!.getTransform().getWorldPosition();
      this.home = new vec3(cam.x, this.home.y, cam.z);
      this.moveWorld(now, this.home);
      print("AcrossTheTable guide arrived at the seat");
      this.app = "welcome";
      this.appSince = now;
      this.welcomeSkipTitle = true;
      this.greeting = "You’re seated. Choose a mode.";
      return;
    }
    if (now >= this.nextPingAt && !this.calloutBusy) {
      this.play(this.sonar, sonarClip(d), 0.8);
      this.nextPingAt = now + pingInterval(d);
    }
    const pick = nextCallout(this.guide, markers, now * 1000, this.calloutBusy);
    if (pick) {
      // Speak from the object itself, at ear height, so the voice points the way to go.
      const marker = this.markers.find(m => m.id === pick.id);
      if (marker && this.camera) {
        const at = marker.object.getTransform().getWorldPosition();
        const ear = this.camera.getTransform().getWorldPosition().y;
        this.callout.getSceneObject().getTransform().setWorldPosition(new vec3(at.x, ear, at.z));
      }
      const clips = calloutClips(pick);
      this.queueCallout(clips, calloutText(clips));
      print("AcrossTheTable guide callout: " + calloutText(clips));
    }
  }
}
