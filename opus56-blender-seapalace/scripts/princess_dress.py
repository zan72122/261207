"""princess_dress.py — the gown: shell-pleated bodice, scallop-petal overskirt, two floating silk skirts, sash ribbons.

    build(collection, lod="final", frame=1)
Bodice: a radial field measured on the resting torso (cloth bridges the hollows), then carried by the body pose.
Skirts: closed-form ruffles (free edge longer than the root) so folds stay clean at any resolution and loop in time.
"""
import bpy, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
from sealib import ok, material
import princess_pose as pp

AX = np.array([0.0, -.045])                                     # torso axis in plan (rest)
WAIST_Z = 1.035
LOOP = 24 * 8


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def to_world(p_local):
    P = np.asarray(pp.PLACE, float)
    return p_local @ P[:3, :3].T + P[:3, 3]


def pose_world(p_rest):
    return to_world(pp.pose_points(np.asarray(p_rest, float).reshape(-1, 3), torso_only=True)).reshape(np.shape(p_rest))


# ------------------------------------------------------------------ bodice
def neckline(ph):
    """top edge height (rest z) over bearing ph, 0 = front.  Sweetheart in front, dipping softly at the back"""
    a = np.abs((ph + np.pi) % (2 * np.pi) - np.pi)
    peak = np.exp(-((a - .52) / .30) ** 2)
    return 1.196 + .026 * peak + .010 * np.exp(-(a / .16) ** 2) * 0 - .040 * ss(1.7, 2.8, a)


def torso_field(nph=180, z0=.90, z1=1.30, nz=60):
    """max radius of the torso over (bearing, height), closed over hollows and smoothed like stretched cloth"""
    from scipy.ndimage import gaussian_filter, maximum_filter
    co = np.load(f"{sl.CACHE}/body_L2.npz")["co"]
    m = (co[:, 2] > z0 - .02) & (co[:, 2] < z1 + .02) & (np.abs(co[:, 0]) < np.where(co[:, 2] > 1.05, .143, .17))
    q = co[m]
    d = q[:, :2] - AX
    ph, r = np.arctan2(d[:, 0], -d[:, 1]), np.hypot(d[:, 0], d[:, 1])
    f = np.zeros((nph, nz))
    i = ((ph + np.pi) / (2 * np.pi) * nph).astype(int) % nph
    j = np.clip(((q[:, 2] - z0) / (z1 - z0) * nz), 0, nz - 1).astype(int)
    np.maximum.at(f, (i, j), r)
    f = maximum_filter(f, size=(7, 3), mode=("wrap", "nearest"))
    g = gaussian_filter(f, (5.5, 3.2), mode=("wrap", "nearest"))
    return np.maximum(g, gaussian_filter(f, (2, 1.2), mode=("wrap", "nearest")) - .0015), z0, z1


def bodice_points(ph, z, off, field):
    from scipy.ndimage import map_coordinates
    f, z0, z1 = field
    u = (ph + np.pi) / (2 * np.pi) * f.shape[0] - .5
    v = (z - z0) / (z1 - z0) * f.shape[1] - .5
    r = map_coordinates(f, [u, v], order=1, mode="grid-wrap") + off
    return np.stack([AX[0] + r * np.sin(ph), AX[1] - r * np.cos(ph), z], -1)


