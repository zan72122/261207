"""clam_frill.py — silk frills that cradle the pearl.  Ruffles are real folded ribbons: the free edge is longer than
the root, so it buckles sideways into omega-shaped folds (the closed form below is the classic hyperbolic ruffle)."""
import numpy as np
import sealib as sl

# radius x, radius y, root height, ribbon length, outward lean (deg), folds, amplitude, layer colour 0..1
LAYERS = [
    dict(rx=.235, ry=.230, z=-.150, ln=.170, lean=24, m=11, amp=.034, lay=.0),
    dict(rx=.345, ry=.320, z=-.150, ln=.205, lean=38, m=13, amp=.044, lay=.25),
    dict(rx=.485, ry=.410, z=-.135, ln=.215, lean=50, m=15, amp=.050, lay=.6),
    dict(rx=.640, ry=.490, z=-.105, ln=.215, lean=58, m=17, amp=.052, lay=1.0),
]


def frill(q, seed, phase=0.0, nphi=1500, nt=34, center=(0, .72)):
    rng = np.random.default_rng(seed)
    ph = np.linspace(0, 2 * np.pi, nphi, endpoint=False)
    t = np.linspace(0, 1, nt)
    P, T = np.meshgrid(ph, t, indexing="ij")
    a = rng.uniform(0, 6.28, 6)
    # uneven fold spacing
    w = P + .10 * np.sin(2 * P + a[0]) + .07 * np.sin(3 * P + a[1]) + .035 * np.sin(5 * P + a[2])
    f = q["m"] * w + a[3]
    size = 1 + .35 * np.sin(3 * P + a[4]) + .18 * np.sin(7 * P + a[5])
    g = T ** 1.35
    sway = .10 * np.sin(phase + 2 * P + a[0]) * g
    lat = q["amp"] * size * g * (np.sin(f) + .28 * np.sin(2 * f + a[1]))
    tan = -q["amp"] * .82 * size * T ** 1.7 * np.sin(2 * f)
    fine = .10 * q["amp"] * T ** 4 * np.sin(3.1 * f + a[2])
    lean = np.radians(q["lean"] + 9 * np.sin(2 * P + a[3]) + 14 * T ** 2) + sway
    e = np.stack([np.cos(P), np.sin(P), 0 * P], -1)                       # outward
    tg = np.stack([-np.sin(P), np.cos(P), 0 * P], -1)
    up = np.array([0, 0, 1.0])
    ln = q["ln"] * (1 + .10 * np.sin(4 * P + a[4])) * T
    axis = np.sin(lean)[..., None] * e + np.cos(lean)[..., None] * up
    side = np.cos(lean)[..., None] * e - np.sin(lean)[..., None] * up
    base = np.stack([center[0] + q["rx"] * np.cos(P), center[1] + q["ry"] * np.sin(P), np.full_like(P, q["z"])], -1)
    V = base + axis * ln[..., None] + side * (lat + fine)[..., None] + tg * tan[..., None]
    V[..., 2] = np.maximum(V[..., 2], q["z"] - .03)
    F = sl.grid_faces(nphi, nt, closed_u=True)
    return V.reshape(-1, 3), F, dict(fr_t=T.ravel(), fr_layer=np.full(T.size, q["lay"]))


def cushion(center=(0, .72), nphi=220, nr=60):
    """gathered silk floor below the frills (only glimpsed between folds)"""
    ph = np.linspace(0, 2 * np.pi, nphi, endpoint=False)
    r = np.linspace(.0, 1, nr)
    P, R = np.meshgrid(ph, r, indexing="ij")
    z = -.20 + .012 * np.sin(24 * P) * R + .05 * R ** 3
    V = np.stack([center[0] + .86 * R * np.cos(P), center[1] - .02 + .66 * R * np.sin(P), z], -1)
    return V.reshape(-1, 3), sl.grid_faces(nphi, nr, closed_u=True), dict(fr_t=.15 + .1 * R.ravel(), fr_layer=.5 * R.ravel())
