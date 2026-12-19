"""
Mithila Torana — assembly scene v3.5: Variant A pavilion + material pass.
Central feature is now a SHORT RAISED BRICK PAVILION above the parapet
(approved in the V3.3 blockout test) carrying five narrow arches;
plaster facade below stays continuous with rectangular windows.
Left curved bay, right brick volume, GF windows/door, bands unchanged.

Run:  blender -b --python build_mithila_v3_7_1.py
Outputs: mithila_scene_v3_7_1.blend, renders_v3_7_1/preview_*.png
"""
import bpy
import math
import os
import random
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))
RENDER_DIR = os.path.join(OUT, "renders_v3_7_1_preview")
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

# dominant white plaster; brick only as accent
PLASTER, _, _  = mat_principled("Plaster",   (0.90, 0.86, 0.78), 0.85, noise=0.03, noise_scale=3.0)
PLASTER2, _, _ = mat_principled("Plaster2",  (0.84, 0.79, 0.70), 0.88, noise=0.04, noise_scale=4.0)
BRICK, _, _    = mat_principled("Brick",     (0.36, 0.17, 0.11), 0.93, noise=0.13, noise_scale=5.5, bump=0.9)
BRICK_D, _, _  = mat_principled("BrickDark", (0.26, 0.12, 0.08), 0.95, noise=0.12, noise_scale=8.0, bump=0.9)
CONCRETE, _, _ = mat_principled("Concrete",  (0.58, 0.54, 0.48), 0.92)
GLASS, _, _    = mat_principled("Glass",     (0.07, 0.10, 0.12), 0.12, metallic=0.55)
GLASS_L, _, _  = mat_principled("GlassLite", (0.32, 0.36, 0.38), 0.22, metallic=0.30)
FRAME, _, _    = mat_principled("Frame",     (0.06, 0.055, 0.05), 0.55, metallic=0.60)
WOOD, _, _     = mat_principled("Wood",      (0.34, 0.24, 0.15), 0.78)
STEEL, _, _    = mat_principled("Steel",     (0.16, 0.16, 0.17), 0.45, metallic=0.75)
LEAF, _, _     = mat_principled("Foliage",   (0.24, 0.33, 0.21), 0.92, noise=0.09, noise_scale=4.0)
HEDGE, _, _    = mat_principled("Hedge",     (0.22, 0.30, 0.19), 0.95, noise=0.08, noise_scale=5.0)
TRUNK, _, _    = mat_principled("Trunk",     (0.26, 0.19, 0.13), 0.92)
GROUND_M, _, _ = mat_principled("Ground",    (0.42, 0.38, 0.30), 0.97, noise=0.06, noise_scale=2.0)
LAWN, _, _     = mat_principled("Lawn",      (0.30, 0.38, 0.22), 0.95, noise=0.07, noise_scale=3.0)
WALL_M, _, _   = mat_principled("Boundary",  (0.62, 0.58, 0.50), 0.92)
GLOW, _, glow_bsdf = mat_principled("Glow",  (1.0, 0.55, 0.25), 1.0)
if "Emission Color" in glow_bsdf.inputs:
    glow_bsdf.inputs["Emission Color"].default_value = (1.0, 0.52, 0.22, 1)
    glow_bsdf.inputs["Emission Strength"].default_value = 0.0
_, g_nt, g_bsdf = GLASS_L, GLASS_L.node_tree, GLASS_L.node_tree.nodes["Principled BSDF"]
if "Emission Color" in g_bsdf.inputs:
    g_bsdf.inputs["Emission Color"].default_value = (1.0, 0.60, 0.30, 1)
    g_bsdf.inputs["Emission Strength"].default_value = 0.0

# V3.7.1: unified bronze glazing — Transparent+Glossy mix instead of
# transmission (EEVEE transmission tinted everything brown and swallowed
# the dusk interior). Face-on mostly transparent, grazing angles bronze-
# reflective via Layer Weight Facing.
BRONZE_GLASS = bpy.data.materials.new("BronzeGlass")
BRONZE_GLASS.use_nodes = True
_gnt = BRONZE_GLASS.node_tree
_gnt.nodes.clear()
_gout = _gnt.nodes.new("ShaderNodeOutputMaterial")
_gtr = _gnt.nodes.new("ShaderNodeBsdfTransparent")
_gtr.inputs["Color"].default_value = (0.68, 0.60, 0.50, 1)
_ggl = _gnt.nodes.new("ShaderNodeBsdfGlossy")
_ggl.inputs["Color"].default_value = (0.34, 0.19, 0.09, 1)
_ggl.inputs["Roughness"].default_value = 0.07
_glw = _gnt.nodes.new("ShaderNodeLayerWeight")
_gramp = _gnt.nodes.new("ShaderNodeValToRGB")
_gramp.color_ramp.elements[0].position = 0.0
_gramp.color_ramp.elements[0].color = (0.82, 0.82, 0.82, 1)   # grazing -> reflective
_gramp.color_ramp.elements[1].position = 1.0
_gramp.color_ramp.elements[1].color = (0.22, 0.22, 0.22, 1)   # face-on -> transparent
_gmix = _gnt.nodes.new("ShaderNodeMixShader")
_gnt.links.new(_glw.outputs["Facing"], _gramp.inputs["Fac"])
_gnt.links.new(_gramp.outputs["Color"], _gmix.inputs["Fac"])
_gnt.links.new(_gtr.outputs["BSDF"], _gmix.inputs[1])
_gnt.links.new(_ggl.outputs["BSDF"], _gmix.inputs[2])
_gnt.links.new(_gmix.outputs["Shader"], _gout.inputs["Surface"])
# BLENDED (not DITHERED): dithered transparency is stochastic per-pixel
# and produced the granular mottling on the glazing. Single glass layer
# sorts cleanly in blended mode.
BRONZE_GLASS.surface_render_method = 'BLENDED'
# warm interior panel — brighter base so it doesn't read as a dark card
# through the glass; emission carries the dusk glow
PAV_GLOW, _, pav_bsdf = mat_principled("PavilionGlow", (0.32, 0.18, 0.09), 1.0)
if "Emission Color" in pav_bsdf.inputs:
    pav_bsdf.inputs["Emission Color"].default_value = (1.0, 0.62, 0.32, 1)
    pav_bsdf.inputs["Emission Strength"].default_value = 0.0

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

