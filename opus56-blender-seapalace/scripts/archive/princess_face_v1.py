"""Princess head: reshapes the CC0 base female head into our own heroine with analytic sculpt handles.
All handles are in metres on the A-pose body (x right, -y forward, z up). Pure numpy; no bpy needed."""
import numpy as np

EYE0 = np.array([.0329, -.1219, 1.5344])        # base mesh eye centre (left eye, +x)
EYE_R0 = .0120


def _w(t):
    t = np.clip(t, 0, 1)
    return (1 - t * t) ** 2


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Sculpt:
    def __init__(self, co):
        self.p = co.astype(np.float64).copy()

    def _sides(self, c, sym):
        c = np.asarray(c, float)
        yield c, 1.0
        if sym and abs(c[0]) > 1e-6:
            yield c * [-1, 1, 1], -1.0

    def push(self, c, r, d, sym=True, ani=(1, 1, 1)):
        """move by d (mm) around c with compact falloff r (mm); ani stretches the falloff per axis"""
        tot = np.zeros_like(self.p)
        for cc, s in self._sides(c, sym):
            t = np.linalg.norm((self.p - cc) / np.asarray(ani, float), axis=1) / (r * 1e-3)
            tot += _w(t)[:, None] * np.asarray(d, float) * 1e-3 * [s, 1, 1]
        self.p += tot

    def scale(self, c, r, s, sym=True, core=0.0, ani=(1, 1, 1)):
        """scale by s (vec) about c; full effect inside `core` fraction of r (mm)"""
        for cc, sg in self._sides(c, sym):
            t = np.linalg.norm((self.p - cc) / np.asarray(ani, float), axis=1) / (r * 1e-3)
            w = _w(np.clip((t - core) / (1 - core), 0, 1))[:, None]
            m = sstep(.000, .016, self.p[:, 0] * np.sign(cc[0])) if abs(cc[0]) > 1e-6 else np.ones(len(self.p))
            q = self.p - cc
            self.p += m[:, None] * q * (np.asarray(s, float) - 1) * w

    def rot(self, c, r, deg, axis, sym=True, core=0.0):
        """rotate about axis through c (mirrored for the other side)"""
        for cc, sg in self._sides(c, sym):
            q = self.p - cc
            t = np.linalg.norm(q, axis=1) / (r * 1e-3)
            w = _w(np.clip((t - core) / (1 - core), 0, 1))
            m = self.p[:, 0] * cc[0] >= 0
            a = np.radians(deg) * sg * w * m
            k = np.asarray(axis, float)
            ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]
            self.p = cc + q * ca + np.cross(np.broadcast_to(k, q.shape), q) * sa + k * (q @ k)[:, None] * (1 - ca)


# parameters that the rest of the pipeline needs
EYE_C = np.array([.0336, -.1214, 1.5325])       # princess eye centre
EYE_R = .0150


def deform(co):
    S = Sculpt(co)
    p = S.p
    # --- overall egg: narrower jaw, slimmer neck, shorter lower face -----------------
    head = sstep(1.385, 1.44, p[:, 2])
    jaw = sstep(1.520, 1.430, p[:, 2]) * head * sstep(.035, -.03, p[:, 1])
    p[:, 0] *= 1 - .165 * jaw
    p[:, 2] += .0060 * sstep(1.480, 1.425, p[:, 2]) * sstep(1.36, 1.41, p[:, 2]) * sstep(.02, -.06, p[:, 1])
    neck = sstep(1.30, 1.36, p[:, 2]) * sstep(1.455, 1.40, p[:, 2]) * sstep(.10, .06, np.abs(p[:, 0]))
    p[:, 0] *= 1 - .10 * neck
    p[:, 1] = -.018 + (p[:, 1] + .018) * (1 - .07 * neck)
    # cranium width: slightly narrower temples
    p[:, 0] *= 1 - .035 * sstep(1.50, 1.56, p[:, 2])
    # ears: closer to the head and a little smaller
    ear = sstep(.066, .080, np.abs(p[:, 0])) * sstep(1.445, 1.475, p[:, 2]) * sstep(1.575, 1.545, p[:, 2]) * sstep(-.050, -.030, p[:, 1])
    p[:, 0] -= np.sign(p[:, 0]) * ear * (np.abs(p[:, 0]) - .066) * .22

    # --- eyes: bigger, a little further apart, lifted outer corners ------------------
    S.scale(EYE0, 46, (1.25, 1.25, 1.31), core=.30)
    S.push(EYE0, 50, tuple((EYE_C - EYE0) * 1e3))
    S.push((.0545, -.112, 1.5345), 16, (.8, .2, 2.4))              # outer canthus up
    S.push((.0165, -.128, 1.5315), 8, (-.4, 0, -.6))               # inner canthus down
    S.push((.0330, -.135, 1.5410), 10, (0, -.15, -2.3), ani=(1.8, 1, .75))   # relaxed upper lid covers the iris top
    S.push((.0350, -.134, 1.5245), 10, (0, -.1, 1.0), ani=(1.8, 1, .75))     # smiling lower lid
    # brow bone softer, forehead rounder
    S.push((.028, -.140, 1.556), 26, (0, 2.6, .6), ani=(1.6, 1, 1))
    S.push((0, -.143, 1.556), 18, (0, 1.6, 0), sym=False)
    S.push((0, -.128, 1.592), 60, (0, -3.0, 0), sym=False, ani=(1.2, 1, .8))

    # --- nose: shorter, narrower, lifted tip -----------------------------------------
    S.scale((0, -.150, 1.503), 34, (.80, 1, 1), sym=False, core=.35)
    S.scale((0, -.150, 1.530), 24, (.84, 1, 1), sym=False, core=.3)
    S.push((0, -.166, 1.503), 24, (0, 3.2, 2.6), sym=False)
    S.push((0, -.158, 1.517), 16, (0, 1.4, .4), sym=False)
    S.push((.0125, -.150, 1.498), 11, (-.6, .8, 1.4))
    S.push((0, -.152, 1.4915), 10, (0, .4, 1.0), sym=False)

    # --- mouth: narrower base, fuller lips, gentle closed smile ------------------------
    S.scale((0, -.145, 1.4665), 36, (.92, 1, 1), sym=False, core=.3)
    S.push((0, -.146, 1.4640), 30, (0, 0, 1.5), sym=False, ani=(1.3, 1, .85))
    S.push((.0265, -.138, 1.4675), 21, (1.9, 2.0, 4.2), ani=(1, 1, 1))                 # corners up / back (wide falloff)
    S.push((.0275, -.136, 1.4690), 7, (.2, .9, .3))                                   # corner dimple
    S.push((0, -.156, 1.4660), 12, (0, 0, .5), sym=False)
    S.push((0, -.156, 1.4725), 7, (0, -.7, .5), sym=False, ani=(2.0, 1, .8))        # upper vermilion
    S.push((0, -.154, 1.4610), 8, (0, -1.1, -.5), sym=False, ani=(1.5, 1, .8))      # lower lip body
    S.push((0, -.150, 1.4520), 8, (0, 1.2, .4), sym=False, ani=(2.0, 1, .8))        # crease under the lip

    # --- cheeks: apple of the cheek, hollow filled ------------------------------------
    S.push((.042, -.125, 1.499), 26, (1.2, -2.8, 2.0))
    S.push((.050, -.100, 1.470), 32, (1.2, -2.0, 0))
    # --- chin: small, rounded, slightly forward ----------------------------------------
    S.scale((0, -.130, 1.432), 32, (.82, 1, 1), sym=False, core=.2)
    S.push((0, -.142, 1.434), 18, (0, -1.4, .6), sym=False)
    S.push((.042, -.095, 1.440), 30, (-3.0, 0, 2.0))
    return lips_form(S.p)


