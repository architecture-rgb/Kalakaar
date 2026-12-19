"""
Mithila Torana — facade blockout verification scene.
Flat colours only: white plaster, red brick, dark grey openings.
Purpose: verify the composed facade layout against exterior-02
before investing in detailed modelling. No textures, no animation.

Run: blender -b --python build_blockout.py
Outputs: mithila_blockout.blend, renders_blockout/*.png
"""
import bpy, math, os
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))
RD = os.path.join(OUT, "renders_blockout")
os.makedirs(RD, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
world = bpy.data.worlds.new("W"); sc.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.8,0.8,0.8,1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("S","SUN"))
sun.data.energy = 3.0
sun.rotation_euler = (math.radians(50), 0, math.radians(30))
sc.collection.objects.link(sun)
sc.render.engine = "BLENDER_EEVEE_NEXT"
sc.render.resolution_x = 960
sc.render.resolution_y = 600
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
sc.eevee.taa_render_samples = 32
sc.view_settings.look = "AgX - Medium High Contrast"

def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = 0.9
    return m

WHITE = mat("PlasterW", (0.92, 0.90, 0.85))
RED   = mat("BrickR",   (0.55, 0.16, 0.10))
DARK  = mat("Opening", (0.05, 0.05, 0.06))
BAND  = mat("Band",     (0.75, 0.72, 0.66))

def box(name, loc, dims, m):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name
    o.scale = (dims[0]/2, dims[1]/2, dims[2]/2)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    return o

def arch(name, w, h_rect, loc, m):
    """flat arch-topped panel facing +Y (same convention as arch_panel)."""
    r = w/2
    pts = [(-r,0),(r,0),(r,h_rect)]
    for i in range(1,14):
        a = math.pi*i/14
        pts.append((r*math.cos(a), h_rect + r*math.sin(a)))
    pts.append((-r,h_rect))
    n=len(pts); d=0.06
    verts=[(x,-d/2,y) for x,y in pts]+[(x,d/2,y) for x,y in pts]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n; faces.append((i,j,n+j,n+i))
    me=bpy.data.meshes.new(name+"_m"); me.from_pydata(verts,[],faces); me.update()
    ob=bpy.data.objects.new(name,me); sc.collection.objects.link(ob)
    ob.location=loc; me.materials.append(m)
    return ob

# ---- massing (metres; facade plane y=0, building extends -Y)
FACE = 0.0
# main white mass
box("MainMass", (0,-4,3.6), (22,8,7.2), WHITE)
# ground-floor band line (projecting horizontal band)
box("BandGF", (0,0.12,3.55), (22.6,0.3,0.25), BAND)
box("BandFF", (0,0.12,7.05), (22.6,0.3,0.22), BAND)

# ---- central raised brick volume with FIVE arches
# image: feature centre ~54% across facade -> slightly image-right.
# image-right = world -X (camera looks -Y). Put centre at x=-1.2.
CV = dict(x0=-4.6, x1=2.2, z0=3.7, z1=8.5, y0=-0.55, y1=0.0)
box("CV_mass", ((CV['x0']+CV['x1'])/2, (CV['y0']+CV['y1'])/2, (CV['z0']+CV['z1'])/2),
    (CV['x1']-CV['x0'], CV['y1']-CV['y0'], CV['z1']-CV['z0']), RED)
box("CV_base", ((CV['x0']+CV['x1'])/2, 0.10, CV['z0']+0.25),
    (CV['x1']-CV['x0']+0.4, 0.35, 0.5), RED)
box("CV_cap",  ((CV['x0']+CV['x1'])/2, 0.08, CV['z1']-0.1),
    (CV['x1']-CV['x0']+0.3, 0.3, 0.2), RED)
# five arches inside volume
aw = 1.05
for i,ax in enumerate([-3.6,-2.28,-0.96,0.36,1.68]):
    arch(f"CV_arch{i}", aw, 2.2, (ax, 0.02, CV['z0']+0.9), DARK)

# ---- left-side arched feature (world +X side -> image left)
# tall arch on plaster + small curved hint
arch("LeftArch", 1.6, 3.0, (8.2, 0.02, 0.4), DARK)
box("LeftFeature", (8.2,-0.3,3.4), (2.6,0.6,6.8), WHITE)

# ---- right brick-clad projecting volume (world -X side -> image right)
box("RBV", (-8.6,-0.4,3.6), (3.2,0.8,7.2), RED)
arch("RBV_winF", 1.2, 1.4, (-8.6,0.02,4.6), DARK)
arch("RBV_winG", 1.2, 1.2, (-8.6,0.02,1.4), DARK)

# ---- GF rectangular windows (asymmetric)
for i,(wx,w) in enumerate([(-6.5,1.7),(-3.5,1.4),(-0.5,2.4),(3.5,1.5)]):
    box(f"GFwin{i}", (wx,0.02,1.6), (w,0.08,1.5), DARK)
# entrance door arch, right of centre (world -X -> image right-of-centre?)
arch("Door", 1.7, 2.3, (-5.4,0.02,0.15), DARK)
# FF rectangular windows on plaster zones
for i,(wx,w) in enumerate([(-6.8,1.4),(-4.9,1.2),(3.4,1.3),(5.6,1.1)]):
    box(f"FFwin{i}", (wx,0.02,5.0), (w,0.08,1.6), DARK)

# ---- camera: near-frontal, matched roughly to ext-02 (3/4, eye level)
cam_d = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cam_d)
cam_d.lens = 40
cam.location = (-1.0, 26, 5.2)
d = Vector((0,-1,4.0)) - cam.location
cam.rotation_euler = d.to_track_quat('-Z','Y').to_euler()
sc.collection.objects.link(cam); sc.camera = cam

# ground + backdrop for context
def mat2(name,rgb):
    m=mat(name,rgb); return m
GROUND = mat("Gnd",(0.35,0.32,0.28)); SKY=mat("Sky",(0.55,0.60,0.68))
box("Ground",(0,-14,-0.05),(80,40,0.1),GROUND)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,-30,30), rotation=(math.radians(90),0,0))
sky=bpy.context.active_object; sky.data.materials.append(SKY)

sc.render.filepath = os.path.join(RD,"blockout_front.png")
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,"mithila_blockout.blend"))
print("DONE")