def _arch_pts(w, h_rect, n_arc=14):
    """2D arch outline points (x right, y up): rect + semicircle head."""
    r = w / 2.0
    pts = [(-r, 0.0), (r, 0.0), (r, h_rect)]
    for i in range(1, n_arc):
        a = math.pi * i / n_arc
        pts.append((r * math.cos(a), h_rect + r * math.sin(a)))
    pts.append((-r, h_rect))
    return pts

def arch_panel(name, w, h_rect, depth, material, coll, loc, rot=(0, 0, 0)):
    """Solid arch-topped panel. Local: X=width, Z=height(up), Y=thickness,
    normal=+Y. Default faces +Y."""
    pts2 = _arch_pts(w, h_rect)
    n = len(pts2)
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

def arch_ring(name, w_out, w_in, h_out, h_in, depth, material, coll,
              loc, rot=(0, 0, 0)):
    """Arch-shaped frame ring (outer arch minus inner arch), extruded.
    Local frame same as arch_panel. Used as real window/door surrounds."""
    po = _arch_pts(w_out, h_out)
    pi = _arch_pts(w_in, h_in)
    n = len(po)
    # ensure same count
    assert len(pi) == n
    t = depth / 2.0
    verts = []
    for z in (-t, t):
        for (x, y) in po:
            verts.append((x, z, y))
        for (x, y) in pi:
            verts.append((x, z, y))
    # indices: block0 = outer back? layout: [outer(-t).., inner(-t).., outer(+t).., inner(+t)..]
    O0 = 0; I0 = n; O1 = 2*n; I1 = 3*n
    faces = []
    # front cap (z=+t): quads outer_i->outer_j->inner_j->inner_i
    for i in range(n):
        j = (i + 1) % n
        faces.append((O1+i, O1+j, I1+j, I1+i))
    # back cap reversed
    for i in range(n):
        j = (i + 1) % n
        faces.append((O0+j, O0+i, I0+i, I0+j))
    # outer side wall
    for i in range(n):
        j = (i + 1) % n
        faces.append((O0+i, O0+j, O1+j, O1+i))
    # inner side wall
    for i in range(n):
        j = (i + 1) % n
        faces.append((I0+j, I0+i, I1+i, I1+j))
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
area.location = (-24, -18, 26)
area.rotation_euler = (math.radians(28), 0, math.radians(-135))
scene.collection.objects.link(area)

# ---------------------------------------------------------------- site
box("Ground", (0, 0, -0.05), (100, 80, 0.1), GROUND_M, "STAGE_SITE")
for nm, loc, dims in [
    ("WallN", (0, 24, 0.6), (64, 0.4, 1.2)),
    ("WallS", (0, -24, 0.6), (64, 0.4, 1.2)),
    ("WallW", (-31, 0, 0.6), (0.4, 48, 1.2)),
    ("WallE", (31, 0, 0.6), (0.4, 48, 1.2)),
]:
    box(nm, loc, dims, WALL_M, "STAGE_SITE")
for px in range(-30, 31, 4):
    box("PierN", (px, 24, 1.35), (0.5, 0.55, 0.3), PLASTER, "STAGE_SITE")
    box("PierS", (px, -24, 1.35), (0.5, 0.55, 0.3), PLASTER, "STAGE_SITE")
box("LawnW", (-22, -4, 0.02), (16, 30, 0.05), LAWN, "STAGE_SITE")
box("LawnE", (22, -4, 0.02), (16, 30, 0.05), LAWN, "STAGE_SITE")
box("LawnS", (0, 19, 0.02), (60, 9, 0.05), LAWN, "STAGE_SITE")
box("Drive", (6.5, 16.5, 0.025), (5.0, 9.0, 0.05), CONCRETE, "STAGE_SITE")

def hedge(x, y, w, d):
    box("Hedge", (x, y, 0.45), (w, d, 0.9), HEDGE, "STAGE_SITE", bevel=0.08)
for x in (-26, -19, -12, 13, 20, 27):
    hedge(x, 21.5, 3.0, 0.9)

def planter(x, y):
    box("Planter", (x, y, 0.3), (2.0, 0.9, 0.6), BRICK_D, "STAGE_SITE")
    box("PlanterTop", (x, y, 0.62), (1.9, 0.8, 0.08), CONCRETE, "STAGE_SITE")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.5,
                                          location=(x, y, 1.0))
    t = bpy.context.active_object
    t.scale = (1.25, 0.85, 0.75)
    bpy.ops.object.transform_apply(scale=True)
    t.data.materials.append(LEAF)
    link_obj(t, "STAGE_SITE")
for x in (-24, -15, -6, 4, 15, 24):
    planter(x, 15.5)

