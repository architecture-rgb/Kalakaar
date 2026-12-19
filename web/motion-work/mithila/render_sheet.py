import bpy, os
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, "mithila_scene_v2.blend"))
scene = bpy.context.scene
frames = [6, 14, 24, 34, 44, 54, 64, 72]
for f in frames:
    scene.frame_set(f)
    scene.render.filepath = os.path.join(OUT, "renders_v2", "sheet", f"f{f:02d}.png")
    os.makedirs(os.path.join(OUT, "renders_v2", "sheet"), exist_ok=True)
    bpy.ops.render.render(write_still=True)
    print("SHEET", f)
print("SHEET_DONE")
