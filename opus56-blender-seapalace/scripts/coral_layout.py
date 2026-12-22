"""coral_layout.py — reef gardens: rock knolls packed with colonies that push against each other (benchmark: reference/benchmark_sea.jpg).

    build_reef(collection, lod)      every colony is an instance of the ~15 grown skeletons
"""
import bpy, math, os, sys
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
import env, coral

WARM = ["acro_yellow_a", "acro_yellow_b", "acro_brown_finger", "acro_peach", "acro_yellow_a", "cauliflower_pink"]
ROSE = ["cauliflower_pink", "acro_peach", "table_pink", "acro_lilac", "cauliflower_pink", "acro_yellow_b"]
COOL = ["acro_lilac", "cauliflower_aqua", "table_pink", "acro_lilac", "acro_yellow_b", "cauliflower_pink"]
TALL = ["tree_big", "fan_purple"]
RADIUS = {"acro_yellow_a": .33, "acro_yellow_b": .32, "acro_peach": .33, "acro_lilac": .32, "acro_brown_finger": .30, "cauliflower_pink": .215,
          "cauliflower_aqua": .215, "table_pink": .45, "tree_big": .38, "fan_purple": .34}

# x, y, foot radius, height, palette, biggest colony radius
MOUNDS = [(-4.15, -3.5, 1.25, .62, WARM, .42), (-5.9, -1.0, 1.70, 1.05, ROSE, .55), (-3.75, 1.0, .95, .34, COOL, .32),
          (1.95, -4.1, .72, .20, ROSE, .26), (3.35, -2.4, 1.25, .58, WARM, .42), (5.3, -.3, 1.75, 1.10, COOL, .55), (4.0, 2.6, 1.10, .45, ROSE, .36),
          (-6.4, 3.6, 1.80, .95, WARM, .60), (-3.3, 5.6, 1.15, .42, ROSE, .40), (6.6, 4.6, 1.90, 1.10, WARM, .62), (3.4, 6.6, 1.10, .40, COOL, .38),
          (-9.2, 6.8, 2.20, 1.35, COOL, .72), (9.8, 7.4, 2.30, 1.35, ROSE, .72), (-5.2, 9.2, 1.30, .50, WARM, .46), (5.4, 9.8, 1.30, .50, WARM, .46),
          (-12.6, 11.0, 2.4, 1.3, ROSE, .8), (13.0, 11.6, 2.4, 1.3, COOL, .8), (-8.6, 12.4, 1.6, .7, COOL, .6), (8.9, 12.8, 1.6, .7, ROSE, .6)]


def height(m, x, y):
    """knoll profile over the sand: flat-topped, lobed, with ridged crags"""
    cx, cy, R, H = m[:4]
    dx, dy = np.asarray(x, float) - cx, np.asarray(y, float) - cy
    a, r = np.arctan2(dy, dx), np.hypot(dx, dy)
    k = R * (1 + .16 * np.sin(2 * a + cx) + .10 * np.sin(3 * a + 2 * cy) + .06 * np.sin(5 * a + 1))
    t = np.clip(1 - (r / k) ** 2.1, 0, 1)
    p = np.stack([dx, dy, np.zeros_like(dx) + cx], -1)
    crag = 1 - 2 * np.abs(sl.fbm(p * 2.1 / max(R, .8) + 5, 4, seed=4) - .5)
    return -.08 + (H + .08) * t ** .62 * (.72 + .50 * (crag - .45)) + .02 * sl.fbm(p * 9, 3, seed=6) * (t > 0)


def rock(c, m, i, n=150):
    cx, cy, R, _ = m[:4]
    u = np.linspace(-1.22, 1.22, n) * R
    X, Y = np.meshgrid(cx + u, cy + u, indexing="ij")
    Z = height(m, X, Y) + env.sand_height(X, Y)
    return sl.mesh_from(f"reef_rock_{i}", np.stack([X, Y, Z], -1).reshape(-1, 3), sl.grid_faces(n, n), c, material=coral.get_mat("rock_angular"))