def tree(x, y, s=1.0, seed=0):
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
for i,(x, y, s) in enumerate([(-27,-16,1.25),(27,-17,1.05),(-28,8,0.95),
                (28,6,1.15),(-15,-20,0.85),(16,-21,0.9),(-5,-22,0.8)]):
    tree(x, y, s, i)

# courtyard slot paving
box("SlotPave", (0, 0, 0.015), (18.5, 2.6, 0.05), CONCRETE, "STAGE_SITE")

# ---------------------------------------------------------------- architecture
# Levels
GF_H, SLAB, FF_H, PARA = 3.4, 0.30, 3.5, 0.60
SLAB_Z = GF_H            # 3.4
FF_BASE = GF_H + SLAB    # 3.7
ROOF_Z = FF_BASE + FF_H  # 7.2
TOTAL_H = ROOF_Z + PARA  # 7.8
WALL_T = 0.35            # facade wall thickness -> recess depth

# Front bar: x[-11,11], y[1,9] (8m deep). South face y=9 = THE facade.
# Rear bar: x[-9,9], y[-9,-1]. Slot between y[-1,1]. End links at x=±10.6.
FB_X0, FB_X1 = -11.0, 11.0
FB_Y0, FB_Y1 = 1.0, 9.0
RB_X0, RB_X1 = -9.0, 9.0
RB_Y0, RB_Y1 = -9.0, -1.0
FACE_Y = FB_Y1           # 9.0 — front facade plane
CORE_Y = FACE_Y - WALL_T # 8.65 — inner face of facade -> 0.35 recess

def bar_core(name, cx, cy, w, d, z0, z1, mat):
    """solid core volume between facade skins."""
    box(name+"_core", (cx, cy, (z0+z1)/2), (w, d, z1-z0), mat, "STAGE_MASS")

# --- front bar core (leaves facade zone to screen walls)
# core inset: x[-10.6,10.6], y[1.35,8.6]
bar_core("FrontGF", 0, (1.35+8.6)/2, 21.2, 7.25, 0.0, GF_H, PLASTER2)
bar_core("FrontFF", 0, (1.35+8.6)/2, 21.0, 7.0, FF_BASE, ROOF_Z, PLASTER2)
# slab between floors
box("FrontSlab", (0, 4.975, SLAB_Z+SLAB/2), (21.3, 7.3, SLAB), CONCRETE, "STAGE_MASS")
# parapet
box("FrontPara", (0, 4.975, ROOF_Z+PARA/2), (21.2, 7.2, PARA), PLASTER, "STAGE_MASS")
box("FrontParaCap", (0, FACE_Y-0.15, ROOF_Z+PARA+0.05), (21.4, 0.5, 0.12), CONCRETE, "STAGE_ROOF")

# --- rear bar (simpler solid masses)
bar_core("RearGF", 0, (RB_Y0+RB_Y1)/2, 18.0, 8.0, 0.0, GF_H, BRICK)
bar_core("RearFF", 0, (RB_Y0+RB_Y1)/2, 17.8, 7.8, FF_BASE, ROOF_Z, PLASTER)
box("RearSlab", (0, -5.0, SLAB_Z+SLAB/2), (18.1, 8.1, SLAB), CONCRETE, "STAGE_MASS")
box("RearPara", (0, -5.0, ROOF_Z+PARA/2), (18.0, 8.0, PARA), PLASTER, "STAGE_MASS")

# --- end links (connect bars at x=±10.6), single storey
for sx in (-1, 1):
    lx = sx*10.6
    box(f"Link{s}_gf", (lx, 0, GF_H/2), (1.6, 17.6, GF_H), PLASTER, "STAGE_MASS")
    box(f"Link{s}_roof", (lx, 0, GF_H+0.3), (1.9, 18.0, 0.6), CONCRETE, "STAGE_ROOF")
    box(f"Link{s}_cheekF", (lx, 8.2, GF_H/2), (1.6, 1.6, GF_H), BRICK, "STAGE_MASS")
    box(f"Link{s}_cheekR", (lx, -8.2, GF_H/2), (1.6, 1.6, GF_H), BRICK, "STAGE_MASS")

# --- curved feature: half-round bay on the LEFT front corner (distinct
# left-side arched element), brick, modest radius.
BAY_X, BAY_Y, BAY_R = -11.9, 7.6, 2.5
cyl("CurvedBay", (BAY_X, BAY_Y, (GF_H+SLAB+FF_H)/2), BAY_R,
    GF_H+SLAB+FF_H, BRICK, "STAGE_MASS", vertices=36)
cyl("CurvedBay_cap", (BAY_X, BAY_Y, ROOF_Z+PARA/2), BAY_R+0.10, PARA,
    PLASTER, "STAGE_ROOF", vertices=36)
cyl("Bay_plinth", (BAY_X, BAY_Y, 0.5), BAY_R+0.10, 1.0, CONCRETE,
    "STAGE_MASS", vertices=36)
cyl("Bay_course1", (BAY_X, BAY_Y, GF_H+0.10), BAY_R+0.06, 0.18,
    PLASTER, "STAGE_FACADE", vertices=36)
cyl("Bay_course2", (BAY_X, BAY_Y, ROOF_Z-0.10), BAY_R+0.06, 0.18,
    PLASTER, "STAGE_FACADE", vertices=36)

