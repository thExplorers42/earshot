"""
Across the Table: build the café set from Poly Haven CC0 models (1k glTF).

  blender -b --factory-startup --python tools/cafe/build_cafe.py -- <polyhaven_dir> <out_dir>

Writes
- CafeTable.glb : the 80 cm round table with two cups on saucers and a croissant on a plate,
                  origin on the floor under the table centre.
- CafeChair.glb : one chair, origin on the floor under the seat, facing the viewer (glTF +Z).
Steps: import, keep only the pieces we need, place them in metres, decimate to the triangle
budget, set metallic/roughness explicitly, brighten dark albedo for the additive display,
smooth by angle, export. Written for this project.
"""
import bpy, os, sys
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = ARGS[0], ARGS[1]
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def load(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name, f"{name}_1k.gltf"))
    return [o for o in bpy.data.objects if o not in before and o.type == "MESH"]


def bounds(objs):
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    return (Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)]))


def apply_all(objs):
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.select_all(action="DESELECT")


def place(objs, xy, z):
    lo, hi = bounds(objs)
    shift = Vector((xy[0] - (lo.x + hi.x) / 2, xy[1] - (lo.y + hi.y) / 2, z - lo.z))
    for o in objs:
        o.location += shift


def budget(o, max_tris):
    o.data.calc_loop_triangles()
    n = len(o.data.loop_triangles)
    if n > max_tris:
        m = o.modifiers.new("budget", "DECIMATE")
        m.ratio = max_tris / n
        with bpy.context.temp_override(object=o, active_object=o):
            bpy.ops.object.modifier_apply(modifier="budget")


def finish_materials(min_mean=0.42, roughness=None):
    """Explicit PBR values; lift dark albedo so wood still reads on an additive display."""
    done = set()
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        p = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not p:
            continue
        if not p.inputs["Metallic"].links:
            p.inputs["Metallic"].default_value = 0.0
        if roughness is not None and not p.inputs["Roughness"].links:
            p.inputs["Roughness"].default_value = roughness
        link = p.inputs["Base Color"].links[0] if p.inputs["Base Color"].links else None
        img = getattr(link.from_node, "image", None) if link else None
        if img and img.name not in done and img.size[0]:
            done.add(img.name)
            px = list(img.pixels[:])
            lum = [0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2] for i in range(0, len(px), 4)]
            mean = sum(lum) / len(lum)
            if mean < min_mean:
                gain = min(1.7, min_mean / max(mean, 1e-3))
                for i in range(0, len(px), 4):
                    for c in range(3):
                        px[i + c] = min(1.0, px[i + c] * gain)
                img.pixels[:] = px
                img.pack()
                print(f"brightened {img.name}: mean {mean:.2f} x{gain:.2f}")


def smooth(objs):
    for o in objs:
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
            bpy.ops.object.shade_smooth_by_angle(angle=0.6)


def export(objs, path):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_yup=True,
                              export_apply=True, export_image_format="JPEG")
    tris = 0
    for o in objs:
        o.data.calc_loop_triangles()
        tris += len(o.data.loop_triangles)
    print("exported", path, os.path.getsize(path), "bytes,", tris, "tris")


# ------------------------------------------------------------------ table set
reset()
table = load("round_wooden_table_02")
apply_all(table)
place(table, (0, 0), 0)
top = bounds(table)[1].z
tea = {o.name: o for o in load("tea_set_01")}
keep = ["tea_set_01_cup_small_01", "tea_set_01_saucer_circular_03",
        "tea_set_01_cup_small_02", "tea_set_01_saucer_circular_04", "tea_set_01_plate_large_circular_03"]
for name, o in list(tea.items()):
    if name not in keep:
        bpy.data.objects.remove(o, do_unlink=True)
apply_all([tea[k] for k in keep])
# Blender metres, table centre at origin; -Y is toward the viewer.
place([tea["tea_set_01_saucer_circular_03"]], (-0.15, -0.28), top)
place([tea["tea_set_01_cup_small_01"]], (-0.15, -0.28), top + 0.006)
place([tea["tea_set_01_saucer_circular_04"]], (-0.24, 0.27), top)
place([tea["tea_set_01_cup_small_02"]], (-0.24, 0.27), top + 0.006)
place([tea["tea_set_01_plate_large_circular_03"]], (0.12, 0.02), top)
croissant = load("croissant")
apply_all(croissant)
place(croissant, (0.12, 0.02), top + 0.012)
items = table + [tea[k] for k in keep] + croissant
for o in items:
    budget(o, 6000)
finish_materials(min_mean=0.40)
smooth(items)
print("table top height (m):", round(top, 4))
export(items, os.path.join(OUT, "CafeTable.glb"))

# ------------------------------------------------------------------ chair
reset()
chair = load("gallinera_chair")
apply_all(chair)
lo, hi = bounds(chair)
back = [chair[0].matrix_world @ v.co for v in chair[0].data.vertices if v.co.z > lo.z + 0.8 * (hi.z - lo.z)]
back_y = sum(p.y for p in back) / len(back)
mid_y = (lo.y + hi.y) / 2
if back_y < mid_y:  # backrest toward -Y would make the sitter face +Y (away from the viewer)
    for o in chair:
        o.rotation_euler.z += 3.14159265
    apply_all(chair)
place(chair, (0, 0), 0)
for o in chair:
    budget(o, 5000)
finish_materials(min_mean=0.40)
smooth(chair)
lo, hi = bounds(chair)
seat = [chair[0].matrix_world @ v.co for v in chair[0].data.vertices if abs(v.co.y - (lo.y + 0.3 * (hi.y - lo.y))) < 0.05]
print("chair size (m):", [round(v, 3) for v in (hi - lo)])
export(chair, os.path.join(OUT, "CafeChair.glb"))
