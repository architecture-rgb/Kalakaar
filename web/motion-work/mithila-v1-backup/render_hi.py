import bpy, os
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, "mithila_scene.blend"))
scene = bpy.context.scene
scene.render.resolution_x = 1600
scene.render.resolution_y = 1000
scene.frame_set(72)
scene.render.filepath = os.path.join(OUT, "renders", "hero_final_1600.png")
bpy.ops.render.render(write_still=True)
scene.frame_set(30)
scene.render.filepath = os.path.join(OUT, "renders", "hero_mid_1600.png")
bpy.ops.render.render(write_still=True)
print("HI_DONE")
