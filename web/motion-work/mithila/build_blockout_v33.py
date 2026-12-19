"""
Mithila Torana — V3.3 pavilion-vs-deeper-feature blockout test.
Two variants, identical camera/proportions, flat white/brick-red/dark-grey:
  A = short raised pavilion sitting on the roof/parapet, five arches inside
  B = deeper raised feature from FF slab up, arches in upper zone
No textures, landscaping or animation.

Run: blender -b --python build_blockout_v33.py
Outputs: mithila_blockout_v33.blend, renders_blockout_v33/*.png
"""
import bpy, math, os
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))
RD = os.path.join(OUT, "renders_blockout_v33")
os.makedirs(RD, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE_NEXT"
sc.render.resolution_x = 960
sc.render.resolution_y = 600
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
sc.eevee.taa_render_samples = 32
sc.view_settings.look = "AgX - Medium High Contrast"

world = bpy.data.worlds.new("W"); sc.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.8,0.8,0.8,1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("S","SUN"))
sun.data.energy = 3.0
sun.rotation_euler = (math.radians(50), 0, math.radians(30))
sc.collection.objects.link(sun)

def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = 0.9
    return m
WHITE = mat("PlasterW",(0.92,0.90,0.85)); RED = mat("BrickR",(0.55,0.16,0.10))
DARK  = mat("Opening",(0.05,0.05,0.06)); BAND = mat("Band",(0.75,0.72,0.66))

def box(name, loc, dims, m, coll):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name
    o.scale = (dims[0]/2, dims[1]/2, dims[2]/2)
    bpy.ops.object.transform_apply(scale=True)
    for c in list(o.users_collection): c.objects.unlink(o)
    coll.objects.link(o)
    o.data.materials.append(m)
    return o

def arch(name, w, h_rect, loc, m, coll):
    r=w/2
    pts=[(-r,0),(r,0),(r,h_rect)]
    for i in range(1,14):
        a=math.pi*i/14; pts.append((r*math.cos(a), h_rect+r*math.sin(a)))
    pts.append((-r,h_rect))
    n=len(pts); d=0.06
    verts=[(x,-d/2,y) for x,y in pts]+[(x,d/2,y) for x,y in pts]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n; faces.append((i,j,n+j,n+i))
    me=bpy.data.meshes.new(name+"_m"); me.from_pydata(verts,[],faces); me.update()
    ob=bpy.data.objects.new(name,me); coll.objects.link(ob)
    ob.location=loc; me.materials.append(m)
    return ob

# ---- shared composition (metres; facade plane y=0, building extends -Y)
GF_H, SLAB_Z, FF_H = 3.4, 3.4, 3.5
ROOF_Z = SLAB_Z+0.3+FF_H          # 7.2
PARA_TOP = ROOF_Z+0.6             # 7.8
FACE = 0.0
# central feature position: image centre ~0.47 -> world x ~ +0.7 (image-left=+X)
CV_X0, CV_X1 = -1.8, 3.2          # ~5.0 m wide
CV_CX = (CV_X0+CV_X1)/2

