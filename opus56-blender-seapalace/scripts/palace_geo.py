"""palace_geo.py — pure numpy building blocks of the palace: lathed shafts, whorled spires, scaled domes, pointed arches, arcades."""
import numpy as np
import sealib as sl

TAU = 2 * np.pi


def pchip(xs, ys, x):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(xs, ys)(x)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def lathe(z, r, nphi=160, disp=None):
    """z, r (n,) -> grid; disp(PH, T) radial displacement with T in 0..1 up the profile. attrs: v (height 0..1), cv (cavity)"""
    ph = np.linspace(0, TAU, nphi, endpoint=False)
    P, J = np.meshgrid(ph, np.arange(len(z)), indexing="ij")
    T = J / (len(z) - 1)
    R = r[J]
    D = np.zeros_like(R) if disp is None else disp(P, T) * np.maximum(R, 1e-3)
    q = R + D
    V = np.stack([q * np.cos(P), q * np.sin(P), z[J]], -1).reshape(-1, 3)
    lo = D.min() if disp is not None else 0
    cv = (D - lo) / (np.ptp(D) + 1e-9) if disp is not None else np.ones_like(D)
    return V, sl.grid_faces(nphi, len(z), closed_u=True), dict(v=T.ravel(), cv=cv.ravel())


def spire(R, H, whorls=9, nphi=150, nz=420, lean=.0):
    """auger-shell spire: whorls shrink geometrically towards the tip, a rounded bead rides the suture"""
    t = np.linspace(0, 1, nz)
    r = R * (1 - t) ** .92 * (1 + .10 * np.sin(np.pi * t) ** 1.5) + .012 * R
    a = 1.75
    W = whorls * (1 - np.exp(-a * t)) / (1 - np.exp(-a))

    def disp(P, T):
        w = whorls * (1 - np.exp(-a * T)) / (1 - np.exp(-a)) - P / TAU
        f = w % 1.0
        body = np.sin(np.pi * f) ** .55
        bead = np.exp(-((f - .16) / .07) ** 2) * (.5 + .5 * np.cos(P * 14))
        rib = .035 * np.cos(P * 28 + 3 * w) * body
        return .20 * (body - .75) + .055 * bead + rib
    V, F, A = lathe(t * H, r, nphi, disp)
    A["band"] = ((W[None, :] - np.linspace(0, 1, nphi, endpoint=False)[:, None]) % 1.0).ravel()
    return V, F, A


ONION = ([0, .06, .18, .34, .50, .66, .80, .90, .96, 1], [.86, 1.0, 1.10, 1.08, .92, .62, .32, .13, .055, .02])


def dome(R, H, flutes=16, scales=True, nphi=420, nz=300):
    """onion dome with melon ribs and overlapping fish-scale tiles"""
    t = np.linspace(0, 1, nz)
    r = R * pchip(*ONION, t)

    def disp(P, T):
        k = np.abs(np.cos(P * flutes / 2))
        rib = .060 * (k ** .6 - .5) * (1 - ss(.75, 1, T))
        if not scales:
            return rib
        rows = 26 * (1 - (1 - T) ** 1.15)
        j = np.floor(rows)
        f = rows - j
        u = (P / TAU * flutes * 4 + .5 * (j % 2)) % 1.0 - .5
        edge = f - (1 - np.sqrt(np.clip(1 - (2 * u) ** 2, 0, 1))) * .55
        tile = .018 * np.where(edge > 0, 1 - edge, .15) * (1 - ss(.70, .9, T))
        return rib + tile
    return lathe(t * H, r, nphi, disp)


def shaft(R, H, nphi=132, flutes=18, belts=(.33, .66), nz=360):
    """slender fluted tower body with flared foot, pearl-moulding belts and a trumpet cornice"""
    t = np.linspace(0, 1, nz)
    r = R * (1.0 - .14 * t + .30 * np.exp(-t * 16) + .34 * ss(.93, .995, t) ** 1.6)
    for b in belts:
        r = r + R * .085 * np.exp(-((t - b) * H / (.10 * R + .05)) ** 2) + R * .045 * np.exp(-((t - b - .02) * H / (.05 * R + .03)) ** 2)

    def disp(P, T):
        plain = np.ones_like(T)
        for b in belts:
            plain = plain * (1 - np.exp(-((T - b) * H / (.22 * R + .08)) ** 2))
        return -.045 * np.abs(np.sin(P * flutes / 2)) ** 3 * plain * ss(.03, .08, T) * (1 - ss(.88, .93, T))
    return lathe(t * H, r, nphi, disp)


def ring(R, h, w, nphi=160, scallop=0, nsec=14):
    """cornice / balcony ring with an optional scalloped edge"""
    a = np.linspace(0, TAU, nsec, endpoint=False)
    ph = np.linspace(0, TAU, nphi, endpoint=False)
    P, S = np.meshgrid(ph, a, indexing="ij")
    k = 1 + (.10 * np.abs(np.cos(P * scallop / 2)) ** .6 if scallop else 0)
    ca, sa = np.cos(S), np.sin(S)
    r = (R + w * np.sign(ca) * np.abs(ca) ** .6) * np.where(ca > 0, k, 1)
    V = np.stack([r * np.cos(P), r * np.sin(P), h * np.sign(sa) * np.abs(sa) ** .6], -1).reshape(-1, 3)
    return V, sl.grid_faces(nphi, nsec, closed_u=True, closed_v=True)


