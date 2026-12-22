"""Princess head, v2: landmark warp of the CC0 base female head into our own heroine (pure numpy, no bpy).

A smooth multiquadric warp is solved from anatomical landmarks (base position -> wished displacement, mm), the
eyelids are carried conformally from the small base eyeball to the larger princess eyeball, and lip / lid masks are
defined on the *base* mesh so that they can never slide off the geometry.
Coordinates: metres on the A-pose body, x to her left, -y forward, z up.
"""
import os
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
EYE0, EYE_R0 = np.array([.0329, -.1219, 1.5344]), .0120        # base eyeball (her left, +x)
EYE_C, EYE_R = np.array([.0350, -.1166, 1.5328]), .0166         # princess eyeball
MQ = .0075                                                      # multiquadric softness (m)


def sstep(a, b, x):
    t = np.clip((np.asarray(x) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ base mesh lookup
_BASE = {}


def base(n):
    """undeformed vertices of the subdivision level that has n vertices"""
    if n not in _BASE:
        for lv in (2, 3):
            p = os.path.join(ROOT, "cache", f"body_L{lv}.npz")
            if os.path.exists(p):
                co = np.load(p)["co"].astype(np.float64)
                _BASE[len(co)] = co
    if n not in _BASE:
        raise ValueError(f"no base mesh with {n} vertices (run scripts/dev_face_ortho.py)")
    return _BASE[n]


# ------------------------------------------------------------------ lips, defined on the base mesh (mm)
LIP_W = 24.6
_U = np.array([0, .12, .25, .40, .60, .75, .90, 1.0])
_SEAM = np.array([1465.8, 1465.9, 1466.1, 1466.3, 1466.0, 1465.4, 1464.9, 1464.7])
_UP = np.array([1477.0, 1477.7, 1478.3, 1477.3, 1474.2, 1471.0, 1467.3, 1465.0])
_LO = np.array([1456.3, 1456.2, 1456.2, 1456.5, 1457.6, 1459.4, 1462.2, 1464.4])


def _curve(u, y):
    """smooth (Catmull-Rom) interpolation through the knots, mirrored at u = 0"""
    m = np.gradient(y, _U); m[0] = 0
    i = np.clip(np.searchsorted(_U, u, side="right") - 1, 0, len(_U) - 2)
    h = _U[i + 1] - _U[i]; t = (u - _U[i]) / h
    return ((2 * t ** 3 - 3 * t ** 2 + 1) * y[i] + (t ** 3 - 2 * t ** 2 + t) * h * m[i]
            + (-2 * t ** 3 + 3 * t ** 2) * y[i + 1] + (t ** 3 - t ** 2) * h * m[i + 1])


def lip_field(co0):
    """signed distance-ish (mm, >0 inside the vermilion), relative heights above / below the seam, corner falloff"""
    x, y, z = co0.T * 1e3
    u = np.abs(x) / LIP_W
    uc = np.clip(u, 0, 1)
    seam, up, lo = _curve(uc, _SEAM), _curve(uc, _UP), _curve(uc, _LO)
    d = np.minimum(np.minimum(up - z, z - lo), (1.0 - u) * LIP_W * .8)
    front = (y < -118) & (z > 1440) & (z < 1490)
    d = np.where(front, d, -50.0)
    return d, np.clip((z - seam) / (up - seam + 1e-6), 0, 1), np.clip((seam - z) / (seam - lo + 1e-6), 0, 1), uc


def lips_form(co0):
    """fuller cushions, crisp white roll and a small shade under the lower lip — sculpted in base space"""
    d, tu, tl, u = lip_field(co0)
    x, y, z = co0.T * 1e3
    p = co0.copy()
    fall = 1 - u ** 3
    m = sstep(-.6, .6, d)
    outer = sstep(-146, -149.5, y) * m
    p[:, 1] -= 1e-3 * (.5 * np.sin(np.pi * tu) ** .9 + .8 * np.sin(np.pi * tl) ** .9) * outer * fall
    seam, up, lo = _curve(u, _SEAM), _curve(u, _UP), _curve(u, _LO)
    front = (d > -8) & (y < -140)
    p[:, 1] -= 1e-3 * .30 * np.exp(-((z - up - .7) / 1.0) ** 2) * fall * front
    p[:, 1] += 1e-3 * .45 * np.exp(-((z - lo + 1.2) / 1.5) ** 2) * fall * front
    return p


# ------------------------------------------------------------------ landmarks: (x, z) on the base front view -> displacement (mm)
MID = [  # x = 0
    ((0, 1613), (0, 0, 0)), ((0, 1585), (0, -1.5, 0)), ((0, 1558), (0, 1.2, 0)), ((0, 1542), (0, 1.8, -1)),
    ((0, 1529), (0, 3.1, 0)), ((0, 1518), (0, 4.5, 1.6)), ((0, 1504), (0, 5.4, 4.6)), ((0, 1482), (0, 5.4, 4.4)),
    ((0, 1476), (0, 6.0, 3.0)), ((0, 1461), (0, 6.4, 6.2)), ((0, 1450), (0, 3.4, 8.0)),
    ((0, 1437), (0, 1.2, 8.8)), ((0, 1426), (0, 1.8, 10.0))]
SIDE = [
    ((9, 1503), (-1.6, 6.0, 4.4)), ((16, 1498), (-4.6, 4.4, 4.0)), ((8.5, 1528), (-1.9, 4.5, 0)), ((12, 1513), (-2.4, 5.2, 2.0)),
    ((24.4, 1465), (2.7, 7.3, 12.3)), ((6, 1478), (-1.0, 6.0, 2.8)), ((14, 1474), (-1.0, 5.8, 4.8)), ((12, 1457.5), (-1.2, 6.0, 7.2)),
    ((19, 1460), (-.2, 5.6, 9.8)),
    ((46, 1500), (-.3, -3.4, 4.2)), ((32, 1490), (-.6, -.4, 4.9)), ((66, 1518), (-3.2, 0, 1)), ((58, 1486), (-3.0, -2.5, 3)),
    ((53, 1462), (-6.5, -2.0, 6)), ((40, 1446), (-7.5, -1.0, 8)), ((22, 1430), (-5.0, 2.0, 9.8)), ((14, 1440), (-2.0, 1.4, 8.6)),
    ((31, 1470), (.6, .6, 10.2)), ((34, 1456), (-3.4, .4, 8.2)),
    ((74, 1560), (-2.6, 0, 0)), ((60, 1585), (-1.5, -1, 0)), ((36, 1558), (1.0, -1.2, 3.0)), ((18, 1556), (-.5, 1.4, 2.2)), ((57, 1550), (0.5, -1.4, 3.6)),
    ((36, 1511), (.5, -1.4, -.5)), ((58, 1524), (.5, -1.5, 0)), ((30, 1600), (0, -1.0, 0))]
# points given in full 3D (under the jaw, neck): (x, y, z) -> displacement
DEEP = [((0, -100, 1412), (0, 2, 7)), ((30, -85, 1425), (-6, 1, 7)), ((52, -60, 1445), (-6, 0, 4)), ((44, -40, 1400), (-4, 0, 1)),
        ((0, -84, 1400), (0, 3, 2)), ((50, 0, 1410), (-4, 0, 0)), ((0, 40, 1410), (0, -3, 0))]


def _snap(co0, x, z):
    """front-most base surface point near (x, z) mm"""
    d = np.hypot(co0[:, 0] - x * 1e-3, co0[:, 2] - z * 1e-3)
    k = np.where((d < .0022) & (co0[:, 1] < -.03))[0]
    if len(k) == 0:
        k = np.argsort(d + (co0[:, 1] > -.03) * 1.0)[:4]
    return co0[k[np.argmin(co0[k, 1])]].copy()


def _eye_controls(co0):
    """lids are carried by a similarity from the base eyeball to the princess eyeball, then the aperture is reshaped"""
    q = co0 - EYE0
    R = np.linalg.norm(q, axis=1)
    fr = np.hypot(q[:, 0], q[:, 2])
    k = np.where((R > EYE_R0 * 1.0) & (R < EYE_R0 * 1.24) & (q[:, 1] < -.0015))[0]
    k = k[np.lexsort((fr[k],))]
    keep = []
    for i in k:                                            # greedy thinning to ~2.4 mm spacing
        if all(np.linalg.norm(co0[i] - co0[j]) > .0024 for j in keep):
            keep.append(i)
    keep = np.array(keep)
    return co0[keep], _lid_target(q[keep])


APERTURE = dict(sx=1.45, up=1.15, lo=1.13, tilt=.095)


def _lid_target(q):
    """offset from the base eye centre -> target position on the princess eye"""
    s = EYE_R / EYE_R0
    x, y, z = q.T
    a = APERTURE
    t = np.stack([x * a["sx"], y * s, z * np.where(z > 0, a["up"], a["lo"])], -1)
    t[:, 2] += a["tilt"] * x * 1.4 * sstep(-.004, .014, x) + .0009 * np.exp(-(((x - .008) / .006) ** 2)) * (z > 0)
    r0 = np.linalg.norm(q, axis=1) / EYE_R0
    r1 = 1 + (r0 - 1) * .86                                 # thinner lids than a plain scale
    return EYE_C + t / np.linalg.norm(t, axis=1, keepdims=True) * (r1 * EYE_R)[:, None]


_WARP = {}


def _solve():
    """landmark warp solved once on the level-2 base"""
    if _WARP:
        return _WARP
    co0 = base(169362)
    P, D = [], []
    for (x, z), d in MID:
        P.append(_snap(co0, x, z) * [0, 1, 1]); D.append(d)
    for (x, z), d in SIDE:
        for s in (1, -1):
            P.append(_snap(co0, x, z) * [s, 1, 1]); D.append(np.array(d) * [s, 1, 1])
    for p, d in DEEP:
        for s in ((1, -1) if p[0] else (1,)):
            P.append(np.array(p) * 1e-3 * [s, 1, 1]); D.append(np.array(d) * [s, 1, 1])
    P, D = np.array(P), np.array(D, float) * 1e-3
    a, b = _eye_controls(co0)
    for s in (1, -1):
        P = np.vstack([P, a * [s, 1, 1]]); D = np.vstack([D, (b - a) * [s, 1, 1]])
    # anchors: skull, ears, neck and shoulders stay where they are
    rng = np.random.default_rng(1)
    k = np.where((co0[:, 2] > 1.33) & (np.abs(co0[:, 0]) < .16) & ((co0[:, 1] > -.045) | (co0[:, 2] > 1.625) | (co0[:, 2] < 1.375)))[0]
    k = rng.permutation(k)[:6000]
    keep = []
    for i in k:
        if all(np.linalg.norm(co0[i] - co0[j]) > .021 for j in keep) and np.linalg.norm(P - co0[i], axis=1).min() > .018:
            keep.append(i)
    P = np.vstack([P, co0[keep]]); D = np.vstack([D, np.zeros((len(keep), 3))])
    n = len(P)
    r = np.linalg.norm(P[:, None] - P[None], axis=2)
    A = np.zeros((n + 4, n + 4))
    A[:n, :n] = -np.sqrt(r ** 2 + MQ ** 2) - np.eye(n) * 2e-5
    A[:n, n] = 1; A[:n, n + 1:] = P; A[n, :n] = 1; A[n + 1:, :n] = P.T
    w = np.linalg.solve(A, np.vstack([D, np.zeros((4, 3))]))
    _WARP.update(P=P, w=w, n=n)
    return _WARP


def warp(p):
    W = _solve()
    out = np.empty_like(p)
    for i in range(0, len(p), 20000):
        q = p[i:i + 20000]
        r = np.sqrt(((q[:, None] - W["P"][None]) ** 2).sum(2) + MQ ** 2)
        out[i:i + 20000] = -r @ W["w"][:W["n"]] + W["w"][W["n"]] + q @ W["w"][W["n"] + 1:]
    return out


_ADJ = {}


def _edges(n):
    if n not in _ADJ:
        lv = {169362: 2, 677442: 3}[n]
        F = np.load(os.path.join(ROOT, "cache", f"body_L{lv}.npz"))["F"]
        E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]])
        _ADJ[n] = np.unique(np.sort(E, 1), axis=0)
    return _ADJ[n]


