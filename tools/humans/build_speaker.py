"""
Across the Table: build one seated café speaker as a rigged, talking GLB.

  blender -b --factory-startup --python tools/humans/build_speaker.py -- <spec.json> <out.glb> <UAL1_Standard.glb>

Written fresh for this project. The techniques (MakeHuman body through MPFB,
CC0 clothing and hair from the MakeHuman asset packs, game-engine skeleton,
face morphs for visemes and blinks, world-space motion retargeting from the
Quaternius Universal Animation Library) follow the pipeline Saurabh's team
described for its Meta VR projects; no code was copied.

Output contents
- one armature ("rig", UE-mannequin bone names) and skinned meshes
- shape keys on the body: Meta/Oculus visemes (Visemes 02) and a few ARKit
  face units (Faceunits 01): blinks, smile, brow raise
- animation clips: Sit (seated idle), Talk (seated talking), Point (Talk with
  the pointing arm raised toward spec["point_dir"])
Every asset is an original archetype built from CC0 parts. No real person.
"""
import bpy, bmesh, glob, json, math, os, random, sys
from mathutils import Matrix, Quaternion, Vector

ARGS = sys.argv[sys.argv.index("--") + 1:]
SPEC = json.load(open(ARGS[0]))
OUT, UAL = ARGS[1], ARGS[2]

from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.locationservice import LocationService

USER = LocationService.get_user_data()
SYSTEM = LocationService.get_mpfb_data()

for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)


def asset(kind, name, ext):
    for root in (USER, SYSTEM):
        found = sorted(glob.glob(os.path.join(root, kind, name, "*" + ext)), key=len)
        if found:
            return found[0]
    raise FileNotFoundError(f"{kind}/{name}/*{ext}")


def only(ob):
    return bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob], selected_editable_objects=[ob])


def lin(hexcol):
    c = [(hexcol >> s & 255) / 255 for s in (16, 8, 0)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (1.0,)


def bsdf(mat):
    if mat and mat.use_nodes:
        return next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    return None


# ------------------------------------------------------------------ body
macro = TargetService.get_default_macro_info_dict()
macro.update({k: SPEC[k] for k in ("gender", "age", "muscle", "weight", "height", "proportions") if k in SPEC})
macro["race"] = SPEC["race"]
body = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True,
                                 feet_on_ground=True, scale=0.1, macro_detail_dict=macro)
body.name = "body"

# A distinct, original face: a few small random feature targets from a fixed seed.
rng = random.Random(SPEC["seed"])
for group, count in (("nose", 2), ("mouth", 2), ("chin", 1), ("cheek", 1), ("eyes", 2), ("head", 1), ("eyebrows", 1)):
    pool = sorted(glob.glob(os.path.join(SYSTEM, "targets", group, "*.target.gz")))
    for path in rng.sample(pool, min(count, len(pool))):
        TargetService.load_target(body, path, weight=rng.uniform(0.08, 0.35))

rig = HumanService.add_builtin_rig(body, "game_engine", import_weights=True)
rig.name = "rig"
HumanService.set_character_skin(asset("skins", SPEC["skin"], ".mhmat"), body, skin_type="GAMEENGINE")

parts = []


def wear(kind, name, kind_label):
    ob = HumanService.add_mhclo_asset(asset(kind, name, ".mhclo"), body, asset_type=kind_label,
                                      subdiv_levels=0, material_type="GAMEENGINE")
    ob.name = f"{kind}-{name}"
    parts.append(ob)
    return ob


eyes = wear("eyes", "high-poly", "Eyes")
wear("eyebrows", SPEC["eyebrows"], "Eyebrows")
wear("eyelashes", "eyelashes01", "Eyelashes")
wear("teeth", "teeth_base", "Teeth")
wear("hair", SPEC["hair"], "Hair")
clothes = []
for item in SPEC["clothes"]:
    ob = wear("clothes", item["asset"], "Clothes")
    ob["tint"] = item.get("tint", 0)
    clothes.append(ob)