# lip border curves in the frontal plane, |x| -> z ------------------------------------
LIP_X = .0238


def lip_curves(x):
    u = np.clip(np.abs(x) / LIP_X, 0, 1)
    seam = 1.4696 - .0004 * np.cos(u * np.pi * 1.0) + .0024 * u ** 2.2
    up = seam + .0066 * (1 - u ** 2.3) ** .85 + .0011 * np.exp(-((u - .27) / .13) ** 2) - .0008 * np.exp(-(u / .10) ** 2)
    lo = seam - .0092 * (1 - u ** 2.5) ** .80
    return seam, up, lo


def lip_mask(p, soft=.0007):
    """1 inside the vermilion, signed-distance style soft edge (frontal projection)"""
    x, y, z = p.T
    seam, up, lo = lip_curves(x)
    d = np.minimum(up - z, z - lo)
    d = np.minimum(d, (LIP_X + .0006 - np.abs(x)) * .8)
    front = y < -.118
    return sstep(-soft, soft, d) * front, d * front - (~front) * .01


def lips_form(p):
    """give the vermilion a real cushion that agrees with the colour mask"""
    m, d = lip_mask(p)
    x, y, z = p.T
    seam, up, lo = lip_curves(x)
    u = np.clip(np.abs(x) / LIP_X, 0, 1)
    fall = (1 - u ** 3)
    outer = y < -.1405 - 0 * u
    tup = np.clip((z - seam) / (up - seam + 1e-6), 0, 1)
    tlo = np.clip((seam - z) / (seam - lo + 1e-6), 0, 1)
    c = np.where(z > seam, np.sin(np.pi * np.clip(tup, 0, 1)) ** .8 * .0004, np.sin(np.pi * np.clip(tlo, 0, 1)) ** .8 * .0007)
    p[:, 1] -= c * m * fall * outer
    # crisp white-roll just above the upper border and slight shadow under the lower one
    p[:, 1] -= .00028 * np.exp(-((z - up - .0006) / .0009) ** 2) * fall * outer
    p[:, 1] += .00035 * np.exp(-((z - lo + .0009) / .0011) ** 2) * fall * outer
    return p


def lid_ring(co, n=120, side=1):
    """points of the visible aperture (skin just outside the eyeball) in angular order for one eye"""
    c = EYE_C * [side, 1, 1]
    q = co - c
    R = np.linalg.norm(q, axis=1)
    m = np.where((R < .024) & (R > EYE_R - .0001) & (q[:, 1] < -.002))[0]
    p = q[m]
    ang = np.arctan2(p[:, 2], p[:, 0] * side)
    r = np.hypot(p[:, 0], p[:, 2])
    th = np.linspace(-np.pi, np.pi, n, endpoint=False)
    ids = []
    for a in th:
        k = np.where(np.abs(np.angle(np.exp(1j * (ang - a)))) < .06)[0]
        ids.append(m[k[np.argmin(r[k])]])
    return th, np.array(ids)


def lids(co0, co):
    """ordered skin vertex indices of the eyelid aperture ring for the +x eye, from base geometry co0"""
    q = co0 - EYE0
    m = np.where((np.linalg.norm(q, axis=1) < .030) & (q[:, 1] < -.0005))[0]
    p = q[m]
    ang = np.arctan2(p[:, 2], p[:, 0])
    r = np.hypot(p[:, 0], p[:, 2])
    out = []
    for a in np.linspace(-np.pi, np.pi, 97)[:-1]:
        k = np.where(np.abs(np.angle(np.exp(1j * (ang - a)))) < .07)[0]
        out.append(m[k[np.argmin(r[k])]])
    seen = []
    for i in out:
        if i not in seen:
            seen.append(i)
    return np.array(seen)
