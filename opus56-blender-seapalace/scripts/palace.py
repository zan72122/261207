"""palace.py — the pearl-and-coral palace.   build(collection, lod="final")

Massing (metres, palace frame: +Y away from the visitor, origin at the gate threshold on the sand):
rotunda with the great scallop pediment in the middle, two spire towers beside it, curved arcades reaching forward,
slender end towers of unequal height, a taller cluster behind; a scallop-fan stair spills to the courtyard.
"""
import bpy, math, os, sys
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
import palace_geo as pg, palace_materials as pm, clam_shell as cs

ORIGIN = (0.35, 18.6, 0.0)
TERRACE = 1.55
WALLS = {"ivory": ((.90, .040, 72), (.55, .080, 40), (.86, .060, 30)), "blush": ((.86, .065, 25), (.52, .095, 10), (.90, .045, 60)),
         "lilac": ((.84, .055, 315), (.50, .085, 305), (.88, .045, 350)), "aqua": ((.87, .045, 190), (.52, .070, 220), (.90, .040, 90))}
ROOFS = {"coral": ((.74, .145, 28), (.48, .130, 15)), "rose": ((.76, .125, 2), (.50, .125, 350)), "wisteria": ((.70, .110, 305), (.45, .115, 295)),
         "teal": ((.76, .095, 195), (.46, .085, 215)), "honey": ((.84, .110, 80), (.60, .115, 58))}

# x, y, base z, radius, shaft height, spire height, roof kind, wall, roof
TOWERS = [(-3.9, 1.0, 1.4, 1.02, 6.2, 4.3, "spire", "blush", "coral"), (4.1, 1.2, 1.4, 1.10, 5.2, 4.8, "spire", "ivory", "rose"),
          (-7.6, .2, 1.2, .92, 4.0, 2.0, "dome", "ivory", "teal"), (7.9, .3, 1.2, .90, 4.6, 3.4, "spire", "lilac", "wisteria"),
          (-11.3, -2.2, .2, .86, 5.6, 3.5, "spire", "lilac", "wisteria"), (11.6, -2.0, .2, .95, 4.4, 2.1, "dome", "blush", "honey"),
          (-2.2, 5.2, 1.4, .95, 9.4, 4.0, "spire", "aqua", "teal"), (2.9, 5.8, 1.4, .80, 8.2, 3.8, "spire", "lilac", "coral"),
          (-6.0, 5.0, 1.4, .85, 7.0, 3.2, "spire", "ivory", "honey"), (6.4, 5.4, 1.4, 1.0, 6.7, 2.4, "dome", "aqua", "rose"),
          (-14.6, 1.5, .1, .70, 4.0, 2.7, "spire", "blush", "rose"), (15.2, 1.8, .1, .74, 5.2, 3.0, "spire", "ivory", "teal")]


class Kit:
    """shared meshes and materials; every placed part is a light instance"""

    def __init__(self, c, lod):
        self.c, self.k, self.lod = c, (1 if lod == "final" else .6), lod
        self.wall = {k: pm.nacre(k, *v) for k, v in WALLS.items()}
        self.roof = {k: pm.roof(k, *v) for k, v in ROOFS.items()}
        self.gold, self.win = pm.gold(), pm.window()
        self.meshes, self.n = {}, 0
        import princess_jewel as pj
        self.pearl_mat = pj.pearl_small_material()
        self.root = Matrix.Translation(ORIGIN)

    def add(self, name, vf, mat, at=(0, 0, 0), attrs=None, rot=0.0):
        V, F = vf[:2]
        attrs = attrs or (vf[2] if len(vf) > 2 else None)
        o = sl.mesh_from(f"palace_{name}_{self.n}", V, F, self.c, attrs=attrs, material=mat)
        self.n += 1
        o.matrix_world = self.root @ Matrix.Translation(at) @ Matrix.Rotation(rot, 4, "Z")
        return o

    def pearl(self, p, r):
        if "pearl" not in self.meshes:
            import clam
            self.meshes["pearl"] = clam.sphere(self.pearl_mat, "palace_pearl", 40, 20)
        o = bpy.data.objects.new(f"palace_pearl_{self.n}", self.meshes["pearl"])
        self.n += 1
        o.matrix_world = self.root @ Matrix.Translation(p) @ Matrix.Scale(r, 4)
        self.c.objects.link(o)

    def pearls(self, R, z, r, at, n=None):
        n = n or int(pg.TAU * R / (r * 2.25))
        for a in np.linspace(0, pg.TAU, n, endpoint=False):
            self.pearl((at[0] + R * math.cos(a), at[1] + R * math.sin(a), z), r)

    def opening(self, at, R, az, z, w, h, mat, bar=None, y=0.0):
        """framed, lamplit pointed window on a cylinder of radius R (None = flat wall) facing bearing az (0 = visitor)"""
        bar = bar or max(.05, w * .13)
        p = (at[0], at[1], at[2] + z)
        self.add("frame", pg.arch_frame(w + bar, h + bar * .6, bar, R + y if R else None, bar * .9), mat, p, rot=az)
        self.add("pane", pg.arch_panel(w, h, .012 + y, R), self.win, p, rot=az)


