"""grade.py — the finishing pass, as a compositor tree inside the .blend (scene-linear, before the AgX view transform):
soft bloom from lamps and pearl -> white balance -> contrast about mid-grey -> saturation -> gentle vignette.

    grade.setup(scene, **LOOKS["clam"])          used by scene.py
    scripts/bl.sh scripts/grade.py cache/exr/g1_clam.exr out.png key=value ...      quick look tests on a linear master
"""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

DEFAULT = dict(bloom=.35, bloom_size=.62, bloom_thr=2.2, contrast=1.30, pivot=.20, sat=1.22, gain=(1.03, 1.0, .985), exposure=0.0, vignette=.16)
LOOKS = {"wide": dict(), "clam": dict(), "face": dict(contrast=1.18, sat=1.12, bloom=.25)}


def _socket(node, name, value, kind=None):
    for i in node.inputs:
        if i.name == name and (kind is None or i.type == kind):
            i.default_value = value
            return
    raise KeyError(name)


def _tree(scene):
    t = bpy.data.node_groups.new("grade", "CompositorNodeTree")
    t.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    scene.compositing_node_group = t
    scene.render.use_compositing = True
    return t


def setup(scene, source=None, **kw):
    p = {**DEFAULT, **kw}
    t = _tree(scene)
    N, L = t.nodes.new, t.links.new
    if source:
        src = N("CompositorNodeImage")
        src.image = source
    else:
        src = N("CompositorNodeRLayers")
        src.scene = scene
    out = src.outputs["Image"]

    g = N("CompositorNodeGlare")
    _socket(g, "Type", "Bloom")
    _socket(g, "Quality", "High")
    _socket(g, "Threshold", p["bloom_thr"]); _socket(g, "Smoothness", .6)
    _socket(g, "Strength", p["bloom"]); _socket(g, "Size", p["bloom_size"]); _socket(g, "Saturation", 1.0)
    L(out, g.inputs["Image"]); out = g.outputs["Image"]

    e = N("CompositorNodeExposure")
    _socket(e, "Exposure", p["exposure"])
    L(out, e.inputs["Image"]); out = e.outputs["Image"]

    # (x * gain / pivot) ^ contrast * pivot : slope carries the pivot, power the contrast
    c = N("CompositorNodeColorBalance")
    _socket(c, "Type", "Offset/Power/Slope (ASC-CDL)")
    k = p["pivot"] ** (1 / p["contrast"] - 1)
    _socket(c, "Slope", (*[k * v for v in p["gain"]], 1), "RGBA")
    _socket(c, "Power", (p["contrast"],) * 3 + (1,), "RGBA")
    L(out, c.inputs["Image"]); out = c.outputs["Image"]

    h = N("CompositorNodeHueSat")
    _socket(h, "Saturation", p["sat"])
    L(out, h.inputs["Image"]); out = h.outputs["Image"]

    if p["vignette"] > 0:
        m, b, x = N("CompositorNodeEllipseMask"), N("CompositorNodeBlur"), N("ShaderNodeMix")
        _socket(m, "Size", (1.02, 1.02))
        r = scene.render.resolution_x
        _socket(b, "Size", (r * .22, r * .22))
        L(m.outputs[0], b.inputs["Image"])
        x.data_type, x.blend_type = "RGBA", "MULTIPLY"
        inv = N("ShaderNodeMath")
        inv.operation = "MULTIPLY_ADD"
        inv.inputs[1].default_value, inv.inputs[2].default_value = -p["vignette"], p["vignette"]
        L(b.outputs[0], inv.inputs[0])
        L(inv.outputs[0], x.inputs[0])
        L(out, x.inputs[6])
        x.inputs[7].default_value = (.10, .14, .26, 1)                             # edges sink into deep blue, never black
        out = x.outputs[2]
    o = N("NodeGroupOutput")
    L(out, o.inputs[0])
    return t


def main():
    import sealib as sl
    a = sl.args()
    src, dst = a[0], a[1]
    kw = {k: float(v) for k, v in (q.split("=") for q in a[2:] if "=" in q and not q.startswith("look"))}
    look = next((q[5:] for q in a[2:] if q.startswith("look=")), "AgX - Punchy")
    sl.reset()
    im = bpy.data.images.load(os.path.abspath(src))
    s = bpy.context.scene
    s.render.engine = "BLENDER_WORKBENCH"
    s.camera = sl.camera("c", (0, -5, 0), (0, 0, 0), 35)
    s.render.resolution_x, s.render.resolution_y = im.size
    s.view_settings.view_transform, s.view_settings.look = "AgX", look
    setup(s, im, **kw)
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = os.path.abspath(dst)
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