bpy.context.view_layer.update()

# Freeze the sculpted shape, then add the face morphs on clean base topology.
for ob in [body] + parts:
    if ob.data.shape_keys:
        with only(ob):
            bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
body.shape_key_add(name="Basis", from_mix=False)
VISEMES = ["sil", "PP", "FF", "TH", "DD", "kk", "CH", "SS", "nn", "RR", "aa", "E", "I", "O", "U"]
FACE = ["eyeBlinkLeft", "eyeBlinkRight", "mouthSmileLeft", "mouthSmileRight", "browInnerUp"]
morphs = [("visemes", "viseme_" + v) for v in VISEMES] + [("faceunits", f) for f in FACE]
for folder, name in morphs:
    TargetService.load_target(body, os.path.join(USER, "targets", folder, name + ".target"), weight=0.0, name=name)

# Remove skin hidden under clothes and the helper geometry; apply non-armature modifiers.
def drop_vertices(ob, delete_groups, keep_group):
    index = {g.name: g.index for g in ob.vertex_groups}
    kill_idx = {index[g] for g in delete_groups if g in index}
    keep_idx = index.get(keep_group)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    deform = bm.verts.layers.deform.active
    doomed = []
    for v in bm.verts:
        w = v[deform] if deform else {}
        if keep_idx is not None and w.get(keep_idx, 0.0) <= 0.0:
            doomed.append(v)
        elif any(w.get(i, 0.0) > 0.5 for i in kill_idx):
            doomed.append(v)
    bmesh.ops.delete(bm, geom=doomed, context="VERTS")
    bm.to_mesh(ob.data)
    bm.free()
    return len(doomed)


print("hidden body verts removed:",
      drop_vertices(body, [g.name for g in body.vertex_groups if g.name.startswith("Delete.")], "body"))

# Skin that sits right under loose clothing pokes through once the body moves: cast a short ray
# outward from every body vertex and remove the vertex when clothing covers it within 8 cm (any of 3 rays), except at openings.
from mathutils.bvhtree import BVHTree
graph = bpy.context.evaluated_depsgraph_get()
cloth_trees = []
for ob in clothes:
    if "shoes" in ob.name:
        continue
    bm = bmesh.new()
    bm.from_object(ob, graph)
    bm.transform(ob.matrix_world)
    cloth_trees.append(BVHTree.FromBMesh(bm))
    bm.free()
bm = bmesh.new()
bm.from_mesh(body.data)
bm.normal_update()
mw = body.matrix_world
nm = mw.to_3x3()
# Never cut skin that shows at openings: neck, head, hands.
deform = bm.verts.layers.deform.active
exposed = {g.index for g in body.vertex_groups
           if g.name in ("neck_01", "head") or g.name.startswith(("hand_", "thumb_", "index_", "middle_", "ring_", "pinky_"))}
limbs = {g.index for g in body.vertex_groups if g.name.startswith(("upperarm_", "lowerarm_", "calf_"))}
covered = []
for v in bm.verts:
    w = v[deform] if deform else {}
    if any(w.get(i, 0.0) > 0.1 for i in exposed):
        continue
    origin = mw @ v.co
    normal = (nm @ v.normal).normalized()
    hits = 0
    poking = False
    for tree in cloth_trees:
        for tilt in (Vector((0, 0, 0)), Vector((0, 0, 0.35)), Vector((0, 0, -0.35))):
            d = (normal + tilt).normalized()
            if tree.ray_cast(origin + d * 0.001, d, 0.08)[0] is not None:
                hits += 1
        # Skin already outside the cloth: the cloth surface lies just behind it.
        if tree.ray_cast(origin - normal * 0.001, -normal, 0.025)[0] is not None:
            poking = True
    on_limb = any(w.get(i, 0.0) > 0.3 for i in limbs)
    if hits >= (3 if on_limb else 1) or (poking and not on_limb):
        covered.append(v)