def build_bodice(c, field, nph=900, nz=150):
    ph = np.linspace(-np.pi, np.pi, nph, endpoint=False)
    t = np.linspace(0, 1, nz)
    P, T = np.meshgrid(ph, t, indexing="ij")
    top = neckline(P)
    z = WAIST_Z - .035 + T * (top - WAIST_Z + .035)
    # fan pleats like a scallop shell: they converge at the front waist and open towards the neckline
    k = np.abs(P)
    flute = np.sqrt(np.abs(np.sin(P * 15))) * .0034 * ss(.05, .45, T) * (1 - .45 * ss(1.5, 2.4, k))
    roll = .0045 * np.exp(-((T - 1) / .020) ** 2)
    V = bodice_points(P, z, .0065 + flute + roll, field)
    # turn the top edge inwards so that it has thickness
    inner = bodice_points(P[:, -1:], z[:, -1:] - .004, np.full((nph, 1), .0005), field)
    V = np.concatenate([V, inner], 1)
    F = sl.grid_faces(nph, nz + 1, closed_u=True)
    a = dict(g_t=np.concatenate([T, T[:, -1:]], 1).ravel(), g_ph=np.repeat(P[:, :1], nz + 1, 1).ravel())
    sl.mesh_from("gown_bodice", pose_world(V).reshape(-1, 3), F, c, attrs=a, material=satin("gown_bodice_silk", (.80, .085, 18), (.90, .045, 45)))
    return pp.pose_points(V[::4, :-1:3].reshape(-1, 3), torso_only=True).reshape(-1, len(range(0, nz, 3)), 3)


def edge_pearls(c, field, me):
    """a row of graded pearls on the neckline, larger towards the heart of it"""
    ph = np.linspace(-np.pi, np.pi, 1500, endpoint=False)
    E = pose_world(bodice_points(ph, neckline(ph) + .001, np.full(ph.shape, .0125), field))
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(E, axis=0), axis=1))])
    k, i = 0.0, 0
    while k < s[-1]:
        p = np.array([np.interp(k, s, E[:, q]) for q in range(3)])
        a = abs(np.interp(k, s, ph))
        r = .0030 + .0017 * np.exp(-(a / .7) ** 2)
        instance(c, me, f"gown_neck_pearl_{i}", p, r)
        k += 2.12 * r
        i += 1


def instance(c, me, name, p, r):
    o = bpy.data.objects.new(name, me)
    o.location, o.scale = p, (r, r, r)
    c.objects.link(o)
    return o


def neck_frill(c, field, frame):
    """a soft organza ruffle standing behind the pearls"""
    n, nt = 2200, 16
    ph = np.linspace(-np.pi, np.pi, n, endpoint=False)
    P, T = np.meshgrid(ph, np.linspace(0, 1, nt), indexing="ij")
    f = 46 * P + .8 * np.sin(5 * P) + 2 * np.pi * frame / LOOP
    g = T ** 1.3
    size = 1 + .3 * np.sin(7 * P + 1)
    ph2 = P - .013 * g * np.sin(2 * f) * size
    off = .008 + .010 * T + .0075 * g * np.sin(f) * size
    V = bodice_points(ph2, neckline(P) - .002 + (.0195 + .003 * np.sin(9 * P)) * T, off, field)
    sl.mesh_from("gown_neck_frill", pose_world(V).reshape(-1, 3), sl.grid_faces(n, nt, closed_u=True), c,
                 attrs=dict(g_t=T.ravel()), material=organza("gown_frill", (.91, .040, 40), (.90, .055, 330), .74))