def _diffuse(p, w, iters):
    """weighted Laplacian smoothing; iters is given for level 2 and scaled for level 3"""
    E = _edges(len(p))
    k = w[E[:, 0]] + w[E[:, 1]] > 0
    a, b = E[k, 0], E[k, 1]
    deg = np.bincount(np.concatenate([a, b]), minlength=len(p)).astype(float) + 1e-9
    out = p.copy()
    for _ in range(iters if len(p) < 3e5 else int(iters * 3.8)):
        acc = np.stack([np.bincount(a, out[b, i], len(p)) + np.bincount(b, out[a, i], len(p)) for i in range(3)], -1) / deg[:, None]
        out = np.where(w[:, None] > 0, out + (acc - out) * (w[:, None] * .6), out)
    return out


def _smooth_around_eyes(p, co0):
    """melt the enlarged tear-trough / orbital-rim creases of the adult base into a young, full cheek"""
    ax = np.abs(co0[:, 0])
    q = np.stack([ax, co0[:, 1], co0[:, 2]], -1) - EYE0
    r = np.linalg.norm(q, axis=1) / EYE_R0
    below = sstep(.0035, -.0045, q[:, 2])
    side = sstep(.012, .020, q[:, 0])
    w = sstep(1.30, 1.75, r) * sstep(4.6, 3.0, r) * np.maximum(below, side) * (co0[:, 1] < -.05) * sstep(.0135, .0195, ax)
    w = np.maximum(w, .75 * np.exp(-(((ax - .029) / .012) ** 2 + ((co0[:, 2] - 1.487) / .011) ** 2)) * (co0[:, 1] < -.09))   # nasolabial fold
    return _diffuse(p, w, 90)


