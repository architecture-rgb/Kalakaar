"""
Mithila Torana — architectural assembly scene, REVISION 2.
Evidence-based rebuild: two N-S bars + courtyard connectors (floor-plan.png),
5 tall arched openings + window rhythm on long facades (elevation.png),
curved bay SE corner, dusk lighting matching exterior-02.jpg.

Run:  blender -b --python build_mithila_v2.py
Outputs: mithila_scene_v2.blend, renders_v2/preview_*.png
"""
import bpy
import math
import os
import random
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))
RENDER_DIR = os.path.join(OUT, "renders_v2_1")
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
        tex.inputs["Detail"].default_value = 5.0
        tex.inputs["Roughness"].default_value = 0.85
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
            bp.inputs["Distance"].default_value = 0.2
            nt.links.new(tex.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return m, nt, bsdf

# exposed brick — darker, warmer, stronger texture than v1
BRICK, _, _   = mat_principled("Brick",     (0.34, 0.155, 0.095), 0.93, noise=0.13, noise_scale=5.0, bump=0.9)
BRICK_D, _, _ = mat_principled("BrickDark", (0.24, 0.11, 0.07),  0.95, noise=0.12, noise_scale=9.0, bump=0.9)
PLASTER, _, _ = mat_principled("Plaster",   (0.87, 0.82, 0.72),  0.86, noise=0.035, noise_scale=3.0)
CONCRETE, _, _ = mat_principled("Concrete", (0.55, 0.51, 0.45),  0.92)
GLASS, _, _    = mat_principled("Glass",    (0.07, 0.10, 0.12),  0.12, metallic=0.55)
GLASS_L, _, _  = mat_principled("GlassLite",(0.30, 0.34, 0.36),  0.22, metallic=0.30)
FRAME, _, _    = mat_principled("Frame",    (0.06, 0.055, 0.05), 0.55, metallic=0.60)
WOOD, _, _     = mat_principled("Wood",     (0.34, 0.24, 0.15),  0.78)
STEEL, _, _    = mat_principled("Steel",    (0.16, 0.16, 0.17),  0.45, metallic=0.75)
LEAF, _, _     = mat_principled("Foliage",  (0.24, 0.33, 0.21),  0.92, noise=0.09, noise_scale=4.0)
HEDGE, _, _    = mat_principled("Hedge",    (0.22, 0.30, 0.19),  0.95, noise=0.08, noise_scale=5.0)
TRUNK, _, _    = mat_principled("Trunk",    (0.26, 0.19, 0.13),  0.92)
GROUND_M, _, _ = mat_principled("Ground",   (0.42, 0.38, 0.30),  0.97, noise=0.06, noise_scale=2.0)
LAWN, _, _     = mat_principled("Lawn",     (0.30, 0.38, 0.22),  0.95, noise=0.07, noise_scale=3.0)
WALL_M, _, _   = mat_principled("Boundary", (0.62, 0.58, 0.50),  0.92)
# warm interior glow — keyframed on at dusk
GLOW, glow_nt, glow_bsdf = mat_principled("Glow", (1.0, 0.55, 0.25), 1.0)
if "Emission Color" in glow_bsdf.inputs:
    glow_bsdf.inputs["Emission Color"].default_value = (1.0, 0.52, 0.22, 1)
    glow_bsdf.inputs["Emission Strength"].default_value = 0.0
# glass gets a little dusk glow too
_, g_nt, g_bsdf = GLASS_L, GLASS_L.node_tree, GLASS_L.node_tree.nodes["Principled BSDF"]
if "Emission Color" in g_bsdf.inputs:
    g_bsdf.inputs["Emission Color"].default_value = (1.0, 0.60, 0.30, 1)
    g_bsdf.inputs["Emission Strength"].default_value = 0.0

COLLS = {}
for cname in ["STAGE_DRAWING", "STAGE_SITE", "STAGE_MASS", "STAGE_FACADE",
              "STAGE_ROOF", "STAGE_GLOW"]:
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
    """Flat arch-topped panel. Local frame: X=width, Z=height(up),
    Y=thickness, normal=+Y. rot is Euler; default faces +Y."""
    r = w / 2.0
    pts2 = [(-r, 0.0), (r, 0.0), (r, h_rect)]
    n_arc = 14
    for i in range(1, n_arc):
        a = math.pi * i / n_arc
        pts2.append((r * math.cos(a), h_rect + r * math.sin(a)))
    pts2.append((-r, h_rect))
    n = len(pts2)
    # local coords: (x=width, y=thickness, z=height)
    verts = [(x, -depth/2, y) for (x, y) in pts2] + \
            [(x,  depth/2, y) for (x, y) in pts2]
    faces = [tuple(range(n-1, -1, -1)), tuple(range(n, 2*n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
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

# ---------------------------------------------------------------- world (day phase)
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.93, 0.90, 0.84, 1)
bg.inputs["Strength"].default_value = 0.6

sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.0
sun.data.color = (1.0, 0.84, 0.66)
sun.data.angle = math.radians(6)
sun.rotation_euler = (math.radians(58), 0, math.radians(38))
scene.collection.objects.link(sun)

area = bpy.data.objects.new("Fill", bpy.data.lights.new("Fill", "AREA"))
area.data.energy = 1000
area.data.color = (0.82, 0.86, 0.95)
area.data.shape = "DISK"
area.data.size = 32
area.location = (-22, -16, 26)
area.rotation_euler = (math.radians(28), 0, math.radians(-135))
scene.collection.objects.link(area)

# ---------------------------------------------------------------- site
box("Ground", (0, 0, -0.05), (100, 80, 0.1), GROUND_M, "STAGE_SITE")
# boundary wall with pier caps
for nm, loc, dims in [
    ("WallN", (0, 22, 0.6), (60, 0.4, 1.2)),
    ("WallS", (0, -22, 0.6), (60, 0.4, 1.2)),
    ("WallW", (-29, 0, 0.6), (0.4, 44, 1.2)),
    ("WallE", (29, 0, 0.6), (0.4, 44, 1.2)),
]:
    box(nm, loc, dims, WALL_M, "STAGE_SITE")
for px in range(-28, 29, 4):
    box("PierN", (px, 22, 1.35), (0.5, 0.55, 0.3), PLASTER, "STAGE_SITE")
    box("PierS", (px, -22, 1.35), (0.5, 0.55, 0.3), PLASTER, "STAGE_SITE")
# lawn panels
box("LawnW", (-20, -6, 0.02), (14, 26, 0.05), LAWN, "STAGE_SITE")
box("LawnE", (20, -6, 0.02), (14, 26, 0.05), LAWN, "STAGE_SITE")
box("LawnS", (0, 17, 0.02), (56, 8, 0.05), LAWN, "STAGE_SITE")
# driveway to entrance
box("Drive", (0, 13.5, 0.025), (5.0, 9.0, 0.05), CONCRETE, "STAGE_SITE")

def hedge(x, y, w, d):
    box("Hedge", (x, y, 0.45), (w, d, 0.9), HEDGE, "STAGE_SITE", bevel=0.08)
for x in (-24, -18, -12, 12, 18, 24):
    hedge(x, 19.5, 3.0, 0.9)

def planter(x, y):
    box("Planter", (x, y, 0.3), (2.0, 0.9, 0.6), BRICK_D, "STAGE_SITE")
    box("PlanterTop", (x, y, 0.62), (1.9, 0.8, 0.08), SOIL_M if False else CONCRETE, "STAGE_SITE")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.5,
                                          location=(x, y, 1.0))
    t = bpy.context.active_object
    t.scale = (1.25, 0.85, 0.75)
    bpy.ops.object.transform_apply(scale=True)
    t.data.materials.append(LEAF)
    link_obj(t, "STAGE_SITE")
for x in (-20, -10, 10, 20):
    planter(x, 14.0)

def tree(x, y, s=1.0, seed=0):
    """Two-stage trunk + clustered crown — less blobby than v2."""
    cyl("TrunkLo", (x, y, 1.1*s), 0.22*s, 2.2*s, TRUNK, "STAGE_SITE", vertices=9)
    cyl("TrunkHi", (x, y, 2.9*s), 0.13*s, 1.8*s, TRUNK, "STAGE_SITE", vertices=9)
    crown = [(0,0,4.7,1.45),(-0.8,0.4,4.1,1.0),(0.8,-0.3,4.2,1.05),
             (0.2,0.7,3.7,0.85),(-0.3,-0.6,3.8,0.9),(0.9,0.5,3.5,0.7)]
    for j,(ox,oy,oz,r) in enumerate(crown):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r*s,
                                              location=(x+ox*s, y+oy*s, oz*s))
        t = bpy.context.active_object
        t.scale = (1.15, 1.0, 0.8)
        bpy.ops.object.transform_apply(scale=True)
        t.rotation_euler[2] = (seed*7+j*1.7) % 6.28
        t.data.materials.append(LEAF)
        link_obj(t, "STAGE_SITE")
for i,(x, y, s) in enumerate([(-25,-14,1.25),(25,-15,1.05),(-26,9,0.95),
                (26,7,1.15),(-13,-18,0.85),(14,-19,0.9)]):
    tree(x, y, s, i)

# courtyard paving
box("CourtPave", (0, -1, 0.015), (9.0, 15.0, 0.05), CONCRETE, "STAGE_SITE")

# ---------------------------------------------------------------- architecture
GF_H, FF_H, PARA = 3.3, 3.3, 0.55
SLAB = 0.28
ROOF_Z = GF_H + SLAB + FF_H      # ~6.9
TOTAL_H = ROOF_Z + PARA         # ~7.45

# Two bars running N-S (long axis Y), courtyard between, connectors at ends.
# West bar x[-13,-4.5], East bar x[4.5,13], both y[-8,+8] (16m deep).
def bar(name, cx, cy, w, d, facing):
    """facing: 'long' facade treatment on both E and W sides."""
    box(name+"_plinth", (cx, cy, 0.22), (w+0.35, d+0.35, 0.44), CONCRETE, "STAGE_MASS")
    box(name+"_gf", (cx, cy, GF_H/2+0.44), (w, d, GF_H), BRICK, "STAGE_MASS")
    box(name+"_slab", (cx, cy, GF_H+0.44+SLAB/2), (w+0.18, d+0.18, SLAB), CONCRETE, "STAGE_MASS")
    box(name+"_ff", (cx, cy, GF_H+SLAB+FF_H/2+0.44), (w-0.12, d-0.12, FF_H), BRICK, "STAGE_MASS")
    box(name+"_para", (cx, cy, ROOF_Z+PARA/2+0.44), (w+0.12, d+0.12, PARA), PLASTER, "STAGE_MASS")
    # brick quoin strips at corners for articulation
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f"{name}_quoin_{sx}_{sy}",
                (cx+sx*(w/2-0.18), cy+sy*(d/2-0.18), GF_H+SLAB+FF_H/2+0.44),
                (0.36, 0.36, FF_H), PLASTER, "STAGE_FACADE")

