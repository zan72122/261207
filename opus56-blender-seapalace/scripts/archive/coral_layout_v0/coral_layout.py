"""coral_layout — scatters the coral/rock/filler species into the reef around the courtyard.

    from coral_layout import build_reef; build_reef(collection, lod="final")
CLI:  scripts/bl.sh scripts/coral_layout.py [--lod preview] [--tag r01] [--save]
All placements are objects that *share* mesh data with a single hidden "master" per species
(built once via coral.make, then unlinked) — so the unique polygon budget is exactly coral.py's,
no matter how many instances are scattered. Masters are built once per call and freed at the end.
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sealib as sl
import coral
import env

RNG_SEED = 7

# ------------------------------------------------------------------ keep-clear zones (world xy, metres)
CLAM_C, CLAM_R = (1.75, 1.75), 1.9                      # pearl/clam pedestal (SPEC)
PRINCESS_C, PRINCESS_R = (-0.30, 2.25), 1.2              # princess stand point (統括 2026-12-22 09:55 revision)
CORRIDOR = dict(x=(-1.5, 3.0), y=(-3.4, 1.5))            # mid-shot (clam) camera sightline — keep clear
STAIR_CLEAR = dict(x=(-4.0, 4.0), y=(12.0, 20.0))        # grand-staircase approach — keep clear
PATH = dict(x=(-2.0, 3.5), y=(-12.0, 12.0))              # central courtyard path — thinned, not hard-empty


def _in_rect(x, y, rect, pad=0.0):
    return rect["x"][0] - pad < x < rect["x"][1] + pad and rect["y"][0] - pad < y < rect["y"][1] + pad


def blocked(x, y, pad=0.0):
    if math.hypot(x - CLAM_C[0], y - CLAM_C[1]) < CLAM_R + pad:
        return True
    if math.hypot(x - PRINCESS_C[0], y - PRINCESS_C[1]) < PRINCESS_R + pad:
        return True
    return _in_rect(x, y, CORRIDOR, pad) or _in_rect(x, y, STAIR_CLEAR, pad)


# ------------------------------------------------------------------ species groups
HERO = ["acro_yellow_a", "acro_yellow_b", "acro_brown_finger", "cauliflower_pink", "table_pink", "leaf_common", "tree_big"]
FILLER = ["fan_purple", "brain_green", "soft_pink", "soft_cream", "sponge_barrel", "sponge_tube"]
ROCKS = ["rock_angular", "rock_round", "rock_slab"]
DEBRIS = ["shell_frag_a", "shell_frag_b", "pebble_a", "pebble_b"]

# cluster regions: name -> (xr, yr, n_mounds, members_per_mound, hero_weight, scale_range)
CLUSTERS = {
    "fg_left": ((-9.0, -2.6), (-10.0, -2.2), 5, (3, 5), .75, (.80, 1.35)),
    "fg_right": ((3.6, 9.5), (-10.0, -2.2), 4, (3, 5), .70, (.75, 1.25)),
    "path_left": ((-10.5, -2.6), (-2.0, 10.5), 6, (2, 4), .55, (.55, 1.00)),
    "path_right": ((3.6, 11.0), (-2.0, 10.5), 6, (2, 4), .55, (.55, 1.00)),
    "base_left": ((-17.0, -4.6), (11.0, 20.5), 6, (2, 4), .35, (.45, .90)),
    "base_right": ((4.6, 17.0), (11.0, 20.5), 6, (2, 4), .35, (.45, .90)),
}
SCATTER_N = 55          # sparse far background fill (small, cheap, low density)
SCATTER_BOX = ((-17.0, 17.0), (-11.5, 23.5))


def _mesh_cache(lod):
    """build each species' mesh once (coral.make), detach the object/collection, keep the mesh datablock."""
    meshes = {}
    for name in coral.ALL:
        c, o = coral.make(name, None, lod)
        meshes[name] = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(c)
    return meshes


def instance(mesh, name, loc, rot_z=0.0, scale=1.0, tilt=(0.0, 0.0), collection=None):
    o = bpy.data.objects.new(name, mesh)
    o.location = loc
    o.rotation_euler = (tilt[0], tilt[1], rot_z)
    o.scale = (scale * (1 + np.random.uniform(-.08, .08)), scale * (1 + np.random.uniform(-.08, .08)), scale * (1 + np.random.uniform(-.1, .06)))
    (collection or bpy.context.scene.collection).objects.link(o)
    return o


def _poisson_points(xr, yr, n, rng, min_d, avoid_pad=0.35, tries=60):
    """blue-noise-ish rejection sampling inside a rect, skipping keep-clear zones."""
    pts = []
    for _ in range(n * tries):
        if len(pts) >= n:
            break
        x = rng.uniform(*xr); y = rng.uniform(*yr)
        if blocked(x, y, avoid_pad):
            continue
        if any(math.hypot(x - px, y - py) < min_d for px, py in pts):
            continue
        pts.append((x, y))
    return pts


