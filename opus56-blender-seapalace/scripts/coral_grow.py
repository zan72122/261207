"""coral_grow — growth models of every coral species (numpy/numba, no bpy).  species(name) -> dict of parts."""
import os, sys, math, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import coral_core as cc
from scipy.spatial import cKDTree
from scipy.cluster.vq import kmeans2

GA = math.pi * (3 - math.sqrt(5))


def unit(v):
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def dome_dirs(n, polar_max, rng, relax=30, squash=1.0):
    """blue-noise directions on a dome (z up) from 0..polar_max degrees"""
    zmin = math.cos(math.radians(polar_max))
    m = n * 1
    i = np.arange(m) + .5
    z = 1 - (1 - zmin) * i / m
    a = i * GA + rng.uniform(0, 6.28)
    D = np.stack([np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z], -1)
    D = unit(D + rng.normal(0, 0.55 / math.sqrt(n), D.shape) * 1.3)
    rr = math.sqrt(2 * math.pi * (1 - zmin) / n)
    for _ in range(relax):
        t = cKDTree(D)
        d, j = t.query(D, 7)
        f = 0
        for q in range(1, 7):
            v = D - D[j[:, q]]
            f = f + v / (d[:, q:q + 1] + 1e-6) * np.maximum(0, rr * 1.02 - d[:, q:q + 1])
        D = unit(D + 0.18 * f)
        low = D[:, 2] < zmin
        D[low, 2] = zmin; D = unit(D)
    return D


def hermite(p0, t0, p1, t1, n):
    u = np.linspace(0, 1, n)[:, None]
    L = np.linalg.norm(p1 - p0)
    return ((2 * u ** 3 - 3 * u ** 2 + 1) * p0 + (u ** 3 - 2 * u ** 2 + u) * L * t0 + (-2 * u ** 3 + 3 * u ** 2) * p1 + (u ** 3 - u ** 2) * L * t1)


class Tree:
    """collects branches: each branch = path (n,3), radii (n,), s = distance from its growing tip (n,)"""

    def __init__(self):
        self.S, self.G, self.meta, self.br = [], [], [], []

    def add(self, P, r, s_tip, rand, order=0, corallites=True, flat=1.0, axis=(1, 0, 0), alive=1.0):
        P = np.asarray(P, float); n = len(P)
        r = np.broadcast_to(np.asarray(r, float), (n,)).copy()
        g = len(self.br)
        seg = np.hstack([P[:-1], P[1:], r[:-1, None], r[1:, None], np.full((n - 1, 1), flat), np.tile(np.asarray(axis, float), (n - 1, 1))])
        self.S.append(seg); self.G.append(np.full(n - 1, g))
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        s = s_tip + (L[-1] - L)
        self.meta.append(np.stack([s[:-1], s[1:], np.full(n - 1, rand), np.full(n - 1, float(order)), np.full(n - 1, alive)], -1))
        self.br.append(dict(P=P, r=r, s=s, L=L, rand=rand, order=order, cor=corallites))
        return g

    def arrays(self):
        return np.concatenate(self.S), np.concatenate(self.G), np.concatenate(self.meta)


def tangent(P):
    return unit(np.gradient(P, axis=0))


def corallites(br, rng, spacing, L, r0, r1, cup, cupd, k, lean=0.8, s0=0.004, smax=9.0, grow=0.016, jitter=0.18, deep=0.06, sizevar=0.18, r_of=None):
    """radial corallites on one branch by jittered phyllotaxis, returns (n,11) splat rows + (n,) size"""
    P, r, s = br["P"], br["r"], br["s"]
    Lb = br["L"][-1]
    T = tangent(P)
    # frame
    ref = np.array([0.31, 0.17, 0.93]) if abs(T[0][2]) < .8 else np.array([0.9, 0.3, 0.1])
    out = []; size = []
    x = s0; a = rng.uniform(0, 6.28)
    xs, an = [], []
    while x < min(Lb, smax):
        rr = np.interp(Lb - x, br["L"], r)
        xs.append(x); an.append(a)
        x += spacing ** 2 * .87 / (2 * math.pi * (rr + 0.3 * L)) * rng.uniform(0.75, 1.25)
        a += GA + rng.normal(0, jitter)
    if not xs:
        return np.zeros((0, 11)), np.zeros(0)
    xs = np.array(xs); an = np.array(an); u = Lb - xs
    c = np.stack([np.interp(u, br["L"], P[:, i]) for i in range(3)], -1)
    t = unit(np.stack([np.interp(u, br["L"], T[:, i]) for i in range(3)], -1))
    rr = np.interp(u, br["L"], r)
    N = unit(np.cross(t, ref)); Bn = np.cross(t, N)
    q = np.cos(an)[:, None] * N + np.sin(an)[:, None] * Bn
    st = xs + s[-1]
    g = np.clip((st + 0.002) / grow, 0.42, 1) * (1 - 0.35 * np.clip((st - deep) / deep, 0, 1))
    g = g * np.exp(rng.normal(0, sizevar, len(xs)))
    le = lean * (1 + rng.normal(0, 0.15, len(xs)))
    d = unit(q + le[:, None] * t)
    base = c + q * (rr * 0.72)[:, None]
    tip = base + d * ((rr * 0.28 + L * g) / (d * q).sum(-1))[:, None] * 0.9
    n = len(xs)
    C = np.hstack([base, tip, (r0 * g)[:, None], (r1 * g)[:, None], (cup * g)[:, None], (cupd * g)[:, None], np.full((n, 1), k)])
    return C, g


