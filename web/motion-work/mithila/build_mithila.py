"""
Mithila Torana — architectural assembly scene (reconstruction).
Run:  blender -b --python build_mithila.py
Outputs: mithila_scene.blend, renders/preview_*.png, renders/anim/f_*.png
"""
import bpy
import math
import os
import bmesh
import random
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))
RENDER_DIR = os.path.join(OUT, "renders")
os.makedirs(os.path.join(RENDER_DIR, "anim"), exist_ok=True)

ELEV_PATH = "/home/sumit/Documents/GitHub/Kalakaar/web/public/images/projects/mithila-torana/drawings/elevation.png"

# ---------------------------------------------------------------- clean
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 960
scene.render.resolution_y = 600
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.eevee.taa_render_samples = 64
scene.eevee.use_shadows = True
scene.view_settings.look = "AgX - Medium High Contrast"

# ---------------------------------------------------------------- materials
def mat_principled(name, color, rough=0.8, metallic=0.0, noise=0.0,
                   noise_scale=5.0, bump=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if noise > 0:
        tex = nt.nodes.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = noise_scale
        tex.inputs["Detail"].default_value = 4.0
        tex.inputs["Roughness"].default_value = 0.8
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (
            *[max(0.0, c - noise) for c in color], 1)
        ramp.color_ramp.elements[1].color = (
            *[min(1.0, c + noise) for c in color], 1)
        nt.links.new(tex.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        if bump > 0:
            bp = nt.nodes.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = bump
            bp.inputs["Distance"].default_value = 0.15
            nt.links.new(tex.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return m

BRICK    = mat_principled("Brick",     (0.42, 0.20, 0.13), 0.92, noise=0.10, noise_scale=6.0, bump=0.6)
BRICK_D  = mat_principled("BrickDark", (0.30, 0.14, 0.09), 0.95, noise=0.10, noise_scale=8.0, bump=0.7)
PLASTER  = mat_principled("Plaster",   (0.90, 0.86, 0.78), 0.85, noise=0.03, noise_scale=3.0)
CONCRETE = mat_principled("Concrete",  (0.62, 0.58, 0.52), 0.90)
GLASS    = mat_principled("Glass",     (0.13, 0.17, 0.19), 0.18, metallic=0.35)
# warm window emission for the dusk finale (keyed in animation section)
_glass_nt = GLASS.node_tree
_gb = _glass_nt.nodes["Principled BSDF"]
if "Emission Color" in _gb.inputs:
    _gb.inputs["Emission Color"].default_value = (1.0, 0.62, 0.30, 1)
    _gb.inputs["Emission Strength"].default_value = 0.0
    _gb.inputs["Emission Strength"].keyframe_insert("default_value", frame=1)
    _gb.inputs["Emission Strength"].default_value = 0.0
    _gb.inputs["Emission Strength"].keyframe_insert("default_value", frame=60)
    _gb.inputs["Emission Strength"].default_value = 2.4
    _gb.inputs["Emission Strength"].keyframe_insert("default_value", frame=70)
GLASS_L  = mat_principled("GlassLite", (0.35, 0.40, 0.42), 0.25, metallic=0.20)
WOOD     = mat_principled("Wood",      (0.38, 0.28, 0.18), 0.75)
LEAF     = mat_principled("Foliage",   (0.30, 0.38, 0.26), 0.90, noise=0.08, noise_scale=4.0)
TRUNK    = mat_principled("Trunk",     (0.30, 0.22, 0.15), 0.90)
GROUND_M = mat_principled("Ground",    (0.55, 0.49, 0.39), 0.95, noise=0.05, noise_scale=2.0)
WALL_M   = mat_principled("Boundary",  (0.78, 0.74, 0.66), 0.90)

COLLS = {}
for cname in ["STAGE_DRAWING", "STAGE_MASS", "STAGE_OPENINGS",
              "STAGE_ROOF", "STAGE_SITE"]:
    c = bpy.data.collections.new(cname)
    scene.collection.children.link(c)
    COLLS[cname] = c

def link_obj(obj, coll):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    COLLS[coll].objects.link(obj)

def box(name, loc, dims, material, coll, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = (dims[0]/2, dims[1]/2, dims[2]/2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        mod = o.modifiers.new("bev", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    if material:
        o.data.materials.append(material)
    link_obj(o, coll)
    return o

def cyl(name, loc, radius, depth, material, coll, vertices=24, rot=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius,
                                        depth=depth, location=loc,
                                        rotation=rot or (0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    if material:
        o.data.materials.append(material)
    link_obj(o, coll)
    return o

def arch_panel(name, w, h_rect, depth, material, coll, loc, rot=(0, 0, 0)):
    """Flat arch-topped panel. Local XY outline (x wide, y up),
    extruded `depth` along Z, then rotated so +Z faces outward."""
    r = w / 2.0
    # outline CCW: bottom-left -> bottom-right -> right spring -> arc -> left spring -> close
    pts2 = [(-r, 0.0), (r, 0.0), (r, h_rect)]
    n_arc = 14
    for i in range(1, n_arc):
        a = math.pi * i / n_arc
        pts2.append((r * math.cos(a), h_rect + r * math.sin(a)))
    pts2.append((-r, h_rect))
    n = len(pts2)
    verts = [(x, y, -depth/2) for (x, y) in pts2] + \
            [(x, y,  depth/2) for (x, y) in pts2]
    faces = []
    faces.append(tuple(range(n-1, -1, -1)))          # back (z=-d/2)
    faces.append(tuple(range(n, 2*n)))               # front (z=+d/2)
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))           # side walls
    me = bpy.data.meshes.new(name + "_mesh")
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    COLLS[coll].objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    if material:
        me.materials.append(material)
    return ob

# ---------------------------------------------------------------- world
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.93, 0.90, 0.84, 1)
bg.inputs["Strength"].default_value = 0.6

sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.2
sun.data.color = (1.0, 0.86, 0.70)
sun.data.angle = math.radians(8)
sun.rotation_euler = (math.radians(55), 0, math.radians(35))
scene.collection.objects.link(sun)

area = bpy.data.objects.new("Fill", bpy.data.lights.new("Fill", "AREA"))
area.data.energy = 900
area.data.color = (0.85, 0.88, 0.95)
area.data.shape = "DISK"
area.data.size = 30
area.location = (-20, -14, 26)
area.rotation_euler = (math.radians(25), 0, math.radians(-135))
scene.collection.objects.link(area)

# ---------------------------------------------------------------- site
box("Ground", (0, 0, -0.05), (90, 70, 0.1), GROUND_M, "STAGE_SITE")
for nm, loc, dims in [
    ("WallN", (0, 20, 0.75), (56, 0.4, 1.5)),
    ("WallS", (0, -20, 0.75), (56, 0.4, 1.5)),
    ("WallW", (-27.5, 0, 0.75), (0.4, 40, 1.5)),
    ("WallE", (27.5, 0, 0.75), (0.4, 40, 1.5)),
]:
    box(nm, loc, dims, WALL_M, "STAGE_SITE")

def planter(x, y):
    box("Planter", (x, y, 0.3), (2.2, 1.0, 0.6), BRICK_D, "STAGE_SITE")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.55,
                                          location=(x, y, 0.95))
    t = bpy.context.active_object
    t.scale = (1.3, 0.9, 0.8)
    bpy.ops.object.transform_apply(scale=True)
    t.data.materials.append(LEAF)
    link_obj(t, "STAGE_SITE")
for x in (-20, -14, -8, 8, 14, 20):
    planter(x, 18.6)

def tree(x, y, s=1.0):
    cyl("Trunk", (x, y, 1.6*s), 0.18*s, 3.2*s, TRUNK, "STAGE_SITE", vertices=10)
    for ox, oy, oz, r in [(0,0,4.4,1.5),(-0.7,0.3,3.9,1.0),(0.7,-0.2,4.0,1.1),(0,0.5,3.6,0.9)]:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r*s,
                                              location=(x+ox*s, y+oy*s, oz*s))
        t = bpy.context.active_object
        t.scale = (1, 1, 0.85)
        bpy.ops.object.transform_apply(scale=True)
        t.data.materials.append(LEAF)
        link_obj(t, "STAGE_SITE")
for x, y, s in [(-23, -12, 1.2), (23, -14, 1.0), (-24, 10, 0.9), (24, 8, 1.1), (-10, -17, 0.8)]:
    tree(x, y, s)

box("CourtPave", (0, -2, 0.01), (10.5, 13, 0.04), CONCRETE, "STAGE_SITE")

# ---------------------------------------------------------------- building
GF_H, FF2_H, PARA = 3.4, 3.4, 0.55
ROOF_Z = GF_H + FF2_H          # 6.8
TOTAL_H = ROOF_Z + PARA        # 7.35

def bar(name, cx, cy, w, d):
    box(name+"_plinth", (cx, cy, 0.25), (w+0.3, d+0.3, 0.5), CONCRETE, "STAGE_MASS")
    box(name+"_gf", (cx, cy, GF_H/2+0.5), (w, d, GF_H), BRICK, "STAGE_MASS")
    box(name+"_ff", (cx, cy, GF_H+FF2_H/2+0.5), (w-0.15, d-0.15, FF2_H), BRICK, "STAGE_MASS")
    box(name+"_para", (cx, cy, ROOF_Z+PARA/2+0.5), (w+0.1, d+0.1, PARA), PLASTER, "STAGE_MASS")
    box(name+"_slab", (cx, cy, GF_H+0.28), (w+0.22, d+0.22, 0.16), CONCRETE, "STAGE_ROOF")

bar("WestBar", -8.75, 0, 8.5, 16)
bar("EastBar",  8.75, 0, 8.5, 16)

# entrance wing — single storey, front (+Y) centre
box("Wing_plinth", (0, 7.6, 0.25), (9.6, 4.4, 0.5), CONCRETE, "STAGE_MASS")
box("Wing_gf",    (0, 7.6, GF_H/2+0.5), (9.0, 4.0, GF_H), PLASTER, "STAGE_MASS")
box("Wing_roof",  (0, 7.6, GF_H+0.3), (9.4, 4.4, 0.6), CONCRETE, "STAGE_ROOF")
box("Wing_cheekL", (-4.35, 7.6, GF_H/2+0.5), (0.5, 4.0, GF_H), BRICK, "STAGE_MASS")
box("Wing_cheekR", ( 4.35, 7.6, GF_H/2+0.5), (0.5, 4.0, GF_H), BRICK, "STAGE_MASS")

# curved bay — half-round tower on SE corner of east bar
cyl("CurvedBay", (13.2, -7.0, (GF_H+FF2_H)/2+0.5), 3.3,
    GF_H+FF2_H, BRICK, "STAGE_MASS", vertices=32)
cyl("CurvedBay_cap", (13.2, -7.0, ROOF_Z+0.28), 3.45, 0.55, PLASTER,
    "STAGE_ROOF", vertices=32)
for i, ang in enumerate([205, 255, 305]):
    a = math.radians(ang)
    x = 13.2 + 3.34*math.cos(a); y = -7.0 + 3.34*math.sin(a)
    box(f"BaySlit{i}", (x, y, 4.6), (0.55, 0.28, 1.7), GLASS,
        "STAGE_OPENINGS", bevel=0.05)

# pergola on east bar roof
px, py = 8.75, -2.0
for sx in (-2.0, 0, 2.0):
    for sy in (-1.4, 1.4):
        box(f"Perg_post_{sx}_{sy}", (px+sx, py+sy, ROOF_Z+1.1),
            (0.16, 0.16, 2.2), WOOD, "STAGE_ROOF")
for i in range(9):
    box(f"Perg_slat_{i}", (px-2.0+i*0.5, py, ROOF_Z+2.35),
        (0.09, 3.4, 0.09), WOOD, "STAGE_ROOF")
for bx in (-12.0, -10.2, 10.2, 12.0):
    by = -6.5
    box("RoofPlanter", (bx, by, ROOF_Z+0.85), (1.4, 0.8, 0.7), BRICK_D, "STAGE_ROOF")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.42,
                                          location=(bx, by, ROOF_Z+1.5))
    t = bpy.context.active_object
    t.data.materials.append(LEAF)
    link_obj(t, "STAGE_ROOF")
box("StairBulk", (-11.5, 5.5, ROOF_Z+1.1), (2.6, 2.2, 2.2), PLASTER, "STAGE_ROOF")

# ---------------------------------------------------------------- openings
FR = {"S": (math.pi/2, 0, 0), "N": (-math.pi/2, 0, 0),
      "E": (0, math.pi/2, 0), "W": (0, -math.pi/2, 0)}

def arch_window(name, x, y, z, w, facing):
    h_rect = w * 1.15
    off = {"S": 0.06, "N": -0.06, "E": 0.06, "W": -0.06}[facing]
    ox = off if facing == "E" else (-off if facing == "W" else 0)
    oy = off if facing == "S" else (-off if facing == "N" else 0)
    arch_panel(name+"_glass", w, h_rect, 0.16, GLASS, "STAGE_OPENINGS",
               (x+ox, y+oy, z), FR[facing])
    # sill
    if facing in ("S", "N"):
        dims = (w+0.34, 0.34, 0.16)
    else:
        dims = (0.34, w+0.34, 0.16)
    box(name+"_sill", (x+ox*1.8, y+oy*1.8, z-0.18), dims, CONCRETE,
        "STAGE_OPENINGS")

for i, wx in enumerate([-11.6, -9.2, -6.8]):
    arch_window(f"Wgf_S{i}", wx, 8.02, 1.95, 1.5, "S")
for i, wx in enumerate([6.8, 9.2, 11.6]):
    arch_window(f"Egf_S{i}", wx, 8.02, 1.95, 1.5, "S")
for i, wy in enumerate([-5.5, 0, 5.5]):
    arch_window(f"Wgf_E{i}", -13.02, wy, 1.95, 1.3, "W")
    arch_window(f"Egf_E{i}", 13.02, wy, 1.95, 1.3, "E")
# upper floor front glazing bands
for tag, bx in [("W", -8.75), ("E", 8.75)]:
    for j, wx in enumerate([-2.2, 0, 2.2]):
        box(f"{tag}ff_S{j}", (bx+wx, 8.05, GF_H+FF2_H/2+0.5),
            (1.9, 0.16, 1.5), GLASS_L, "STAGE_OPENINGS", bevel=0.04)
# entrance arch door on wing front
arch_window("EntryDoor", 0, 9.62, 2.1, 2.4, "S")
box("EntryFrame", (0, 9.68, 3.7), (3.0, 0.24, 0.3), BRICK_D, "STAGE_OPENINGS")
box("Canopy", (0, 10.15, 3.35), (3.6, 1.2, 0.18), CONCRETE,
    "STAGE_ROOF", bevel=0.05)

# ---------------------------------------------------------------- drawing backdrop
img = bpy.data.images.load(ELEV_PATH)
mat_img = bpy.data.materials.new("ElevMat")
mat_img.use_nodes = True
nt = mat_img.node_tree
bsdf = nt.nodes["Principled BSDF"]
tex = nt.nodes.new("ShaderNodeTexImage")
tex.image = img
nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
# gentle self-illumination so linework reads on chalk
if "Emission Color" in bsdf.inputs:
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.5
bsdf.inputs["Roughness"].default_value = 1.0

bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -17, 4.2))
elev = bpy.context.active_object
elev.name = "ElevationSheet"
elev.scale = (11.0, 7.78, 1)
elev.data.materials.append(mat_img)
link_obj(elev, "STAGE_DRAWING")

