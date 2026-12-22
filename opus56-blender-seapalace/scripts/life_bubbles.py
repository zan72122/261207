"""life_bubbles.py — quiet columns of real air bubbles (true refraction, not sprites) rising
from the pearl-clam's margin and a few spots in the sand. Small bubbles are near-perfect
spheres; larger ones are flattened and wobble (reference/web/water/).

    from life_bubbles import build_bubbles; build_bubbles(collection, lod="final", frame=0)
CLI: scripts/bl.sh scripts/life_bubbles.py [--lod preview] [--tag r01] [--save]
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sealib as sl
from sealib import ok, material

RNG_SEED = 777
IOR_BUBBLE = 1 / 1.333          # air seen from inside water


def sphere_mesh(rings=7, sides=11, flat=0.0, wobble=0.0, seed=0):
    """unit sphere (degenerate-pole UV grid, cheap); flat squashes the vertical (rise) axis,
    wobble adds a frozen low-frequency radius perturbation (baked per mesh variant)."""
    th = np.linspace(1e-3, math.pi - 1e-3, rings)
    ph = np.linspace(0, 2 * math.pi, sides, endpoint=False)
    TH, PH = np.meshgrid(th, ph, indexing="ij")
    r = np.ones_like(TH)
    if wobble:
        p = np.stack([np.sin(TH) * np.cos(PH), np.sin(TH) * np.sin(PH), np.cos(TH)], -1) * 2.3
        r = r + wobble * sl.fbm(p, 2, seed=seed)
    x = r * np.sin(TH) * np.cos(PH)
    y = r * np.sin(TH) * np.sin(PH)
    z = r * np.cos(TH) * (1 - flat)
    V = np.stack([x, y, z], -1).reshape(-1, 3)
    F = sl.grid_faces(rings, sides, closed_v=True)
    return V, F


def bubble_material(name="bubble", rough=0.025, tint=(.95, .018, 95)):
    m, n = material(name)
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    noise = n("ShaderNodeTexNoise", Vector=geo, Scale=9.0, Detail=2.0)
    b = n.bump(noise.outputs[0], .05, .01)
    fr = n("ShaderNodeFresnel", IOR=1 / IOR_BUBBLE)
    glass = n("ShaderNodeBsdfRefraction", IOR=IOR_BUBBLE, Roughness=rough * .4, Color=ok(*tint, f"{name}.tint"), Normal=b)
    mirror = n("ShaderNodeBsdfGlossy", Roughness=rough * .6, Color=ok(.97, .012, 95), Normal=b)
    mx = n("ShaderNodeMixShader")
    n.link(fr.outputs[0], mx.inputs[0]); n.link(glass.outputs[0], mx.inputs[1]); n.link(mirror.outputs[0], mx.inputs[2])
    rim = n("ShaderNodeLayerWeight", Blend=.38)
    mirror2 = n("ShaderNodeBsdfGlossy", Roughness=.015, Color=ok(.99, .006, 95), Normal=b)
    mx2 = n("ShaderNodeMixShader")
    n.link(rim.outputs["Fresnel"], mx2.inputs[0]); n.link(mx.outputs[0], mx2.inputs[1]); n.link(mirror2.outputs[0], mx2.inputs[2])
    n.out(mx2.outputs[0])
    return m


def _mesh_variants(lod="final"):
    rings = 8 if lod == "final" else 5
    sides = 12 if lod == "final" else 7
    small = sl.mesh_from("bub_small", *sphere_mesh(rings, sides, flat=0.0, wobble=0.0), smooth=True)
    med = sl.mesh_from("bub_med", *sphere_mesh(rings, sides, flat=0.12, wobble=0.05, seed=3), smooth=True)
    big = sl.mesh_from("bub_big", *sphere_mesh(rings, sides, flat=0.22, wobble=0.09, seed=11), smooth=True)
    meshes = [small.data, med.data, big.data]
    for o in (small, med, big):
        bpy.data.objects.remove(o, do_unlink=True)
    return meshes


# ------------------------------------------------------------------ rising columns
SOURCES = [
    dict(xy=(2.65, 1.35), lift=.35, rate=9, spacing=.26, speed=.62, rmin=.003, rmax=.018, sway=.05),  # clam's open margin
    dict(xy=(1.05, 2.55), lift=.30, rate=7, spacing=.33, speed=.55, rmin=.004, rmax=.022, sway=.06),  # clam far margin
    dict(xy=(-3.4, -5.0), lift=0, rate=6, spacing=.40, speed=.48, rmin=.005, rmax=.030, sway=.08),    # sand vent, fg-left
    dict(xy=(5.2, -6.2), lift=0, rate=5, spacing=.45, speed=.50, rmin=.004, rmax=.025, sway=.07),     # sand vent, fg-right
    dict(xy=(-6.5, 14.5), lift=0, rate=6, spacing=.50, speed=.45, rmin=.005, rmax=.028, sway=.09),    # near the stair base
]
RISE_HEIGHT = 3.2


def build_bubbles(collection=None, lod="final", frame=0, seed=RNG_SEED):
    col = collection or sl.coll("life_bubbles")
    rng = np.random.default_rng(seed)
    meshes = _mesh_variants(lod)
    mat = bubble_material()
    for m in meshes:
        m.materials.append(mat)
    import env
    n_obj = 0
    for si, src in enumerate(SOURCES):
        gz = float(env.sand_height(*src["xy"])) + src.get("lift", 0.0)
        phase0 = rng.uniform(0, 10)
        for i in range(src["rate"]):
            ph = phase0 + i * src["spacing"] + rng.uniform(-.05, .05)
            h = (frame * .02 * src["speed"] + ph) % RISE_HEIGHT
            u = h / RISE_HEIGHT
            size = src["rmin"] + (src["rmax"] - src["rmin"]) * (rng.uniform(0, 1) ** 1.8)
            size *= (0.75 + 0.5 * u)                                          # bubbles expand a little on the way up
            k = 0 if size < .008 else (1 if size < .018 else 2)
            lat = src["sway"] * math.sin(u * 7.3 + ph * 2.0) * (0.3 + u)
            lon = src["sway"] * 0.6 * math.cos(u * 5.1 + ph * 1.3) * (0.3 + u)
            loc = (src["xy"][0] + lat, src["xy"][1] + lon, gz + 0.02 + h)
            o = bpy.data.objects.new(f"bub_{si}_{i}", meshes[k])
            col.objects.link(o)
            o.location = loc
            wobble_z = 1.0 + (0.10 * math.sin(u * 11 + ph * 3) if k else 0.0)   # small bubbles stay round
            o.scale = (size, size, size * wobble_z)
            o.rotation_euler = (0, 0, rng.uniform(0, 6.28))
            n_obj += 1
    print(f"[life_bubbles] {n_obj} bubbles over {len(SOURCES)} sources, lod={lod}", flush=True)
    return col


def main():
    a = sl.args()
    lod = a[a.index("--lod") + 1] if "--lod" in a else "final"
    tag = a[a.index("--tag") + 1] if "--tag" in a else "bub"
    frame = int(a[a.index("--frame") + 1]) if "--frame" in a else 0
    sl.reset()
    ec = sl.coll("env")
    import env
    env.build(ec)
    c = sl.coll("life_bubbles")
    build_bubbles(c, lod, frame)
    sl.setup_cycles(960, 540, 48)
    cam = sl.camera("cam_clam", (.9, -1.0, 1.1), (1.8, 1.9, 1.1), 50, fstop=2.8, focus=2.4)
    bpy.context.scene.camera = cam
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_bubbles_{tag}_clam.png"))
    if "--save" in a:
        sl.save_blend(sl.next_version("life_bubbles", ".blend", os.path.join(sl.SCENE, "assets")))


if __name__ == "__main__":
    main()
