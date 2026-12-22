"""princess_hair_paths.py — hair geometry in the head's rest space (numpy + scipy, no bpy).

Hierarchy: big locks -> clump guides -> single hairs.  Every guide is a streamline of constant step length: combed
tangentially over the real scalp first, released at the back of the head, then carried by the water current with a
slow travelling S-wave and divergence-free turbulence.  `t` (seconds) only shifts the phases, so motion is smooth.
"""
import os
import numpy as np
from scipy.spatial import cKDTree
import princess_face as pf
import princess_hair_scalp as hs

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FLOW = np.array([-.04, .914, .19])                    # world current (-.80,.35,.35) seen from the head
PART_X = .016                                         # parting slightly to her left
STEPS = 46


def unit(v):
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ head surface
class Head:
    def __init__(self):
        d = np.load(os.path.join(ROOT, "cache", "body_L2.npz"))
        co, F = pf.deform(d["co"]), d["F"]
        F = F[co[F].mean(1)[:, 2] > 1.36]
        F = F[np.abs(co[F].mean(1)[:, 0]) < .13]
        T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
        n = np.cross(co[T[:, 1]] - co[T[:, 0]], co[T[:, 2]] - co[T[:, 0]])
        self.area = np.linalg.norm(n, axis=1) / 2
        vn = np.zeros_like(co)
        for k in range(3):
            np.add.at(vn, T[:, k], n)
        used = np.unique(T)
        self.co, self.vn, self.T = co, unit(vn), T
        # ears are ignored by the comb field: hair passes over them
        ear = (np.abs(co[used, 0]) > .0745) & (co[used, 2] > 1.44) & (co[used, 2] < 1.56) & (co[used, 1] > -.07) & (co[used, 1] < .0)
        self.v = co[used[~ear]]
        self.n = self.vn[used[~ear]]
        self.tree = cKDTree(self.v)

    def query(self, p):
        d, i = self.tree.query(p, k=6)
        w = 1 / (d + 1e-4)
        w /= w.sum(1, keepdims=True)
        n = unit((self.n[i] * w[..., None]).sum(1))
        v = (self.v[i] * w[..., None]).sum(1)
        return ((p - v) * n).sum(1), n

    def sample(self, N, rng, dens):
        c = self.co[self.T].mean(1)
        q = c - hs.HEAD_C
        th = np.degrees(np.arccos(np.clip(q[:, 2] / np.linalg.norm(q, axis=1), -1, 1)))
        ph = np.degrees(np.arctan2(q[:, 0], -q[:, 1]))
        on_ear = (np.abs(c[:, 0]) > .073) & (c[:, 2] > 1.445) & (c[:, 2] < 1.555) & (c[:, 1] > -.064)& (c[:, 1] < -.004)
        w = self.area * dens(th, ph) * ~on_ear
        t = rng.choice(len(w), N, p=w / w.sum())
        a, b = rng.random(N), rng.random(N)
        s = a + b > 1
        a[s], b[s] = 1 - a[s], 1 - b[s]
        P = self.co[self.T[t]]
        return P[:, 0] + (P[:, 1] - P[:, 0]) * a[:, None] + (P[:, 2] - P[:, 0]) * b[:, None]


# ------------------------------------------------------------------ smooth pseudo turbulence (sum of divergence-free modes)
_r = np.random.default_rng(77)
_K = unit(_r.normal(size=(18, 3))) * _r.uniform(5, 22, 18)[:, None]
_A = np.cross(_K, _r.normal(size=(18, 3)))
_A = unit(_A) / np.linalg.norm(_K, axis=1, keepdims=True) ** .35
_PH, _OM = _r.uniform(0, 6.28, 18), _r.uniform(.25, .75, 18)


def turbulence(p, t):
    return np.sin(p @ _K.T + _PH + _OM * t) @ _A