# ------------------------------------------------------------------ digitate / corymbose Acropora
def digitate(name, seed, n_tip=270, R=(0.30, 0.30, 0.30), polar=108, zc=0.07, levels=((30, .34), (95, .62)), r_tip=.0062, r_mid=.0098, r_base=.0118,
             upbias=.16, rough=.10, jit=.05, twin=.16, bud=.35, vox=.001, target=1_450_000, cor=None, kblend=.006, wob=.0035, hub=.55, trunk_r=.02, lean_xy=(0, 0),
             flat=1.0, flat_axis=(0, 0, 1), prev_frac=1 / 6):
    """flat>1 squashes every branch's cross-section along flat_axis — with a generous hub/kblend this fuses
    neighbouring fingers into a continuous sheet (used for table / leaf / fan forms instead of a loose dome).
    Returns {"final": {...}, "preview": {...}} (preview = same field, further-decimated + re-skinned)."""
    rng = np.random.default_rng(seed)
    cor = dict(dict(spacing=.0060, L=.0020, r0=.00185, r1=.00145, cup=.00085, cupd=.0007, k=.0012), **(cor or {}))
    R = np.array(R, float)
    c0 = np.array([0, 0, zc])
    D = dome_dirs(n_tip, polar, rng)
    prof = 1 + rough * cc.fbm(D + seed * 3.1, 1.6, 2, seed) * 1.6
    rad = prof * (1 + rng.normal(0, jit, n_tip))
    tips = c0 + D * R * rad[:, None] + np.array([lean_xy[0], lean_xy[1], 0]) * D[:, 2:3]
    tips[:, 2] = np.maximum(tips[:, 2], 0.012 + 0.03 * rng.random(n_tip))
    T = Tree()
    # hierarchical junctions
    lv = []
    pts = unit(tips - c0)
    lab_prev = np.arange(n_tip); X = pts.copy()
    chain = []
    for (n, f) in reversed(levels):
        cen, lab = kmeans2(X, n, minit="++", seed=int(rng.integers(1 << 30)), iter=30)
        used = np.unique(lab); mp = -np.ones(n, int); mp[used] = np.arange(len(used))
        lab = mp[lab]; cen = unit(cen[used])
        chain.append((cen, lab, f)); X = cen
    # positions: node radius follows the dome profile of its direction
    def rprof(d):
        return R * (1 + rough * cc.fbm(d + seed * 3.1, 1.6, 2, seed) * 1.6)[:, None]
    pos = [tips]; labs = []
    for cen, lab, f in chain:
        fj = f * (1 + rng.normal(0, .10, len(cen)))[:, None]
        pos.append(c0 + cen * rprof(cen) * fj + rng.normal(0, .006, cen.shape) - np.array([0, 0, .012]) * (1 - f)); labs.append(lab)
    up = np.array([0, 0, 1.])
    root = np.array([0, 0, zc - 0.05])
    # radii of nodes (pipe-ish, compressed)
    nr = [np.full(n_tip, r_base)]
    for i, lab in enumerate(labs):
        c = np.bincount(lab, minlength=len(pos[i + 1]))
        nr.append(np.minimum(r_base * (1.02 + .17 * np.sqrt(c)) * (1.18 if i else 1.0), trunk_r))
    brand = rng.random(n_tip)
    prim_rand = [None] * len(pos)
    # trunk pieces, from the root outward
    dirs = [None] * len(pos)
    top = len(pos) - 1
    for lvl in range(top, 0, -1):
        for i in range(len(pos[lvl])):
            p1 = pos[lvl][i]
            if lvl == top:
                p0 = root + unit(p1 - root) * [1, 1, .6] * 0.03; t0 = unit(p1 - root); rA = nr[lvl][i] * 1.25
            else:
                pa = labs[lvl][i]; p0 = pos[lvl + 1][pa]; t0 = dirs[lvl + 1][pa]; rA = nr[lvl + 1][pa] * .95
            t1 = unit(unit(p1 - p0) * .6 + unit(p1 - c0) * .6 + up * upbias * .5)
            if dirs[lvl] is None: dirs[lvl] = np.zeros_like(pos[lvl])
            dirs[lvl][i] = t1
            P = hermite(p0, unit(t0 * .5 + unit(p1 - p0) * .7), p1, t1, 6)
            # the supporting trunk hierarchy stays round & solid even when flat>1 (only the spreading crown is
            # squashed) — a flattened pedestal would leave the fused crown resting on a too-thin, gap-prone core.
            T.add(P, np.linspace(rA, nr[lvl][i], 6), .10 + .05 * lvl, rng.random(), order=lvl, corallites=(lvl == 1))
    Cs = []
    ax = []
    for i in range(n_tip):
        pa = labs[0][i]; p0 = pos[1][pa]; t0 = dirs[1][pa]; p1 = tips[i]
        ln = np.linalg.norm(p1 - p0)
        t1 = unit(unit(p1 - p0) + D[i] * .35 + up * upbias + rng.normal(0, .07, 3))
        n = 12
        P = hermite(p0, unit(t0 * .35 + unit(p1 - p0) * .8), p1, t1, n)
        u = np.linspace(0, 1, n)
        w = np.stack([cc.fbm(P + 7.7 * a + i * .37, 22, 2, seed + a) for a in range(3)], -1)
        P = P + w * (wob * np.sin(np.pi * np.minimum(u * 1.0, 1)) ** .7)[:, None]
        s = (1 - u) * ln
        sc = math.exp(rng.normal(0, .075))
        # digitate finger: slow taper, blunt conical end
        r = np.interp(s, [0, .004, .014, .035, .08, .3], np.array([r_tip * .80, r_tip * .98, (r_tip + r_mid) / 2 * 1.02, r_mid, r_base * .98, r_base * 1.03])) * sc
        P2 = np.concatenate([P[:-1], [p1 - t1 * .014, p1 - t1 * .004, p1]]); s2 = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P2, axis=0), axis=1))])
        s2 = s2[-1] - s2; good = np.concatenate([s2[:-3] > .018, [True] * 3]); P2 = P2[good]; s2 = s2[good]
        r2 = np.interp(s2, [0, .004, .014, .035, .08, .3], np.array([r_tip * .80, r_tip * .98, (r_tip + r_mid) / 2 * 1.02, r_mid, r_base * .98, r_base * 1.03])) * sc
        T.add(P2, r2, 0.0, brand[i], order=0, flat=flat, axis=flat_axis)
        ax.append((p1, t1, sc))
        # twin: finger forks near its end
        if rng.random() < twin and ln > .05:
            sf = rng.uniform(.018, .042); pf = np.array([np.interp(sf, s2[::-1], P2[::-1, a]) for a in range(3)])
            side = unit(np.cross(t1, rng.normal(0, 1, 3)))
            td = unit(t1 + side * rng.uniform(.55, .85)); e = pf + unit(t1 + side * .5) * sf * rng.uniform(.75, .98) + side * .004
            Pb = hermite(pf, td, e, unit(t1 + side * .28), 6); sb = np.linspace(np.linalg.norm(e - pf), 0, 6)
            T.add(Pb, np.interp(sb, [0, .004, .014, .035], [r_tip * .76, r_tip * .92, r_mid * .86, r_mid * .9]) * sc, 0, np.clip(brand[i] + rng.normal(0, .1), 0, 1), order=0, flat=flat, axis=flat_axis)
            ax.append((e, unit(t1 + side * .28), sc * .93))
        # incipient side buds
        if rng.random() < bud and ln > .06:
            for _ in range(rng.integers(1, 3)):
                sf = rng.uniform(.03, .075); pf = np.array([np.interp(sf, s2[::-1], P2[::-1, a]) for a in range(3)])
                side = unit(np.cross(t1, rng.normal(0, 1, 3)))
                l = rng.uniform(.013, .024); td = unit(t1 * .9 + side)
                Pb = np.stack([pf, pf + td * l * .6, pf + td * l + t1 * .003])
                T.add(Pb, np.array([r_tip * .9, r_tip * .72, r_tip * .52]), .004, np.clip(brand[i] + rng.normal(0, .1), 0, 1), order=0, corallites=True, flat=flat, axis=flat_axis)
    # encrusting base: overlapping blobs with a skirt that dips below z=0
    nbp = 26
    a = np.arange(nbp) * GA; rr = np.sqrt((np.arange(nbp) + .5) / nbp) * hub * R[0] * .62
    for j in range(nbp):
        p = np.array([math.cos(a[j]) * rr[j], math.sin(a[j]) * rr[j], .012 - .02 * (rr[j] / (hub * R[0])) + rng.normal(0, .006)])
        T.add(np.stack([p, p + [0, 0, .012]]), rng.uniform(.026, .044) * (R[0] / .3), .30, rng.random(), order=5, corallites=False, alive=0)
    S, G, M = T.arrays()
    f = cc.Field(S, G, vox, k=kblend, noise=((.0009, 90), (.0004, 260)), reach=.0045, seed=seed)
    # radial corallites
    for b in T.br:
        if not b["cor"] or b["order"] > 1: continue
        C, g = corallites(b, rng, smax=.17, **cor)
        if len(C): Cs.append(C)
    C = np.concatenate(Cs)
    e = f.dist(C[:, 3:6] + unit(C[:, 3:6] - C[:, 0:3]) * C[:, 7:8] * .6)
    C = C[(e > .0002) & (e < 100)]
    f.splat(C)
    # axial corallite: a small rounded tube at every growing tip
    A = np.array([np.concatenate([p - t * .004, p + t * .0026 * q, [r_tip * .62 * q, r_tip * .46 * q, r_tip * .21 * q, .0010, .0018]]) for p, t, q in ax])
    f.splat(A)
    Vh, Fh, N = f.mesh()
    inner = np.linalg.norm((Vh - c0) / R, axis=1)
    W = np.clip((inner - .50) / .25, .04, 1) ** 2
    W *= np.where(Vh[:, 2] < .0, .1, 1)
    # decimate straight from the high-res surface-nets mesh for *both* lods (chaining a second pass off the
    # already-decimated "final" mesh plateaus well short of target — its remaining edges are the hard ones).
    V, F = cc.decimate(Vh, Fh, target, W, vox)
    out = finish(V, F, f, M, dict(C=C, A=A), S)
    Vp, Fp = cc.decimate(Vh, Fh, max(1500, int(target * prev_frac)), W, vox, maxiter=260)
    prev = finish(Vp, Fp, f, M, dict(C=C, A=A), S)
    print(f"  {name}: {len(F)} tris (preview {len(Fp)}), {len(C)} corallites, {len(ax)} tips", flush=True)
    return {"final": out, "preview": prev}


