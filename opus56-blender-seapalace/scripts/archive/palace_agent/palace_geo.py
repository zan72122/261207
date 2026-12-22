"""palace_geo — pure numpy geometry generators for the undersea palace (no bpy, no sealib;
testable fast with scripts/dev_coral_py.sh). All shapes are built in a canonical LOCAL frame
(usually +Z up, origin at a sensible pivot) — world placement (location/rotation/scale) is the
job of the bpy-side caller (scripts/palace.py), so that identical mesh data can be shared between
many object instances (columns, beads, trims) per SPEC's "unique polygon" budget.

Every function returns (V, F): V float32 (n,3), F int64 (m,4) quads (a few tris encoded as
degenerate quads [a,b,c,c]).
"""
import math
import numpy as np

# ------------------------------------------------------------------ generic building blocks

def grid_faces(nu, nv, closed_u=False, closed_v=False):
    iu = np.arange(nu if closed_u else nu - 1)
    jv = np.arange(nv if closed_v else nv - 1)
    I, J = np.meshgrid(iu, jv, indexing="ij")
    I2, J2 = (I + 1) % nu, (J + 1) % nv
    return np.stack([I * nv + J, I2 * nv + J, I2 * nv + J2, I * nv + J2], -1).reshape(-1, 4)


def join(parts):
    """[(V,F), ...] (F may be quads or tris-as-degenerate-quads) -> single (V,F)"""
    vs, fs, o = [], [], 0
    for v, f in parts:
        v = np.asarray(v, np.float32)
        f = np.asarray(f, np.int64)
        if len(v) == 0 or len(f) == 0:
            o += len(v)
            continue
        vs.append(v)
        fs.append(f + o)
        o += len(v)
    if not vs:
        return np.zeros((0, 3), np.float32), np.zeros((0, 4), np.int64)
    return np.concatenate(vs), np.concatenate(fs)


def wobble(theta, t, seed=0, amp=0.02, n=4, f_th=(1, 5), f_t=(0.4, 3)):
    """cheap deterministic multi-sine irregularity in [-amp,amp]; breaks up perfect symmetry."""
    rng = np.random.default_rng(seed)
    out = np.zeros(np.broadcast_shapes(np.shape(theta), np.shape(t)))
    for _ in range(n):
        a, b, ph = rng.uniform(*f_th), rng.uniform(*f_t), rng.uniform(0, 2 * np.pi)
        out = out + np.sin(a * theta + b * t * 2 * np.pi + ph)
    return amp * out / n


def revolve(t, nth, radius_fn, z_fn, cap_bottom=False, cap_top=False, bottom_r_eps=None):
    """surface of revolution. t: (nt,) profile parameter 0..1 (bottom->top).
    radius_fn(Tgrid,Thgrid)->R, z_fn(t)->Z(t) (nt,). theta closed loop."""
    nt = len(t)
    theta = np.linspace(0, 2 * np.pi, nth, endpoint=False)
    Tg, Th = np.meshgrid(t, theta, indexing="ij")
    R = radius_fn(Tg, Th)
    Zc = z_fn(t)
    Z = np.broadcast_to(Zc[:, None], Tg.shape)
    X, Y = R * np.cos(Th), R * np.sin(Th)
    V = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32)
    F = grid_faces(nt, nth, closed_u=False, closed_v=True)
    Vs, Fs, off = [V], [F], len(V)
    if cap_bottom:
        c = np.array([[0, 0, Zc[0]]], np.float32)
        j = np.arange(nth); j2 = (j + 1) % nth
        Vs.append(c); Fs.append(np.stack([np.full(nth, off), j2, j, j], -1)); off += 1
    if cap_top:
        c = np.array([[0, 0, Zc[-1]]], np.float32)
        base = (nt - 1) * nth
        j = np.arange(nth); j2 = (j + 1) % nth
        Vs.append(c); Fs.append(np.stack([np.full(nth, off), base + j, base + j2, base + j2], -1)); off += 1
    return np.concatenate(Vs), np.concatenate(Fs).astype(np.int64)