def _mound(meshes, col, cx, cy, n_members, hero_w, scale_r, rng, idx):
    """a rock seat with 1-4 different coral species crowding it, some perched, some beside it on sand."""
    gz = float(env.sand_height(cx, cy))
    rk = rng.choice(ROCKS)
    rock_scale = rng.uniform(.75, 1.5) * scale_r[1]
    rock_h = 0.11 * rock_scale        # rocks are built ~0.1-0.2m tall at scale 1
    instance(meshes[rk], f"rock_{idx}", (cx, cy, gz - 0.03 * rock_scale), rng.uniform(0, 6.28), rock_scale,
              (rng.uniform(-.08, .08), rng.uniform(-.08, .08)), col)
    n_sp = rng.integers(1, min(3, n_members) + 1)
    pool = HERO if rng.random() < hero_w else FILLER
    others = FILLER if pool is HERO else HERO
    species = list(rng.choice(pool, size=min(n_sp, len(pool)), replace=False))
    if n_sp > len(species) and rng.random() < .6:
        species.append(rng.choice(others))
    for k in range(n_members):
        sp = species[k % len(species)]
        perched = rng.random() < .45
        ang = rng.uniform(0, 6.28); rr = rng.uniform(.03, .22 if perched else .55) * rock_scale * 2.0
        x, y = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr
        z = gz + (rock_h * rng.uniform(.2, .8) if perched else -0.02 * rng.uniform(.5, 1.5))
        sc = rng.uniform(*scale_r)
        instance(meshes[sp], f"{sp}_{idx}_{k}", (x, y, z), rng.uniform(0, 6.28), sc,
                  (rng.uniform(-.07, .07), rng.uniform(-.07, .07)), col)
    for k in range(rng.integers(0, 3)):
        db = rng.choice(DEBRIS)
        ang = rng.uniform(0, 6.28); rr = rng.uniform(.25, .9) * rock_scale * 2.2
        x, y = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr
        z = float(env.sand_height(x, y)) - 0.01
        instance(meshes[db], f"{db}_{idx}_{k}", (x, y, z), rng.uniform(0, 6.28), rng.uniform(.6, 1.4), (0, 0), col)


def _scatter_fill(meshes, col, rng):
    """very sparse, small, distant filler so the reef doesn't look like a few islands in empty sand."""
    xr, yr = SCATTER_BOX
    pts = _poisson_points(xr, yr, SCATTER_N, rng, min_d=1.1, avoid_pad=.6)
    pool = ROCKS + FILLER + DEBRIS + DEBRIS
    for i, (x, y) in enumerate(pts):
        if _in_rect(x, y, PATH) and rng.random() < .7:
            continue   # keep the courtyard path itself mostly clear, not perfectly empty
        sp = rng.choice(pool)
        z = float(env.sand_height(x, y)) - 0.01
        instance(meshes[sp], f"scatter_{sp}_{i}", (x, y, z), rng.uniform(0, 6.28), rng.uniform(.3, .65), (0, 0), col)


def build_reef(collection=None, lod="final", seed=RNG_SEED):
    col = collection or sl.coll("coral")
    rng = np.random.default_rng(seed)
    meshes = _mesh_cache(lod)
    idx = 0
    for cname, (xr, yr, n_mounds, (mlo, mhi), hero_w, scale_r) in CLUSTERS.items():
        pts = _poisson_points(xr, yr, n_mounds, rng, min_d=1.6)
        for (cx, cy) in pts:
            _mound(meshes, col, cx, cy, int(rng.integers(mlo, mhi + 1)), hero_w, scale_r, rng, idx)
            idx += 1
    _scatter_fill(meshes, col, rng)
    print(f"[coral_layout] {idx} mounds, {len(col.objects)} objects, lod={lod}", flush=True)
    return col


def main():
    a = sl.args()
    lod = a[a.index("--lod") + 1] if "--lod" in a else "final"
    tag = a[a.index("--tag") + 1] if "--tag" in a else "layout"
    sl.reset()
    c = sl.coll("env"); env.build(c)
    rc = sl.coll("coral")
    build_reef(rc, lod)
    sl.setup_cycles(960, 540, 48, exposure=0)
    cam = sl.camera("cam_wide", (-2.0, -9.6, 1.35), (.9, 10, 4.3), 23)
    bpy.context.scene.camera = cam
    sl.render(os.path.join(sl.RENDERS, "dev", f"coral_layout_{tag}_wide.png"))
    if "--save" in a:
        sl.save_blend(sl.next_version("coral_layout", ".blend", os.path.join(sl.SCENE, "assets")))


if __name__ == "__main__":
    main()