# ------------------------------------------------------------------ tree-form (thick erect branching colony)
def treeform(name, seed, trunk_h=.20, trunk_r0=.040, levels=6, fork=(2, 4), spread=28, len_decay=.74, r_decay=.72,
             grav=.10, jit=.18, min_r=.009, cor=None, vox=.0018, target=340_000, flat=1.0, flat_axis=(0, 0, 1),
             prev_frac=1 / 6, n_trunks=1, trunk_spread=18):
    """recursive forking tree (staghorn/robust-branch style): few thick erect branches, not a corymbose dome."""
    rng = np.random.default_rng(seed)
    cor = dict(dict(spacing=.0115, L=.0036, r0=.0034, r1=.0027, cup=.0017, cupd=.0014, k=.0021), **(cor or {}))
    T = Tree()
    tips = []

    def grow(p0, d0, r0, length, lvl, order):
        d1 = unit(d0 + np.array([0., 0., grav]) + rng.normal(0, jit, 3))
        P = hermite(p0, d0, p0 + d1 * length, d1, 6)
        r1 = max(r0 * r_decay, min_r)
        T.add(P, np.linspace(r0, r1, 6), 0.0, rng.random(), order=order, corallites=(lvl <= 1), flat=flat, axis=flat_axis)
        p1 = P[-1]
        if lvl <= 0 or r1 <= min_r * 1.05:
            tips.append((p1, d1, r1)); return
        nb = int(rng.integers(*fork))
        for b in range(nb):
            ang = math.radians(spread * (.55 + .70 * rng.random()))
            az = (b / nb) * 2 * math.pi + rng.uniform(-.6, .6)
            ref = np.array([.37, .21, .9]) if abs(d1[2]) < .85 else np.array([.9, .25, .1])
            Nn = unit(np.cross(d1, ref)); Bn = np.cross(d1, Nn)
            nd = unit(math.cos(ang) * d1 + math.sin(ang) * (math.cos(az) * Nn + math.sin(az) * Bn))
            grow(p1, nd, r1, length * len_decay * rng.uniform(.85, 1.12), lvl - 1, order + 1)
    for ti in range(n_trunks):
        if n_trunks == 1:
            d0 = np.array([0., 0., 1.])
        else:
            ang = math.radians(trunk_spread * (.4 + .7 * rng.random()))
            az = (ti / n_trunks) * 2 * math.pi + rng.uniform(-.4, .4)
            d0 = unit(np.array([math.sin(ang) * math.cos(az), math.sin(ang) * math.sin(az), math.cos(ang)]))
        grow(np.array([0., 0., .015]), d0, trunk_r0 * rng.uniform(.9, 1.0), trunk_h * rng.uniform(.9, 1.08), levels, 0)
    nbp = 12
    for j in range(nbp):
        a = j * GA; rr = math.sqrt((j + .5) / nbp) * trunk_r0 * 3.0
        p = np.array([math.cos(a) * rr, math.sin(a) * rr, .01])
        T.add(np.stack([p, p + [0, 0, .01]]), rng.uniform(.014, .024), .0, rng.random(), order=levels + 2,
              corallites=False, alive=0, flat=flat, axis=flat_axis)
    S, G, M = T.arrays()
    f = cc.Field(S, G, vox, k=.011, noise=((.0013, 65), (.0006, 210)), reach=.006, seed=seed)
    Cs = []
    for b in T.br:
        if not b["cor"]:
            continue
        C, g = corallites(b, rng, smax=b["L"][-1], **cor)
        if len(C):
            Cs.append(C)
    C = np.concatenate(Cs) if Cs else np.zeros((0, 11))
    if len(C):
        e = f.dist(C[:, 3:6] + unit(C[:, 3:6] - C[:, 0:3]) * C[:, 7:8] * .6)
        C = C[(e > .0002) & (e < 100)]
        f.splat(C)
    A = np.array([np.concatenate([p - d * .011, p + d * .007 * 1.0, [r * .56, r * .40, r * .18, .0018, .0030]]) for p, d, r in tips]) if tips else np.zeros((0, 11))
    if len(A):
        f.splat(A)
    Vh, Fh, N = f.mesh()
    Wt = np.ones(len(Vh))
    V, F = cc.decimate(Vh, Fh, target, Wt, vox)
    out = finish(V, F, f, M, dict(C=C, A=A), S)
    Vp, Fp = cc.decimate(Vh, Fh, max(1500, int(target * prev_frac)), Wt, vox, maxiter=260)
    prev = finish(Vp, Fp, f, M, dict(C=C, A=A), S)
    print(f"  {name}: {len(F)} tris (preview {len(Fp)}), {len(tips)} tips tree", flush=True)
    return {"final": out, "preview": prev}