def build_variant(tag, kind):
    coll = bpy.data.collections.new(tag); sc.collection.children.link(coll)
    # main white mass + parapet
    box(tag+"_mass",(0,-4,3.6),(22,8,7.2),WHITE,coll)
    box(tag+"_para",(0,-4,7.5),(22.2,8.2,0.6),WHITE,coll)
    # horizontal bands
    box(tag+"_bandGF",(0,0.12,3.55),(22.6,0.3,0.25),BAND,coll)
    box(tag+"_bandFF",(0,0.12,7.05),(22.6,0.3,0.22),BAND,coll)
    # left tall arched feature (world +X -> image left)
    box(tag+"_leftfeat",(8.6,-0.3,3.4),(2.8,0.6,6.8),WHITE,coll)
    arch(tag+"_leftarch",1.5,2.9,(8.6,0.02,0.5),DARK,coll)
    # right brick volume (world -X -> image right)
    box(tag+"_rbv",(-8.8,-0.4,3.6),(3.4,0.8,7.2),RED,coll)
    arch(tag+"_rbvF",1.2,1.4,(-8.8,0.02,4.6),DARK,coll)
    arch(tag+"_rbvG",1.2,1.2,(-8.8,0.02,1.4),DARK,coll)
    # GF asymmetric windows + arched door
    for i,(wx,w) in enumerate([(-6.5,1.7),(-3.5,1.4),(-0.5,2.4),(3.5,1.5)]):
        box(f"{tag}_gf{i}",(wx,0.02,1.6),(w,0.08,1.5),DARK,coll)
    arch(tag+"_door",1.7,2.3,(-5.4,0.02,0.15),DARK,coll)
    # FF rectangular windows on plaster zones (outside feature footprint)
    for i,(wx,w) in enumerate([(-6.9,1.4),(-5.0,1.2),(4.6,1.3),(6.4,1.1)]):
        box(f"{tag}_ff{i}",(wx,0.02,5.0),(w,0.08,1.6),DARK,coll)

    if kind == "A":
        # ---- short raised pavilion ON the roof/parapet
        z0, z1 = ROOF_Z-0.2, ROOF_Z+2.1     # 7.0 .. 9.3
        box(tag+"_pav",(CV_CX,-0.25,(z0+z1)/2),(CV_X1-CV_X0,0.5,z1-z0),RED,coll)
        box(tag+"_pavbase",(CV_CX,0.12,z0+0.2),(CV_X1-CV_X0+0.4,0.4,0.4),RED,coll)
        box(tag+"_pavcap",(CV_CX,0.08,z1-0.08),(CV_X1-CV_X0+0.3,0.35,0.16),RED,coll)
        # five arches inside pavilion
        aw=0.85
        for i,ax in enumerate([-1.3,0.0,1.3,2.6,3.9]):
            arch(f"{tag}_arch{i}",aw,1.15,(ax,0.26,z0+0.45),DARK,coll)
    else:
        # ---- deeper feature: brick volume from FF slab to above parapet
        z0, z1 = SLAB_Z, ROOF_Z+2.1          # 3.4 .. 9.3
        box(tag+"_feat",(CV_CX,-0.3,(z0+z1)/2),(CV_X1-CV_X0,0.6,z1-z0),RED,coll)
        box(tag+"_featbase",(CV_CX,0.15,z0+0.2),(CV_X1-CV_X0+0.4,0.4,0.4),RED,coll)
        box(tag+"_featcap",(CV_CX,0.1,z1-0.08),(CV_X1-CV_X0+0.3,0.35,0.16),RED,coll)
        # five tall arches in the upper zone of the feature
        aw=0.85
        for i,ax in enumerate([-1.3,0.0,1.3,2.6,3.9]):
            arch(f"{tag}_arch{i}",aw,2.3,(ax,0.28,5.6),DARK,coll)
        # small rectangular windows on feature's lower (FF) zone
        for i,ax in enumerate([-0.6,2.0]):
            box(f"{tag}_fwin{i}",(ax,0.28,4.6),(0.9,0.08,1.1),DARK,coll)
    return coll

collA = build_variant("A","A")
collB = build_variant("B","B")
# ground + sky for both
GROUND = mat("Gnd",(0.35,0.32,0.28)); SKY=mat("Sky",(0.55,0.60,0.68))
for tag,xoff in [("A",-30),("B",30)]:
    pass
# single ground plane covering both + sky
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,-40,-0.05))
g=bpy.context.active_object; g.data.materials.append(GROUND)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,-80,40), rotation=(math.radians(90),0,0))
s=bpy.context.active_object; s.data.materials.append(SKY)

# camera: identical relative position for each variant (x offset applied)
cam_d = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cam_d)
cam_d.lens = 40
sc.collection.objects.link(cam); sc.camera = cam

def render_variant(cx, tag):
    cam.location = (cx-0.5, 26, 6.0)
    d = Vector((cx, -1, 4.6)) - cam.location
    cam.rotation_euler = d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath = os.path.join(RD, f"blockout_{tag}_{'pavilion' if tag=='A' else 'deeper_feature'}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", tag)

# variant A building centred x=0 ; variant B centred x=60? -> shift B collection
# simpler: move collB objects +30 in x
for o in collB.objects:
    o.location.x += 30.0
render_variant(0.0,"A")
render_variant(30.0,"B")

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,"mithila_blockout_v33.blend"))
print("DONE")