# ------------------------------------------------------------------ things that lie on the posed body
class Skin:
    """posed skin in princess space, used to keep cloth and jewels just outside it"""

    def __init__(self):
        from scipy.spatial import cKDTree
        d = np.load(f"{sl.CACHE}/body_L2.npz")
        import princess
        self.P, F = princess.posed_skin(d["co"], d["F"]), d["F"]
        q = self.P[F]
        fn = np.cross(q[:, 2] - q[:, 0], q[:, 3 if F.shape[1] == 4 else 1] - q[:, 1 if F.shape[1] == 4 else 0])
        n = np.zeros_like(self.P)
        for k in range(F.shape[1]):
            np.add.at(n, F[:, k], fn)
        self.N = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
        self.tree = cKDTree(self.P)

    def wear(self, V):
        """add a garment grid (nu, nv, 3), closed in u, to the surface that later pieces must clear"""
        from scipy.spatial import cKDTree
        a = np.roll(V, -1, 0) - np.roll(V, 1, 0)
        n = np.cross(a, np.gradient(V, axis=1))
        n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12
        out = V - V.mean((0, 1))
        n *= np.sign((n * out).sum(-1).mean())
        self.P, self.N = np.vstack([self.P, V.reshape(-1, 3)]), np.vstack([self.N, n.reshape(-1, 3)])
        self.tree = cKDTree(self.P)

    def push(self, X, gap, k=6, it=3):
        """move points out to at least `gap` above the skin (smooth k-nearest estimate)"""
        X = np.array(X, float)
        g = np.broadcast_to(gap, X.shape[:-1])
        for _ in range(it):
            d, i = self.tree.query(X, k=k)
            w = 1 / (d + 1e-4)
            w /= w.sum(-1, keepdims=True)
            v, n = (self.P[i] * w[..., None]).sum(-2), (self.N[i] * w[..., None]).sum(-2)
            n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
            h = ((X - v) * n).sum(-1)
            near = d[..., 0] < .12
            X += n * (np.maximum(g - h, 0) * near)[..., None]
        return X


def closed_curve(pts, n):
    """smooth closed curve through control points, uniform in arc length"""
    from scipy.interpolate import splprep, splev
    q = np.vstack([pts, pts[:1]])
    tck, _ = splprep(q.T, s=0, per=True)
    c = np.stack(splev(np.linspace(0, 1, n * 4, endpoint=False), tck), 1)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([c, c[:1]]), axis=0), axis=1))])
    u = np.linspace(0, d[-1], n, endpoint=False)
    return np.stack([np.interp(u, d, np.append(c[:, k], c[0, k])) for k in range(3)], 1)


SHOULDER_LINE = [(0, -.158, 1.216), (.060, -.168, 1.242), (.120, -.128, 1.262), (.175, -.070, 1.272), (.222, -.010, 1.262), (.190, .050, 1.262),
                 (.110, .075, 1.236), (0, .072, 1.212)]


def _ease(C, m=30):
    k = np.exp(-np.linspace(-2, 2, 2 * m + 1) ** 2)
    k /= k.sum()
    return np.stack([np.convolve(np.concatenate([C[-m:, j], C[:, j], C[:m, j]]), k, "valid") for j in range(3)], 1)


def shoulder_drape(c, skin, frame, n=2600, nt=46):
    """two-tier off-shoulder ruffle that wraps the upper arms like the lip of a shell"""
    half = np.array(SHOULDER_LINE)
    ring_ = np.vstack([half, half[1:-1][::-1] * np.array([-1, 1, 1])])
    C = skin.push(closed_curve(pp.pose_points(ring_), n), .007)
    C = _ease(skin.push(_ease(C, 90), .009), 70)
    C = _ease(skin.push(C, .006), 40)
    tg = np.gradient(np.vstack([C[-1:], C, C[:1]]), axis=0)[1:-1]
    tg /= np.linalg.norm(tg, axis=1, keepdims=True)
    out = C - C.mean(0)
    out[:, 2] = 0
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    u = np.linspace(0, 2 * np.pi, n, endpoint=False)
    t = np.linspace(0, 1, nt)
    U, T = np.meshgrid(u, t, indexing="ij")
    tm = 2 * np.pi * frame / LOOP
    for j, (ln, folds, amp, a, gap, m) in enumerate([
            (.088, 44, .0088, .4, .008, organza("gown_drape_b", (.90, .050, 20), (.86, .070, 320), .80)),
            (.060, 40, .0080, 2.0, .014, organza("gown_drape_a", (.92, .035, 55), (.90, .060, 345), .88))]):
        f = folds * U + 1.1 * np.sin(3 * U + a) + .7 * np.sin(7 * U) + .3 * np.sin(tm + 2 * U)
        size = 1 + .35 * np.sin(5 * U + a)
        g = T ** 1.1
        L = ln * (1 + .16 * np.sin(4 * U + a) + .06 * np.sin(11 * U)) * T
        flare = np.sin(.55 * T) * .55
        V = (C[:, None] - np.array([0, 0, 1.0]) * (L * .94)[..., None] + out[:, None] * (L * flare + gap + amp * g * np.sin(f) * size)[..., None]
             - tg[:, None] * (.8 * amp * g * np.sin(2 * f) * size)[..., None])
        V = skin.push(V, .004 + .003 * T + gap * .4)
        sl.mesh_from(f"gown_drape_{j}", to_world(V.reshape(-1, 3)), sl.grid_faces(n, nt, closed_u=True), c, attrs=dict(g_t=T.ravel()), material=m)
    return C, out