# ---------------------------------------------------------------- camera
cam_data = bpy.data.cameras.new("Cam")
cam = bpy.data.objects.new("Cam", cam_data)
cam_data.lens = 50
cam.location = (24, -27, 13)
direction = Vector((0.5, 0.5, 3.6)) - cam.location
cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(cam)
scene.camera = cam

# ---------------------------------------------------------------- animation
scene.frame_start = 1
scene.frame_end = 72
scene.render.fps = 24

def bezier_keys(obj, data_path, frames_vals, index=None):
    for f, v in frames_vals:
        if index is None:
            obj.keyframe_insert(data_path, frame=f)
        else:
            obj.keyframe_insert(data_path, frame=f, index=index)
    ad = obj.animation_data
    if not ad or not ad.action:
        return
    for fc in ad.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'
            kp.handle_right_type = 'AUTO_CLAMPED'

def anim_z_rise(obj, f0, f1, drop, order):
    z_to = obj.location.z
    obj.location.z = -3.2 - (order % 5) * 0.35
    obj.keyframe_insert("location", frame=f0, index=2)
    obj.location.z = z_to
    obj.keyframe_insert("location", frame=f1, index=2)
    for fc in obj.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'
            kp.handle_right_type = 'AUTO_CLAMPED'

random.seed(7)
mass_objs = sorted(COLLS["STAGE_MASS"].objects, key=lambda x: x.name)
roof_objs = sorted(COLLS["STAGE_ROOF"].objects, key=lambda x: x.name)
open_objs = sorted(COLLS["STAGE_OPENINGS"].objects, key=lambda x: x.name)

