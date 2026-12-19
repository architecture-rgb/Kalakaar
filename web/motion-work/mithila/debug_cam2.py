import bpy
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath="mithila_scene_v2_1.blend")
scene = bpy.context.scene
cam = bpy.data.objects["CamA"]
for f in (50, 72):
    scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    p = cam.matrix_world.translation.copy()
    inside = []
    for ob in bpy.data.objects:
        if ob.type != 'MESH': continue
        # evaluated mesh bounds via bound_box in world space
        for corner in ob.bound_box:
            pass
        # use closest point on mesh distance
        try:
            loc, nrm, idx = ob.closest_point_on_mesh(p)
            if loc is not None and (loc - p).length < 0.01:
                inside.append(ob.name)
        except Exception:
            pass
    print("frame", f, "pos", tuple(round(v,2) for v in p), "inside-ish:", inside[:10])
    # also print camera matrix
    print("cam matrix_world:\n", cam.matrix_world)