# ------------------------------------------------------------------ simple displaced-icosphere shapes (rocks, pebbles,
# shell fragments, sponges, soft corals, brain coral) — no SDF field needed, solid real-thickness meshes.
def _mesh_attrs(V, F, seed, cell, scales_occ, scales_cav):
    N = cc.vnormals(V, F)
    rand = (cc.fbm(V * 6 + seed, 1.0, 3, seed + 2) * .5 + .5).astype(np.float32)
    w = np.full(len(V), cell ** 2)
    occ = cc.broad_occlusion(V, N, V, w, cell, scales_occ).astype(np.float32)
    cav = cc.broad_occlusion(V, N, V, w, cell * .4, scales_cav).astype(np.float32)
    return N, rand, occ, cav


def quad2tri(Fq):
    return np.vstack([Fq[:, [0, 1, 2]], Fq[:, [0, 2, 3]]]).astype(np.int32)


def join2(Va, Fa, Vb, Fb):
    return np.vstack([Va, Vb]), np.vstack([Fa, Fb + len(Va)])


def boulder(name, seed, R=(.14, .11, .09), subdiv=5, big=.16, mid=.0, fine=.02, ribs=0, flatten=0.0, _preview=False):
    """generic displaced icosphere — rocks, pebbles, shell fragments (with ribs+flatten)."""
    rng = np.random.default_rng(seed)
    D, F = cc.icosphere(subdiv if not _preview else max(2, subdiv - 2))
    b = cc.fbm(D * 1.1 + seed * 4.4, 1.2, 3, seed)
    m = cc.fbm(D * 3.4 + seed * 1.7, 1.0, 3, seed + 9)
    fi = cc.fbm(D * 14 + seed * 0.3, 1.0, 3, seed + 17)
    rad = 1 + big * b + mid * np.sign(m) * np.abs(m) ** .6 + fine * fi
    if ribs:
        ang = np.arctan2(D[:, 1], D[:, 0])
        rad = rad * (1 + 0.055 * np.sin(ang * ribs + seed))
    V = D * np.array(R) * rad[:, None]
    if flatten:
        low = D[:, 2] < 0
        V[low, 2] *= (1 - flatten)
    V[:, 2] -= V[:, 2].min()
    N, rand, occ, cav = _mesh_attrs(V, F, seed, max(R) * .06, (max(R) * .22, max(R) * .5), (max(R) * .05, max(R) * .11))
    h = ((V[:, 2]) / (V[:, 2].max() + 1e-6)).astype(np.float32)
    out = dict(V=V.astype(np.float32), F=F.astype(np.int32), attrs=dict(rand=rand, occ=occ, cavity=cav, h=h))
    if _preview:
        return out
    prev = boulder(name, seed, R, subdiv, big, mid, fine, ribs, flatten, _preview=True)
    print(f"  {name}: {len(F)} tris boulder (preview {len(prev['F'])})", flush=True)
    return {"final": out, "preview": prev}


