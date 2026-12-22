"""princess_hair_sim.py — pure numpy: guide-curve construction and the underwater relaxation
(buoyancy/current + curl turbulence + length-preserving PBD + collision avoidance).

No bpy. Runs happily under plain Python (scripts/dev_coral_py.sh) for fast iteration on the
physics alone, long before anything is turned into Blender hair curves.
"""
import math
import numpy as np


def unit(v, axis=-1):
    return v / (np.linalg.norm(v, axis=axis, keepdims=True) + 1e-12)


# ------------------------------------------------------------------ noise (local copy of sealib's,
# duplicated so this module stays bpy-free and independently testable)
def _hash3(i, j, k, seed=0):
    n = (i * 374761393 + j * 668265263 + k * 2147483647 + seed * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFF) / float(0xFFFFFF)


def _vnoise(p, seed=0):
    p = np.asarray(p, float)
    i = np.floor(p).astype(np.int64)
    f = p - i
    u = f * f * f * (f * (f * 6 - 15) + 10)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (u[..., 0] if dx else 1 - u[..., 0]) * (u[..., 1] if dy else 1 - u[..., 1]) * (u[..., 2] if dz else 1 - u[..., 2])
                out = out + w * _hash3(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz, seed)
    return out * 2 - 1


def _fbm(p, oct=3, lac=2.03, gain=0.5, seed=0):
    p = np.asarray(p, float)
    a, s, n = 1.0, 0.0, 0.0
    for o in range(oct):
        s = s + a * _vnoise(p, seed + o * 17)
        n += a
        a *= gain
        p = p * lac + 11.7
    return s / n


def curl_noise(p, seed=0, eps=1e-2, oct=2):
    """divergence-free vector noise (identical algorithm to sealib.curl_noise)."""
    p = np.asarray(p, float)

    def pot(q):
        return np.stack([_fbm(q, oct, seed=seed), _fbm(q + 31.4, oct, seed=seed + 7), _fbm(q - 17.2, oct, seed=seed + 13)], -1)
    d = []
    for ax in range(3):
        e = np.zeros(3)
        e[ax] = eps
        d.append((pot(p + e) - pot(p - e)) / (2 * eps))
    dx, dy, dz = d
    return np.stack([dy[..., 2] - dz[..., 1], dz[..., 0] - dx[..., 2], dx[..., 1] - dy[..., 0]], -1)


# ------------------------------------------------------------------ initial "combed" guide shape
def build_initial(roots, normals, length, wave_amp, wave_freq, wave_phase, twist, curl_sign, bend_out,
                   n_pts=20, fall_dir=None):
    """roots/normals (G,3); the rest, (G,) -> initial polylines (G,n_pts,3), scalp-hugging near
    the root, drifting into a wavy lock further down (the relax() pass does the real bending).
    `wave_amp` is a *fraction of each guide's own length* (not metres) so short wisps and long
    locks keep the same relative waviness instead of the short ones coiling like a slinky.
    `fall_dir` (G,3): the direction combed hair settles towards before any current moves it
    (plain "down" almost everywhere, swept sideways near the parting/front hairline so the
    comb does not run bangs straight across the face); defaults to world-down."""
    G = len(roots)
    down = fall_dir if fall_dir is not None else np.tile(np.array([0.0, 0.0, -1.0]), (G, 1))
    t0 = unit(normals * bend_out[:, None] + down * (1 - bend_out[:, None]))
    ref = np.tile(np.array([0.0, 1.0, 0.0]), (G, 1))
    flat = np.abs(t0[:, 2]) >= 0.9
    ref[flat] = np.array([1.0, 0.0, 0.0])
    u = unit(np.cross(ref, t0))
    v = np.cross(t0, u)
    s = np.linspace(0, 1, n_pts)
    pos = roots[:, None, :] + s[None, :, None] * length[:, None, None] * t0[:, None, :]
    ang = wave_freq[:, None] * s[None, :] * 2 * math.pi + wave_phase[:, None]
    helical = twist[:, None] * s[None, :] * 2 * math.pi * 0.5
    radial = (wave_amp * length)[:, None] * (s[None, :] ** 0.7)
    c, sn = np.cos(ang + helical), np.sin(ang + helical)
    offset = radial[:, :, None] * (c[:, :, None] * u[:, None, :] + (curl_sign[:, None] * sn)[:, :, None] * v[:, None, :])
    return pos + offset, t0


# ------------------------------------------------------------------ collision proxies
def sphere_push(X, center, radius, margin=0.0, strength=1.0):
    d = X - center
    dist = np.linalg.norm(d, axis=-1, keepdims=True)
    need = (radius + margin) - dist[..., 0]
    hit = need > 0
    if not np.any(hit):
        return X
    dirn = d[hit] / np.maximum(dist[hit], 1e-7)
    out = X.copy()
    out[hit] = out[hit] + dirn * (need[hit] * strength)[:, None]
    return out


def ellipsoid_push(X, center, radii, margin=0.0, strength=1.0):
    q = (X - center) / radii
    r = np.linalg.norm(q, axis=-1, keepdims=True)
    hit = r[..., 0] < (1.0 + margin)
    if not np.any(hit):
        return X
    dirn = q[hit] / np.maximum(r[hit], 1e-7)
    target_q = dirn * (1.0 + margin)
    out = X.copy()
    out[hit] = center + (q[hit] + (target_q - q[hit]) * strength) * radii
    return out