# ------------------------------------------------------------------ comb field and body collision
def comb(p, n):
    """direction in which combed hair lies on the scalp"""
    x = p[:, 0] - PART_X
    side = np.tanh(x / .018)
    front = ss(-.02, -.12, p[:, 1])
    top = ss(1.56, 1.625, p[:, 2])
    d = np.stack([side * (.15 + .75 * front * top), np.ones(len(p)), -.30 * ss(.025, .075, np.abs(p[:, 0])) - .15 * front * (1 - top)], -1)
    low = ss(1.50, 1.43, p[:, 2]) * ss(-.03, .03, p[:, 1])
    d[:, 0] += -np.sign(p[:, 0]) * .35 * low                                         # nape gathers towards the centre
    d -= (d * n).sum(1, keepdims=True) * n
    return unit(d)


CAPS = [((.150, -.07, 1.335), (-.142, .046, 1.310), .062), ((0, -.010, 1.30), (0, -.030, 1.45), .050), ((.05, -.02, 1.25), (-.05, .02, 1.24), .115)]


def body_push(p, margin=.012):
    for a, b, r in CAPS:
        a, b = np.array(a), np.array(b)
        u = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[:, None]
        q = p - (a + u * (b - a))
        d = np.linalg.norm(q, axis=1, keepdims=True)
        p = np.where(d < r + margin, a + u * (b - a) + q / (d + 1e-9) * (r + margin), p)
    return p


def fps(P, k, rng):
    """farthest point sampling -> indices"""
    i = int(rng.integers(len(P)))
    out, d = [i], np.linalg.norm(P - P[i], axis=1)
    for _ in range(k - 1):
        i = int(np.argmax(d * (1 + .25 * _hash(P))))
        out.append(i)
        d = np.minimum(d, np.linalg.norm(P - P[i], axis=1))
    return np.array(out)


def _hash(P):
    return np.modf(np.abs(np.sin(P @ np.array([127.1, 311.7, 74.7])) * 43758.5453))[0]


# ------------------------------------------------------------------ guides
def grow(head, roots, lock, L, t, rng_id):
    """vectorised streamline integration; lock: dict of per-guide lock parameters"""
    G = len(roots)
    h = L / (STEPS - 1)
    p = roots.copy()
    P = [p]
    free = np.zeros(G)
    s = np.zeros(G)
    sd, n = head.query(p)
    prev = comb(p, n)
    for i in range(1, STEPS):
        sd, n = head.query(p)
        dc = comb(p, n)
        rel = ss(.18, .72, n @ np.array([0, 1.0, .05])) + (sd > .055)
        free = np.clip(free + h / .055 * np.minimum(rel, 1), 0, 1)
        tt = s / .34 * 2 * np.pi * lock["freq"] + lock["phase"] - .55 * t
        amp = lock["amp"] * ss(.0, .30, s)
        df = lock["dir"] + lock["perp1"] * (amp * np.cos(tt))[:, None] + lock["perp2"] * (.55 * amp * np.cos(tt * .73 + 1.1))[:, None]
        df = unit(df) + .16 * turbulence(p * 1.0, t) * ss(.05, .4, s)[:, None]
        f = ss(0, 1, free)[:, None]
        d = unit((1 - f) * dc + f * df + .9 * prev * f)
        q = p + d * h[:, None]
        H = lock["lift"] * ss(0, .035, s) + .0015
        sd, n = head.query(q)
        out = np.maximum(H - sd, 0) + np.minimum(H - sd, 0) * .55 * (1 - f[:, 0])
        q = q + n * np.clip(out, -.02, .03)[:, None]
        q = body_push(q)
        step = unit(q - p)
        p = p + step * h[:, None]
        prev = step
        s = s + h
        P.append(p)
    return np.stack(P, 1)


def lock_params(R, rng):
    """style of each big lock from its root position"""
    k = len(R)
    el = np.interp(R[:, 2], [1.42, 1.50, 1.58, 1.635], [-.80, -.46, -.10, .13]) + rng.normal(0, .11, k)
    az = R[:, 0] * 3.6 + rng.normal(0, .10, k)
    d = unit(np.stack([np.sin(az), np.cos(az), np.sin(el)], -1) + (FLOW - [0, .914, 0]) * .8)
    p1 = unit(np.cross(d, [1.0, 0, 0]) + rng.normal(0, .25, (k, 3)))
    p1 = unit(p1 - (p1 * d).sum(1, keepdims=True) * d)
    p2 = np.cross(d, p1)
    return dict(dir=d, perp1=p1, perp2=p2, amp=rng.uniform(.55, 1.0, k), freq=rng.uniform(.82, 1.18, k),
                phase=R[:, 0] * 9 + R[:, 2] * 7 + rng.normal(0, .75, k), length=rng.uniform(.56, .80, k), lift=rng.uniform(.008, .015, k))