def pearl_line(c, me, name, C, r, closed=True):
    q = np.vstack([C, C[:1]]) if closed else C
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    m = int(d[-1] / (2.06 * r))
    for i, u in enumerate(np.linspace(0, d[-1], m, endpoint=not closed)):
        instance(c, me, f"{name}_{i}", to_world(np.array([np.interp(u, d, q[:, k]) for k in range(3)])), r)


def necklace(c, skin, me, pj):
    """a choker of graded pearls and a longer strand carrying a small scallop"""
    neck = [(0, -.062, 1.338), (.040, -.045, 1.346), (.062, -.004, 1.362), (.042, .040, 1.378), (0, .056, 1.384)]
    low = [(0, -.098, 1.276), (.045, -.078, 1.302), (.082, -.030, 1.345), (.060, .040, 1.374), (0, .060, 1.380)]
    for j, (pts, r) in enumerate(((neck, .0042), (low, .0030))):
        h = np.array(pts)
        ring_ = np.vstack([h, h[1:-1][::-1] * np.array([-1, 1, 1])])
        C = skin.push(_ease(skin.push(closed_curve(pp.pose_points(ring_), 500), r * 1.02, it=5), 14), r * .95)
        pearl_line(c, me, f"necklace_{j}", C, r)
        if j == 1:
            p = C[0]
            n = to_world(p + np.array([0, -1, .35])) - to_world(p)
            up = to_world(p + np.array([0, 0, 1.0])) - to_world(p)
            pj.shell_fan("necklace_shell", to_world(p + np.array([0, -.004, -.002])), n, up * -1, .0125, c, pj.shell_material())
            instance(c, me, "necklace_drop", to_world(p + np.array([0, -.009, -.017])), .0062)


# ------------------------------------------------------------------ skirts
A_T = np.array([0, .10, .20, .40, .60, .80, 1.0])
A_X = np.array([.121, .166, .200, .262, .335, .420, .500])          # half width of the silhouette down the skirt
A_Y = np.array([.087, .126, .152, .215, .295, .385, .470])