def _project_lengths(X, roots, rest_len, w, passes=4):
    """Gauss-Seidel (sequential, forward+backward) distance-constraint projection: a serial
    chain needs the correction to propagate link-by-link, which a fully vectorised ("Jacobi")
    sweep only does one link per pass -- sequential sweeps converge in a handful of passes
    instead of O(n)."""
    n = X.shape[1]
    for _ in range(passes):
        for i in range(n - 1):
            j = i + 1
            d = X[:, j, :] - X[:, i, :]
            dist = np.linalg.norm(d, axis=-1, keepdims=True)
            dirn = d / np.maximum(dist, 1e-7)
            C = dist[:, 0] - rest_len[:, i]
            wi, wj = w[:, i], w[:, j]
            denom = np.maximum(wi + wj, 1e-9)
            mag = (C / denom)[:, None]
            X[:, i, :] += wi[:, None] * mag * dirn
            X[:, j, :] -= wj[:, None] * mag * dirn
        X[:, 0, :] = roots
        for i in range(n - 2, -1, -1):
            j = i + 1
            d = X[:, j, :] - X[:, i, :]
            dist = np.linalg.norm(d, axis=-1, keepdims=True)
            dirn = d / np.maximum(dist, 1e-7)
            C = dist[:, 0] - rest_len[:, i]
            wi, wj = w[:, i], w[:, j]
            denom = np.maximum(wi + wj, 1e-9)
            mag = (C / denom)[:, None]
            X[:, i, :] += wi[:, None] * mag * dirn
            X[:, j, :] -= wj[:, None] * mag * dirn
        X[:, 0, :] = roots
    return X


def own_head_keepout(X, head_c, root_dist, strength=1.0):
    """a guide's chain may not sink closer to the skull centre than ~80% of its own root
    distance -- cheap per-guide "do not pass through my own head" constraint."""
    d = X - head_c
    dist = np.linalg.norm(d, axis=-1, keepdims=True)
    r_min = (0.80 * root_dist)[:, None, None]
    need = r_min[..., 0] - dist[..., 0]
    hit = need > 0
    if not np.any(hit):
        return X
    dirn = d[hit] / np.maximum(dist[hit], 1e-7)
    out = X.copy()
    out[hit] = out[hit] + dirn * (need[hit] * strength)[:, None]
    return out


# ------------------------------------------------------------------ relax: buoyancy+current+curl+PBD length+collide
def relax(X0, roots, t0, rest_len=None, flow_dir=(-0.80, 0.35, 0.35), flow_gain=0.0035, curl_gain=0.0026,
          curl_scale=5.5, bend_w=0.16, steps=60, constraint_passes=4, collide=(), root_stiff=(0.20, 0.55),
          seed=0, head_c=None, head_root_dist=None):
    """X0 (G,n,3) initial guide polylines (rest/head-local frame) -> relaxed (G,n,3).

    Pure position relaxation (no velocity/inertia): every iteration nudges every free point a
    small step towards the current (buoyancy + slow flow, already rotated into this frame by
    the caller) plus a divergence-free turbulence field, then immediately re-projects the
    inextensibility (segment-length) and bending constraints with several Jacobi passes so the
    chain can never stretch past its own rest length -- the root is pinned, so the reachable set
    of every strand is bounded by its own arc length by construction. `collide`: list of
    callables X -> X, one per obstacle (shoulders, chest, face, own-skull keep-out)."""
    G, n, _ = X0.shape
    flow = unit(np.asarray(flow_dir, float)) * flow_gain
    if rest_len is None:
        rest_len = np.linalg.norm(np.diff(X0, axis=1), axis=-1)
    X = X0.copy()
    w = np.ones((G, n))
    w[:, 0] = 0.0
    if n > 1:
        w[:, 1] = root_stiff[0]
    if n > 2:
        w[:, 2] = root_stiff[1]
    # a uniform, absolute nudge would crumple short guides (sideburns, face-framing wisps)
    # whose segments are a fraction of a long crown lock's -- scale the per-step forcing by
    # each guide's own discretisation so every strand is perturbed gently relative to itself.
    seg_scale = np.clip(rest_len.mean(axis=1, keepdims=True) / 0.046, 0.4, 1.3)[:, :, None]
    rng = np.random.default_rng(seed)
    phase = rng.uniform(0, 50, (G, 1, 1))
    for it in range(steps):
        fall_in = min(1.0, (it + 1) / (steps * 0.4))        # ease the current in, instead of a day-one gale
        wp = X / curl_scale + phase + it * 0.02
        turb = curl_noise(wp, seed=seed + 1)
        turb = turb / np.maximum(np.linalg.norm(turb, axis=-1, keepdims=True), 1.0) * curl_gain
        nudge = (flow[None, None, :] + turb) * fall_in * seg_scale
        nudge[:, 0, :] = 0.0
        X = X + nudge * w[:, :, None]
        X[:, 0, :] = roots
        if n > 1:
            X[:, 1, :] = (1 - w[:, 1:2]) * X[:, 1, :] + w[:, 1:2] * (roots + t0 * rest_len[:, 0:1])
        X = _project_lengths(X, roots, rest_len, w, passes=constraint_passes)
        if n > 4:
            lap = 0.5 * (X[:, :-2, :] + X[:, 2:, :])
            X[:, 1:-1, :] = X[:, 1:-1, :] * (1 - bend_w) + lap * bend_w
            X = _project_lengths(X, roots, rest_len, w, passes=2)
        if head_c is not None:
            X = own_head_keepout(X, head_c, head_root_dist)
        for fn in collide:
            X = fn(X)
        X[:, 0, :] = roots
    # final cleanup: squeeze out whatever residual stretch the forced iterations left behind,
    # with no new forcing, so inextensibility holds even for the chains that bent the most.
    X = _project_lengths(X, roots, rest_len, w, passes=40)
    if head_c is not None:
        X = own_head_keepout(X, head_c, head_root_dist)
    for fn in collide:
        X = fn(X)
    X = _project_lengths(X, roots, rest_len, w, passes=10)
    return X