def build(N=45000, t=0.0, seed=20261222, n_lock=64, n_mid=760):
    """returns dict(pos (N,STEPS,3), rad, tint, fuzz_pos, fuzz_rad, braids [...], pearls (m,3))"""
    rng = np.random.default_rng(seed)
    head = Head()
    roots = head.sample(N, rng, hs.density)
    li = fps(roots[:9000], n_lock, rng)
    mi = fps(roots[:16000], n_mid, rng)
    LR, MR = roots[li], roots[mi]
    lp = lock_params(LR, rng)
    # guide -> lock (metric stretched along the comb direction so locks become long bands, not round tufts)
    A = np.array([1.35, .55, 1.0])
    d, m2l = cKDTree(LR * A).query(MR * A + rng.normal(0, .003, MR.shape))
    par = {k: v[m2l].copy() for k, v in lp.items()}
    core = 1 - np.clip(d / .022, 0, 1) ** 2
    front = ss(-.070, -.120, MR[:, 1]) * ss(1.57, 1.60, MR[:, 2])
    par["lift"] = .0035 + (par["lift"] - .003) * core + .007 * front
    par["phase"] += rng.normal(0, .16, len(MR))
    par["dir"] = unit(par["dir"] + rng.normal(0, .035, (len(MR), 3)))
    L = par.pop("length") * rng.uniform(.86, 1.06, len(MR))
    Gp = grow(head, MR, par, L, t, None)
    LL = lp.pop("length")
    lift_l = dict(lp); lift_l["lift"] = lp["lift"]
    Lp = grow(head, LR, lift_l, LL, t, None)
    # clumping: guides are attracted to their lock's own streamline after the release
    s = np.linspace(0, 1, STEPS)
    a = .50 * ss(.18, .70, s) + .10 * ss(.8, 1, s)
    Gp = Gp + (Lp[m2l] - Gp) * a[None, :, None]
    # hairs
    dh, h2m = cKDTree(MR * A).query(roots * A + rng.normal(0, .0016, roots.shape))
    off = roots - MR[h2m]
    fray = rng.random(N)
    prof = 1 - .62 * ss(.05, .45, s)[None] + (.55 * fray[:, None]) * ss(.62, 1, s)[None]
    T = unit(np.gradient(Gp, axis=1))[h2m]
    tw = (rng.normal(0, 1, len(MR))[h2m] * 2.4)[:, None] * s[None]
    o = off[:, None] * np.ones((1, STEPS, 1))
    cr = np.cross(T, o)
    ax = (T * o).sum(-1, keepdims=True)
    o = o * np.cos(tw)[..., None] + cr * np.sin(tw)[..., None] + T * ax * (1 - np.cos(tw))[..., None]
    keep = ss(.03, .16, s)[None, :, None]
    o = off[:, None] * (1 - keep) + o * keep
    pos = Gp[h2m] + o * prof[..., None]
    # length variation: re-parametrise each hair to its own fraction of the guide (ragged, tapering tips)
    frac = 1 - .34 * rng.random(N) ** 2.2
    u = s[None] * frac[:, None] * (STEPS - 1)
    i0 = np.minimum(u.astype(int), STEPS - 2)
    w = (u - i0)[..., None]
    r = np.arange(N)[:, None]
    pos = pos[r, i0] * (1 - w) + pos[r, i0 + 1] * w
    # individual waviness, flyaways
    fly = (rng.random(N) < .085)[:, None, None]
    ph = rng.uniform(0, 6.28, (N, 3))[:, None]
    fr = rng.uniform(16, 30, (N, 1, 1))
    wav = np.sin(s[None, :, None] * fr + ph) * (.0011 + .0060 * fly) * ss(.08, .5, s)[None, :, None]
    big = np.sin(s[None, :, None] * rng.uniform(3, 6, (N, 1, 1)) + ph[..., ::-1]) * (.0022 + .021 * fly) * ss(.12, .9, s)[None, :, None]
    pos = pos + wav + big
    # never inside the scalp
    k = 16
    q = pos[:, 1:k].reshape(-1, 3)
    sd, n = head.query(q)
    pos[:, 1:k] = (q + n * np.clip(.0016 - sd, 0, .02)[:, None]).reshape(N, k - 1, 3)
    rad = (6.6e-5 * (1 - .22 * s) * (1 - ss(.72, 1, s) * .72))[None] * rng.uniform(.65, 1.35, (N, 1))
    tint = np.clip(.5 + .22 * (rng.random(n_lock)[m2l[h2m]] - .5) * 2 + .18 * (rng.random(len(MR))[h2m] - .5) * 2 + rng.normal(0, .19, N), 0, 1)
    out = dict(pos=pos, rad=rad, tint=tint)
    out.update(_baby(head, rng))
    out["braids"], out["pearls"], out["combs"] = _braids(head, t, rng)
    out["wisps"] = _wisps(head, t, rng)
    return out