def tube_mesh(path, radius, sides=10, cap_start=True, cap_end=True, up=None):
    """swept tube with parallel transport (pure numpy, no mathutils). path (n,3)."""
    P = np.asarray(path, float)
    n = len(P)
    r = np.broadcast_to(np.asarray(radius, float), (n,))
    T = np.gradient(P, axis=0)
    T = T / (np.linalg.norm(T, axis=1, keepdims=True) + 1e-12)
    ref = np.array(up if up is not None else ([0, 0, 1] if abs(T[0][2]) < 0.9 else [1, 0, 0]), float)
    N = np.zeros_like(P)
    N[0] = np.cross(T[0], np.cross(ref, T[0]))
    N[0] /= np.linalg.norm(N[0]) + 1e-12
    for i in range(1, n):
        v = N[i - 1] - T[i] * np.dot(N[i - 1], T[i])
        N[i] = v / (np.linalg.norm(v) + 1e-12)
    B = np.cross(T, N)
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    V = P[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None])
    V = V.reshape(-1, 3).astype(np.float32)
    F = grid_faces(n, sides, closed_v=True)
    Vs, Fs, off = [V], [F], len(V)
    if cap_start:
        j = np.arange(sides); j2 = (j + 1) % sides
        Vs.append(P[0:1].astype(np.float32)); Fs.append(np.stack([np.full(sides, off), j2, j, j], -1)); off += 1
    if cap_end:
        base = (n - 1) * sides
        j = np.arange(sides); j2 = (j + 1) % sides
        Vs.append(P[-1:].astype(np.float32)); Fs.append(np.stack([np.full(sides, off), base + j, base + j2, base + j2], -1)); off += 1
    return np.concatenate(Vs), np.concatenate(Fs).astype(np.int64)


def bezier3(p0, p1, p2, n):
    u = np.linspace(0, 1, n)[:, None]
    p0, p1, p2 = (np.asarray(p, float) for p in (p0, p1, p2))
    return (1 - u) ** 2 * p0 + 2 * (1 - u) * u * p1 + u ** 2 * p2


def uv_sphere(radius=1.0, segs=16, rings=10, squash=1.0):
    """shared low-ish-poly ball used (scaled per-instance) for pearls, beads, finial knobs."""
    v_ = np.linspace(-np.pi / 2, np.pi / 2, rings + 1)
    u_ = np.linspace(0, 2 * np.pi, segs, endpoint=False)
    Vg, Ug = np.meshgrid(v_, u_, indexing="ij")
    X = radius * np.cos(Vg) * np.cos(Ug)
    Y = radius * np.cos(Vg) * np.sin(Ug)
    Z = radius * np.sin(Vg) * squash
    V = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32)
    F = grid_faces(rings + 1, segs, closed_u=False, closed_v=True)
    return V, F


# ------------------------------------------------------------------ spires (Turritella)

def spiral_spire(height, r_base, turns=6.2, taper_pow=1.65, nth=36, nt=220, whorl_bulge=0.32,
                  groove_depth=0.20, groove_width=.018, apex_r=0.03, seed=0, wob=0.014):
    """tall spiral turret (Turritella): each whorl is a clearly convex bulge (zero at the
    suture, fattest mid-whorl) with a crisp incised groove right at the suture line — a
    'stack of flattened spheres tapering to a point', not a smooth lathe cone with a ripple."""
    t = np.linspace(0, 1, nt)

    def z_fn(tt):
        return height * tt

    def radius_fn(tt, th):
        env = r_base * (1 - tt) ** taper_pow + apex_r
        phase = th - 2 * math.pi * turns * tt
        frac = (phase / (2 * math.pi)) % 1.0
        bulge = np.sin(np.clip(frac, 0, 1) * math.pi) ** 0.62
        d = np.minimum(frac, 1 - frac)                       # distance to nearest suture, wraps
        groove = 1 - groove_depth * np.exp(-(d ** 2) / (2 * groove_width ** 2))
        mod = ((1 - whorl_bulge) + whorl_bulge * bulge) * groove
        w = wobble(th, tt, seed, amp=wob, n=5)
        return env * mod * (1 + w)

    return revolve(t, nth, radius_fn, z_fn, cap_bottom=True, cap_top=True)