def skirt(q, frame, nph, nt, waist):
    """q: length, spread, folds, amp, gap, seed, petals"""
    from scipy.interpolate import PchipInterpolator as pc
    rng = np.random.default_rng(q["seed"])
    a = rng.uniform(0, 6.28, 9)
    tm = 2 * np.pi * frame / LOOP
    ph = np.linspace(0, 2 * np.pi, nph, endpoint=False)
    P, T = np.meshgrid(ph, np.linspace(0, 1, nt), indexing="ij")
    L = np.full_like(P, q["length"])
    if q.get("petals"):
        L = L * (.62 + .38 * np.abs(np.cos(P * q["petals"] / 2 + .4)) ** .55)
    s = T * L                                                                     # distance down from the waist
    ctr, wx, wy = waist
    ax, ay = np.append(wx + .002, A_X[1:]), np.append(wy + .002, A_Y[1:])
    rx, ry = pc(A_T, ax)(np.clip(s, 0, 1)), pc(A_T, ay)(np.clip(s, 0, 1))
    gap = q["gap"] * ss(-.02, .14, s) + .0015
    rx, ry = rx * (1 + (q["spread"] - 1) * ss(.12, 1, s)) + gap, ry * (1 + (q["spread"] - 1) * ss(.12, 1, s)) + gap
    w = P + .11 * np.sin(2 * P + a[0]) + .08 * np.sin(3 * P + a[1]) + .05 * np.sin(5 * P + a[2])
    f = q["folds"] * w + a[3] + .5 * np.sin(2.2 * s + a[4]) + .25 * np.sin(tm + 2 * P)
    grow = ss(.02, 1.0, s) ** .95
    size = 1 + .38 * np.sin(3 * P + a[5] + 1.2 * s) + .16 * np.sin(8 * P + a[6])
    amp = q["amp"] * grow * size
    lat = amp * (np.sin(f) + .22 * np.sin(2 * f + a[7])) + .10 * q["amp"] * grow ** 2 * np.sin(3.1 * f + 5 * s + a[8])
    gather = .0022 * np.sin(q["folds"] * 5 * w) * np.exp(-s / .10)
    tan = -.62 * amp * np.sin(2 * f)
    e = np.stack([np.sin(P), -np.cos(P)], -1)
    tg = np.stack([np.cos(P), np.sin(P)], -1)
    ang = P + tan / (.5 * (rx + ry) + .02)
    e2 = np.stack([np.sin(ang), -np.cos(ang)], -1)
    xy = np.stack([(rx + lat + gather) * e2[..., 0], (ry + lat + gather) * e2[..., 1]], -1)
    # the current carries the cloth: back, a little to her right, with a slow travelling wave
    wave = .055 * ss(.2, 1, s) * np.sin(3.6 * s - tm + a[0])
    dx = -.17 * s ** 2.0 + wave
    dy = .30 * s ** 1.9 + .035 * ss(.2, 1, s) * np.sin(4.4 * s - tm + a[1])
    back = ss(-.2, 1, -np.cos(P) * -1)                                            # 1 behind her
    drop = s * (1 - .10 * s ** 2 - .13 * back * s ** 2) + .045 * grow ** 2 * np.sin(2 * P + a[2] - tm)
    base = np.array([ctr[0], ctr[1], ctr[2] + .012])
    V = np.stack([base[0] + xy[..., 0] + dx, base[1] + xy[..., 1] + dy, base[2] - drop], -1)
    V[..., 2] = np.maximum(V[..., 2], -.085 + .02 * np.sin(5 * P))
    return V, T, s, L


LAYERS = [
    dict(name="gown_under", length=1.06, spread=1.0, folds=13, amp=.034, gap=.000, seed=3),
    dict(name="gown_veil", length=1.15, spread=1.16, folds=16, amp=.048, gap=.010, seed=8),
    dict(name="gown_petals", length=.44, spread=1.10, folds=30, amp=.008, gap=.018, seed=5, petals=9),
]


def waist_ring(field):
    """centre and half axes of the bodice at the waist seam, in princess space"""
    ph = np.linspace(-np.pi, np.pi, 200, endpoint=False)
    E = pp.pose_points(bodice_points(ph, np.full(200, WAIST_Z), np.full(200, .007), field), torso_only=True)
    return E.mean(0), np.ptp(E[:, 0]) / 2, np.ptp(E[:, 1]) / 2