def deform(co):
    """base mesh vertices (level 2 or 3, full body, original order) -> princess rest shape"""
    co0 = base(len(co))
    p = lips_form(co0)
    m = sstep(1.335, 1.385, co0[:, 2]) * sstep(.20, .13, np.abs(co0[:, 0]))
    k = np.where(m > 0)[0]
    p[k] += warp(p[k]) * m[k, None]
    # keep the lids exactly on the new eyeball: preserve the (thinned) radial ratio of the base
    for s in (1, -1):
        q0 = co0 - EYE0 * [s, 1, 1]
        r0 = np.linalg.norm(q0, axis=1) / EYE_R0
        w = sstep(1.42, 1.18, r0) * (q0[:, 1] < .004)
        j = np.where(w > 0)[0]
        q = p[j] - EYE_C * [s, 1, 1]
        r = np.linalg.norm(q, axis=1)
        want = (1 + (r0[j] - 1) * .86) * EYE_R
        p[j] = EYE_C * [s, 1, 1] + q * (1 + (want / r - 1) * w[j])[:, None]
    p = _smooth_around_eyes(p, co0)
    ear = sstep(.074, .084, np.abs(co0[:, 0])) * sstep(1.45, 1.475, co0[:, 2]) * sstep(1.575, 1.545, co0[:, 2]) * sstep(-.060, -.040, co0[:, 1])
    p[:, 0] -= np.sign(p[:, 0]) * ear * (np.abs(p[:, 0]) - .070) * .30
    neck = sstep(1.235, 1.415, co0[:, 2]) * sstep(1.460, 1.415, co0[:, 2]) * sstep(.17, .035, np.abs(co0[:, 0]))
    p[:, 0] *= 1 - .21 * neck
    p[:, 1] = -.018 + (p[:, 1] + .018) * (1 - .10 * neck)
    w = sstep(1.325, 1.355, co0[:, 2]) * sstep(1.435, 1.405, co0[:, 2]) * sstep(.028, .045, np.abs(co0[:, 0])) * sstep(.12, .09, np.abs(co0[:, 0]))
    p = _diffuse(p, w, 60)
    for s in (1, -1):
        crease, k = lid_crease(p, s)
        q = p[k] - EYE_C * [s, 1, 1]
        p[k] += q / np.linalg.norm(q, axis=1, keepdims=True) * (.00034 * crease[1] - .00062 * crease[0])[:, None]
    return p