def ground(m, x, y):
    return float(max(height(m, np.array([x]), np.array([y]))[0], 0) + env.sand_height(np.array([x]), np.array([y]))[0])


def place(c, sp, m, x, y, rho, rng, lod, lean=.55):
    e = .06
    z = ground(m, x, y)
    n = Vector((ground(m, x - e, y) - ground(m, x + e, y), ground(m, x, y - e) - ground(m, x, y + e), 2 * e)).normalized()
    up = (Vector((0, 0, 1)) * (1 - lean) + n * lean).normalized()
    if sp in TALL:
        up = (Vector((0, 0, 1)) * .85 + n * .15).normalized()
    s = rho / RADIUS[sp]
    M = Matrix.Translation(Vector((x, y, z)) - up * .02 * s) @ up.to_track_quat("Z", "Y").to_matrix().to_4x4()
    turn = rng.uniform(-.5, .5) if sp == "fan_purple" else rng.uniform(0, 6.28)
    o = bpy.data.objects.new(f"reef_{sp}", coral.shared_mesh(sp, lod))
    o.matrix_world = M @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Diagonal((s * rng.uniform(.92, 1.08), s * rng.uniform(.92, 1.08), s * rng.uniform(.9, 1.1), 1))
    c.objects.link(o)


def pack(c, m, rng, lod):
    """largest colonies first, then ever smaller ones into the gaps; neighbours may overlap a little"""
    cx, cy, R, H, pal, big = m
    done, n = [], 0
    for rho, tries in ((big, 26), (big * .72, 60), (big * .5, 120), (big * .34, 160)):
        for _ in range(tries):
            a, r = rng.uniform(0, 6.283), R * 1.02 * math.sqrt(rng.uniform(0, 1))
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            q = rho * rng.uniform(.85, 1.15)
            if any(math.hypot(x - X, y - Y) < (q + Q) * .74 for X, Y, Q in done):
                continue
            sp = TALL[rng.integers(2)] if rho == big and n in (1, 4) and R > 1.2 else pal[rng.integers(len(pal))]
            place(c, sp, m, x, y, q, rng, lod)
            done.append((x, y, q))
            n += 1
    return n


def scatter(c, rng, lod, n=150):
    """shell pieces, pebbles and a few baby corals on the open sand, denser near the knolls"""
    for _ in range(n):
        m = MOUNDS[rng.integers(len(MOUNDS))]
        a, r = rng.uniform(0, 6.283), m[2] * (1.05 + abs(rng.normal(0, .35)))
        x, y = m[0] + r * math.cos(a), m[1] + r * math.sin(a)
        sp = rng.choice(["pebble_a", "pebble_b", "shell_frag_a", "shell_frag_b", "acro_peach", "cauliflower_pink"], p=[.27, .27, .19, .19, .04, .04])
        o = bpy.data.objects.new(f"reef_bit_{sp}", coral.shared_mesh(sp, lod))
        s = rng.uniform(.7, 1.9) if sp[:4] in ("pebb", "shel") else rng.uniform(.25, .4)
        o.location = (x, y, float(env.sand_height(np.array([x]), np.array([y]))[0]) - .006)
        o.rotation_euler, o.scale = (rng.uniform(-.2, .2), rng.uniform(-.2, .2), rng.uniform(0, 6.28)), (s, s, s)
        c.objects.link(o)


def build_reef(collection=None, lod="final", seed=11):
    c = collection or sl.coll("coral")
    rng = np.random.default_rng(seed)
    total = 0
    for i, m in enumerate(MOUNDS):
        rock(c, m, i)
        total += pack(c, m, rng, lod)
    scatter(c, rng, lod)
    print(f"[reef] {len(MOUNDS)} knolls, {total} colonies", flush=True)
    return c