bmesh.ops.delete(bm, geom=covered, context="VERTS")
bm.to_mesh(body.data)
bm.free()
print("covered body verts removed:", len(covered))

for ob in [body] + parts:
    for mod in list(ob.modifiers):
        if mod.type == "MASK":
            ob.modifiers.remove(mod)
        elif mod.type != "ARMATURE":
            with only(ob):
                bpy.ops.object.modifier_apply(modifier=mod.name)

# Triangle budget: teeth and shoes are barely seen at a café table.
for ob in parts:
    ratio = 0.2 if ob.name.startswith("teeth-") else 0.3 if "shoes" in ob.name else 0
    if ratio:
        dec = ob.modifiers.new("budget", "DECIMATE")
        dec.ratio = ratio
        with only(ob):
            bpy.ops.object.modifier_move_to_index(modifier="budget", index=0)
            bpy.ops.object.modifier_apply(modifier="budget")

# Eyes: a plain PBR material from the CC0 iris texture (the stock game-engine eye material
# rendered as a glowing white sphere).
iris_png = os.path.join(USER, "eyes", "materials", SPEC.get("eye_colour", "brown") + "_eye.png")
eye_mat = bpy.data.materials.new("eyes")
eye_mat.use_nodes = True
node = bsdf(eye_mat)
tex = eye_mat.node_tree.nodes.new("ShaderNodeTexImage")
tex.image = bpy.data.images.load(iris_png)
eye_mat.node_tree.links.new(tex.outputs["Color"], node.inputs["Base Color"])
node.inputs["Roughness"].default_value = 0.2
eyes.data.materials.clear()
eyes.data.materials.append(eye_mat)
# The eye mesh carries a cornea shell whose texture area is transparent; drawn opaque it hides
# the iris, so remove faces whose UV centre falls on transparent texels.
img = tex.image
w_, h_ = img.size
px = img.pixels[:]
uv = eyes.data.uv_layers.active.data
cornea = set()
for poly in eyes.data.polygons:
    cu = sum((uv[i].uv for i in poly.loop_indices), Vector((0, 0))) / poly.loop_total
    x = min(w_ - 1, max(0, int(cu.x * w_)))
    y = min(h_ - 1, max(0, int(cu.y * h_)))
    if px[(y * w_ + x) * 4 + 3] < 0.5:
        cornea.add(poly.index)
bm = bmesh.new()
bm.from_mesh(eyes.data)
bm.faces.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[bm.faces[i] for i in cornea], context="FACES")
bm.to_mesh(eyes.data)
bm.free()
print("cornea faces removed:", len(cornea))

# Eyes follow the head bone as two rigid groups.
for g in list(eyes.vertex_groups):
    eyes.vertex_groups.remove(g)
head_group = eyes.vertex_groups.new(name="head")
head_group.add(list(range(len(eyes.data.vertices))), 1.0, "REPLACE")

# ------------------------------------------------------------------ materials (bright for an additive display)
def tint(ob, colour, keep_texture=True):
    for mat in ob.data.materials:
        node = bsdf(mat)
        if not node:
            continue
        base = node.inputs["Base Color"]
        src = base.links[0].from_socket if base.links else None
        if keep_texture and src:
            mix = mat.node_tree.nodes.new("ShaderNodeMix")
            mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mat.node_tree.links.new(src, mix.inputs["A"])
            mix.inputs["B"].default_value = lin(colour)
            mat.node_tree.links.new(mix.outputs["Result"], base)
        else:
            for link in list(base.links):
                mat.node_tree.links.remove(link)
            base.default_value = lin(colour)


for ob in clothes:
    if ob["tint"]:
        # Keep the CC0 fabric texture (knit, weave, seams) and only shift its colour.
        tint(ob, ob["tint"], keep_texture=True)