bar("WestBar", -8.75, 0, 8.5, 16.0, "long")
bar("EastBar",  8.75, 0, 8.5, 16.0, "long")

# connectors linking bars at south (front, y=+8) and north (rear, y=-8)
# south connector = entrance wing, single storey, slightly proud
def connector(name, cy, h, mat):
    box(name+"_plinth", (0, cy, 0.22), (9.8, 3.6, 0.44), CONCRETE, "STAGE_MASS")
    box(name+"_gf", (0, cy, h/2+0.44), (9.0, 3.0, h), mat, "STAGE_MASS")
    box(name+"_roof", (0, cy, h+0.44+0.3), (9.4, 3.4, 0.6), CONCRETE, "STAGE_ROOF")
    box(name+"_cheekL", (-4.42, cy, h/2+0.44), (0.55, 3.0, h), BRICK, "STAGE_MASS")
    box(name+"_cheekR", ( 4.42, cy, h/2+0.44), (0.55, 3.0, h), BRICK, "STAGE_MASS")

connector("FrontLink", 9.4, GF_H, PLASTER)
connector("RearLink",  -9.4, GF_H, BRICK)

# ---------------------------------------------------------------- curved bay
# Cylinder bay at SE corner of east bar, tightened and integrated:
# plinth ring + two plaster string courses + recessed arched openings.
BAY_X, BAY_Y, BAY_R = 11.6, -6.2, 3.05
cyl("CurvedBay", (BAY_X, BAY_Y, (GF_H+SLAB+FF_H)/2+0.44), BAY_R,
    GF_H+SLAB+FF_H, BRICK, "STAGE_MASS", vertices=40)