# ------------------------------------------------------------------ domes

def ribbed_dome(radius, height, n_ribs=18, rib_depth=0.16, rib_sharp=1.6, nth=128, nt=56,
                 seed=0, profile_pow=0.85, apex_flat=0.05, wob=0.02):
    """scallop/giant-clam style dome: bold radial ribs running pole->rim, wavy rim."""
    t = np.linspace(0, 1 - apex_flat, nt)

    def z_fn(tt):
        return height * np.sin(tt * math.pi / 2)

    def radius_fn(tt, th):
        env = radius * np.cos(tt * math.pi / 2) ** profile_pow
        c = np.cos(n_ribs * th)
        ribs = 1 + rib_depth * np.sign(c) * np.abs(c) ** (1.0 / rib_sharp)
        w = wobble(th, tt, seed, amp=wob, n=4)
        return env * ribs * (1 + w)

    return revolve(t, nth, radius_fn, z_fn, cap_bottom=False, cap_top=True)


def pearl_dome(radius, height, nth=72, nt=40, seed=0, bulge=1.18, wob=0.012):
    """smooth 'pearl hemisphere' dome (for the smaller domes, topped with a gold crown)."""
    t = np.linspace(0, 1, nt)

    def z_fn(tt):
        return height * np.sin(tt * math.pi / 2) ** 0.9

    def radius_fn(tt, th):
        ang = np.clip(tt * math.pi / 2 * bulge, 0, math.pi / 2)
        env = radius * np.cos(ang) ** 0.9
        w = wobble(th, tt, seed, amp=wob, n=3)
        return env * (1 + w)

    return revolve(t, nth, radius_fn, z_fn, cap_bottom=False, cap_top=True)


def drum(radius, height, n_flutes=16, flute_depth=0.07, nth=96, nt=12, seed=0, taper=0.0, twist=0.0):
    """fluted cylindrical/octagonal base under a dome or spire, or a column pedestal."""
    t = np.linspace(0, 1, nt)

    def z_fn(tt):
        return height * tt

    def radius_fn(tt, th):
        env = radius * (1 - taper * tt)
        ph = n_flutes * th + twist * tt
        flute = 1 - flute_depth * (0.5 + 0.5 * np.cos(ph))
        w = wobble(th, tt, seed, amp=0.006, n=3)
        return env * flute * (1 + w)

    return revolve(t, nth, radius_fn, z_fn, cap_bottom=True, cap_top=False)


def tower_shaft(height, r_base, r_top_frac=0.86, n_tiers=4, bulge=0.07, nth=56, nt=100, seed=0,
                 flutes=0, flute_depth=.04):
    """a tall tower body, barrel-tapered (wide-ish foot, slightly narrower top) and visibly
    divided into n_tiers storeys by a gentle swell per tier (cornice rings are added separately
    as thin torus collars by the caller, at z = height*k/n_tiers)."""
    t = np.linspace(0, 1, nt)

    def z_fn(tt):
        return height * tt

    def radius_fn(tt, th):
        env = r_base * (1 - (1 - r_top_frac) * tt ** 0.8)
        tier = tt * n_tiers
        frac = tier % 1.0
        swell = 1 + bulge * np.sin(frac * math.pi) ** 0.8
        flute = 1 - flute_depth * (0.5 + 0.5 * np.cos(flutes * th)) if flutes else 1.0
        w = wobble(th, tt, seed, amp=.012, n=4)
        return env * swell * flute * (1 + w)

    return revolve(t, nth, radius_fn, z_fn, cap_bottom=True, cap_top=False)


# (cornice collars reuse palace_parts._torus — a thin flattened ring instanced at each tier)


# ------------------------------------------------------------------ tree-branching column
# (Sagrada-Familia style: fluted trunk, bulbous node, branches fanning to flattened capitals)

