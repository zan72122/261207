"""clam_shell.py — one closed, thick, fluted fan valve (Botticelli-scallop family) as pure numpy geometry.

Local frame: hinge at the origin, +Y towards the free margin, +X right, +Z out of the bowl's opening
(the bowl itself bulges to -Z).  The upper valve is the same surface mirrored in Z and rotated open.
"""
import numpy as np
import sealib as sl

TH_MAX = np.radians(88)
RIBS = 15


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rib(th):
    """0 in the grooves .. 1 on the rounded crests"""
    c = .5 + .5 * np.cos(th / TH_MAX * np.pi * RIBS)
    return c ** .72


def outline(th, R):
    """free margin: a generous fan, gently scalloped by the ribs"""
    k = np.abs(th) / TH_MAX
    base = R * (1 - .30 * k ** 2.4 - .16 * k ** 9)
    wob = 1 + .012 * np.sin(th * 2.3 + .6) + .007 * np.sin(th * 5.1 + 2)
    return base * wob * (1 + .040 * (rib(th) - .5) * (1 - k ** 6))


def bowl(th, s, depth):
    """bulge below the opening plane; steep behind the umbo, long easy slope to the lip, slight flare at the margin"""
    k = np.abs(th) / TH_MAX
    prof = np.sin(np.pi * np.clip(s, 0, 1) ** .60) ** .80
    side = np.clip(1 - k ** 3.2, 0, 1) ** .62
    flare = .055 * smooth(.80, 1.0, s) * (1 - k ** 4)
    return depth * prof * side + flare * 0


def surface(th, s, R, depth, flute):
    """mid surface (…,3)"""
    r = outline(th, R) * s
    x, y = r * np.sin(th), r * np.cos(th)
    k = np.abs(th) / TH_MAX
    amp = flute * s ** 1.15 * (1 - .75 * k ** 5)
    ruff = .030 * smooth(.72, 1.0, s) * np.sin(th * 4.0 + .8) * (1 - k ** 4)                 # slow, organic lip wave
    z = -bowl(th, s, depth) - amp * (rib(th) - .45) + ruff
    return np.stack([x, y, z], -1)


def _normals(P):
    a, b = np.gradient(P, axis=0), np.gradient(P, axis=1)
    n = np.cross(a, b)
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12
    n[:, 0] = n[:, 1]
    return np.where((n[..., 2:3] < 0), -n, n)                                                # always up, into the bowl


def valve(R=1.55, depth=.46, flute=.058, thick=.030, nt=620, ns=210, rim=9):
    """closed cross-section: inner s=0..1, rounded rim, outer s=1..0.  -> verts, faces, attrs"""
    th = np.linspace(-TH_MAX, TH_MAX, nt)
    s = np.linspace(0.012, 1, ns) ** .9
    T, S = np.meshgrid(th, s, indexing="ij")
    P = surface(T, S, R, depth, flute)
    N = _normals(P)
    k = np.abs(T) / TH_MAX
    t = thick * (.55 + .45 * smooth(0, .5, S)) * (1 - .8 * k ** 7)
    # growth lamellae only on the outside: many fine terraces plus a few strong ones
    j = sl.fbm(np.stack([T * 2.2, S * 3, S * 0 + 3], -1).reshape(-1, 3), 3).reshape(S.shape)
    g = S * 34 + 1.6 * (j - .5)
    saw = (g % 1.0) ** 2.2
    G = S * 7 + 1.1 * (j - .5)
    big = np.exp(-(((G % 1.0) - .5) / .10) ** 2)
    outer = P - N * (t + (.0045 * saw + .008 * big) * smooth(.05, .3, S))[..., None]
    inner = P + N * 0
    a = np.linspace(0, np.pi, rim + 2)[1:-1]
    c, h = .5 * (inner[:, -1] + outer[:, -1]), .5 * (inner[:, -1] - outer[:, -1])
    e = P[:, -1] - P[:, -2]
    e /= np.linalg.norm(e, axis=-1, keepdims=True)
    hl = np.linalg.norm(h, axis=-1, keepdims=True)
    lip = c[:, None] + np.cos(a)[None, :, None] * h[:, None] + np.sin(a)[None, :, None] * (e * hl)[:, None]
    V = np.concatenate([inner, lip, outer[:, ::-1]], 1)
    nv = V.shape[1]
    F = sl.grid_faces(nt, nv)
    sa = np.concatenate([S, np.ones((nt, rim)), S[:, ::-1]], 1)
    side = np.concatenate([np.zeros_like(S), np.broadcast_to(np.linspace(0, 1, rim + 2)[1:-1], (nt, rim)), np.ones_like(S)], 1)
    rb = np.broadcast_to(rib(th)[:, None], (nt, nv))
    ta = np.broadcast_to((th / TH_MAX)[:, None], (nt, nv))
    ga = np.concatenate([G, np.repeat(G[:, -1:], rim, 1), G[:, ::-1]], 1)
    attrs = {k_: np.ascontiguousarray(v).ravel() for k_, v in dict(sh_s=sa, sh_out=side, sh_rib=rb, sh_th=ta, sh_grow=ga).items()}
    return V.reshape(-1, 3), F, attrs


def mirrored(V, F):
    return V * np.array([1, 1, -1.0]), F[:, ::-1]


def open_rot(V, deg):
    """rotate about the hinge axis (X): 0 = closed on the lower valve, 90 = upright"""
    a = np.radians(deg)
    c, s = np.cos(a), np.sin(a)
    return np.stack([V[:, 0], V[:, 1] * c - V[:, 2] * s, V[:, 1] * s + V[:, 2] * c], -1)