def bay_panel(name, w, h_rect, depth, material, coll, ang_deg, z,
              surround=True, kind="glass"):
    a = math.radians(ang_deg)
    nx, ny = math.cos(a), math.sin(a)
    phi = a - math.pi/2
    if surround:
        rx = BAY_X + (BAY_R+0.10)*nx; ry = BAY_Y + (BAY_R+0.10)*ny
        arch_panel(name+"_rev", w+0.34, h_rect+0.24, 0.10, FRAME,
                   "STAGE_FACADE", (rx, ry, z), (0, 0, phi))
    ix = BAY_X + (BAY_R+0.22)*nx; iy = BAY_Y + (BAY_R+0.22)*ny
    mat = GLOW if kind == "glow" else GLASS
    coll2 = "STAGE_GLOW" if kind == "glow" else "STAGE_FACADE"
    arch_panel(name+"_in", w-0.02, h_rect-0.04, 0.08, mat, coll2,
               (ix, iy, z), (0, 0, phi))

# bay openings face south-west toward hero: angles ~200-340 deg
bay_panel("BayDoor", 1.5, 1.6, 0.1, None, "STAGE_FACADE", 250, 1.6,
          surround=True, kind="glow")
for i, ang in enumerate([225, 290]):
    bay_panel(f"BaySlit{i}", 0.7, 1.7, 0.1, None, "STAGE_FACADE", ang,
              GF_H+SLAB+2.0, surround=True, kind="glass")
bay_panel("BayWin", 1.2, 1.5, 0.1, None, "STAGE_FACADE", 270,
          GF_H+SLAB+1.9, surround=True, kind="glass")

# ---------------------------------------------------------------- FRONT FACADE (y=FACE_Y)
# Real recessed openings: piers + spandrels + sill/head bands; glazing
# set at CORE_Y (0.35 recess). Piers are plaster; bands concrete edge.

# --- horizontal projecting bands (chajja lines)
for zb, tag in [(SLAB_Z+0.02, "BandGF"), (FF_BASE+FF_H+0.02, "BandFF")]:
    box(tag, (0, FACE_Y-0.10, zb), (FB_X1-FB_X0+0.3, 0.55, 0.22),
        CONCRETE, "STAGE_FACADE", bevel=0.03)
# thin brick trim under bands
box("BandGF_trim", (0, FACE_Y-0.06, SLAB_Z-0.14), (FB_X1-FB_X0+0.34, 0.18, 0.10),
    BRICK_D, "STAGE_FACADE")

# ================================================================
# FACADE COMPOSITION (per exterior-02 + user review):
#   left   : curved bay (left-side arched feature) + plaster wall
#   centre : SHORT RAISED BRICK PAVILION above the parapet carrying FIVE
#            narrow arches (Variant A, approved in V3.3 blockout test)
#   right  : plaster wall + brick-clad projecting volume at the end
#   GF     : asymmetric rectangular windows + arched entrance
# ================================================================

CV_X0, CV_X1 = -2.2, 3.4           # pavilion footprint ~5.6 m wide
CV_FRONT = FACE_Y + 0.50           # 9.50 — projects 0.5 m proud
CV_BACK  = FACE_Y - 0.05           # 8.95
CV_Z0    = ROOF_Z - 0.25           # 6.95 — base band at parapet line
CV_TOP   = ROOF_Z + 2.30           # 9.50 — top of coping
CV_SILL  = ROOF_Z + 0.35           # 7.55 — arch sill inside pavilion
CV_HRECT = 1.05
CV_ARCH_W = 0.78
CV_ARCH_X = [-1.32, -0.36, 0.60, 1.56, 2.52]
RBV_X0, RBV_X1 = 7.9, 10.9        # right brick-clad volume
RBV_FRONT = FACE_Y + 0.40

def rect_window(wx, z0, z1, w, kind="glass", y_face=FACE_Y,
                y_glass=CORE_Y, tag=""):
    """rectangular recessed window: frame rim + glass at core depth."""
    fw = 0.10
    for nm, loc, dims in [
        ("T", (wx, y_face-0.03, z1+fw/2), (w+2*fw, 0.08, fw)),
        ("B", (wx, y_face-0.03, z0-fw/2), (w+2*fw, 0.08, fw)),
        ("L", (wx-w/2-fw/2, y_face-0.03, (z0+z1)/2), (fw, 0.08, z1-z0)),
        ("R", (wx+w/2+fw/2, y_face-0.03, (z0+z1)/2), (fw, 0.08, z1-z0)),
    ]:
        box(f"{nm}{tag}_{wx}", loc, dims, FRAME, "STAGE_FACADE")
    box(f"sill{tag}_{wx}", (wx, y_face-0.10, z0-0.07), (w+0.3, 0.3, 0.14),
        CONCRETE, "STAGE_FACADE")
    gmat = GLOW if kind == "glow" else GLASS
    coll = "STAGE_GLOW" if kind == "glow" else "STAGE_FACADE"
    box(f"glass{tag}_{wx}", (wx, y_glass, (z0+z1)/2), (w-0.06, 0.06, z1-z0-0.06),
        gmat, coll)

def pier_span(x0, x1, z0, z1, name, mat=PLASTER, coll="STAGE_FACADE",
              y_face=FACE_Y, depth=WALL_T):
    """solid pier/spandrel segment on a facade line."""
    if x1-x0 < 0.02 or z1-z0 < 0.02: return
    box(name, ((x0+x1)/2, y_face-depth/2, (z0+z1)/2),
        (x1-x0, depth, z1-z0), mat, coll)

# ============================ GF (plaster zones) ============================
GF_OPEN = [(-9.0, 1.7), (-6.9, 1.4), (-2.0, 2.3), (3.2, 1.5)]
GF_DOOR_X = 5.6
GF_SILL_Z, GF_HEAD_Z = 0.85, 2.45

gf_edges = sorted([(wx-w/2, wx+w/2) for wx, w in GF_OPEN] +
                  [(GF_DOOR_X-0.95, GF_DOOR_X+0.95)])