def tree_column(trunk_h, trunk_r0=0.26, trunk_r1=0.22, n_branches=3, branch_len=1.4,
                branch_rise=1.0, branch_spread=1.15, n_flutes=10, flute_depth=0.085,
                twist=2.0, sides=10, seed=0, bulge=0.4):
    rng = np.random.default_rng(seed)
    nt = 70
    t = np.linspace(0, 1, nt)

    def z_fn(tt):
        return trunk_h * tt

    def radius_fn(tt, th):
        env = trunk_r0 * (1 - tt) + trunk_r1 * tt
        ph = n_flutes * th + twist * tt
        flute = 1 - flute_depth * (0.5 + 0.5 * np.cos(ph))
        node = 1 + bulge * np.clip((tt - 0.78) / 0.22, 0, 1) ** 1.6
        w = wobble(th, tt, seed, amp=0.01, n=3)
        return env * flute * node * (1 + w)

    trunk = revolve(t, sides * 3, radius_fn, z_fn, cap_bottom=True, cap_top=False)
    parts = [trunk]
    tip_frames = []
    bulge_pt = np.array([0, 0, trunk_h])
    r_branch0 = trunk_r1 * (1 + bulge) * 0.92
    base_ang = rng.uniform(0, 2 * math.pi)
    for i in range(n_branches):
        ang = base_ang + i * (2 * math.pi / n_branches) + rng.uniform(-0.18, 0.18)
        out_r = branch_spread * (0.85 + 0.3 * rng.random())
        rise = branch_rise * (0.85 + 0.3 * rng.random())
        p2 = bulge_pt + np.array([out_r * math.cos(ang), out_r * math.sin(ang), rise])
        p1 = bulge_pt + np.array([out_r * 0.45 * math.cos(ang), out_r * 0.45 * math.sin(ang), rise * 0.55])
        path = bezier3(bulge_pt, p1, p2, 26)
        u = np.linspace(0, 1, 26)
        r0, r1 = r_branch0, r_branch0 * 0.46
        rad = r0 * (1 - u) + r1 * u
        rad *= 1 + 0.75 * np.clip((u - 0.82) / 0.18, 0, 1) ** 1.3          # flared capital pad
        br = tube_mesh(path, rad, sides=sides, cap_start=False, cap_end=True)
        parts.append(br)
        tangent = path[-1] - path[-2]
        tangent /= np.linalg.norm(tangent) + 1e-12
        tip_frames.append((path[-1].astype(np.float32), tangent.astype(np.float32)))
    V, F = join(parts)
    return V, F, tip_frames


# ------------------------------------------------------------------ grand fan staircase

def annulus_sector(r0, r1, z, a0, a1, nr=3, na=24):
    r = np.linspace(r0, r1, nr)
    a = np.linspace(a0, a1, na)
    R, A = np.meshgrid(r, a, indexing="ij")
    X, Y = R * np.cos(A), R * np.sin(A)
    V = np.stack([X, Y, np.full_like(X, z)], -1).reshape(-1, 3)
    F = grid_faces(nr, na)
    return V, F


def cyl_sector(r, z0, z1, a0, a1, na=24):
    a = np.linspace(a0, a1, na)
    z = np.array([z0, z1])
    Zg, Ag = np.meshgrid(z, a, indexing="ij")
    X, Y = r * np.cos(Ag), r * np.sin(Ag)
    V = np.stack([X, Y, Zg], -1).reshape(-1, 3)
    F = grid_faces(2, na)
    return V, F


