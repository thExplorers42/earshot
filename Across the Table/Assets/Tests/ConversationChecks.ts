import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { findInteractableByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { turns, turnGapMs } from "../Scripts/ScriptedConversation";

export { turns, turnGapMs };

export function text(name: string): Text {
  return findSceneObjectByName(name).getComponent("Component.Text");
}

/** Caption text with the Lens's manual line breaks folded back into spaces. */
export function flat(name: string): string {
  return text(name).text.replace(/\n+/g, " ");
}

export function visible(name: string): boolean {
  const object = findSceneObjectByName(name);
  if (!object || !object.isEnabledInHierarchy) return false;
  const label = object.getComponent("Component.Text");
  return !label || label.enabled;
}

export async function press(interactor: DefaultLeafInteractor, name: string): Promise<void> {
  await interactor.trigger(findInteractableByName(name));
  await sleep(900); // settle: layout changes wait 0.4 s, repeat presses within 0.8 s are ignored
}

/**
 * Simulates the wearer turning their head to a yaw in degrees (+ = right).
 * Preview tracking sets the camera's world pose every frame, so a scenario
 * cannot hold the camera itself. Instead it rotates the Lens's scene root
 * around the viewer (who sits at the origin) by the same angle in the other
 * direction: identical relative geometry, so the Lens sees the same headings.
 */
export async function turnHead(scenario: BaseScriptComponent, yawDegrees: number): Promise<void> {
  void scenario;
  const root = findSceneObjectByName("Maya caption area").getParent();
  expect(root !== null).toBe(true);
  root.getTransform().setLocalRotation(quat.fromEulerAngles(0, yawDegrees * Math.PI / 180, 0));
  await sleep(700);
}

export function title(speaker: "Maya" | "Leo"): string {
  return text(speaker + " name").text;
}

/** From the welcome menu (after the ~3 s title) choose captions; the conversation starts 2.4 s later. */
export async function enterCaptions(interactor: DefaultLeafInteractor, waitForStart = true): Promise<void> {
  await sleep(3300);
  await press(interactor, "Primary control"); // Show me speech
  if (waitForStart) await sleep(1700);
}

function findAnimationPlayer(object: SceneObject): AnimationPlayer | null {
  const player = object.getComponent("Component.AnimationPlayer");
  if (player) return player;
  for (let i = 0; i < object.getChildrenCount(); i += 1) {
    const found = findAnimationPlayer(object.getChild(i));
    if (found) return found;
  }
  return null;
}

/** Current blend weight of one of a speaker's animation clips (Sit, Talk, Point). */
export function clipWeight(speaker: "Maya" | "Leo", clip: string): number {
  const holder = findSceneObjectByName(speaker + " · scripted stand-in speaker (MakeHuman CC0)");
  const player = holder ? findAnimationPlayer(holder) : null;
  const c = player ? player.getClip(clip) : null;
  return c ? c.weight : -1;
}

/**
 * Simulates walking: Preview owns the camera pose, so the scenario moves the café
 * (the world-fixed content) by the opposite offset. `fraction` of the way to the seat.
 */
export async function walkTo(fraction: number): Promise<void> {
  const world = findSceneObjectByName("Maya caption area").getParent();
  const seat = findSceneObjectByName("Guide marker · seat").getTransform().getWorldPosition();
  const camera = findSceneObjectByName("Speaker cue").getParent().getTransform().getWorldPosition();
  const delta = new vec3(camera.x - seat.x, 0, camera.z - seat.z).uniformScale(fraction);
  const t = world.getTransform();
  t.setWorldPosition(t.getWorldPosition().add(delta));
  await sleep(600);
}