def tower(k, spec, rng):
    x, y, z, R, H, S, kind, wall, roof = spec
    at, m = (x, y, z), k.wall[wall]
    k.add("shaft", pg.shaft(R, H, belts=(.36, .70), nphi=int(150 * k.k), nz=int(380 * k.k)), m, at)
    Rt = R * 1.20
    k.add("cornice", pg.ring(Rt, .10 * R + .03, .16 * R, scallop=18), m, (x, y, z + H))
    k.pearls(Rt + .05, z + H + .16 * R + .04, .050 + .018 * R, (x, y))
    dh = .62 * R + .35
    k.add("drum", pg.shaft(R * .80, dh, flutes=0, belts=(), nz=60), m, (x, y, z + H))
    for a in np.radians((-50, 0, 50)):
        k.opening((x, y, z + H), R * .76, a, .14, .30 * R, dh * .66, m, bar=.05)
    top = z + H + dh
    k.add("eave", pg.ring(R * .98, .06, .14 * R, scallop=14), k.roof[roof], (x, y, top))
    if kind == "spire":
        k.add("spire", pg.spire(R * 1.02, S, whorls=8 + int(rng.integers(0, 3)), nphi=int(170 * k.k), nz=int(480 * k.k)), k.roof[roof], (x, y, top), rot=rng.uniform(0, 6))
    else:
        k.add("dome", pg.dome(R * 1.02, S, flutes=12, nphi=int(400 * k.k), nz=int(260 * k.k)), k.roof[roof], (x, y, top))
    k.add("finial", pg.lathe(np.array([-.25, 0, .10, .16, .30]), np.array([.05, .045, .10, .035, .02]) * (.7 + .4 * R), 24), k.gold, (x, y, top + S))
    k.pearl((x, y, top + S + .36), .10 + .05 * R)
    r_at = lambda t: R * (1 - .14 * t) * .985
    for t, az, s in ((.16, 0, 1.15), (.50, -.42, .95), (.50, .42, .95), (.80, 0, .9)):
        k.opening(at, r_at(t + .06), az, t * H, .40 * R * s, min(1.05 * R * s, H * .17), m)


def rotunda(k):
    """drum with nested gate, scallop pediment, gallery of windows and the big melon dome"""
    at, R, H = (0, 2.6, TERRACE - .1), 3.35, 5.0
    m = k.wall["ivory"]
    k.add("drum_main", pg.shaft(R, H, flutes=28, belts=(.62,), nphi=int(420 * k.k), nz=int(300 * k.k)), m, at)
    k.add("cornice_main", pg.ring(R * 1.18, .20, .34, 360, 34), k.wall["blush"], (0, 2.6, at[2] + H))
    k.pearls(R * 1.18 + .16, at[2] + H + .33, .125, (0, 2.6))
    k.add("tambour", pg.shaft(R * .86, 1.55, flutes=0, belts=(), nphi=200, nz=80), k.wall["blush"], (0, 2.6, at[2] + H))
    for a in np.radians(np.arange(-84, 85, 21)):
        k.opening((0, 2.6, at[2] + H), R * .83, a, .30, .58, 1.02, m, bar=.10)
    top = at[2] + H + 1.55
    k.add("eave_main", pg.ring(R * .98, .13, .26, 300, 30), k.gold, (0, 2.6, top))
    k.add("dome_main", pg.dome(R * .93, 4.5, flutes=18, nphi=int(760 * k.k), nz=int(460 * k.k)), k.roof["coral"], (0, 2.6, top))
    k.add("finial_main", pg.lathe(np.array([-.4, 0, .16, .30, .52, .60, .95]), np.array([.10, .09, .26, .10, .17, .06, .03]), 40), k.gold, (0, 2.6, top + 4.5))
    k.pearl((0, 2.6, top + 5.55), .30)
    for s in (-1, 1):
        for a, z, w, h in ((58, 1.0, .72, 1.75), (58, 3.35, .55, 1.0), (88, 2.0, .6, 1.5)):
            k.opening(at, R * .955, math.radians(s * a), z, w, h, m, bar=.13)
    gate(k, m)