cyl("CurvedBay_cap", (BAY_X, BAY_Y, ROOF_Z+0.44+PARA/2), BAY_R+0.10, PARA,
    PLASTER, "STAGE_ROOF", vertices=40)
# plinth + string courses (proud rings that articulate the cylinder)
cyl("Bay_plinth", (BAY_X, BAY_Y, 0.5), BAY_R+0.10, 1.0, CONCRETE,
    "STAGE_MASS", vertices=40)
cyl("Bay_course1", (BAY_X, BAY_Y, GF_H+0.44+0.08), BAY_R+0.06, 0.16,
    PLASTER, "STAGE_FACADE", vertices=40)
cyl("Bay_course2", (BAY_X, BAY_Y, GF_H+SLAB+FF_H+0.44-0.08), BAY_R+0.06, 0.16,
    PLASTER, "STAGE_FACADE", vertices=40)

def bay_opening(name, ang_deg, z, w, h_rect, kind):
    """Dark surround + glass/glow infill on the curved face."""
    a = math.radians(ang_deg)
    nx, ny = math.cos(a), math.sin(a)
    def pos(off):
        return (BAY_X + (BAY_R+off)*nx, BAY_Y + (BAY_R+off)*ny)
    phi = a - math.pi/2
    rx, ry = pos(0.10)
    arch_panel(name+"_rev", w+0.34, h_rect+0.24, 0.10, FRAME, "STAGE_FACADE",
               (rx, ry, z), (0, 0, phi))
    ix, iy = pos(0.20)
    mat = GLOW if kind == "glow" else GLASS
    coll = "STAGE_GLOW" if kind == "glow" else "STAGE_FACADE"
    arch_panel(name+"_in", w-0.02, h_rect-0.04, 0.08, mat, coll,
               (ix, iy, z), (0, 0, phi))

