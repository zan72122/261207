"""which objects cover a pixel box?  bl.sh dev_whatis.py shot WxH x0,y0,x1,y1"""
import bpy, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl, scene, shots
a = sl.args(); name = a[0]; W, H = (int(v) for v in a[1].split("x")); x0, y0, x1, y1 = (float(v) for v in a[2].split(","))
shot = dict(shots.SHOTS[name]); sl.reset(); sl.setup_cycles(W, H, 1)
if "place_yaw" in shot:
    import princess_pose as pp
    pp.PLACE[:3, :3] = pp.rotz(shot["place_yaw"])
scene.build(["princess"], "preview", shot)
c = shots.camera(shot, name, None); bpy.context.scene.camera = c; bpy.context.view_layer.update()
Mi = np.array(c.matrix_world.inverted()); f = c.data.lens / 36
for o in bpy.data.objects:
    if o.type not in ("MESH", "CURVES"): continue
    n = len(o.data.vertices) if o.type == "MESH" else len(o.data.points)
    P = np.empty(n * 3, np.float32)
    (o.data.vertices.foreach_get("co", P) if o.type == "MESH" else o.data.attributes["position"].data.foreach_get("vector", P))
    Q = np.c_[P.reshape(-1, 3), np.ones(n)] @ (Mi @ np.array(o.matrix_world)).T
    z = -Q[:, 2]
    px = W * (.5 + f * Q[:, 0] / z - c.data.shift_x); py = H / 2 - W * (f * Q[:, 1] / z - c.data.shift_y)
    k = (px > x0) & (px < x1) & (py > y0) & (py < y1)
    if k.any(): print(f"[what] {o.name:28s} {k.sum():6d} pts  depth {z[k].min():.3f}..{z[k].max():.3f}")
if len(a) > 3:                                    # flat colour id render of the same region, 4x
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = W * 4, H * 4
    s.render.use_border = s.render.use_crop_to_border = True
    m = 30
    s.render.border_min_x, s.render.border_max_x = (x0 - m) / W, (x1 + m) / W
    s.render.border_min_y, s.render.border_max_y = 1 - (y1 + m) / H, 1 - (y0 - m) / H
    s.cycles.samples = 24
    cols = {"princess_hair_main": (.8, .1, .1), "princess_hair_baby": (.1, .1, .9), "princess_hair_wisp": (.1, .8, .1), "princess_hair_braid": (.8, .8, .1), "princess_skin": (.8, .5, .4)}
    for o in bpy.data.objects:
        if o.type not in ("MESH", "CURVES"): continue
        col = next((v for k, v in cols.items() if o.name.startswith(k)), (.5, .1, .6))
        mt = bpy.data.materials.new("id"); mt.use_nodes = True; mt.node_tree.nodes.clear()
        e = mt.node_tree.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*col, 1)
        mt.node_tree.links.new(e.outputs[0], mt.node_tree.nodes.new("ShaderNodeOutputMaterial").inputs[0])
        o.data.materials.clear(); o.data.materials.append(mt)
    c.data.dof.use_dof = False
    sl.render(os.path.join(sl.CACHE, "whatis.png"))
