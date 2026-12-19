import bpy, os
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, "mithila_scene_v2.blend"))
scene = bpy.context.scene
# strip light/world animation so clay is neutral
for idb in (scene.world.node_tree, scene.world):
    if idb.animation_data: idb.animation_data_clear()
for ob in bpy.data.objects:
    if ob.type == 'LIGHT':
        if ob.data.animation_data: ob.data.animation_data_clear()
        if ob.animation_data: ob.animation_data_clear()
        ob.data.energy = 150
        ob.data.color = (1.0, 1.0, 1.0)
scene.frame_set(72)
clay = bpy.data.materials.new("Clay")
clay.use_nodes = True
bsdf = clay.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.60, 0.54, 0.47, 1)
bsdf.inputs["Roughness"].default_value = 0.9
bg = scene.world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.30, 0.30, 0.30, 1)
bg.inputs["Strength"].default_value = 0.5
for o in bpy.data.objects:
    if o.type == 'MESH' and o.data.materials:
        for i in range(len(o.data.materials)):
            o.data.materials[i] = clay
scene.view_settings.exposure = -1.8
scene.render.filepath = os.path.join(OUT, "renders_v2", "preview_clay.png")
bpy.ops.render.render(write_still=True)
print("CLAY_DONE")