def grand_stair(n_steps, r_top, dr, dh, a0, a1, na=56, focus_z=0.0, seed=0):
    """fan staircase opening toward +X from a virtual focus at the local origin.
    Step k=0 is the BOTTOM step: largest radius (widest, shell-like fan opening), z=focus_z
    (ground level). Step k=n_steps-1 is the TOP step, smallest radius r_top, at the landing
    z = focus_z + n_steps*dh (the door sill). Each riser sits at the inner edge of its tread,
    exactly where the next step up begins, so the flight is watertight.
    Returns (V, F, nosing) where `nosing` (n_steps, na, 3) is the outer front edge of every
    tread (handrail / newel-post reference)."""
    rng = np.random.default_rng(seed)
    parts = []
    nosing = []
    for k in range(n_steps):
        r_out = r_top + (n_steps - 1 - k) * dr + rng.uniform(-0.01, 0.01) * dr
        r_in = r_out - dr
        z0 = focus_z + k * dh
        parts.append(annulus_sector(r_in, r_out, z0, a0, a1, nr=3, na=na))
        parts.append(cyl_sector(r_in, z0, z0 + dh, a0, a1, na=na))
        a_e = np.linspace(a0, a1, na)
        nosing.append(np.stack([r_out * np.cos(a_e), r_out * np.sin(a_e), np.full(na, z0)], -1))
    V, F = join(parts)
    nosing = np.stack(nosing)
    return V, F, nosing


def wavy_path(p0, p1, amp, periods, n=60, up=(0, 0, 1), seed=0):
    """gentle sinusoidal ribbon path between two points (handrails)."""
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float)
    up = np.asarray(up, float)
    u = np.linspace(0, 1, n)
    base = p0[None] * (1 - u[:, None]) + p1[None] * u[:, None]
    fwd = p1 - p0
    fwd /= np.linalg.norm(fwd) + 1e-12
    side = np.cross(up, fwd)
    side /= np.linalg.norm(side) + 1e-12
    env = np.sin(u * math.pi)[:, None]                                 # zero at the ends, (n,1)
    wobble_s = 0.3 * np.sin(u * periods * 1.7 * 2 * math.pi + seed)
    offset = amp * env * (np.sin(u * periods * 2 * math.pi) + wobble_s)[:, None] * side[None]
    lift = 0.35 * amp * env * np.sin(u[:, None] * periods * 2 * math.pi * 0.5) * up[None]
    return base + offset + lift


# ------------------------------------------------------------------ shell-fan window tracery

def shell_outline(width, height, n_lobes=7, sill_frac=0.16, n=160):
    """closed-ish polyline (u,v) local to a window: flat sill, scalloped fan-shell arch on top."""
    hw = width / 2
    sill_y = height * sill_frac
    top_u = np.linspace(-hw, hw, n)
    span = np.pi * (top_u / hw).clip(-1, 1)
    lobe = np.cos(n_lobes * np.arcsin(np.clip(top_u / hw, -1, 1)))
    arch = sill_y + (height - sill_y) * (0.55 + 0.45 * np.cos(span / 2)) * (0.82 + 0.18 * np.abs(lobe))
    arch = np.minimum(arch, height)
    pts_top = np.stack([top_u, arch], -1)
    pts = np.concatenate([
        np.array([[-hw, sill_y]]), pts_top, np.array([[hw, sill_y]]),
    ])
    return pts


def fan_bars(outline, n_bars=9, focus_v=-0.35):
    """radial mullion paths (u,v) from a focus below the sill up to the arch outline, plus one
    transom. outline: (n,2) closed-ish polyline from shell_outline()."""
    top = outline[1:-1]
    idx = np.linspace(0, len(top) - 1, n_bars).astype(int)
    bars = []
    for i in idx:
        u, v = top[i]
        n_pt = 14
        s = np.linspace(0, 1, n_pt)[:, None]
        p0 = np.array([0.0, focus_v])
        p1 = np.array([u, v])
        bars.append(p0 * (1 - s) + p1 * s)
    return bars


# ------------------------------------------------------------------ simple solid box (walls, cutters, recesses)

def box(w, d, h, x0=None, y0=0.0, z0=0.0):
    """axis-aligned solid box, width w (X) x depth d (Y) x height h (Z).
    x0 centers on X by default; y0/z0 are the *minimum* corner (so z0=0 sits on the ground)."""
    x0 = -w / 2 if x0 is None else x0
    V = np.array([(x, y, z) for x in (x0, x0 + w) for y in (y0, y0 + d) for z in (z0, z0 + h)], np.float32)
    F = np.array([
        (0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3),
    ], np.int64)
    return V, F