def brain_boulder(name, seed, R=(.17, .14, .115), subdiv=7, ridge_amp=.0062, ridge_freq=2.3, warp_amp=1.8,
                   groove_round=.68, flatten_bottom=.4, _preview=False):
    # subdiv must stay high enough to sample the ridge wavelength smoothly (coarse facets read as a hole-grid,
    # exactly the tripophobia-adjacent look that is banned) — keep roughly >=10 vertices per groove period.
    rng = np.random.default_rng(seed)
    D, F = cc.icosphere(subdiv if not _preview else max(2, subdiv - 2))
    lumps = cc.fbm(D * 1.6 + seed * 5.1, 1.3, 3, seed)
    rad = 1 + 0.085 * lumps
    V = D * np.array(R) * rad[:, None]
    z0 = -R[2] * flatten_bottom
    low = V[:, 2] < z0
    V[low, 2] = z0 + (V[low, 2] - z0) * .22
    phi = cc.fbm(D * 1.3 + seed * 2.3, 1.0, 4, seed + 11) * warp_amp
    u = (D[:, 0] * .7 + D[:, 1] * .5 + D[:, 2] * .3) * ridge_freq * 2 * math.pi + phi * 7.0
    ridge = np.abs(np.sin(u))
    groove = np.clip(1 - ridge / groove_round, 0, 1) ** 2
    N0 = cc.vnormals(V, F)
    disp = -ridge_amp * groove + .22 * ridge_amp * cc.fbm(D * 9 + seed * 7, 1.0, 3, seed + 5)
    V = V + N0 * disp[:, None]
    V[:, 2] -= V[:, 2].min()
    N, rand, occ, cav = _mesh_attrs(V, F, seed, max(R) * .05, (max(R) * .18, max(R) * .4), (max(R) * .045, max(R) * .1))
    h = ((V[:, 2]) / (V[:, 2].max() + 1e-6)).astype(np.float32)
    out = dict(V=V.astype(np.float32), F=F.astype(np.int32),
               attrs=dict(rand=rand, occ=occ, cavity=cav, groove=groove.astype(np.float32), h=h))
    if _preview:
        return out
    prev = brain_boulder(name, seed, R, subdiv, ridge_amp, ridge_freq, warp_amp, groove_round, flatten_bottom, _preview=True)
    print(f"  {name}: {len(F)} tris brain (preview {len(prev['F'])})", flush=True)
    return {"final": out, "preview": prev}


