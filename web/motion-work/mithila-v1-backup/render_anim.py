import bpy, os
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, "mithila_scene.blend"))
scene = bpy.context.scene
scene.render.filepath = os.path.join(OUT, "renders", "anim", "f_")
scene.render.use_file_extension = True
scene.frame_start = 1
scene.frame_end = 72
bpy.ops.render.render(animation=True)
print("ANIM_DONE")