def _baby(head, rng, n=3200):
    """short fine hairs just past the hairline: they break the edge between skin and hair"""
    R = head.sample(n, rng, lambda th, ph: ((hs.density(th, ph) < .75) & (th < hs.hairline_theta_max(ph) + np.where(np.abs(ph) < 60, 4.0, 8.0)) & (th > hs.hairline_theta_max(ph) - 4)).astype(float))
    m = 9
    L = rng.uniform(.010, .030, n)
    p, P = R.copy(), [R]
    lean = rng.normal(0, .22, (n, 3))
    for i in range(1, m):
        sd, nn = head.query(p)
        d = unit(comb(p, nn) + lean + nn * .25 * (i / m))
        p = p + d * (L / (m - 1))[:, None]
        P.append(p)
    P = np.stack(P, 1)
    rad = 3.4e-5 * np.linspace(1, .25, m)[None] * rng.uniform(.7, 1.2, (n, 1))
    return dict(fuzz_pos=P, fuzz_rad=rad)


def _strand_bundle(path, r, n, rng, spread_tip=1.0, frizz=.0006):
    """n hairs filling a tube of radius r (scalar or per point) around path (k,3)"""
    k = len(path)
    T = unit(np.gradient(path, axis=0))
    ref = np.array([0, 0, 1.0])
    N = unit(np.cross(T, np.cross(ref, T)) + 1e-9)
    B = np.cross(T, N)
    rr = np.sqrt(rng.random(n)) * .96
    a = rng.uniform(0, 6.28, n)
    tw = rng.normal(0, .5, n)[:, None] * np.linspace(0, 1, k)[None]
    R = np.broadcast_to(r, (k,))[None] * rr[:, None]
    P = path[None] + (np.cos(a[:, None] + tw) * R)[..., None] * N[None] + (np.sin(a[:, None] + tw) * R)[..., None] * B[None]
    return P + np.sin(np.linspace(0, 1, k)[None, :, None] * rng.uniform(20, 60, (n, 1, 1)) + rng.uniform(0, 6.28, (n, 1, 3))) * frizz


def _ragged(P, rng, cut=.42):
    """every hair of a lock stops at its own length, so the lock ends in a soft point instead of a cut edge"""
    n, k = P.shape[:2]
    u = np.linspace(0, 1, k)[None] * (1 - cut * rng.random(n) ** 1.6)[:, None] * (k - 1)
    i = np.minimum(u.astype(int), k - 2)
    w, r = (u - i)[..., None], np.arange(n)[:, None]
    return P[r, i] * (1 - w) + P[r, i + 1] * w