# Stage 2-3: masses rise into place (frames 8-34, staggered)
for i, o in enumerate(mass_objs):
    f0 = 8 + (i % 7)
    anim_z_rise(o, f0, f0 + 15, 0, i)
# roof/enclosure elements rise later (frames 38-56)
for i, o in enumerate(roof_objs):
    if o.name in ("WestBar_slab", "EastBar_slab"):
        continue
    f0 = 38 + (i % 8)
    anim_z_rise(o, f0, f0 + 13, 0, i + 3)
# openings resolve: quick scale-z pop (frames 30-46)
for i, o in enumerate(open_objs):
    f0 = 30 + (i % 9)
    o.scale.z = 0.02
    o.keyframe_insert("scale", frame=f0)
    o.scale.z = 1.0
    o.keyframe_insert("scale", frame=f0 + 7)
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'
            kp.handle_right_type = 'AUTO_CLAMPED'
# site dressing scales in gently (frames 1-10); ground & paving always visible
for o in COLLS["STAGE_SITE"].objects:
    if o.name in ("Ground", "CourtPave"):
        continue
    o.scale = (0.001, 0.001, 0.001)
    o.keyframe_insert("scale", frame=1)
    o.scale = (1, 1, 1)
    o.keyframe_insert("scale", frame=10)
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'