# ground floor: tall arched doorway + two slit windows on the camera face
bay_opening("BayDoor", 270, 1.55, 1.6, 1.5, "glow")
for i, ang in enumerate([238, 302]):
    bay_opening(f"BaySlit{i}", ang, 1.9, 0.7, 1.7, "glass")
# upper floor: one arched window centred on camera face
bay_opening("BayWin", 270, GF_H+SLAB+1.8, 1.3, 1.5, "glass")

# ---------------------------------------------------------------- facade: arches + windows
# panel local normal is +Y; rot maps it to the outward wall normal.
# S(+Y): identity; N(-Y): Rz180; E(+X): Rz-90; W(-X): Rz+90
FR = {"S": (0, 0, 0), "N": (0, 0, math.pi),
      "E": (0, 0, -math.pi/2), "W": (0, 0, math.pi/2)}

def arch_opening(name, x, y, z, w, facing, kind="arch"):
    """Recessed-look opening built as layered arch panels:
    dark frame rim (largest, proudest) -> dark reveal -> glass/glow infill.
    No mullion crosses. kind: 'glow' = lit doorway, 'glass' = window."""
    h_rect = w * 1.35 if kind == "arch" else w * 1.1
    off = {"S": 0.05, "N": -0.05, "E": 0.05, "W": -0.05}[facing]
    def pos(scale):
        d = off * scale
        return (x + (d if facing == "E" else (-d if facing == "W" else 0)),
                y + (d if facing == "S" else (-d if facing == "N" else 0)))
    # dark recessed surround (largest, closest to wall) — reads as frame + gap
    rx, ry = pos(0.8)
    arch_panel(name+"_rev", w+0.34, h_rect+0.24, 0.10, FRAME,
               "STAGE_FACADE", (rx, ry, z), FR[facing])
    # infill set proud of the surround: glass or warm glow
    ix, iy = pos(1.7)
    if kind == "glow":
        arch_panel(name+"_in", w-0.02, h_rect-0.04, 0.08, GLOW,
                   "STAGE_GLOW", (ix, iy, z), FR[facing])
    else:
        arch_panel(name+"_in", w-0.02, h_rect-0.04, 0.08, GLASS,
                   "STAGE_FACADE", (ix, iy, z), FR[facing])
    # slender sill
    sx, sy = pos(1.2)
    if facing in ("S", "N"):
        dims = (w+0.5, 0.3, 0.12)
    else:
        dims = (0.3, w+0.5, 0.12)
    box(name+"_sill", (sx, sy, z-0.16), dims, CONCRETE, "STAGE_FACADE")