def clothing_normal_map(folder):
    """The pack's normal map: named in the .mhmat, or a *norm* image beside it."""
    for f in os.listdir(folder):
        if f.endswith(".mhmat"):
            for line in open(os.path.join(folder, f), encoding="utf-8", errors="ignore"):
                key, _, value = line.strip().partition(" ")
                if key in ("normalmapTexture", "bumpTexture") and value.strip().lower().endswith(".png"):
                    return os.path.join(folder, value.strip())
    for f in sorted(os.listdir(folder)):
        if "norm" in f.lower() and f.lower().endswith(".png"):
            return os.path.join(folder, f)
    return None


# Normal maps so folds and knit catch the light (exported as glTF normalTexture).
for ob, item in zip(clothes, SPEC["clothes"]):
    path = clothing_normal_map(os.path.dirname(asset("clothes", item["asset"], ".mhclo")))
    if not path or not os.path.exists(path):
        print(f"normal map: none for {item['asset']}")
        continue
    img = bpy.data.images.load(path, check_existing=True)
    img.colorspace_settings.name = "Non-Color"
    for mat in ob.data.materials:
        node = bsdf(mat)
        if not node:
            continue
        tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nmap = mat.node_tree.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 1.0
        mat.node_tree.links.new(tex.outputs["Color"], nmap.inputs["Color"])
        mat.node_tree.links.new(nmap.outputs["Normal"], node.inputs["Normal"])
        print(f"normal map: {os.path.basename(path)} on {item['asset']}")
if SPEC.get("hair_tint"):
    tint(next(p for p in parts if p.name.startswith("hair-")), SPEC["hair_tint"])

for ob in [body] + parts:
    cutout = ob.name.startswith(("hair-", "eyebrows-", "eyelashes-"))
    for mat in ob.data.materials:
        if not mat:
            continue
        node = bsdf(mat)
        if node:
            node.inputs["Metallic"].default_value = 0.0
            if not node.inputs["Roughness"].links:
                node.inputs["Roughness"].default_value = 0.55 if ob is body else 0.85
        if cutout:
            mat.blend_method = "CLIP" if hasattr(mat, "blend_method") else None
        else:
            if hasattr(mat, "blend_method"):
                mat.blend_method = "OPAQUE"
            if node and not node.inputs["Alpha"].links:
                node.inputs["Alpha"].default_value = 1.0
            elif node:
                for link in list(node.inputs["Alpha"].links):
                    mat.node_tree.links.remove(link)
                node.inputs["Alpha"].default_value = 1.0
        mat.use_backface_culling = not cutout

for img in bpy.data.images:
    if img.size[0] == 0:
        continue
    name = (img.name + img.filepath).lower()
    limit = 1024 if ("skin" in name or SPEC["skin"].lower() in name) else 512
    if any(k in name for k in ("eyebrow", "eyelash", "teeth", "tongue")):
        limit = 256
    if img.size[0] > limit:
        img.scale(limit, max(1, round(limit * img.size[1] / img.size[0])))

# ------------------------------------------------------------------ real-world height
top = max((body.matrix_world @ v.co).z for v in body.data.vertices)
k = SPEC["stature_m"] / top
rig.scale = (k, k, k)
everything = [rig, body] + parts
with bpy.context.temp_override(selected_objects=everything, selected_editable_objects=everything, active_object=rig, object=rig):
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

# ------------------------------------------------------------------ motion: world-space retarget from UAL1
CHAIN = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "head"]
for s in ("l", "r"):
    CHAIN += [f"clavicle_{s}", f"upperarm_{s}", f"lowerarm_{s}", f"hand_{s}",
              f"thigh_{s}", f"calf_{s}", f"foot_{s}", f"ball_{s}"]
    for f in ("thumb", "index", "middle", "ring", "pinky"):
        CHAIN += [f"{f}_0{i}_{s}" for i in (1, 2, 3)]
SOURCE_NAME = {"head": "Head"}