def build_skirts(c, frame, lod, pearl_me, waist):
    k = 1 if lod == "final" else .6
    mats = [satin("gown_silk", (.90, .040, 50), (.76, .110, 22)), organza("gown_veil", (.90, .045, 15), (.84, .075, 305), .42),
            satin("gown_petal", (.90, .060, 28), (.80, .105, 350), petal=True)]
    for q, m in zip(LAYERS, mats):
        nph, nt = int(2400 * k), int((190 if not q.get("petals") else 90) * k)
        V, T, s, L = skirt(q, frame, nph, nt, waist)
        W = to_world(V)
        o = sl.mesh_from(q["name"], W.reshape(-1, 3), sl.grid_faces(nph, nt, closed_u=True), c, attrs=dict(g_t=T.ravel(), g_s=s.ravel()), material=m)
        if q.get("petals"):
            md = o.modifiers.new("thick", "SOLIDIFY")
            md.thickness = .0022
            hem = W[:, -1]
            d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(hem, axis=0), axis=1))])
            for i, u in enumerate(np.arange(0, d[-1], .0125)):
                instance(c, pearl_me, f"gown_petal_pearl_{i}", np.array([np.interp(u, d, hem[:, j]) for j in range(3)]), .0046)


def sash(c, frame):
    """two long ribbons from the back of the waist, riding the current"""
    tm = 2 * np.pi * frame / LOOP
    mat = organza("gown_sash", (.88, .070, 20), (.86, .070, 320), .70)
    for i, (sx, ln, rise, a) in enumerate([(-.035, 1.45, .10, .3), (.035, 1.20, -.16, 2.1)]):
        t = np.linspace(0, 1, 260)
        x = sx * (1 - t) - .42 * t ** 1.3 * (1 if i == 0 else .55) + .07 * t * np.sin(7 * t - tm + a)
        y = AX[1] + .088 + ln * .72 * t
        z = 1.12 + rise * t - .22 * np.sin(np.pi * t) * (1 if i else .55) + .10 * t * np.sin(8.5 * t - tm + a)
        C = np.stack([x, y, z], -1)
        tw = 1.1 * np.sin(5 * t + a - tm) + 1.2 * t
        d = np.gradient(C, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True)
        n = np.cross(d, [0, 0, 1.0]); n /= np.linalg.norm(n, axis=1, keepdims=True)
        b = np.cross(n, d)
        w = np.cos(tw)[:, None] * b + np.sin(tw)[:, None] * n
        v = np.linspace(-1, 1, 15)
        wd = .034 * (.45 + .55 * ss(0, .12, t)) * (1 - .25 * ss(.8, 1, t))
        V = C[:, None] + w[:, None] * (v[None, :, None] * wd[:, None, None]) + np.cross(d, w)[:, None] * (.004 * np.cos(3 * np.pi * v)[None, :, None])
        sl.mesh_from(f"gown_sash_{i}", to_world(V.reshape(-1, 3)), sl.grid_faces(260, 15), c, attrs=dict(g_t=np.repeat(t, 15)), material=mat)


def waistband(c, field, me):
    ph = np.linspace(-np.pi, np.pi, 300, endpoint=False)
    for j, z in enumerate((WAIST_Z + .006, WAIST_Z - .012)):
        E = pose_world(bodice_points(ph, np.full(ph.shape, z), np.full(ph.shape, .0125), field))
        d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(E, axis=0), axis=1))])
        for i, u in enumerate(np.arange(0, d[-1], .0112)):
            instance(c, me, f"gown_waist_pearl_{j}_{i}", np.array([np.interp(u, d, E[:, k]) for k in range(3)]), .0052)