# --- long facades (E/W sides of each bar): GF 5 arches, FF 5 arched windows
# West bar: east face x=-4.5+? wall at x=-4.5 (bar x[-13,-4.5]); east face x=-4.5
# East bar: west face x=4.5
for tag, face_x, facing in [("W_E", -4.48, "E"), ("E_W", 4.48, "W")]:
    for i, wy in enumerate([-6.0, -3.0, 0.0, 3.0, 6.0]):
        arch_opening(f"{tag}_gf{i}", face_x, wy, 1.75, 1.7, facing, "glow")
    for i, wy in enumerate([-6.0, -3.0, 0.0, 3.0, 6.0]):
        arch_opening(f"{tag}_ff{i}", face_x, wy, GF_H+SLAB+1.85, 1.5, facing, "glass")
# outer long facades (W face of west bar x=-13, E face of east bar x=13)
for tag, face_x, facing in [("W_W", -13.02, "W"), ("E_E", 13.02, "E")]:
    for i, wy in enumerate([-4.5, 0.0, 4.5]):
        arch_opening(f"{tag}_gf{i}", face_x, wy, 1.75, 1.5, facing, "glow")
    for i, wy in enumerate([-4.5, 0.0, 4.5]):
        arch_opening(f"{tag}_ff{i}", face_x, wy, GF_H+SLAB+1.85, 1.3, facing, "glass")
# south ends (front, y=+8): entrance arches + windows
for tag, cx in [("W_S", -8.75), ("E_S", 8.75)]:
    arch_opening(f"{tag}_entry", cx, 8.02, 1.7, 2.0, "S", "glow")
    for i, wx in enumerate([-2.6, 0.0, 2.6]):
        arch_opening(f"{tag}_gf{i}", cx+wx, 8.02, 1.75, 1.4, "S",
                     "glow" if i == 1 else "glass")
    for i, wx in enumerate([-2.6, 0.0, 2.6]):
        arch_opening(f"{tag}_ff{i}", cx+wx, 8.02, GF_H+SLAB+1.85, 1.2, "S", "glass")
# north ends (rear): fewer, smaller
for tag, cx in [("W_N", -8.75), ("E_N", 8.75)]:
    for i, wx in enumerate([-2.4, 0.0, 2.4]):
        arch_opening(f"{tag}_gf{i}", cx+wx, -8.02, 1.75, 1.3, "N", "glass")
        arch_opening(f"{tag}_ff{i}", cx+wx, -8.02, GF_H+SLAB+1.85, 1.1, "N", "glass")
# front link facade (south connector front y=+10.9)
arch_opening("Link_entry", 0, 10.92, 1.7, 2.2, "S", "glow")
box("Link_frame", (0, 10.98, 3.5), (2.9, 0.22, 0.28), FRAME, "STAGE_FACADE")
box("Canopy", (0, 11.6, 3.6), (3.8, 1.3, 0.18), CONCRETE, "STAGE_ROOF", bevel=0.05)
for i, wx in enumerate([-3.4, -1.7, 1.7, 3.4]):
    arch_opening(f"Link_gf{i}", wx, 10.92, 1.75, 1.2, "S", "glass")
# rear link (north connector, y=-10.9)
for i, wx in enumerate([-3.0, 0.0, 3.0]):
    arch_opening(f"RLink_gf{i}", wx, -10.92, 1.75, 1.2, "N", "glass")

