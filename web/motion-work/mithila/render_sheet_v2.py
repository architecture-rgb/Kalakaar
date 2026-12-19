import bpy, os
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, "mithila_scene_v2_1.blend"))
scene = bpy.context.scene
scene.camera = bpy.data.objects["Cam"]
os.makedirs(os.path.join(OUT, "renders_v2_1", "sheet"), exist_ok=True)
for f in [6, 14, 24, 34, 44, 54, 64, 72]:
    scene.frame_set(f)
    scene.render.filepath = os.path.join(OUT, "renders_v2_1", "sheet", f"f{f:02d}.png")
    bpy.ops.render.render(write_still=True)
    print("SHEET", f)
print("DONE")