def lid_crease(p, side):
    """upper-lid fold: (groove, soft roll above it) profiles over the vertices k around one eye"""
    from scipy.spatial import cKDTree
    c = EYE_C * [side, 1, 1]
    k = np.where((np.linalg.norm(p - c, axis=1) < .034) & (p[:, 1] < -.088))[0]
    _, ids = lid_ring(p, side=side)
    ring = p[ids]
    ring = np.concatenate([ring + (np.roll(ring, -1, 0) - ring) * f for f in (0, .25, .5, .75)])
    d, _ = cKDTree(ring).query(p[k])
    x, z = (p[k, 0] - c[0]) * side, p[k, 2] - c[2]
    up = sstep(.0015, .0060, z) * sstep(-.0185, -.0100, x) * sstep(.0235, .0150, x)
    at = .0042 + .0010 * np.exp(-((x - .003) / .009) ** 2)                # highest over the middle of the iris
    outside = sstep(EYE_R * 1.005, EYE_R * 1.03, np.linalg.norm(p[k] - c, axis=1))
    return (np.exp(-((d - at) / .00075) ** 2) * up * outside, np.exp(-((d - at - .0019) / .0012) ** 2) * up * outside), k


# ------------------------------------------------------------------ masks used by the skin / lash builders
def lip_mask(p, soft=.7):
    """1 inside the vermilion (soft edge), signed distance in m; p = full deformed vertex array"""
    d = lip_field(base(len(p)))[0]
    return sstep(-soft, soft, d), d * 1e-3


def lid_ring(p, n=120, side=1):
    """aperture edge of one eye in angular order (from -pi at the inner corner under the eye round to pi)"""
    q = base(len(p)) - EYE0 * [side, 1, 1]
    R = np.linalg.norm(q, axis=1)
    m = np.where((R < EYE_R0 * 1.55) & (R > EYE_R0 * .998) & (q[:, 1] < -.0015))[0]
    ang = np.arctan2(q[m, 2], q[m, 0] * side)
    r = np.hypot(q[m, 0], q[m, 2])
    th = np.linspace(-np.pi, np.pi, n, endpoint=False)
    ids = []
    for a in th:
        k = np.where(np.abs(np.angle(np.exp(1j * (ang - a)))) < .07)[0]
        ids.append(m[k[np.argmin(r[k])]])
    return th, np.array(ids)