def gate(k, m):
    """three receding pointed orders, pearl-studded, under a fluted scallop"""
    y = -1.05
    for i, (w, h, dy, mat) in enumerate([(3.05, 4.15, -.50, k.wall["blush"]), (2.60, 3.80, -.30, m), (2.18, 3.46, -.10, k.wall["lilac"])]):
        k.add("order", pg.arch_frame(w, h, .30 - .03 * i, None, .46), mat, (0, y - dy * -1, TERRACE - .05))
    k.add("gate_pane", pg.arch_panel(2.0, 3.36, 0, None, 61), pm.window("palace_gate", 5.0), (0, y - .02, TERRACE - .05))
    c = pg.arch(2.84, 3.98)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
    for u in np.arange(0, d[-1], .20):
        k.pearl((np.interp(u, d, c[:, 0]), y - .60, TERRACE - .05 + np.interp(u, d, c[:, 1])), .062)
    # porch side piers
    for s in (-1, 1):
        k.add("pier", pg.shaft(.30, 3.5, flutes=10, belts=(.12, .9), nphi=80, nz=160), m, (s * 1.86, y - .45, TERRACE - .1))
        k.pearl((s * 1.86, y - .45, TERRACE + 3.66), .27)
    # great scallop pediment
    V, F, A = cs.valve(R=2.5, depth=.62, flute=.10, thick=.07, nt=int(560 * k.k) | 1, ns=int(180 * k.k))
    a = math.radians(90 - 14)
    V = np.stack([V[:, 0], V[:, 1] * math.cos(a) - V[:, 2] * math.sin(a) * -1, V[:, 1] * math.sin(a) - V[:, 2] * math.cos(a) * -1], -1)
    import clam_materials as cm
    k.add("pediment", (V, F), bpy.data.materials.get("clam_shell") or cm.shell(), (0, y - .95, TERRACE + 3.95), attrs=A)
    k.pearl((0, y - 1.35, TERRACE + 4.30), .42)


def curve(p0, p1, bulge, n=80):
    p0, p1 = np.array(p0, float), np.array(p1, float)
    t = np.linspace(0, 1, n)[:, None]
    q = np.array([-(p1 - p0)[1], (p1 - p0)[0]]) / np.linalg.norm(p1 - p0)
    return p0 + (p1 - p0) * t + q * bulge * 4 * t * (1 - t)


def wing(k, p0, p1, bulge, z, H, wall, bay=1.55):
    m = k.wall[wall]
    path = curve(p0, p1, bulge)
    V, F, piers, (x, nr, u, bw) = pg.arcade(path, H, bay, H * .42, .75)
    k.add("arcade", (V, F), m, (0, 0, z))
    # lamplit back wall seen through the arches
    b = x - nr * .95
    S = np.linspace(0, 1, 24)
    W = np.concatenate([np.repeat(b, 24, 0), (np.tile(S, len(b)) * H * .95)[:, None]], 1)
    f = ((u / bw) % 1.0) * 2 - 1
    k.add("lamplit", (W, sl.grid_faces(len(b), 24)), k.win, (0, 0, z), attrs=dict(px=np.repeat(f, 24), pz=np.tile(S * 1.05, len(b))))
    # coping, balustrade pearls, colonnettes
    P = np.column_stack([x, np.full(len(x), H + .02)])
    V2, F2 = sl.tube(P[::4], .16, 12)
    k.add("coping", (V2, F2), m, (0, 0, z))
    d = u[-1]
    for q in np.arange(.12, d, .30):
        k.pearl((np.interp(q, u, x[:, 0]), np.interp(q, u, x[:, 1]), z + H + .24), .085)
    for (px, py, nx, ny) in piers:
        k.add("colonnette", pg.shaft(.16, H * .98, flutes=8, belts=(.42,), nphi=48, nz=140), m, (px + nx * .42, py + ny * .42, z))
        k.pearl((px + nx * .42, py + ny * .42, z + H + .30), .17)