# ---------------------------------------------------------------- balconies + railings (FF, long facades)
def balcony(x, y, facing, w=2.6):
    """Shallow balcony slab + steel railing on upper floor."""
    off = {"E": 0.55, "W": -0.55, "S": 0.55, "N": -0.55}[facing]
    ox = off if facing in "EW" else 0
    oy = off if facing in "SN" else 0
    bx, by = x+ox, y+oy
    z = GF_H+SLAB+FF_H+0.44+0.05
    if facing in "SN":
        box("Balcony", (bx, by, z), (w, 1.1, 0.16), CONCRETE, "STAGE_ROOF")
        # railing: top rail + posts + glass panel
        box("BalGlass", (bx, by+ (0.5 if facing=="S" else -0.5), z+0.55),
            (w, 0.04, 1.0), GLASS_L, "STAGE_FACADE")
        box("BalRail", (bx, by+ (0.5 if facing=="S" else -0.5), z+1.05),
            (w, 0.06, 0.06), STEEL, "STAGE_FACADE")
        for px_ in (-w/2+0.1, 0, w/2-0.1):
            box("BalPost", (bx+px_, by+(0.5 if facing=="S" else -0.5), z+0.55),
                (0.05, 0.05, 1.0), STEEL, "STAGE_FACADE")
    else:
        box("Balcony", (bx, by, z), (1.1, w, 0.16), CONCRETE, "STAGE_ROOF")
        box("BalGlass", (bx+(0.5 if facing=="E" else -0.5), by, z+0.55),
            (0.04, w, 1.0), GLASS_L, "STAGE_FACADE")
        box("BalRail", (bx+(0.5 if facing=="E" else -0.5), by, z+1.05),
            (0.06, w, 0.06), STEEL, "STAGE_FACADE")
        for py_ in (-w/2+0.1, 0, w/2-0.1):
            box("BalPost", (bx+(0.5 if facing=="E" else -0.5), by+py_, z+0.55),
                (0.05, 0.05, 1.0), STEEL, "STAGE_FACADE")

# balconies on courtyard-facing long facades + outer faces
for wy in (-4.5, 1.5):
    balcony(-4.48, wy, "E")
    balcony(4.48, wy, "W")
for wy in (-3.0, 3.0):
    balcony(-13.02, wy, "W")
    balcony(13.02, wy, "E")
# south-end balconies
balcony(-8.75, 8.02, "S", 2.2)
balcony(8.75, 8.02, "S", 2.2)

# ---------------------------------------------------------------- roof furniture
# pergola on east bar roof (rear half)
px, py = 8.75, -4.5
for sx in (-2.2, 0, 2.2):
    for sy in (-1.5, 1.5):
        box(f"Perg_post_{sx}_{sy}", (px+sx, py+sy, ROOF_Z+0.44+1.15),
            (0.15, 0.15, 2.3), WOOD, "STAGE_ROOF")
for i in range(11):
    box(f"Perg_slat_{i}", (px-2.6+i*0.52, py, ROOF_Z+0.44+2.45),
        (0.08, 3.6, 0.08), WOOD, "STAGE_ROOF")
box("Perg_beam1", (px-2.4, py-1.5, ROOF_Z+0.44+2.3), (5.4, 0.12, 0.12), WOOD, "STAGE_ROOF")
box("Perg_beam2", (px-2.4, py+1.5, ROOF_Z+0.44+2.3), (5.4, 0.12, 0.12), WOOD, "STAGE_ROOF")
# roof planters
for bx, by in [(-12.0,-6.5), (-10.2,-6.5), (-12.0,-4.8), (10.2,-6.5), (12.0,-6.5)]:
    box("RoofPlanter", (bx, by, ROOF_Z+0.44+0.4), (1.3, 0.75, 0.8), BRICK_D, "STAGE_ROOF")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.4,
                                          location=(bx, by, ROOF_Z+0.44+1.15))
    t = bpy.context.active_object
    t.data.materials.append(LEAF)
    link_obj(t, "STAGE_ROOF")
# stair bulkheads
box("StairBulkW", (-11.8, 5.0, ROOF_Z+0.44+1.0), (2.4, 2.0, 2.0), PLASTER, "STAGE_ROOF")
box("StairBulkE", (11.8, 5.0, ROOF_Z+0.44+1.0), (2.4, 2.0, 2.0), PLASTER, "STAGE_ROOF")
# parapet coping caps
for tag, cx in [("W", -8.75), ("E", 8.75)]:
    box(f"{tag}_copS", (cx, 8.05, ROOF_Z+0.44+PARA+0.05), (8.7, 0.3, 0.1), CONCRETE, "STAGE_ROOF")
    box(f"{tag}_copN", (cx, -8.05, ROOF_Z+0.44+PARA+0.05), (8.7, 0.3, 0.1), CONCRETE, "STAGE_ROOF")
    box(f"{tag}_copW", (-13.05 if tag=="W" else 13.05, 0, ROOF_Z+0.44+PARA+0.05),
        (0.3, 16.3, 0.1), CONCRETE, "STAGE_ROOF")
    box(f"{tag}_copE", (-4.45 if tag=="W" else 4.45, 0, ROOF_Z+0.44+PARA+0.05),
        (0.3, 16.3, 0.1), CONCRETE, "STAGE_ROOF")