before = set(bpy.data.objects)
known_actions = set(bpy.data.actions)
bpy.ops.import_scene.gltf(filepath=UAL)
imported = [o for o in bpy.data.objects if o not in before]
src = next(o for o in imported if o.type == "ARMATURE")
src_actions = {a.name.split("|")[-1]: a for a in bpy.data.actions if a not in known_actions}

tb = rig.data.bones
T_REST = {b.name: rig.matrix_world @ b.matrix_local for b in tb}
S_REST = {b.name: src.matrix_world @ b.matrix_local for b in src.data.bones}
mapping = {t: SOURCE_NAME.get(t, t) for t in CHAIN if t in tb and SOURCE_NAME.get(t, t) in S_REST}


def aim(arm, bone, rest):
    kids = [c for c in bone.children if not c.name.endswith(("_leaf_l", "_leaf_r")) and not c.name.startswith(("eye", "jaw"))]
    a = rest[bone.name].to_translation()
    b = rest[kids[0].name].to_translation() if kids else arm.matrix_world @ bone.tail_local
    d = b - a
    return d.normalized() if d.length > 1e-6 else Vector((0, 0, 1))


# Turn each target bone's rest direction onto the source's rest direction, so the source's
# rest-relative world rotations transfer between differently posed skeletons.
ALIGN = {t: aim(rig, tb[t], T_REST).rotation_difference(aim(src, src.data.bones[s], S_REST)) for t, s in mapping.items()}
hip_ratio = T_REST["pelvis"].to_translation().z / max(1e-3, S_REST["pelvis"].to_translation().z)
order = list(tb)  # parents before children


def solve_frame():
    sp = {pb.name: src.matrix_world @ pb.matrix for pb in src.pose.bones}
    world = {}
    for b in order:
        t, parent = b.name, (b.parent.name if b.parent else None)
        rest = T_REST[t]
        inherited = (world[parent] @ (T_REST[parent].inverted() @ rest)) if parent else rest
        if t in mapping:
            s = mapping[t]
            q = (sp[s].to_quaternion() @ S_REST[s].to_quaternion().inverted()) @ (ALIGN[t] @ rest.to_quaternion())
            if t in LIFT:
                q = Quaternion(Vector((1, 0, 0)), math.radians(-LIFT[t])) @ q
        else:
            q = inherited.to_quaternion()
        pos = inherited.to_translation()
        if t == "pelvis":
            pos = rest.to_translation() + (sp["pelvis"].to_translation() - S_REST["pelvis"].to_translation()) * hip_ratio
        world[t] = Matrix.Translation(pos) @ q.to_matrix().to_4x4()
    local = {}
    for b in order:
        t, parent = b.name, (b.parent.name if b.parent else None)
        rest_local = (T_REST[parent].inverted() @ T_REST[t]) if parent else T_REST[t]
        pose_local = (world[parent].inverted() @ world[t]) if parent else world[t]
        local[t] = rest_local.inverted() @ pose_local
    return world, local


def key_pose(local, frame):
    for t, m in local.items():
        pb = rig.pose.bones[t]
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = m.to_quaternion()
        pb.keyframe_insert("rotation_quaternion", frame=frame)
        if t == "pelvis":
            pb.location = m.to_translation()
            pb.keyframe_insert("location", frame=frame)


STEP = 2
# The mannequin's seated clips look down at the lap; lift neck and head so the speaker meets
# the wearer's eyes across the table (degrees, character space).
LIFT = {"neck_01": SPEC.get("neck_lift", 6), "head": SPEC.get("head_lift", 16)}
rig.animation_data_create()
src.animation_data_create()
clips = {}


def retarget(out_name, src_name, transform=None):
    act = src_actions[src_name]
    src.animation_data.action = act
    f0, f1 = int(act.frame_range[0]), int(act.frame_range[1])
    new = bpy.data.actions.new(out_name)
    rig.animation_data.action = new
    for f in range(f0, f1 + 1, STEP):
        bpy.context.scene.frame_set(f)
        world, local = solve_frame()
        if transform:
            local = transform(world, local, (f - f0) / max(1, f1 - f0), (f - f0) / 30.0)
        key_pose(local, f - f0)
    clips[out_name] = new
    print("clip", out_name, "<-", src_name, f1 - f0 + 1, "frames, mapped bones", len(mapping))