# drawing sheet fades out frames 56-66 (alpha + emission)
bsdf = mat_img.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Alpha"].default_value = 1.0
bsdf.inputs["Alpha"].keyframe_insert("default_value", frame=56)
bsdf.inputs["Alpha"].default_value = 0.0
bsdf.inputs["Alpha"].keyframe_insert("default_value", frame=66)
if "Emission Strength" in bsdf.inputs:
    bsdf.inputs["Emission Strength"].default_value = 0.5
    bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=56)
    bsdf.inputs["Emission Strength"].default_value = 0.0
    bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=66)
mat_img.surface_render_method = 'DITHERED'

# ---- dusk settle frames 60-70: world/sun cool down toward the
# evening character of the verified exterior-02 reference
bg.inputs["Color"].keyframe_insert("default_value", frame=60)
bg.inputs["Color"].default_value = (0.42, 0.42, 0.50, 1)
bg.inputs["Color"].keyframe_insert("default_value", frame=70)
bg.inputs["Strength"].keyframe_insert("default_value", frame=60)
bg.inputs["Strength"].default_value = 0.8
bg.inputs["Strength"].keyframe_insert("default_value", frame=70)
sun.data.keyframe_insert("energy", frame=60)
sun.data.energy = 1.3
sun.data.keyframe_insert("energy", frame=70)
sun.data.keyframe_insert("color", frame=60)
sun.data.color = (1.0, 0.78, 0.55)
sun.data.keyframe_insert("color", frame=70)
sun.keyframe_insert("rotation_euler", frame=60)
sun.rotation_euler = (math.radians(62), 0, math.radians(22))
sun.keyframe_insert("rotation_euler", frame=70)

scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "mithila_scene.blend"))
print("SAVED_BLEND objects=", len(bpy.data.objects))

# ---------------------------------------------------------------- preview stills
for tag, f in [("stageA", 6), ("stageC", 30), ("stageE", 56), ("final", 72)]:
    scene.frame_set(f)
    scene.render.filepath = os.path.join(RENDER_DIR, f"preview_{tag}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", tag)
