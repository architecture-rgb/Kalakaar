import bpy, os, sys
OUT = os.path.dirname(os.path.abspath(__file__))
BLEND = os.path.join(OUT, "mithila_scene_v2_1.blend")
CAM = sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else "CamA"
FRAME = int(sys.argv[sys.argv.index("--")+2]) if len(sys.argv)>sys.argv.index("--")+2 else 50
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene
for idb in (scene.world.node_tree, scene.world):
    if idb.animation_data: idb.animation_data_clear()
for ob in bpy.data.objects:
    if ob.type == 'LIGHT':
        if ob.data.animation_data: ob.data.animation_data_clear()
        if ob.animation_data: ob.animation_data_clear()
        ob.data.energy = 400 if ob.data.type=='SUN' else 200
        ob.data.color = (1.0, 1.0, 1.0)
scene.camera = bpy.data.objects[CAM]
scene.frame_set(FRAME)
clay = bpy.data.materials.new("Clay")
clay.use_nodes = True
bsdf = clay.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.60, 0.54, 0.47, 1)
bsdf.inputs["Roughness"].default_value = 0.9
bg = scene.world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.42, 0.42, 0.42, 1)
bg.inputs["Strength"].default_value = 0.8
for o in bpy.data.objects:
    if o.type == 'MESH' and o.data.materials:
        for i in range(len(o.data.materials)):
            o.data.materials[i] = clay
scene.view_settings.exposure = -0.2
scene.render.filepath = os.path.join(OUT, "renders_v2_1", f"clay_{CAM}_f{FRAME}.png")
bpy.ops.render.render(write_still=True)
print("CLAY_DONE", CAM, FRAME)