def terrace(k):
    m = k.wall["ivory"]
    for i, (rx, ry, h) in enumerate([(13.4, 6.8, .45), (10.4, 5.6, .95), (6.2, 4.6, TERRACE)]):
        V, F, A = pg.lathe(np.array([-.6, h - .16, h - .05, h, h, h]), np.array([1.0, 1.0, 1.022, 1.012, .99, 0.0]), 720, lambda P, T: .012 * np.abs(np.cos(P * 36)) ** .6 * (T < .7))
        k.add("terrace", (V * np.array([rx, ry, 1]), F), m, (0, 3.0, 0), attrs=A)
    V, F = pg.fan_steps(13, 6.6, 2.7, TERRACE)
    k.add("stair", (V, F), k.wall["ivory"], (0, -.6, 0))
    import clam
    for s in (-1, 1):                                                          # spiral newels at the foot of the stair
        for (x, y, r, h) in ((4.6, -5.5, .42, 1.7), (3.4, -2.6, .34, 1.35)):
            k.add("newel", pg.shaft(r, .75, flutes=10, belts=(), nphi=90, nz=100), m, (s * x, y, .0))
            k.add("newel_spire", pg.spire(r * 1.1, h, 6, nphi=110, nz=260), k.roof["coral" if r > .4 else "honey"], (s * x, y, .75))


def garlands(k):
    """strings of pearls swinging between tower balconies"""
    top = lambda t: (t[0], t[1] - t[3] * 1.35, t[2] + t[4] + .05)
    for a, b, sag in ((0, 2, 1.5), (1, 3, 1.3), (2, 4, 1.4), (3, 5, 1.5)):
        p, q = np.array(top(TOWERS[a])), np.array(top(TOWERS[b]))
        L = np.linalg.norm(q - p)
        n = int(L * 1.12 / .21)
        for i, t in enumerate(np.linspace(0, 1, n)):
            v = p + (q - p) * t - np.array([0, 0, 4 * sag * t * (1 - t)])
            k.pearl(tuple(v), .070 + .055 * math.sin(math.pi * t) ** 2)


def growth(k):
    """living coral claiming ledges and corners — the 'coral' half of the palace"""
    import coral
    rng = np.random.default_rng(4)
    spots = [(-5.6, -2.9, .4, "tree_big", 3.4), (5.9, -2.7, .4, "tree_big", 3.0), (-8.9, -3.2, .3, "fan_purple", 4.2), (9.4, -3.0, .3, "fan_purple", 3.8),
             (-6.9, -3.6, .2, "cauliflower_pink", 4.2), (7.4, -3.7, .2, "acro_peach", 3.6), (-4.4, -4.1, .1, "acro_yellow_a", 2.6), (4.9, -4.2, .1, "cauliflower_pink", 3.4),
             (-12.9, -3.6, .1, "acro_peach", 4.0), (13.2, -3.4, .1, "acro_lilac", 4.0), (-10.1, -4.0, .1, "acro_yellow_b", 3.2), (10.6, -4.2, .1, "acro_yellow_a", 3.0),
             (-2.8, -.5, TERRACE, "cauliflower_pink", 1.7), (2.9, -.5, TERRACE, "acro_peach", 1.6), (-15.6, -1.0, .0, "fan_purple", 4.6), (16.2, -.8, .0, "tree_big", 3.6)]
    for x, y, z, sp, s in spots:
        me = coral.shared_mesh(sp, "preview")
        o = bpy.data.objects.new(f"palace_{sp}", me)
        o.matrix_world = k.root @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rng.uniform(-.6, .6), 4, "Z") @ Matrix.Scale(s, 4)
        k.c.objects.link(o)


def lamps(k):
    """a little real warm light spilling out of the gate and the wings"""
    from sealib import ok
    for name, p, e, r in (("gate", (0, -2.2, 3.2), 260, .7), ("wing_l", (-6.8, -2.0, 2.4), 90, .5), ("wing_r", (7.0, -2.0, 2.4), 90, .5)):
        o = sl.light(f"palace_lamp_{name}", "POINT", Vector(ORIGIN) + Vector(p), None, e, ok(.88, .115, 68, "宮殿・灯り"), r)
        o.visible_camera = False


def build(collection=None, lod="final", **_):
    c = collection or sl.coll("palace")
    k = Kit(c, lod)
    rng = np.random.default_rng(12)
    terrace(k)
    rotunda(k)
    for t in TOWERS:
        tower(k, t, rng)
    wing(k, (-3.4, .6), (-7.2, -.2), .25, 1.15, 2.7, "blush")
    wing(k, (7.4, -.1), (3.6, .8), .25, 1.15, 2.7, "ivory")
    wing(k, (-8.2, -.2), (-11.0, -2.4), -.45, .35, 2.3, "ivory", 1.35)
    wing(k, (11.3, -2.2), (8.5, -.1), -.45, .35, 2.3, "blush", 1.35)
    garlands(k)
    growth(k)
    lamps(k)
    return c