def soft_coral(name, seed, cap_R=(.09, .09, .05), stalk_h=.055, stalk_r=(.020, .013), subdiv=4, lobes=6,
               lobe_amp=.022, rim_wave=.012, puff=.012, _preview=False):
    rng = np.random.default_rng(seed)
    D, Fc = cc.icosphere(subdiv if not _preview else max(2, subdiv - 2))
    V = D * np.array(cap_R)
    ang = np.arctan2(D[:, 1], D[:, 0])
    r_xy = np.linalg.norm(D[:, :2], axis=1) + 1e-6
    side = np.clip(-D[:, 2] + .35, 0, 1)
    lobe = np.cos(ang * lobes + rng.uniform(0, 6.28)) * side
    V[:, 0] += D[:, 0] / r_xy * lobe * lobe_amp
    V[:, 1] += D[:, 1] / r_xy * lobe * lobe_amp
    top = np.clip(D[:, 2], 0, 1)
    V[:, 2] += top * puff * (cc.fbm(D * 6 + seed, 1.0, 3, seed + 3) * .5 + .5)
    V[:, 2] += rim_wave * np.sin(ang * 9 + seed) * np.clip(1 - np.abs(D[:, 2]) * 1.4, 0, 1) * np.clip(-D[:, 2] + .4, 0, 1)
    V[:, 2] -= cap_R[2] * 0.15
    cap_bottom = V[:, 2].min()
    path = np.stack([np.zeros(6), np.zeros(6), np.linspace(cap_bottom - stalk_h, cap_bottom + cap_R[2] * .1, 6)], -1)
    radii = np.linspace(stalk_r[0], stalk_r[1], 6)
    Vs, Fs = cc.tube_np(path, radii, sides=10)
    Ft = quad2tri(Fs)
    V, F = join2(V.astype(np.float64), Fc.astype(np.int32), Vs, Ft)
    V[:, 2] -= V[:, 2].min()
    N, rand, occ, cav = _mesh_attrs(V, F, seed, max(cap_R) * .06, (max(cap_R) * .22, max(cap_R) * .5), (max(cap_R) * .05, max(cap_R) * .12))
    h = ((V[:, 2]) / (V[:, 2].max() + 1e-6)).astype(np.float32)
    out = dict(V=V.astype(np.float32), F=F.astype(np.int32), attrs=dict(rand=rand, occ=occ, cavity=cav, h=h))
    if _preview:
        return out
    prev = soft_coral(name, seed, cap_R, stalk_h, stalk_r, subdiv, lobes, lobe_amp, rim_wave, puff, _preview=True)
    print(f"  {name}: {len(F)} tris soft-coral (preview {len(prev['F'])})", flush=True)
    return {"final": out, "preview": prev}