prev = FB_X0
for a, b in gf_edges:
    pier_span(prev, a, 0.0, SLAB_Z, f"GFpier_{prev:.1f}")
    prev = b
pier_span(prev, FB_X1, 0.0, SLAB_Z, "GFpier_end")
# header above GF windows, split around the arched door void
_door_void = (GF_DOOR_X-1.15, GF_DOOR_X+1.15)
pier_span(FB_X0, _door_void[0], GF_HEAD_Z, SLAB_Z, "GFheader_L", PLASTER2)
pier_span(_door_void[1], FB_X1, GF_HEAD_Z, SLAB_Z, "GFheader_R", PLASTER2)
# sill walls under each GF window
for wx, w in GF_OPEN:
    pier_span(wx-w/2, wx+w/2, 0.0, GF_SILL_Z, f"GFsillwall_{wx}")
# GF windows (one warm-lit) + arched door
for i, (wx, w) in enumerate(GF_OPEN):
    rect_window(wx, GF_SILL_Z, GF_HEAD_Z, w, "glow" if i == 2 else "glass")
DOOR_W, DOOR_HR = 1.8, 2.15
arch_ring("Door_ring", DOOR_W+0.4, DOOR_W, DOOR_HR+0.35, DOOR_HR,
          0.14, FRAME, "STAGE_FACADE", (GF_DOOR_X, FACE_Y-0.10, 0.15))
arch_panel("Door_glass", DOOR_W-0.04, DOOR_HR-0.05, 0.08, GLOW,
           "STAGE_GLOW", (GF_DOOR_X, CORE_Y, 0.15))
box("Door_head", (GF_DOOR_X, FACE_Y-WALL_T/2,
                  (0.15+DOOR_HR+DOOR_W/2+SLAB_Z)/2),
    (DOOR_W+0.4, WALL_T, SLAB_Z-(0.15+DOOR_HR+DOOR_W/2)), PLASTER2,
    "STAGE_FACADE")

# ===================== FF plaster facade (pavilion is above roof) ======
# the pavilion sits on the roofline, so the FF facade is a continuous
# plaster wall with rectangular windows across the full width
FF_ZONES = [(FB_X0, RBV_X0-0.1)]
FF_OPEN = [(-8.6, 1.4, 1.2), (-5.6, 1.2, 1.2), (-1.5, 1.3, 1.2),
           (4.4, 1.3, 1.2), (6.3, 1.1, 1.2)]
FF_SILL_Z, FF_HEAD_Z = FF_BASE+0.70, FF_BASE+2.60   # 4.40 .. 6.30
for zx0, zx1 in FF_ZONES:
    # openings inside this zone only
    ops = [(wx, w, hh) for wx, w, hh in FF_OPEN if zx0 < wx < zx1]
    edges = sorted([(wx-w/2, wx+w/2) for wx, w, _ in ops])
    prev = zx0
    for a, b in edges:
        pier_span(prev, a, FF_SILL_Z, ROOF_Z, f"FFpier_{zx0:.0f}_{prev:.1f}")
        prev = b
    pier_span(prev, zx1, FF_SILL_Z, ROOF_Z, f"FFpier_{zx0:.0f}_end")
    # spandrels below/above openings, continuous within the zone
    pier_span(zx0, zx1, FF_BASE, FF_SILL_Z, f"FFconside_{zx0:.0f}", PLASTER2)
    pier_span(zx0, zx1, FF_HEAD_Z, ROOF_Z, f"FFhead_{zx0:.0f}", PLASTER2)
    for j, (wx, w, hh) in enumerate(ops):
        z1 = min(FF_SILL_Z + hh, FF_HEAD_Z)
        pier_span(wx-w/2, wx+w/2, z1, FF_HEAD_Z, f"FFfill_{zx0:.0f}_{wx}", PLASTER2)
        rect_window(wx, FF_SILL_Z, z1, w,
                    "glow" if (zx0 < 0 and wx == -9.0) else "glass",
                    tag="_ff")

# ============ central raised brick PAVILION (Variant A) ================
# Short pavilion above the parapet; shell rises with roof elements,
# arch rings/glass settle afterwards.
CV_DEPTH = CV_FRONT - CV_BACK
cv_cy = (CV_FRONT + CV_BACK) / 2
CV_Z1 = CV_Z0 + 0.50                       # top of base band = 7.45
CV_HEAD_Z = CV_SILL + CV_HRECT + CV_ARCH_W/2   # arch outer top ~9.04
# projecting base band + cheeks + piers + spandrels + cornice (brick)
box("CV_base", ((CV_X0+CV_X1)/2, cv_cy+0.05, CV_Z0+0.25),
    (CV_X1-CV_X0+0.5, CV_DEPTH+0.10, 0.50), BRICK, "STAGE_ROOF")
box("CV_cheekL", (CV_X0+0.09, cv_cy, (CV_Z1+CV_TOP-0.30)/2),
    (0.18, CV_DEPTH, CV_TOP-0.30-CV_Z1), BRICK, "STAGE_ROOF")
box("CV_cheekR", (CV_X1-0.09, cv_cy, (CV_Z1+CV_TOP-0.30)/2),
    (0.18, CV_DEPTH, CV_TOP-0.30-CV_Z1), BRICK, "STAGE_ROOF")
# brick piers between the five arches + edge piers
_cv_edges = sorted([(ax-CV_ARCH_W/2-0.09, ax+CV_ARCH_W/2+0.09)
                    for ax in CV_ARCH_X])