# ---------------------------------------------------------------- drawing backdrop
img = bpy.data.images.load(ELEV_PATH)
mat_img = bpy.data.materials.new("ElevMat")
mat_img.use_nodes = True
nt = mat_img.node_tree
bsdf_i = nt.nodes["Principled BSDF"]
tex = nt.nodes.new("ShaderNodeTexImage")
tex.image = img
nt.links.new(tex.outputs["Color"], bsdf_i.inputs["Base Color"])
if "Emission Color" in bsdf_i.inputs:
    nt.links.new(tex.outputs["Color"], bsdf_i.inputs["Emission Color"])
    bsdf_i.inputs["Emission Strength"].default_value = 0.5
bsdf_i.inputs["Roughness"].default_value = 1.0
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -19, 4.4))
elev = bpy.context.active_object
elev.name = "ElevationSheet"
elev.scale = (11.5, 8.12, 1)
elev.data.materials.append(mat_img)
link_obj(elev, "STAGE_DRAWING")

# ---------------------------------------------------------------- cameras
# CamA — facade-evaluation view: eye-level, inside the courtyard, straight
# onto the east bar's courtyard face (the five-arch elevation composition).
camA_data = bpy.data.cameras.new("CamA")
camA = bpy.data.objects.new("CamA", camA_data)
camA_data.lens = 24
camA.location = (-1.0, -3.0, 2.1)
direction = Vector((4.6, -0.5, 3.3)) - camA.location
camA.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(camA)

# Cam (hero) — wider three-quarter exterior, dusk-matched to exterior-02:
# low eye-level, SE approach so the curved bay sits right of frame.
cam_data = bpy.data.cameras.new("Cam")
cam = bpy.data.objects.new("Cam", cam_data)
cam_data.lens = 38
cam.location = (23, -31, 7.6)
direction = Vector((0.0, -0.5, 4.0)) - cam.location
cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(cam)
scene.camera = cam

# ---------------------------------------------------------------- animation 72f @24fps
scene.frame_start = 1
scene.frame_end = 72
scene.render.fps = 24

def bezier(obj):
    ad = obj.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'BEZIER'
                kp.handle_left_type = 'AUTO_CLAMPED'
                kp.handle_right_type = 'AUTO_CLAMPED'

def rise(obj, f0, f1, order=0):
    z_to = obj.location.z
    obj.location.z = -3.4 - (order % 4) * 0.3
    obj.keyframe_insert("location", frame=f0, index=2)
    obj.location.z = z_to
    obj.keyframe_insert("location", frame=f1, index=2)
    bezier(obj)

def pop(obj, f0, f1):
    """settle-in for facade panels: partial grow + ease, no hard pop."""
    obj.scale = (0.55, 0.55, 0.55)
    obj.keyframe_insert("scale", frame=f0)
    obj.scale = (1, 1, 1)
    obj.keyframe_insert("scale", frame=f1)
    bezier(obj)

def scale_in(obj, f0, f1):
    obj.scale = (0.001, 0.001, 0.001)
    obj.keyframe_insert("scale", frame=f0)
    obj.scale = (1, 1, 1)
    obj.keyframe_insert("scale", frame=f1)
    bezier(obj)

random.seed(11)
mass = sorted(COLLS["STAGE_MASS"].objects, key=lambda x: x.name)
facade = sorted(COLLS["STAGE_FACADE"].objects, key=lambda x: x.name)
roof = sorted([o for o in COLLS["STAGE_ROOF"].objects], key=lambda x: x.name)
glow = sorted(COLLS["STAGE_GLOW"].objects, key=lambda x: x.name)
site = [o for o in COLLS["STAGE_SITE"].objects if o.name not in ("Ground",)]

