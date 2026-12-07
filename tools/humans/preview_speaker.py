"""Render a quick look at a built speaker GLB (EEVEE), posed from one of its clips.

  blender -b --factory-startup --python tools/humans/preview_speaker.py -- <in.glb> <out.png> [clip] [frame] [morph=weight,...]
"""
import bpy, math, sys
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
src, out = a[0], a[1]
clip = a[2] if len(a) > 2 else "Sit"
frame = int(a[3]) if len(a) > 3 else 10
morphs = dict(kv.split("=") for kv in a[4].split(",")) if len(a) > 4 and a[4] else {}

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
act = bpy.data.actions.get(clip) or next((x for x in bpy.data.actions if x.name.startswith(clip)), None)
rig.animation_data_create()
if rig.animation_data.nla_tracks:
    for t in rig.animation_data.nla_tracks:
        t.mute = True
rig.animation_data.action = act
scene = bpy.context.scene
scene.frame_set(frame)
for o in bpy.data.objects:
    if o.type == "MESH" and o.data.shape_keys:
        for k, v in morphs.items():
            kb = o.data.shape_keys.key_blocks.get(k)
            if kb:
                kb.value = float(v)

pts = [o.matrix_world @ Vector(c) for o in bpy.data.objects if o.type == "MESH" for c in o.bound_box]
lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
centre = (lo + hi) / 2
head = hi.z - 0.12

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
scene.collection.objects.link(cam)
cam.data.lens = 50
view = a[5] if len(a) > 5 else "bust"
target = Vector((centre.x, centre.y, head - {"bust": 0.18, "face": 0.02}.get(view, 0.55)))
dist = {"bust": 1.1, "face": 0.42}.get(view, 2.6)
cam.location = target + Vector((math.sin(math.radians(20)) * dist, -math.cos(math.radians(20)) * dist, 0.05))
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam

for name, energy, loc in (("key", 120, (1.5, -2.0, 2.4)), ("fill", 45, (-2.0, -1.5, 1.6)), ("rim", 80, (0.0, 2.0, 2.2))):
    light = bpy.data.objects.new(name, bpy.data.lights.new(name, "AREA"))
    light.data.energy = energy
    light.data.size = 1.5
    light.location = loc
    light.rotation_euler = (Vector((0, 0, head)) - light.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(light)
world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.32, 0.30, 0.28, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.35
scene.world = world
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = 720, 900
scene.render.filepath = out
scene.view_settings.view_transform = "Standard"
bpy.ops.render.render(write_still=True)
print("rendered", out)