_pv = CV_X0+0.18
for a, b in _cv_edges:
    pier_span(_pv, a, CV_Z1, CV_TOP-0.30, f"CV_pier_{_pv:.1f}",
              BRICK, "STAGE_ROOF", y_face=CV_FRONT, depth=CV_DEPTH)
    _pv = b
pier_span(_pv, CV_X1-0.18, CV_Z1, CV_TOP-0.30, "CV_pier_end",
          BRICK, "STAGE_ROOF", y_face=CV_FRONT, depth=CV_DEPTH)
# conside below arches (thin) + head spandrel above arch tops
pier_span(CV_X0+0.18, CV_X1-0.18, CV_Z1, CV_SILL,
          "CV_conside", BRICK, "STAGE_ROOF",
          y_face=CV_FRONT, depth=CV_DEPTH)
pier_span(CV_X0+0.18, CV_X1-0.18, CV_HEAD_Z, CV_TOP-0.30,
          "CV_head", BRICK, "STAGE_ROOF",
          y_face=CV_FRONT, depth=CV_DEPTH)
# cornice + coping
box("CV_cornice", ((CV_X0+CV_X1)/2, cv_cy+0.04, CV_TOP-0.175),
    (CV_X1-CV_X0+0.4, CV_DEPTH+0.15, 0.35), BRICK_D, "STAGE_ROOF")
box("CV_cap", ((CV_X0+CV_X1)/2, cv_cy+0.04, CV_TOP-0.075),
    (CV_X1-CV_X0+0.45, CV_DEPTH+0.20, 0.15), CONCRETE, "STAGE_ROOF")
# five arches: slim bronze frame + identical bronze glazing on all five;
# warm interior glow panel behind each (emissive only at dusk)
for i, ax in enumerate(CV_ARCH_X):
    arch_ring(f"CV_ring_{ax}", CV_ARCH_W+0.36, CV_ARCH_W,
              CV_HRECT+0.02, CV_HRECT, 0.12, FRAME, "STAGE_FACADE",
              (ax, CV_FRONT-0.06, CV_SILL))
    arch_panel(f"CV_glass_{ax}", CV_ARCH_W-0.05, CV_HRECT-0.04, 0.08,
               BRONZE_GLASS, "STAGE_FACADE", (ax, CV_BACK+0.15, CV_SILL))
    arch_panel(f"CV_inner_{ax}", CV_ARCH_W-0.12, CV_HRECT-0.12, 0.05,
               PAV_GLOW, "STAGE_FACADE", (ax, CV_BACK+0.03, CV_SILL))
    box(f"CV_sill_{ax}", (ax, CV_FRONT-0.05, CV_SILL-0.07),
        (CV_ARCH_W+0.35, 0.28, 0.14), CONCRETE, "STAGE_FACADE")

# ===================== right brick-clad projecting volume =================
_rbv_cy = (RBV_FRONT + FACE_Y - 0.2) / 2
_rbv_d = RBV_FRONT - (FACE_Y - 0.2)
box("RBV_body", ((RBV_X0+RBV_X1)/2, _rbv_cy, (0.0+ROOF_Z)/2),
    (RBV_X1-RBV_X0, _rbv_d, ROOF_Z), BRICK, "STAGE_MASS")
box("RBV_para", ((RBV_X0+RBV_X1)/2, _rbv_cy, ROOF_Z+PARA/2),
    (RBV_X1-RBV_X0+0.1, _rbv_d+0.1, PARA), PLASTER, "STAGE_MASS")
# one rectangular window on its face + small GF window (applied — the
# volume is a solid brick mass, so frames sit proud of the face)
rect_window(9.4, FF_BASE+0.8, FF_BASE+2.4, 1.3, "glass",
            y_face=RBV_FRONT+0.04, y_glass=RBV_FRONT+0.05, tag="_rbv")
rect_window(9.4, 0.9, 2.3, 1.2, "glass",
            y_face=RBV_FRONT+0.04, y_glass=RBV_FRONT+0.05, tag="_rbvg")

# --- facade planters (greenery integrated at GF, asymmetric)
for px in (-7.9, 0.8, 4.4):
    box("FacadePlanter", (px, FACE_Y-0.35, 0.55), (1.6, 0.55, 0.7), BRICK_D,
        "STAGE_FACADE")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.45,
                                          location=(px, FACE_Y-0.35, 1.35))
    t = bpy.context.active_object
    t.scale = (1.3, 0.7, 0.75)
    bpy.ops.object.transform_apply(scale=True)
    t.data.materials.append(HEDGE)
    link_obj(t, "STAGE_FACADE")

# --- brick accents: quoins at facade corners (left only; right is the
# brick volume itself)
box("QuoinF", (FB_X0+0.2, FACE_Y-0.05, (GF_H+SLAB+FF_H)/2), (0.4, 0.18, GF_H+SLAB+FF_H),
    BRICK, "STAGE_FACADE")

# --- side faces of front bar: simpler recessed windows (applied panels)
FR = {"S": (0,0,0), "N": (0,0,math.pi), "E": (0,0,-math.pi/2), "W": (0,0,math.pi/2)}
def side_window(name, x, y, z, w, facing, kind="glass"):
    h = w * 1.1
    off = 0.10 if facing in "SN" else 0.10
    # position proud of face
    fx = x + (off if facing == "E" else (-off if facing == "W" else 0))
    fy = y + (off if facing == "S" else (-off if facing == "N" else 0))
    # dark surround then glass — flat but consistent w/ sides only
    arch_panel(name+"_rev", w+0.3, h+0.2, 0.1, FRAME, "STAGE_FACADE",
               (fx, fy, z), FR[facing])
    gmat = GLOW if kind == "glow" else GLASS
    coll = "STAGE_GLOW" if kind == "glow" else "STAGE_FACADE"
    arch_panel(name+"_in", w-0.04, h-0.04, 0.08, gmat, coll,
               (fx, fy, z), FR[facing])