# Phase 1 (1-10): site dressing scales in
for i, o in enumerate(site):
    scale_in(o, 1 + (i % 9), 10)
# Phase 2 (8-30): masses rise — plinths first, then GF, slab, FF, parapet
# sort by name already groups plinth<gf<ff<para alphabetically-ish; use z as proxy
def mass_phase(o):
    n = o.name
    if "plinth" in n: return 0
    if "_gf" in n or "Link_gf" in n or "_gf_" in n or "CurvedBay" == n: return 1
    if "slab" in n or "_roof" in n: return 2
    if "_ff" in n: return 3
    return 4  # parapet, copings, caps
for i, o in enumerate(mass):
    ph = mass_phase(o)
    f0 = 8 + ph * 4 + (i % 5)
    rise(o, f0, f0 + 14, i)
# Phase 3 (30-48): facade panels settle — ground floor first, then upper
facade.sort(key=lambda o: (1 if "_ff" in o.name else 0, o.name))
for i, o in enumerate(facade):
    f0 = 30 + (i % 10) * 2
    pop(o, f0, f0 + 12)
# glow panels appear with facade
for i, o in enumerate(glow):
    f0 = 34 + (i % 8) * 2
    pop(o, f0, f0 + 12)
# Phase 4 (44-58): roof furniture rises
for i, o in enumerate(roof):
    f0 = 44 + (i % 9)
    rise(o, f0, f0 + 12, i + 2)
# Phase 5 (56-66): sheet fades
bsdf_i.inputs["Alpha"].default_value = 1.0
bsdf_i.inputs["Alpha"].keyframe_insert("default_value", frame=56)
bsdf_i.inputs["Alpha"].default_value = 0.0
bsdf_i.inputs["Alpha"].keyframe_insert("default_value", frame=66)
if "Emission Strength" in bsdf_i.inputs:
    bsdf_i.inputs["Emission Strength"].default_value = 0.5
    bsdf_i.inputs["Emission Strength"].keyframe_insert("default_value", frame=56)
    bsdf_i.inputs["Emission Strength"].default_value = 0.0
    bsdf_i.inputs["Emission Strength"].keyframe_insert("default_value", frame=66)
mat_img.surface_render_method = 'DITHERED'

# Phase 6 (60-72): dusk settle — cool sky, low warm sun, glow + glass emission
glow_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=60)
glow_bsdf.inputs["Emission Strength"].default_value = 2.2
glow_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=70)
g_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=60)
g_bsdf.inputs["Emission Strength"].default_value = 0.7
g_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=70)

bg.inputs["Color"].keyframe_insert("default_value", frame=60)
bg.inputs["Color"].default_value = (0.30, 0.34, 0.46, 1)
bg.inputs["Color"].keyframe_insert("default_value", frame=70)
bg.inputs["Strength"].keyframe_insert("default_value", frame=60)
bg.inputs["Strength"].default_value = 0.95
bg.inputs["Strength"].keyframe_insert("default_value", frame=70)
sun.data.keyframe_insert("energy", frame=60)
sun.data.energy = 2.4
sun.data.keyframe_insert("energy", frame=70)
sun.data.keyframe_insert("color", frame=60)
sun.data.color = (1.0, 0.70, 0.42)
sun.data.keyframe_insert("color", frame=70)
sun.keyframe_insert("rotation_euler", frame=60)
sun.rotation_euler = (math.radians(68), 0, math.radians(18))
sun.keyframe_insert("rotation_euler", frame=70)
# fill dims at dusk
area.data.keyframe_insert("energy", frame=60)
area.data.energy = 900
area.data.keyframe_insert("energy", frame=70)

scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "mithila_scene_v2_1.blend"))
print("SAVED_BLEND objects=", len(bpy.data.objects))

# preview stills: CamA facade eval + hero Cam, mid-assembly and final
for tag, cam, f in [("facadeA", camA, 72), ("facadeA_mid", camA, 50),
                    ("heroB", cam, 72), ("heroB_mid", cam, 50)]:
    scene.camera = cam
    scene.frame_set(f)
    scene.render.filepath = os.path.join(RENDER_DIR, f"preview_{tag}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", tag)
scene.camera = cam
