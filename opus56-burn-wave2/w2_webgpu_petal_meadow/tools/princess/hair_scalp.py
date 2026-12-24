"""princess_hair_scalp.py — pure numpy: where hair grows, how long, how it is bundled.

Everything here lives in *rest space* (the same frame as `princess_face.deform()` output,
before `princess_pose.pose_points` / HEAD_M / PLACE). It only describes positions and
per-guide styling parameters; it never touches bpy. `princess_hair.py` raycasts the
candidate directions produced here against the real head mesh to get exact scalp points.

Head geometry (measured on cache/body_L2.npz after princess_face.deform(), 2026-12-22):
    crown apex   ~ (0.000, -0.038, 1.641)
    ear band     ~ x=+-0.078, y in [-0.11, 0.01], z in [1.46, 1.52]
    skull width  ~ +-0.083 at z=1.52
A spherical parametrisation around HEAD_C with polar angle `theta` (0 = straight up
through the crown, 90 = roughly ear height, 150 = down into the nape) and azimuth `phi`
(0 = straight ahead / face-front -Y, +90 = her left / +X, 180 = straight back) is enough
to describe the hairline, because the final surface point comes from a raycast, not from
this analytic sphere.
"""
import numpy as np

HEAD_C = np.array([0.000, -0.055, 1.490])     # inside the cranial cavity, ray origin for the scalp cast
POLE = np.array([0.0, 0.0, 1.0])
PART_PHI = 12.0                                # off-centre parting, degrees (her left of the midline)


def direction(theta_deg, phi_deg):
    """unit vectors from HEAD_C outward, (theta=0 crown, theta=90 ear ring, phi=0 face-front)."""
    th, ph = np.radians(theta_deg), np.radians(phi_deg)
    return np.stack([np.sin(th) * np.sin(ph), -np.sin(th) * np.cos(ph), np.cos(th)], -1)


# ------------------------------------------------------------------ hairline envelope
# (phi 0..180 degrees, theta_max degrees) control points for one side; mirrored for the other.
_HL_PHI = np.array([0, 14, 28, 42, 55, 66, 76, 86, 98, 114, 130, 150, 165, 180])
_HL_TH = np.array([36.5, 35.5, 36.5, 38.5, 43, 52, 65, 80, 85, 93, 110, 131, 141, 147])


def _hairline_base(phi_abs):
    return np.interp(phi_abs, _HL_PHI, _HL_TH)


def _asym(phi_signed, seed=0):
    """low-frequency wobble so the hairline is not a lathe-perfect surface of revolution."""
    p = np.radians(phi_signed)
    w = np.sin(p * 2.3 + 1.0 + seed) * .8 + np.sin(p * 5.1 - 0.7 + seed) * .7 + np.sin(p * 11 + 2.4 + seed) * .5
    return w


def hairline_theta_max(phi_signed):
    """boundary polar angle (degrees) below which (smaller theta) the main scalp hair grows."""
    base = _hairline_base(np.abs(phi_signed))
    return base + _asym(phi_signed)


def sideburn_patch(theta, phi_signed):
    """extra density (0..1) for the narrow front-of-ear strip that the main envelope excludes
    (a plain theta cutoff cannot express "comes back down again next to the ear")."""
    phi_a = np.abs(phi_signed)
    in_phi = np.exp(-(((phi_a - 81) / 7.0) ** 2))
    in_th = np.clip((106 - theta) / 12.0, 0, 1)
    in_th = np.where(theta < 60, 0, in_th)
    return np.clip(in_phi, 0, 1) * np.clip(in_th, 0, 1)


def density(theta, phi_signed, edge=5.0):
    """0..1 scalp-hair density field: 1 well inside the hairline, soft 0 past it, plus the
    sideburn patch and a fine-fuzz halo a little beyond the main boundary (vellus hairs)."""
    tmax = hairline_theta_max(phi_signed)
    main = 1.0 - np.clip((theta - (tmax - edge * .3)) / edge, 0, 1)
    main = main * main * (3 - 2 * main)
    sb = sideburn_patch(theta, phi_signed)
    return np.clip(np.maximum(main, sb * 0.9), 0, 1)


def fuzz_density(theta, phi_signed, edge=9.0, halo=16.0):
    """0..1 field for the sparse short vellus fuzz that continues a little past the real
    hairline (temple down, nape) -- zero where the main scalp hair already covers it."""
    tmax = hairline_theta_max(phi_signed)
    main = 1.0 - np.clip((theta - (tmax - edge * .3)) / edge, 0, 1)
    past = np.clip((theta - tmax) / halo, 0, 1) * np.clip((tmax + halo * 1.6 - theta) / (halo * 0.6), 0, 1)
    return np.clip(past * (1 - main), 0, 1)


# ------------------------------------------------------------------ guide root sampling
def _jittered_grid(n_phi, n_theta, theta_lo, theta_hi, rng):
    phi = (np.arange(n_phi) + rng.uniform(-.4, .4, n_phi)) / n_phi * 360.0 - 180.0
    theta = theta_lo + (np.arange(n_theta) + rng.uniform(-.4, .4, n_theta)) / n_theta * (theta_hi - theta_lo)
    P, T = np.meshgrid(phi, theta, indexing="ij")
    return T.ravel(), P.ravel()