# east face (x=FB_X1) and west face (x=FB_X0) of front bar, upper floor
for i, wy in enumerate([-5.0, 0.0, 5.0]):
    side_window(f"FBE{i}", FB_X1+0.05, wy, FF_BASE+1.8, 1.2, "E",
                "glass" if i != 1 else "glow")
for i, wy in enumerate([-5.0, 0.0, 5.0]):
    side_window(f"FBW{i}", FB_X0-0.05, wy, FF_BASE+1.8, 1.2, "W", "glass")
# GF side windows smaller
for i, wy in enumerate([-5.5, -1.5, 2.5, 6.5]):
    side_window(f"FBGE{i}", FB_X1+0.05, wy, 1.8, 1.3, "E", "glass")
    side_window(f"FBGW{i}", FB_X0-0.05, wy, 1.8, 1.3, "W", "glass")

# --- rear bar faces: minimal windows
for i, wx in enumerate([-6.0, -2.0, 2.0, 6.0]):
    side_window(f"RB_S{i}", wx, RB_Y0-0.05, 1.9, 1.3, "N", "glass")
    side_window(f"RB_F{i}", wx, RB_Y0-0.05, FF_BASE+1.8, 1.1, "N", "glass")
for i, wy in enumerate([-6.0, 0.0, 6.0]):
    side_window(f"RB_W{i}", RB_X0-0.05, wy, 1.9, 1.2, "W", "glass")
    side_window(f"RB_E{i}", RB_X1+0.05, wy, 1.9, 1.2, "E", "glass")

# --- rear bar roof: pergola on rear bar
px, py = 0.0, -5.0
for sx in (-2.4, 0, 2.4):
    for sy in (-1.6, 1.6):
        box(f"Perg_post_{sx}_{sy}", (px+sx, py+sy, ROOF_Z+1.15),
            (0.15, 0.15, 2.3), WOOD, "STAGE_ROOF")
for i in range(11):
    box(f"Perg_slat_{i}", (px-2.8+i*0.56, py, ROOF_Z+2.45),
        (0.08, 3.8, 0.08), WOOD, "STAGE_ROOF")
box("Perg_beam1", (px-2.6, py-1.6, ROOF_Z+2.3), (5.8, 0.12, 0.12), WOOD, "STAGE_ROOF")
box("Perg_beam2", (px-2.6, py+1.6, ROOF_Z+2.3), (5.8, 0.12, 0.12), WOOD, "STAGE_ROOF")
# roof planters on front bar roof edge
for bx in (-9.0, -6.5, 6.5, 9.0):
    box("RoofPlanter", (bx, 7.8, ROOF_Z+0.45), (1.3, 0.7, 0.9), BRICK_D, "STAGE_ROOF")
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.4,
                                          location=(bx, 7.8, ROOF_Z+1.2))
    t = bpy.context.active_object
    t.data.materials.append(HEDGE)
    link_obj(t, "STAGE_ROOF")
# stair bulkhead
box("StairBulk", (9.5, 4.0, ROOF_Z+1.0), (2.4, 2.0, 2.0), PLASTER, "STAGE_ROOF")
# front parapet coping
box("FrontCop", (0, FACE_Y-0.15, ROOF_Z+PARA+0.05), (21.4, 0.4, 0.12), CONCRETE, "STAGE_ROOF")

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
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -21, 4.6))
elev = bpy.context.active_object
elev.name = "ElevationSheet"
elev.scale = (12.0, 8.5, 1)
elev.data.materials.append(mat_img)
link_obj(elev, "STAGE_DRAWING")

# ---------------------------------------------------------------- cameras
# CamF — front-elevation match: near-frontal, slight height, building fills frame
camF_data = bpy.data.cameras.new("CamF")
camF = bpy.data.objects.new("CamF", camF_data)
camF_data.lens = 42
camF.location = (0.5, 30, 6.2)
direction = Vector((0.0, 4.0, 4.4)) - camF.location
camF.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(camF)

# Cam hero — three-quarter from SE, dusk-matched to exterior-02
cam_data = bpy.data.cameras.new("Cam")
cam = bpy.data.objects.new("Cam", cam_data)
cam_data.lens = 38
cam.location = (24, -26, 9.5)
direction = Vector((0.0, 0.0, 4.6)) - cam.location
cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(cam)

# CamHeroFront — three-quarter view of the PRINCIPAL (+Y) facade:
# south-east offset shows the front elevation, pavilion, left arch feature,
# right brick volume, and enough east side elevation for depth.
camHF_data = bpy.data.cameras.new("CamHeroFront")
camHF = bpy.data.objects.new("CamHeroFront", camHF_data)
camHF_data.lens = 35
camHF.location = (16.0, 33.0, 9.5)
direction = Vector((-1.5, 0.0, 4.2)) - camHF.location
camHF.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(camHF)
scene.camera = cam

# ---------------------------------------------------------------- animation 84f @24fps (~3.5s)
scene.frame_start = 1
scene.frame_end = 84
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
    obj.location.z = -3.6 - (order % 4) * 0.3
    obj.keyframe_insert("location", frame=f0, index=2)
    obj.location.z = z_to
    obj.keyframe_insert("location", frame=f1, index=2)
    bezier(obj)