retarget("Sit", "Sitting_Idle_Loop")
retarget("Talk", "Sitting_Talking_Loop")

# Point: the talking loop with one arm raised toward point_dir (character space: +x = their left,
# -y = their front, +z = up). Smooth in, hold, out.
side = SPEC.get("point_side", "r")
direction = Vector(SPEC.get("point_dir", (0.5, -0.8, 0.25))).normalized()
arm_chain = [f"upperarm_{side}", f"lowerarm_{side}", f"hand_{side}"]
curl = [f"{f}_0{i}_{side}" for f in ("middle", "ring", "pinky") for i in (1, 2, 3)]


def point_pose(world, local, u, seconds):
    duration = 3.2
    w = min(1.0, seconds / 0.55) * min(1.0, max(0.0, (duration - seconds) / 0.6))
    w = w * w * (3 - 2 * w)
    if w <= 0:
        return local
    posed = dict(world)
    touched = []

    def inherited(t):
        p = tb[t].parent.name
        return posed[p] @ (T_REST[p].inverted() @ T_REST[t])

    for t in arm_chain:
        target_q = aim(rig, tb[t], T_REST).rotation_difference(direction) @ T_REST[t].to_quaternion()
        q = world[t].to_quaternion().slerp(target_q, w)
        posed[t] = Matrix.Translation(inherited(t).to_translation()) @ q.to_matrix().to_4x4()
        touched.append(t)
    for b in tb[arm_chain[-1]].children_recursive:
        t, p = b.name, b.parent.name
        rest_rel = T_REST[p].inverted() @ T_REST[t]
        anim_rel = world[p].inverted() @ world[t]
        q = anim_rel.to_quaternion().slerp(rest_rel.to_quaternion(), w)
        if t in curl:
            q = q @ Quaternion(Vector((1, 0, 0)), math.radians(SPEC.get("curl_deg", 70) * w))
        posed[t] = posed[p] @ Matrix.Translation(rest_rel.to_translation()) @ q.to_matrix().to_4x4()
        touched.append(t)
    out = dict(local)
    for t in touched:
        p = tb[t].parent.name
        rest_local = T_REST[p].inverted() @ T_REST[t]
        out[t] = rest_local.inverted() @ (posed[p].inverted() @ posed[t])
    return out


retarget("Point", "Sitting_Talking_Loop", point_pose)

for ob in imported:
    bpy.data.objects.remove(ob, do_unlink=True)
for a in list(bpy.data.actions):
    if a not in clips.values():
        bpy.data.actions.remove(a)
rig.animation_data.action = None
for name, act in clips.items():
    track = rig.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 0, act)
for pb in rig.pose.bones:
    pb.rotation_quaternion = (1, 0, 0, 0)
    pb.location = (0, 0, 0)

# ------------------------------------------------------------------ report and export
tris = 0
for ob in [body] + parts:
    ob.data.calc_loop_triangles()
    n = len(ob.data.loop_triangles)
    tris += n
    keys = len(ob.data.shape_keys.key_blocks) if ob.data.shape_keys else 0
    print(f"mesh {ob.name}: {n} tris, materials {[m.name for m in ob.data.materials if m]}, shape keys {keys}")
print("total tris", tris)
bpy.ops.object.select_all(action="DESELECT")
for ob in everything:
    ob.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_skins=True,
                          export_animations=True, export_animation_mode="NLA_TRACKS", export_morph=True,
                          export_morph_normal=False, export_try_sparse_sk=True, export_yup=True, export_apply=False)
print("exported", OUT, os.path.getsize(OUT), "bytes")
