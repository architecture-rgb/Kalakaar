import bpy
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath="mithila_scene_v2_1.blend")
scene = bpy.context.scene
cam = bpy.data.objects["CamA"]
scene.frame_set(72)
p = cam.matrix_world.translation.copy()
for ob in bpy.data.objects:
    if ob.type != 'MESH': continue
    # world-space bound box of evaluated object
    mw = ob.matrix_world
    xs=[];ys=[];zs=[]
    for c in ob.bound_box:
        w = mw @ Vector(c)
        xs.append(w.x); ys.append(w.y); zs.append(w.z)
    if min(xs)-0.01 <= p.x <= max(xs)+0.01 and min(ys)-0.01 <= p.y <= max(ys)+0.01 and min(zs)-0.01 <= p.z <= max(zs)+0.01:
        print("BBOX contains cam:", ob.name, "bbox", (round(min(xs),1),round(max(xs),1),round(min(ys),1),round(max(ys),1),round(min(zs),1),round(max(zs),1)))