def sample_roots(n_target=700, seed=7, theta_hi=152.0):
    """candidate (theta, phi) pairs (degrees) for main-scalp guide hairs, already thinned by
    the density field so the returned count is close to n_target. Returns theta, phi, density."""
    rng = np.random.default_rng(seed)
    # area element ~ sin(theta): bias the grid finer near the equator so the final (post
    # rejection) spacing in actual surface distance is roughly even.
    n_phi, n_theta = 46, 34
    T, P = _jittered_grid(n_phi, n_theta, 2.0, theta_hi, rng)
    d = density(T, P)
    keep_p = d * np.sin(np.radians(np.clip(T, 5, 175)))
    keep_p = keep_p / max(keep_p.max(), 1e-9)
    r = rng.uniform(0, 1, len(T))
    sel = r < keep_p
    T, P, d = T[sel], P[sel], d[sel]
    # extra fine jitter per candidate so the lattice origin never shows through
    T = T + rng.uniform(-1.6, 1.6, len(T))
    P = P + rng.uniform(-1.6, 1.6, len(T))
    if len(T) > n_target:
        k = rng.choice(len(T), n_target, replace=False)
        T, P, d = T[k], P[k], d[k]
    return T, P, d


def sample_fuzz(n_target=160, seed=71):
    rng = np.random.default_rng(seed)
    n_phi, n_theta = 70, 40
    T, P = _jittered_grid(n_phi, n_theta, 40.0, 158.0, rng)
    d = fuzz_density(T, P)
    keep_p = d * np.sin(np.radians(np.clip(T, 5, 175)))
    keep_p = keep_p / max(keep_p.max(), 1e-9)
    sel = rng.uniform(0, 1, len(T)) < keep_p
    T, P, d = T[sel], P[sel], d[sel]
    if len(T) > n_target:
        k = rng.choice(len(T), n_target, replace=False)
        T, P, d = T[k], P[k], d[k]
    return T, P, d


def sweep_field(theta, phi_signed, part_phi=PART_PHI):
    """a comb would not send forehead hair straight down across the face: near the part and
    the front hairline it is swept sideways first. Returns (sweep_dir (n,3) horizontal unit
    vectors tangent to the scalp's azimuthal circles, weight 0..1) to blend into the initial
    "down" fall direction; weight fades out towards the sides/back where hair simply falls."""
    th = np.radians(theta)
    ph = np.radians(phi_signed)
    tang = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.zeros_like(th)], -1)
    tang = tang / (np.linalg.norm(tang, axis=-1, keepdims=True) + 1e-12)
    rel = phi_signed - part_phi
    side = np.sign(np.where(np.abs(rel) < 1e-6, 1.0, rel))
    front = np.exp(-((np.clip(theta, 0, None)) / 58.0) ** 2)
    part_fall = np.exp(-(rel / 46.0) ** 2) * 0.6 + 0.4
    w = np.clip(front * part_fall, 0, 1)
    return tang * side[:, None], w


def braid_seed_phi():
    """the two side-twist locks start just behind the temple, one per side."""
    return 78.0, -78.0


# ------------------------------------------------------------------ per-guide bundle styling
def bundle_params(theta, phi_signed, rng):
    """derive the "different per lock" look: wave amplitude/frequency/phase/twist/curl
    sign/length, as smooth functions of scalp position plus a coarse per-bundle random id
    so neighbouring roots mostly share a personality (real hair clumps, it does not roll
    per-follicle dice)."""
    n = len(theta)
    # coarse bundle id: hash a blurred position so nearby roots share values
    cell = 7.0
    bid = (np.round(phi_signed / cell) * 1000 + np.round(theta / cell)).astype(np.int64)
    uniq, inv = np.unique(bid, return_inverse=True)
    brng = np.random.default_rng(1234)
    rand_per_bundle = brng.uniform(0, 1, (len(uniq), 6))
    rb = rand_per_bundle[inv]
    crown = 1 - np.clip(theta / 70.0, 0, 1)
    back = np.clip((theta - 60) / 90.0, 0, 1)
    temple_frame = (np.abs(np.abs(phi_signed) - 70) < 16) & (theta > 55) & (theta < 100)
    length = 0.86 - 0.10 * back - 0.30 * (rb[:, 0] - .5) * (1 - crown * .5)
    length = np.clip(length, 0.40, 0.95)
    length = np.where(temple_frame, 0.24 + 0.30 * rb[:, 1], length)
    wave_amp = 0.016 + 0.022 * rb[:, 2] + 0.010 * crown   # fraction of each guide's own length
    wave_freq = 2.0 + 2.6 * rb[:, 3]
    wave_phase = rb[:, 4] * 2 * np.pi
    twist = (rb[:, 5] - .5) * 2.2
    curl_sign = np.where(rng.uniform(0, 1, n) < 0.5, 1.0, -1.0)
    bend_out = 0.10 + 0.10 * crown
    flyaway = rb[:, 0] > 0.93
    return dict(length=length, wave_amp=wave_amp, wave_freq=wave_freq, wave_phase=wave_phase,
                twist=twist, curl_sign=curl_sign, bend_out=bend_out, bundle_id=inv, flyaway=flyaway,
                temple_frame=temple_frame)