def settle(obj, f0, f1):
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
roof = sorted(COLLS["STAGE_ROOF"].objects, key=lambda x: x.name)
glow = sorted(COLLS["STAGE_GLOW"].objects, key=lambda x: x.name)
site = [o for o in COLLS["STAGE_SITE"].objects if o.name != "Ground"]

def mass_phase(o):
    n = o.name
    if "plinth" in n or "core" in n or "Link" in n and "gf" in n: return 1
    if "_gf" in n or n.endswith("_gf"): return 1
    if "Slab" in n or "slab" in n or "_roof" in n: return 2
    if "FF" in n or "ff" in n or "Para" in n or "para" in n or "Bay" in n: return 3
    return 3

# Phase 1 (1-10): site dressing
for i, o in enumerate(site):
    scale_in(o, 1 + (i % 9), 10)
# Phase 2 (8-34): masses rise phased: cores -> GF links -> slabs -> FF/para/bay
for i, o in enumerate(mass):
    ph = mass_phase(o)
    f0 = 8 + ph * 6 + (i % 6)
    rise(o, f0, f0 + 14, i)
# Phase 3 (36-56): facade elements settle — bands/piers first, then openings
facade.sort(key=lambda o: (0 if ("Band" in o.name or "pier" in o.name or "Pier" in o.name or "header" in o.name or "conside" in o.name or "head" in o.name or "Quoin" in o.name or "trim" in o.name or "course" in o.name or "plinth" in o.name) else 1, o.name))
# V3.7.1 fix: CV arch parts (ring/glass/inner/sill) must NOT be visible
# during the opening — settle() leaves them at 55% scale from f1, which
# read as detached floating elements above the unfinished roof. They now
# stay invisible until the pavilion shell has risen, then grow into their
# openings in a gentle left-to-right cascade.
_cv_arch_groups = {}
for o in facade:
    if o.name.startswith("CV_"):
        _cv_arch_groups.setdefault(o.name.rsplit("_", 1)[-1], []).append(o)
_cv_order = {ax: k for k, ax in enumerate(sorted(_cv_arch_groups))}

for i, o in enumerate(facade):
    if o.name.startswith("CV_"):
        g = _cv_order[o.name.rsplit("_", 1)[-1]]
        f0 = 70 + g                  # after shell rise (f56-76 peak)
        scale_in(o, f0, f0 + 9)      # invisible until f0, settles by ~f83
    else:
        f0 = 36 + min(i // 14, 3) * 4 + (i % 7)
        settle(o, f0, f0 + 12)
for i, o in enumerate(glow):
    f0 = (64 + (i % 6)) if o.name.startswith("CV_") else (48 + (i % 8))
    settle(o, f0, f0 + 12)
# Phase 4 (56-68): roof furniture
for i, o in enumerate(roof):
    f0 = 56 + (i % 9)
    rise(o, f0, f0 + 12, i + 2)
# Phase 5 (66-76): sheet fades
bsdf_i.inputs["Alpha"].default_value = 1.0
bsdf_i.inputs["Alpha"].keyframe_insert("default_value", frame=66)
bsdf_i.inputs["Alpha"].default_value = 0.0
bsdf_i.inputs["Alpha"].keyframe_insert("default_value", frame=76)
if "Emission Strength" in bsdf_i.inputs:
    bsdf_i.inputs["Emission Strength"].keyframe_insert("default_value", frame=66)
    bsdf_i.inputs["Emission Strength"].keyframe_insert("default_value", frame=76)
mat_img.surface_render_method = 'DITHERED'
# Phase 6 (70-82): dusk settle
glow_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=70)
glow_bsdf.inputs["Emission Strength"].default_value = 2.2
glow_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=80)
g_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=70)
g_bsdf.inputs["Emission Strength"].default_value = 0.7
g_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=80)
pav_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=70)
pav_bsdf.inputs["Emission Strength"].default_value = 1.6
pav_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=80)
bg.inputs["Color"].keyframe_insert("default_value", frame=70)
bg.inputs["Color"].default_value = (0.30, 0.34, 0.46, 1)
bg.inputs["Color"].keyframe_insert("default_value", frame=80)
bg.inputs["Strength"].keyframe_insert("default_value", frame=70)
bg.inputs["Strength"].default_value = 0.95
bg.inputs["Strength"].keyframe_insert("default_value", frame=80)
sun.data.keyframe_insert("energy", frame=70)
sun.data.energy = 2.4
sun.data.keyframe_insert("energy", frame=80)
sun.data.keyframe_insert("color", frame=70)
sun.data.color = (1.0, 0.70, 0.42)
sun.data.keyframe_insert("color", frame=80)
sun.keyframe_insert("rotation_euler", frame=70)
sun.rotation_euler = (math.radians(62), 0, math.radians(22))
sun.keyframe_insert("rotation_euler", frame=80)
area.data.keyframe_insert("energy", frame=70)
area.data.energy = 900
area.data.keyframe_insert("energy", frame=80)

scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "mithila_scene_v3_7_1.blend"))
print("SAVED_BLEND objects=", len(bpy.data.objects))

# previews: new three-quarter front hero (day+dusk) + assembly checks on CamF
for tag, camx, f in [("hero_front_day", camHF, 60),
                     ("hero_front_dusk", camHF, 84),
                     ("assembly_f01", camF, 1), ("assembly_f48", camF, 48),
                     ("assembly_f60", camF, 60), ("assembly_f72", camF, 72),
                     ("assembly_f84", camF, 84)]:
    scene.camera = camx
    scene.frame_set(f)
    scene.render.filepath = os.path.join(RENDER_DIR, f"{tag}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", tag)