def _scalp_path(head, start, L, k, lift, bias):
    lift = np.broadcast_to(lift, (k,))
    p, P = np.array([start], float), []
    sd, n = head.query(p)
    p = p + n * (lift[0] - sd)[:, None]
    P.append(p[0])
    for i in range(1, k):
        sd, n = head.query(p)
        d = unit(comb(p, n) + bias)
        p = p + d * L / (k - 1)
        sd, n = head.query(p)
        p = p + n * (lift[i] - sd)[:, None]
        P.append(p[0])
    return np.array(P)


def _smooth(P, it):
    for _ in range(it):
        P[1:-1] = .5 * P[1:-1] + .25 * (P[:-2] + P[2:])
    return P


def _braids(head, t, rng):
    """a slim two-strand twist on each side: it grows out of the hairline, hugs the head and ends under a shell comb"""
    out, pearls, combs = [], [], []
    k = 140
    for s in (1, -1):
        c = _smooth(_scalp_path(head, (s * .060, -.092, 1.578), .150, k, .0062 * ss(-.02, .26, np.linspace(0, 1, k)) + .0002, np.array([s * .05, 0, .05])), 40)
        T = unit(np.gradient(c, axis=0))
        _, n = head.query(c)
        B = np.cross(T, n)
        u = np.linspace(0, 1, k)
        w = .0040 * ss(-.05, .30, u) + .0003
        for j in range(2):
            a = 2 * np.pi * 3.1 * u + j * np.pi
            path = c + B * (np.cos(a) * w)[:, None] + n * (np.sin(a) * w * .62 + .0015 * ss(0, .3, u))[:, None]
            out.append(_strand_bundle(path, .0004 + .0040 * ss(.0, .34, u), 900, rng, frizz=.00018))
        for m in range(30, 112, 16):
            pearls.append((*(c[m] + n[m] * .0082), .0021 + .0009 * u[m]))
        m = 128
        combs.append((c[m] + n[m] * .0045, n[m], T[m]))
    return out, np.array(pearls), combs


def _wisps(head, t, rng):
    """soft face-framing locks: flat ribbons of many fine strands sharing one curl, opening towards the tip"""
    out = []
    for s, z, y0, L, seed in ((1, 1.553, -.083, .26, 0), (-1, 1.550, -.085, .29, 1), (-1, 1.560, -.090, .18, 2), (1, 1.562, -.089, .16, 3)):
        k = 64
        u = np.linspace(0, 1, k)
        base = np.random.default_rng(seed + 40).uniform(0, 2.0)
        for j in range(11):
            r_ = np.random.default_rng(seed * 20 + j)
            v = (j - 5) / 5                                                # position across the ribbon
            Lj = L * (1 - .30 * abs(v) ** 1.5) * r_.uniform(.84, 1.06)
            ph = base + r_.normal(0, .16) + .22 * v
            curl = (.0035 + .0150 * u) * r_.uniform(.88, 1.12)
            f = u * 7.6 + ph + seed * 1.7 - .5 * t
            x = .0705 + .014 * u + curl * np.sin(f) * ss(.03, .35, u)
            y = y0 + .0042 * v * (1 + 1.4 * u) + .018 * u + (.120 if L > .2 else .035) * u ** 2.2 + curl * np.cos(f) * ss(.03, .35, u)
            zz = z - .0012 * abs(v) - Lj * .88 * u + .15 * Lj * u ** 3
            path = np.stack([s * x, y, zz], -1) + r_.normal(0, .0028, 3)[None] * ss(.15, 1, u)[:, None]
            tuck = 1 - ss(0, .15, u)                                       # the root starts under the combed hair, not on the skin
            path = path + tuck[:, None] * np.array([-s * .002, .026, .016])
            sd, n = head.query(path)
            path = _smooth(path + n * np.clip(.0035 - .0045 * tuck - sd, -.03 * tuck, .03 * (1 - ss(.30, .55, u)))[:, None], 8)      # below the jaw the skull field no longer applies
            r = .0011 * ss(0, .08, u) + .0006 + .0011 * np.sin(np.pi * u) - .0009 * ss(.7, 1, u)
            out.append(_ragged(_strand_bundle(path, r * (1 - .80 * ss(.55, 1, u)), 62, rng, frizz=.0007), rng))
    return out