# ------------------------------------------------------------------ arches
def arch(w, h, n=48, spring=.52, ogee=.16):
    """pointed (slightly ogee) arch outline, from bottom-left over the apex to bottom-right.  (n*2+..,2)"""
    hs = h * spring
    u = np.linspace(0, 1, n)
    x = -w / 2 * np.cos(u * np.pi / 2) ** (.92)
    z = hs + (h - hs) * (np.sin(u * np.pi / 2) ** 1.0 * (1 - ogee) + ogee * u ** 5)
    left = np.concatenate([np.stack([np.full(12, -w / 2), np.linspace(0, hs, 12, endpoint=False)], 1), np.stack([x, z], 1)])
    right = left[::-1][1:] * np.array([-1, 1])
    return np.concatenate([left, right])


def bend(xz, y, R):
    """wrap flat (x, z) points at depth y onto a cylinder of radius R centred on the origin, facing -Y.  R None = flat"""
    x, z = xz[..., 0], xz[..., 1]
    if R is None:
        return np.stack([x, -np.broadcast_to(y, x.shape), z], -1)
    a = x / R
    return np.stack([(R + y) * np.sin(a), -(R + y) * np.cos(a), z], -1)


def arch_frame(w, h, bar, R, depth=None):
    """moulded frame: rounded-rectangular section swept along the arch"""
    c = arch(w, h)
    d = np.gradient(c, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    nrm = np.stack([-d[:, 1], d[:, 0]], 1)
    a = np.linspace(0, TAU, 14, endpoint=False)
    dep = depth or bar
    pts = c[:, None] + nrm[:, None] * (bar * .5 * np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .7)[None, :, None]
    y = dep * (.35 + .65 * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .7)
    return bend(pts, y[None, :], R).reshape(-1, 3), sl.grid_faces(len(c), 14, closed_v=True)


def arch_panel(w, h, y, R, nx=33):
    """the pane behind the frame, as a grid; uv-like attrs px (-1..1) and pz (0..1)"""
    c = arch(w, h)
    m = len(c) // 2 + 1
    zt = np.interp(np.linspace(0, 1, nx // 2 + 1), 2 * (c[:m, 0] + w / 2) / w, c[:m, 1])
    top = np.concatenate([zt, zt[::-1][1:]])
    top[0] = top[-1] = max(top[1] * .9, .01)
    x = np.linspace(-w / 2, w / 2, len(top))
    s = np.linspace(0, 1, 40)
    X, S = np.meshgrid(x, s, indexing="ij")
    Z = S * top[:, None]
    V = bend(np.stack([X, Z], -1), y, R).reshape(-1, 3)
    return V, sl.grid_faces(len(x), 40), dict(px=(X / (w / 2)).ravel(), pz=(Z / h).ravel())


def arcade(path, H, bay, spring_h, thick, pier=.26):
    """a wall that follows path (n,2) and is pierced by a row of pointed arches down to the ground"""
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    nb = max(1, int(round(d[-1] / bay)))
    bw = d[-1] / nb
    u = np.linspace(0, d[-1], nb * 40 + 1)
    x = np.stack([np.interp(u, d, path[:, k]) for k in (0, 1)], 1)
    tg = np.gradient(x, axis=0)
    tg /= np.linalg.norm(tg, axis=1, keepdims=True)
    nr = np.stack([tg[:, 1], -tg[:, 0]], 1)
    nr *= -np.sign(nr[:, 1].mean())                                           # the pierced front always faces the visitor
    f = np.abs(((u / bw) % 1.0) - .5) * 2                                     # 0 mid-bay, 1 at the pier
    o = np.clip(1 - f / (1 - pier), 0, 1)
    z0 = np.where(o > 0, spring_h + (H * .86 - spring_h) * np.clip(1 - (1 - o) ** 2, 0, 1) ** .5 * (.88 + .12 * o ** 4), 0)
    front, back = x + nr * thick / 2, x - nr * thick / 2
    rows = [np.column_stack([back, np.full(len(u), H)]), np.column_stack([back, z0]), np.column_stack([front, z0]),
            np.column_stack([front, z0 * .45 + H * .55]), np.column_stack([front, np.full(len(u), H)]), np.column_stack([back, np.full(len(u), H)])]
    V = np.stack(rows, 1)
    piers = [(np.interp(b * bw, u, x[:, 0]), np.interp(b * bw, u, x[:, 1]), np.interp(b * bw, u, nr[:, 0]), np.interp(b * bw, u, nr[:, 1])) for b in range(nb + 1)]
    return V.reshape(-1, 3), sl.grid_faces(len(u), len(rows)), piers, (x, nr, u, bw)


def fan_steps(n, r0, r1, h, half=np.radians(62), lobes=9):
    """grand stair as nested scallop fans; step 0 is the lowest and widest"""
    parts = []
    a = np.linspace(-half, half, 260)
    for i in range(n):
        R = r1 + (r0 - r1) * (1 - i / (n - 1)) ** 1.05
        r = R * (1 + .035 * np.abs(np.cos(a / half * np.pi / 2 * lobes)) ** .6)
        z1, z0 = h * (i + 1) / n, h * i / n - .02
        e = np.stack([np.sin(a), -np.cos(a)], 1)
        nose = .035
        prof = [(0.0, z1), (1 - .02 / R, z1), (1.0, z1 - .012), (1.0, z1 - .05), (1 - nose / R, z1 - .06), (1 - nose / R, z0)]
        V = np.stack([np.column_stack([e * (r * k)[:, None], np.full(len(a), z)]) for k, z in prof], 1)
        parts.append((V.reshape(-1, 3), sl.grid_faces(len(a), len(prof))[:, ::-1]))
    return sl.join_np(parts)