def sponge(name, seed, R=(.05, .05, .078), subdiv=4, crater=.5, rim_wave=.012, _preview=False):
    rng = np.random.default_rng(seed)
    D, F = cc.icosphere(subdiv if not _preview else max(2, subdiv - 2))
    V = D * np.array(R)
    top = np.clip((D[:, 2] - .1) / .9, 0, 1)
    crat = np.clip(1 - np.linalg.norm(D[:, :2], axis=1) / .55, 0, 1) * top
    V[:, 2] -= crat * R[2] * crater
    ang = np.arctan2(D[:, 1], D[:, 0])
    rr = 1 + rim_wave * np.sin(ang * 8 + seed) * (1 - top) + .03 * cc.fbm(D * 9 + seed, 1.0, 3, seed + 4)
    V[:, 0] *= rr; V[:, 1] *= rr
    V[:, 2] -= V[:, 2].min()
    N, rand, occ, cav = _mesh_attrs(V, F, seed, max(R) * .07, (max(R) * .22, max(R) * .5), (max(R) * .05, max(R) * .12))
    h = ((V[:, 2]) / (V[:, 2].max() + 1e-6)).astype(np.float32)
    out = dict(V=V.astype(np.float32), F=F.astype(np.int32), attrs=dict(rand=rand, occ=occ, cavity=cav, h=h))
    if _preview:
        return out
    prev = sponge(name, seed, R, subdiv, crater, rim_wave, _preview=True)
    print(f"  {name}: {len(F)} tris sponge (preview {len(prev['F'])})", flush=True)
    return {"final": out, "preview": prev}


def finish(V, F, f, M, cor, S, occ_scales=(.012, .03, .06), ao=(.0015, .003), cell=.008):
    """per-vertex attributes: tipd (m from growing tip), rand, order, rim (corallite rim), axial, cavity, occ, alive"""
    N = cc.vnormals(V, F)
    si, t, d = f.seg_attr(V)
    ok = si >= 0; si = np.maximum(si, 0)
    s = M[si, 0] * (1 - t) + M[si, 1] * t
    at = dict(tipd=np.where(ok, s, .3), rand=M[si, 2], order=M[si, 3], alive=M[si, 4])
    if cor and "C" in cor and len(cor["C"]):
        C = cor["C"]
        ax = unit(C[:, 3:6] - C[:, 0:3]); ap = C[:, 3:6] + ax * C[:, 7:8] * .75
        dd, j = cKDTree(ap).query(V, 1, workers=8)
        v = V - ap[j]; h = (v * ax[j]).sum(1); r = np.linalg.norm(v - h[:, None] * ax[j], axis=1) / C[j, 7]
        at["rim"] = np.clip(1 - np.abs(h) / (C[j, 7] * 1.5), 0, 1) * np.clip(1.6 - r, 0, 1)
        at["mouth"] = np.clip(1 - r / .62, 0, 1) * np.clip(1 - np.abs(h) / (C[j, 7] * 1.4), 0, 1)
    if cor and "A" in cor and len(cor["A"]):
        A = cor["A"]; ax = unit(A[:, 3:6] - A[:, 0:3]); dd, j = cKDTree(A[:, 3:6]).query(V, 1, workers=8)
        at["axial"] = np.clip(1.5 - dd / (A[j, 6] * 1.6), 0, 1)
    at["cavity"] = f.ao(V, N, ao)
    L = np.linalg.norm(S[:, 3:6] - S[:, :3], axis=1)
    n = np.maximum(2, np.ceil(L / (cell * .5)).astype(int)); P = []; Wt = []
    for q in range(len(S)):
        u = (np.arange(n[q]) + .5) / n[q]; r = S[q, 6] + (S[q, 7] - S[q, 6]) * u
        P.append(S[q, :3] + (S[q, 3:6] - S[q, :3]) * u[:, None]); Wt.append(math.pi * r * r * L[q] / n[q] / max(S[q, 8], 1))
    at["occ"] = cc.broad_occlusion(V, N, np.concatenate(P), np.concatenate(Wt), cell, occ_scales)
    return dict(V=V.astype(np.float32), F=F.astype(np.int32), attrs={k: np.asarray(v, np.float32) for k, v in at.items()})