# ------------------------------------------------------------------ cloth shaders
def satin(name, top, hem, petal=False):
    """silk charmeuse: broad soft sheen, colour runs from bodice tone to hem tone"""
    m, n = material(name)
    t = n.attr("g_t")
    pos = n("ShaderNodeTexCoord").outputs["Object"]
    c = n.mix(n.maprange(t, .15, 1.0, 0, 1, True), ok(*top, f"{name}・上"), ok(*hem, f"{name}・裾"))
    face = n("ShaderNodeLayerWeight", Blend=.5).outputs["Facing"]
    film = n.ramp(face, [(.15, ok(.90, .075, 45)), (.5, ok(.88, .085, 345)), (.85, ok(.88, .075, 225))])
    c = n.mix(.38 if petal else .16, c, film)
    weave = n("ShaderNodeTexNoise", Vector=pos, Scale=900, Detail=2).outputs[0]
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.36, Normal=n.bump(weave, .08, .0004))
    n.set(p, "Specular IOR Level", .5); n.set(p, "Anisotropic", .55)
    n.set(p, "Sheen Weight", .35); n.set(p, "Sheen Roughness", .3); n.set(p, "Sheen Tint", ok(.94, .030, 40))
    if petal:
        n.set(p, "Coat Weight", .5); n.set(p, "Coat Roughness", .18)
    tr = n("ShaderNodeBsdfTranslucent", Color=n.mix(.75, c, ok(.80, .070, 288, "布を透けた光")))      # keeps the shadow side blue-violet
    mx = n("ShaderNodeMixShader", Fac=.20)
    n.link(p.outputs[0], mx.inputs[1]); n.link(tr.outputs[0], mx.inputs[2])
    n.out(mx.outputs[0])
    return m


def organza(name, top, hem, dens):
    """sheer silk: threads cover more when seen edge-on, so folds draw themselves as brighter lines"""
    m, n = material(name)
    t = n.attr("g_t")
    c = n.mix(n.maprange(t, .1, 1, 0, 1, True), ok(*top, f"{name}・上"), ok(*hem, f"{name}・裾"))
    face = n("ShaderNodeLayerWeight", Blend=.5).outputs["Facing"]
    c = n.mix(.30, c, n.ramp(face, [(.1, ok(.91, .055, 60)), (.5, ok(.89, .080, 340)), (.9, ok(.88, .080, 215))]))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.32)
    n.set(p, "Specular IOR Level", .5); n.set(p, "Sheen Weight", .4); n.set(p, "Sheen Roughness", .25)
    tl = n("ShaderNodeBsdfTranslucent", Color=n.mix(.6, c, ok(.84, .060, 288)))
    a = n("ShaderNodeMixShader", Fac=.45)
    n.link(p.outputs[0], a.inputs[1]); n.link(tl.outputs[0], a.inputs[2])
    hemline = n.maprange(t, .965, .985, 0, .4, True)
    cover = n.math("ADD", n.math("ADD", dens * .62, n.math("MULTIPLY", n.math("POWER", face, 1.6), .55)), hemline, clamp=True)
    mx = n("ShaderNodeMixShader", Fac=cover)
    n.link(n("ShaderNodeBsdfTransparent").outputs[0], mx.inputs[1]); n.link(a.outputs[0], mx.inputs[2])
    n.out(mx.outputs[0])
    return m


def build(collection, lod="final", frame=1, **_):
    import princess, princess_jewel as pj
    c = collection
    princess.build_skin(c)
    field = torso_field()
    o = pj.pearl("gown_pearl_proto", np.zeros(3), 1.0, c, pj.pearl_small_material())
    me = o.data
    bpy.data.objects.remove(o, do_unlink=True)
    bodice = build_bodice(c, field)
    build_skirts(c, frame, lod, me, waist_ring(field))
    waistband(c, field, me)
    sash(c, frame)
    skin = Skin()
    skin.wear(bodice)
    C, out = shoulder_drape(c, skin, frame)
    pearl_line(c, me, "gown_drape_pearl", C + out * .0165 + np.array([0, 0, .001]), .0036)
    necklace(c, skin, me, pj)
    pj.build(c)
    return c


def brooch(c, field, pj):
    p = pose_world(bodice_points(np.array([0.0, 0.0]), np.array([1.200, 1.170]), np.array([.016, .016]), field))
    up = p[0] - p[1]
    n = to_world(np.array([[0, -1.0, .1]])) - to_world(np.zeros((1, 3)))
    pj.shell_fan("gown_brooch", p[1] - up * .1, n[0], -up, .027, c, pj.shell_material(), lobes=9)
    pj.pearl("gown_brooch_pearl", p[1] + n[0] * .007, .0075, c, pj.pearl_small_material())