def wavy_slab(width, height, thick, nu=36, nv=22, amp=0.035, scale=0.5, seed=0, y0=0.0):
    """wall panel, width (X) x height (Z), front face near local Y=y0 (outward normal -Y),
    back face at y0+thick. Gentle multi-sine undulation of the surface along Y (real
    geometry, not a bump map) gives the nacre wall its soft, grown-not-built waviness."""
    x = np.linspace(-width / 2, width / 2, nu)
    z = np.linspace(0, height, nv)
    X, Z = np.meshgrid(x, z, indexing="ij")
    w = wobble(X * scale, Z * scale, seed, amp=1.0, n=5, f_th=(.25, 1.8), f_t=(.25, 1.8))
    Yf = y0 + amp * w
    front = np.stack([X, Yf, Z], -1)
    back = np.stack([X, Yf + thick, Z], -1)
    Vf, Vb = front.reshape(-1, 3).astype(np.float32), back.reshape(-1, 3).astype(np.float32)
    Ff = grid_faces(nu, nv)[:, ::-1]
    Fb = grid_faces(nu, nv)

    def strip(ef, eb, flip):
        n = len(ef)
        V = np.concatenate([ef, eb])
        F = grid_faces(2, n)
        return V, (F[:, ::-1] if flip else F)

    parts = [(Vf, Ff), (Vb, Fb),
              strip(front[0], back[0], True), strip(front[-1], back[-1], False),
              strip(front[:, 0], back[:, 0], False), strip(front[:, -1], back[:, -1], True)]
    return join(parts)


def catenary(p0, p1, sag, n=30):
    """hanging-chain curve between two points (pearl chain swags / necklace drapes)."""
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float)
    u = np.linspace(0, 1, n)
    straight = p0[None] * (1 - u[:, None]) + p1[None] * u[:, None]
    droop = sag * 4 * u * (1 - u)
    return straight - np.array([0, 0, 1.0]) * droop[:, None]


def bead_sizes(n, r0, r1, pattern="taper"):
    u = np.linspace(0, 1, n)
    if pattern == "taper":
        return r0 + (r1 - r0) * np.sin(u * math.pi)
    return np.full(n, r0)


def fan_polygon_prism(outline2d, depth, center=None):
    """solid prism from a star-shaped 2D (u,v) polyline (e.g. shell_outline()): a flat front
    cap, a flat back cap `depth` away, and a side wall — used for shell-shaped door/window
    cutters and shallow pediment reliefs. Front at local Y=0, back at Y=depth (same convention
    as box()/wavy_slab()). Triangulated as a fan from `center` (must be interior / star-shaped
    w.r.t. it)."""
    pts = np.asarray(outline2d, float)
    if np.allclose(pts[0], pts[-1]):
        pts = pts[:-1]
    n = len(pts)
    ctr = np.asarray(center, float) if center is not None else pts.mean(0)
    front = np.stack([pts[:, 0], np.zeros(n), pts[:, 1]], -1)
    back = front + np.array([0, depth, 0])
    c_front = np.array([[ctr[0], 0, ctr[1]]])
    c_back = c_front + np.array([0, depth, 0])
    j = np.arange(n); j2 = (j + 1) % n
    fan_f = np.stack([np.full(n, 0), j2 + 1, j + 1, j + 1], -1)              # ccw seen from -Y (outward)
    fan_b = np.stack([np.full(n, 0), j + 1, j2 + 1, j2 + 1], -1)
    Vf = np.concatenate([c_front, front]).astype(np.float32)
    Vb = np.concatenate([c_back, back]).astype(np.float32)
    side_V = np.concatenate([front, back])
    side_F = grid_faces(2, n, closed_v=True)
    parts = [(Vf, fan_f), (Vb, fan_b), (side_V, side_F)]
    return join(parts)
