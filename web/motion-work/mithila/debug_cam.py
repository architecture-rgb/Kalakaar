import bpy
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath="mithila_scene_v2_1.blend")
scene = bpy.context.scene
cam = bpy.data.objects["CamA"]
scene.frame_set(50)
dg = bpy.context.evaluated_depsgraph_get()
# raycast from camera along its -Z (view dir)
origin = cam.matrix_world.translation
fwd = (cam.matrix_world.to_quaternion() @ Vector((0,0,-1))).normalized()
print("cam pos", origin, "fwd", fwd)
hit, loc, nrm, idx, ob, mat = bpy.context.scene.ray_cast(dg, origin, fwd)
print("center ray hit:", hit, loc, ob.name if ob else None)
# cast several rays across view
for dx in (-0.3,0,0.3):
    for dy in (-0.2,0,0.2):
        d = cam.matrix_world.to_quaternion() @ Vector((dx,dy,-1))
        d.normalize()
        hit,loc,nrm,idx,ob,mat = scene.ray_cast(dg, origin, d)
        print(dx,dy,"->",hit, ob.name if ob else None, tuple(round(v,2) for v in loc) if hit else "")