SPECIES = {
    # --- Acropora dome/finger family (SDF growth, shared coral_mat skin) -------------------------------------
    "acro_yellow_a": lambda: digitate("acro_yellow_a", 11, 285, R=(.31, .29, .31), polar=106, zc=.075, target=300_000),
    "acro_yellow_b": lambda: digitate("acro_yellow_b", 23, 255, R=(.27, .33, .28), polar=114, zc=.065, jit=.075,
                                       levels=((26, .32), (88, .60)), target=270_000),
    "acro_brown_finger": lambda: digitate(
        "acro_brown_finger", 31, 150, R=(.27, .25, .21), polar=94, zc=.05, levels=((16, .32), (48, .60)),
        r_tip=.0105, r_mid=.0158, r_base=.0195, upbias=.32, rough=.17, jit=.09, twin=.34, bud=.58,
        trunk_r=.032, hub=.64, kblend=.009, wob=.004,
        cor=dict(spacing=.0105, L=.0035, r0=.0034, r1=.0027, cup=.0016, cupd=.0013, k=.0019), target=330_000),
    "cauliflower_pink": lambda: digitate(
        "cauliflower_pink", 42, 380, R=(.165, .165, .145), polar=150, zc=.04, levels=((38, .34), (125, .62)),
        r_tip=.0038, r_mid=.0055, r_base=.0072, upbias=.12, rough=.22, jit=.12, twin=.44, bud=.62,
        trunk_r=.013, hub=.60, kblend=.0055, wob=.005,
        cor=dict(spacing=.0034, L=.0012, r0=.0011, r1=.0009, cup=.0005, cupd=.0004, k=.0008), target=200_000),
    "table_pink": lambda: digitate(
        "table_pink", 55, 460, R=(.40, .40, .080), polar=96, zc=.05, levels=((34, .30), (110, .60)),
        r_tip=.0090, r_mid=.0125, r_base=.015, upbias=.03, rough=.05, jit=.04, twin=.08, bud=.10,
        trunk_r=.042, hub=.90, kblend=.026, wob=.0015, flat=2.4, flat_axis=(0, 0, 1),
        cor=dict(spacing=.0082, L=.0024, r0=.0023, r1=.0018, cup=.0011, cupd=.0009, k=.0014), target=260_000),
    "leaf_common": lambda: digitate(
        # broad separate flattened blades (not fully fused into one sheet — real foliose colonies are several
        # overlapping leaf-plates, not one disc), so this keeps kblend/hub near the dome-species defaults.
        "leaf_common", 66, 230, R=(.26, .15, .29), polar=135, zc=.06, levels=((22, .32), (72, .60)),
        r_tip=.0095, r_mid=.0135, r_base=.017, upbias=.20, rough=.10, jit=.08, twin=.18, bud=.22,
        trunk_r=.030, hub=.62, kblend=.009, wob=.004, flat=1.45, flat_axis=(0, 1, 0), target=170_000),
    "fan_purple": lambda: digitate(
        "fan_purple", 77, 420, R=(.33, .045, .30), polar=165, zc=.05, levels=((45, .30), (150, .58)),
        r_tip=.0028, r_mid=.0042, r_base=.0062, upbias=.10, rough=.08, jit=.06, twin=.22, bud=.10,
        trunk_r=.016, hub=.35, kblend=.0040, target=160_000),
    "tree_big": lambda: treeform("tree_big", 88, n_trunks=3, trunk_spread=22),
    # --- simple solid shapes (displaced icosphere, own materials) ---------------------------------------------
    "brain_green": lambda: brain_boulder("brain_green", 101),
    "soft_pink": lambda: soft_coral("soft_pink", 111),
    "soft_cream": lambda: soft_coral("soft_cream", 113, cap_R=(.072, .072, .040), lobes=5, rim_wave=.016),
    "sponge_barrel": lambda: sponge("sponge_barrel", 121),
    "sponge_tube": lambda: sponge("sponge_tube", 123, R=(.030, .030, .098), crater=.65, rim_wave=.02),
    "rock_angular": lambda: boulder("rock_angular", 131, R=(.16, .13, .10), subdiv=5, big=.17, mid=.10, fine=.025),
    "rock_round": lambda: boulder("rock_round", 132, R=(.13, .12, .10), subdiv=5, big=.10, mid=.0, fine=.015),
    "rock_slab": lambda: boulder("rock_slab", 133, R=(.19, .15, .07), subdiv=5, big=.08, fine=.02, flatten=.5),
    "shell_frag_a": lambda: boulder("shell_frag_a", 141, R=(.045, .035, .016), subdiv=3, big=.05, ribs=9, flatten=.6),
    "shell_frag_b": lambda: boulder("shell_frag_b", 143, R=(.030, .027, .012), subdiv=3, big=.04, ribs=7, flatten=.55),
    "pebble_a": lambda: boulder("pebble_a", 151, R=(.022, .018, .015), subdiv=3, big=.06, fine=.01),
    "pebble_b": lambda: boulder("pebble_b", 153, R=(.016, .014, .012), subdiv=2, big=.08, fine=.01),
}

# species whose material treats them as "living coral tissue" (coral.coral_mat, attrs tipd/rand/rim/mouth/occ/cavity)
TISSUE = ("acro_yellow_a", "acro_yellow_b", "acro_brown_finger", "cauliflower_pink", "table_pink", "leaf_common",
          "fan_purple", "tree_big")


def cached(name, lod="final", force=False):
    """returns dict(V,F,attrs) for the requested lod ("final" or "preview"); grows + caches both at once."""
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cache", "coral", name + ".npz")
    if force or not os.path.exists(p):
        t = time.time()
        d = SPECIES[name]()
        os.makedirs(os.path.dirname(p), exist_ok=True)
        payload = {}
        for k in ("final", "preview"):
            sub = d[k]
            payload[f"{k}_V"] = sub["V"]
            payload[f"{k}_F"] = sub["F"]
            for ak, av in sub["attrs"].items():
                payload[f"{k}_a_{ak}"] = av
        np.savez(p, **payload)
        print(f"[grow] {name} {time.time() - t:.1f}s final={len(d['final']['F'])}tris preview={len(d['preview']['F'])}tris", flush=True)
    z = np.load(p)
    pre = f"{lod}_a_"
    return dict(V=z[f"{lod}_V"], F=z[f"{lod}_F"], attrs={k[len(pre):]: z[k] for k in z.files if k.startswith(pre)})


if __name__ == "__main__":
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    for n in only or SPECIES:
        cached(n, force=True)
