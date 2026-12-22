"""princess_pose.py — rest-space skeleton, pose and world placement for the princess (gown owner).

Pure numpy, no bpy: hair / dress / jewel scripts can `import princess_pose` and use
`PLACE`, `HEAD_M`, `pose_points` without a Blender context. The pose itself is a single,
fixed "reaching for the pearl" pose (SPEC.md / プリンセスの共通座標); only cloth and hair
drift with time, so everything here is computed once at import time.

co_rest is assumed to already be "rest space" per SPEC: `body_L{2,3}.npz['co']`
*after* `princess_face.deform()` (so head/face vertices keep their sculpted shape).
`pose_points` works on an arbitrary (n,3) point array via distance-to-bone skinning,
so it is reused as-is to pose dress/jewellery rest points that share this same space.
"""
import numpy as np

RNG = np.random.default_rng(20261222)

# ------------------------------------------------------------------ small numpy math
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def band(z, lo0, lo1, hi1, hi0):
    """smooth 0/1 band: 0 below lo0, 1 on [lo1,hi1], back to 0 above hi0."""
    return sstep(lo0, lo1, z) * sstep(hi0, hi1, z)


def rotmat(axis, deg):
    """3x3 rotation matrix about a unit axis by `deg` degrees (Rodrigues)."""
    a = np.radians(deg)
    k = np.asarray(axis, float)
    k = k / (np.linalg.norm(k) + 1e-12)
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * (K @ K)


def rotz(deg):
    return rotmat((0, 0, 1), deg)


def qmul(a, b):
    """Hamilton product of batched quaternions (...,4) in (w,x,y,z) order."""
    aw, ax, ay, az = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    bw, bx, by, bz = b[..., 0], b[..., 1], b[..., 2], b[..., 3]
    return np.stack([
        aw * bw - ax * bx - ay * by - az * bz,
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw], -1)


def qfrom_mat(R):
    """rotation matrix (3,3) -> quaternion (w,x,y,z), scalar version."""
    tr = np.trace(R)
    if tr > 0:
        s = np.sqrt(tr + 1.0) * 2
        w = .25 * s; x = (R[2, 1] - R[1, 2]) / s; y = (R[0, 2] - R[2, 0]) / s; z = (R[1, 0] - R[0, 1]) / s
    else:
        i = np.argmax([R[0, 0], R[1, 1], R[2, 2]])
        if i == 0:
            s = np.sqrt(1 + R[0, 0] - R[1, 1] - R[2, 2]) * 2
            w = (R[2, 1] - R[1, 2]) / s; x = .25 * s; y = (R[0, 1] + R[1, 0]) / s; z = (R[0, 2] + R[2, 0]) / s
        elif i == 1:
            s = np.sqrt(1 + R[1, 1] - R[0, 0] - R[2, 2]) * 2
            w = (R[0, 2] - R[2, 0]) / s; x = (R[0, 1] + R[1, 0]) / s; y = .25 * s; z = (R[1, 2] + R[2, 1]) / s
        else:
            s = np.sqrt(1 + R[2, 2] - R[0, 0] - R[1, 1]) * 2
            w = (R[1, 0] - R[0, 1]) / s; x = (R[0, 2] + R[2, 0]) / s; y = (R[1, 2] + R[2, 1]) / s; z = .25 * s
    q = np.array([w, x, y, z])
    return q / np.linalg.norm(q)


def qaxis(axis, deg):
    return qfrom_mat(rotmat(axis, deg))


def qfrom_to(a, b):
    """shortest-arc quaternion rotating unit-ish vector a onto vector b."""
    a = np.asarray(a, float); b = np.asarray(b, float)
    a = a / (np.linalg.norm(a) + 1e-12); b = b / (np.linalg.norm(b) + 1e-12)
    d = np.clip(np.dot(a, b), -1, 1)
    if d > 1 - 1e-9:
        return np.array([1.0, 0, 0, 0])
    if d < -1 + 1e-9:
        perp = np.cross(a, [1, 0, 0])
        if np.linalg.norm(perp) < 1e-6:
            perp = np.cross(a, [0, 1, 0])
        return qaxis(perp, 180.0)
    axis = np.cross(a, b)
    w = 1 + d
    q = np.array([w, *axis])
    return q / np.linalg.norm(q)


def qmat(q):
    """quaternion (w,x,y,z) scalar -> 3x3 rotation matrix."""
    w, x, y, z = q
    return np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


# ------------------------------------------------------------------ 1) a slimmer, younger figure
# Applied to the whole body EXCEPT the head/jaw (princess_face.deform touches z>=1.30,
# we stay clear below z=1.26 with margin) so the sculpted face is never touched twice.
HIP_Z = 0.870


def slender(co):
    """base -> slimmer, younger princess body. (n,3) rest points, any subset/order."""
    p = co.astype(np.float64).copy()
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    shoulder = band(z, 0.95, 1.08, 1.20, 1.26)
    waist = band(z, 0.90, 0.98, 1.06, 1.14)
    hip = band(z, 0.72, 0.80, 0.92, 1.00)
    thigh = band(z, 0.45, 0.55, 0.70, 0.80)
    bust_front = band(z, 1.02, 1.10, 1.20, 1.26) * sstep(0.02, -0.06, y)
    x *= 1 - 0.10 * shoulder - 0.08 * waist - 0.05 * hip - 0.06 * thigh
    y *= 1 - 0.08 * waist
    y -= 0.010 * bust_front
    # legs a touch longer, anchored at the hip so the upper body is untouched
    leg = z < HIP_Z
    z = np.where(leg, HIP_Z - (HIP_Z - z) * 1.035, z)
    return np.stack([x, y, z], -1)


# ------------------------------------------------------------------ 2) skeleton (rest, pre-slender landmarks)
# Raw landmark positions measured/estimated off the straight A-pose mesh (body_L2/L3),
# then pushed through `slender()` once so joints track the slimmed-down mesh exactly.
_RAW = {
    "pelvis": (None, (0.000, -0.020, 0.870)),
    "spine1": ("pelvis", (0.000, -0.020, 0.975)),
    "chest": ("spine1", (0.000, -0.015, 1.145)),
    "upperchest": ("chest", (0.000, -0.010, 1.280)),
    "neck": ("upperchest", (0.000, -0.005, 1.360)),
    "head": ("neck", (0.000, 0.005, 1.415)),
    "hip.L": ("pelvis", (0.090, -0.010, 0.860)),
    "knee.L": ("hip.L", (0.095, 0.000, 0.470)),
    "ankle.L": ("knee.L", (0.095, -0.020, 0.075)),
    "toe.L": ("ankle.L", (0.090, -0.150, 0.020)),
    "hip.R": ("pelvis", (-0.090, -0.010, 0.860)),
    "knee.R": ("hip.R", (-0.095, 0.000, 0.470)),
    "ankle.R": ("hip.R".replace("hip.R", "ankle.R"), (-0.095, -0.020, 0.075)),  # fixed below
    "toe.R": ("ankle.R", (-0.090, -0.150, 0.020)),
    "clavicle.L": ("upperchest", (0.045, -0.005, 1.335)),
    "shoulder.L": ("clavicle.L", (0.130, -0.010, 1.315)),
    "elbow.L": ("shoulder.L", (0.155, 0.035, 1.030)),
    "wrist.L": ("elbow.L", (0.170, 0.065, 0.790)),
    "palm.L": ("wrist.L", (0.175, 0.095, 0.715)),
    "clavicle.R": ("upperchest", (-0.045, -0.005, 1.335)),
    "shoulder.R": ("clavicle.R", (-0.130, -0.010, 1.315)),
    "elbow.R": ("shoulder.R", (-0.155, 0.035, 1.030)),
    "wrist.R": ("elbow.R", (-0.170, 0.065, 0.790)),
    "palm.R": ("wrist.R", (-0.175, 0.095, 0.715)),
}
_RAW["ankle.R"] = ("knee.R", (-0.095, -0.020, 0.075))
_RAW["toe.L"] = ("ankle.L", (0.090, -0.150, 0.020))
LEAF_TAIL_RAW = {
    "head": (0.000, -0.020, 1.640),
    "toe.L": (0.090, -0.190, 0.010),
    "toe.R": (-0.090, -0.190, 0.010),
}


def _finger_chain(side, palm, fwd, sideax, name, s_off, f_off, lengths, bend_dir):
    """build 3 phalanx joints + a fingertip tail for one finger; returns dict pieces."""
    root = palm + sideax * s_off + fwd * f_off
    d = fwd + bend_dir
    d = d / np.linalg.norm(d)
    out = {}
    pos = root
    prev = f"palm.{side}"
    for i, L in enumerate(lengths, 1):
        jname = f"{name}{i}.{side}"
        out[jname] = (prev, tuple(pos))
        pos = pos + d * L
        prev = jname
    return out, prev, tuple(pos)


def _hand_joints(side, sign, wrist, palm):
    fwd = palm - wrist
    fwd = fwd / np.linalg.norm(fwd)
    ref = np.array([1.0, 0, 0])
    sideax = ref - fwd * np.dot(ref, fwd)
    sideax = sideax / np.linalg.norm(sideax) * sign          # +sideax points away from body (pinky side)
    up = np.cross(fwd, sideax)
    joints, tails = {}, {}
    fingers = [
        ("index", 0.018, 0.012, (0.040, 0.025, 0.018), 0.08),
        ("middle", 0.006, 0.016, (0.045, 0.028, 0.020), 0.10),
        ("ring", -0.007, 0.012, (0.041, 0.024, 0.018), 0.12),
        ("pinky", -0.020, 0.004, (0.032, 0.018, 0.013), 0.16),
    ]
    for name, s_off, f_off, lengths, curl in fingers:
        bend = up * -curl
        j, leaf, tip = _finger_chain(side, palm, fwd, sideax, name, s_off, f_off, lengths, bend)
        joints.update(j)
        tails[leaf] = tip
    # thumb: shorter, splayed out + forward, opposable
    t_root = palm + sideax * -0.028 + up * 0.014 + fwd * -0.010
    t_dir = fwd * 0.55 + sideax * -0.78 + up * 0.25
    t_dir /= np.linalg.norm(t_dir)
    pos, prev = t_root, f"palm.{side}"
    for i, L in enumerate((0.034, 0.025, 0.020), 1):
        jname = f"thumb{i}.{side}"
        joints[jname] = (prev, tuple(pos))
        pos = pos + t_dir * L
        prev = jname
    tails[prev] = tuple(pos)
    return joints, tails


def _build_raw_skeleton():
    raw = dict(_RAW)
    tails = dict(LEAF_TAIL_RAW)
    for side, sign in (("L", 1.0), ("R", -1.0)):
        wrist = np.array(_RAW[f"wrist.{side}"][1])
        palm = np.array(_RAW[f"palm.{side}"][1])
        j, t = _hand_joints(side, sign, wrist, palm)
        raw.update(j)
        tails.update(t)
    return raw, tails


_RAW_JOINTS, _RAW_TAILS = _build_raw_skeleton()
JOINT_ORDER = list(_RAW_JOINTS.keys())          # definition order already parent-before-child
PARENT = {k: v[0] for k, v in _RAW_JOINTS.items()}


def _slender_table(table):
    names = list(table.keys())
    pts = np.array([table[n] for n in names], float)
    out = slender(pts)
    return {n: out[i] for i, n in enumerate(names)}


REST = _slender_table({k: v[1] for k, v in _RAW_JOINTS.items()})
TAIL = _slender_table(_RAW_TAILS)

SEGMENTS = []   # (owner_joint, a, b, sigma)
for n in JOINT_ORDER:
    child_tails = [TAIL[n]] if n in TAIL else []
    for c in JOINT_ORDER:
        if PARENT.get(c) == n:
            child_tails.append(REST[c])
    sigma = 0.012 if "." in n and n.split(".")[0] not in ("hip", "knee", "ankle", "toe", "shoulder", "elbow", "wrist", "clavicle") else 0.09
    for t in child_tails:
        SEGMENTS.append((n, REST[n], np.asarray(t), sigma))

# ------------------------------------------------------------------ 3) the fixed pose (local quaternions)
POSE_LOCAL = {n: np.array([1.0, 0, 0, 0]) for n in JOINT_ORDER}


def _set(name, axis, deg):
    POSE_LOCAL[name] = qmul(qaxis(axis, deg), POSE_LOCAL[name])


def _two_bone_ik(root, target, len1, len2, pole):
    """classic law-of-cosines 2-bone IK. returns (mid_point, q_root, q_mid) local quats
    that rotate the rest bone directions (root->mid0, mid->end0) onto the solved pose."""
    to_t = target - root
    dist = np.linalg.norm(to_t)
    reach = min(dist, (len1 + len2) * 0.995)
    to_t_n = to_t / (dist + 1e-9)
    # elbow angle via law of cosines
    cos_e = np.clip((len1 ** 2 + len2 ** 2 - reach ** 2) / (2 * len1 * len2), -1, 1)
    elbow_bend = np.pi - np.arccos(cos_e)
    cos_a = np.clip((len1 ** 2 + reach ** 2 - len2 ** 2) / (2 * len1 * reach), -1, 1)
    lift = np.arccos(cos_a)
    bend_axis = np.cross(to_t_n, pole)
    bend_axis /= (np.linalg.norm(bend_axis) + 1e-9)
    dir1 = rotmat(bend_axis, np.degrees(lift)) @ to_t_n
    mid = root + dir1 * len1
    dir2 = rotmat(bend_axis, -np.degrees(elbow_bend)) @ dir1
    end = mid + dir2 * len2
    return mid, dir1, dir2


# -- pelvis / spine: gentle underwater S-curve, weight hinted to the right (−X) foot
_set("pelvis", (0, 1, 0), 3.0)            # tiny forward/back list
_set("pelvis", (1, 0, 0), -4.0)           # hip hiked a touch on the standing (−X) side
_set("spine1", (1, 0, 0), 4.0)            # counter-curve back up through the waist
_set("spine1", (0, 0, 1), 4.0)
_set("chest", (1, 0, 0), 3.0)
_set("chest", (0, 0, 1), 6.0)
_set("upperchest", (1, 0, 0), -2.0)       # ribcage eases back level, shoulders settle
_set("clavicle.L", (1, 0, 0), -6.0)
_set("clavicle.R", (1, 0, 0), -4.0)
_set("neck", (0, 0, 1), 10.0)             # head turns toward the pearl (+X / left side)
_set("neck", (1, 0, 0), 6.0)              # chin dips (うつむき)
_set("head", (0, 0, 1), 6.0)
_set("head", (1, 0, 0), 5.0)
_set("head", (0, 1, 0), 2.0)

# -- legs: close together, gently pointed, afloat; right (−X) leg takes the weight
_set("hip.R", (1, 0, 0), -2.0)
_set("knee.R", (1, 0, 0), 4.0)
_set("ankle.R", (1, 0, 0), 10.0)          # pointed toe
_set("hip.L", (1, 0, 0), 6.0)
_set("hip.L", (0, 0, 1), -4.0)
_set("knee.L", (1, 0, 0), 10.0)
_set("ankle.L", (1, 0, 0), 16.0)

# -- right arm: relaxed, drifting a little away from the body, fingers soft
_RSH, _REL, _RWR = REST["shoulder.R"], REST["elbow.R"], REST["wrist.R"]
_rtarget = _RSH + np.array([-0.17, 0.10, -0.46])
_mid, _d1, _d2 = _two_bone_ik(_RSH, _rtarget, np.linalg.norm(_REL - _RSH), np.linalg.norm(_RWR - _REL),
                              pole=np.array([0.3, -1.0, 0.0]))
POSE_LOCAL["shoulder.R"] = qfrom_to(REST["elbow.R"] - REST["shoulder.R"], _d1)
POSE_LOCAL["elbow.R"] = qfrom_to(REST["wrist.R"] - REST["elbow.R"], _d2)
_set("wrist.R", (1, 0, 0), -8.0)
_set("wrist.R", (0, 0, 1), 4.0)

# -- left arm (far from camera): soft, mostly-extended reach toward the pearl
PEARL_WORLD = np.array([1.75, 1.75, 0.45])     # approx.; clam.py owns the exact pearl height


def _world_to_local(p):
    """inverse of PLACE, for aiming at a world-space target from princess-local space."""
    t = np.array([-0.20, 1.20, 0.10])
    R = rotz(60.0)
    return R.T @ (np.asarray(p, float) - t)


_LSH, _LEL, _LWR = REST["shoulder.L"], REST["elbow.L"], REST["wrist.L"]
_reach_dir = _world_to_local(PEARL_WORLD) - _LSH
_reach_dir /= np.linalg.norm(_reach_dir)
_ltarget = _LSH + _reach_dir * (np.linalg.norm(_LEL - _LSH) + np.linalg.norm(_LWR - _LEL)) * 0.94
_mid, _d1, _d2 = _two_bone_ik(_LSH, _ltarget, np.linalg.norm(_LEL - _LSH), np.linalg.norm(_LWR - _LEL),
                              pole=np.array([0.2, -0.4, -1.0]))
POSE_LOCAL["shoulder.L"] = qfrom_to(REST["elbow.L"] - REST["shoulder.L"], _d1)
POSE_LOCAL["elbow.L"] = qfrom_to(REST["wrist.L"] - REST["elbow.L"], _d2)
_set("wrist.L", (1, 0, 0), -4.0)

# -- hands: unclenched "ballet hand" — a soft, uneven curl per finger, thumb gently opposed
for side in ("L", "R"):
    for name, curls in (("index", (10, 14, 10)), ("middle", (14, 18, 12)), ("ring", (16, 20, 14)), ("pinky", (18, 22, 16))):
        for i, c in enumerate(curls, 1):
            _set(f"{name}{i}.{side}", (1, 0, 0), c + (RNG.uniform(-2, 2)))
    for i, c in enumerate((-6, 18, 12)):
        _set(f"thumb{i + 1}.{side}", (1, 0, 0), c)

# ------------------------------------------------------------------ 4) forward kinematics (once, fixed pose)
GLOBAL_POS = {}
GLOBAL_ROT = {}
for n in JOINT_ORDER:
    p = PARENT[n]
    offset = REST[n] - (REST[p] if p else np.zeros(3))
    parent_R = GLOBAL_ROT.get(p, np.eye(3))
    parent_t = GLOBAL_POS.get(p, np.zeros(3))
    local_R = qmat(POSE_LOCAL[n])
    GLOBAL_POS[n] = parent_t + parent_R @ offset
    GLOBAL_ROT[n] = parent_R @ local_R

# per-joint rigid "rest -> posed" transform, as (R, t) and as a dual quaternion
BONE_R, BONE_T, BONE_DQ = {}, {}, {}
for n in JOINT_ORDER:
    R = GLOBAL_ROT[n]
    t = GLOBAL_POS[n] - R @ REST[n]
    BONE_R[n], BONE_T[n] = R, t
    q0 = qfrom_mat(R)
    qe = 0.5 * qmul(np.array([0.0, *t]), q0)
    BONE_DQ[n] = (q0, qe)

HEAD_M = np.eye(4)
HEAD_M[:3, :3] = BONE_R["head"]
HEAD_M[:3, 3] = BONE_T["head"] + BONE_R["head"] @ REST["head"] - BONE_R["head"] @ REST["head"]
HEAD_M[:3, 3] = GLOBAL_POS["head"] - BONE_R["head"] @ REST["head"] + BONE_R["head"] @ REST["head"]
HEAD_M[:3, 3] = GLOBAL_POS["head"] - BONE_R["head"] @ REST["head"]
# (HEAD_M maps a rest-space point rigidly attached to the head onto princess-local space:
#  HEAD_M @ [p,1] == BONE_R['head'] @ p + BONE_T['head'])
assert np.allclose(HEAD_M[:3, :3] @ REST["head"] + HEAD_M[:3, 3], GLOBAL_POS["head"])

PLACE = np.eye(4)
PLACE[:3, :3] = rotz(60.0)
PLACE[:3, 3] = (-0.20, 1.20, 0.10)

LANDMARKS_REST = {n: REST[n].copy() for n in JOINT_ORDER}
LANDMARKS_POSED = {n: GLOBAL_POS[n].copy() for n in JOINT_ORDER}

# ------------------------------------------------------------------ 5) skinning: distance -> top-K -> DQS
_SEG_OWNER = np.array([s[0] for s in SEGMENTS])
_SEG_A = np.array([s[1] for s in SEGMENTS])
_SEG_B = np.array([s[2] for s in SEGMENTS])
_SEG_SIGMA = np.array([s[3] for s in SEGMENTS])
_OWNERS = sorted(set(_SEG_OWNER.tolist()), key=JOINT_ORDER.index)
_OWNER_IDX = {o: i for i, o in enumerate(_OWNERS)}
_Q0 = np.stack([BONE_DQ[o][0] for o in _OWNERS])
_QE = np.stack([BONE_DQ[o][1] for o in _OWNERS])


def _point_segment_dist(p, a, b):
    """p:(N,3); a,b:(M,3) segment endpoints -> (N,M) distances."""
    ab = b - a
    ab2 = np.einsum("md,md->m", ab, ab) + 1e-12
    t = np.clip(((p[:, None, :] - a[None]) * ab[None]).sum(-1) / ab2[None], 0, 1)
    closest = a[None] + t[..., None] * ab[None]
    return np.linalg.norm(p[:, None, :] - closest, axis=-1)


def skin_weights(points, k=4):
    """points (n,3) in slender-rest space -> (owner_indices (n,k) int, weights (n,k))."""
    d = _point_segment_dist(np.asarray(points, float), _SEG_A, _SEG_B)      # (n, n_seg)
    n_owner = len(_OWNERS)
    best = np.full((len(points), n_owner), np.inf)
    for s in range(len(SEGMENTS)):
        oi = _OWNER_IDX[_SEG_OWNER[s]]
        np.minimum(best[:, oi], d[:, s], out=best[:, oi])
    sigma = np.array([_SEG_SIGMA[np.where(_SEG_OWNER == o)[0][0]] for o in _OWNERS])
    g = np.exp(-(best / sigma) ** 2)
    kk = min(k, n_owner)
    idx = np.argpartition(-g, kk - 1, axis=1)[:, :kk]
    w = np.take_along_axis(g, idx, axis=1)
    w /= np.clip(w.sum(1, keepdims=True), 1e-9, None)
    return idx, w


def pose_points(co_rest):
    """co_rest (n,3), rest space (post princess_face.deform) -> co_posed (n,3), princess-local
    (pre-PLACE) space. Dual-quaternion skin blend over the fixed pose above."""
    p0 = slender(np.asarray(co_rest, float))
    idx, w = skin_weights(p0)
    q0 = _Q0[idx]                                  # (n,k,4)
    qe = _QE[idx]
    ref = q0[:, :1]
    sign = np.sign(np.einsum("nkd,ngd->nk", q0, np.broadcast_to(ref, q0.shape))[:, :, None])
    sign = np.where(sign == 0, 1.0, sign)
    bq0 = (w[..., None] * sign * q0).sum(1)
    bqe = (w[..., None] * sign * qe).sum(1)
    n = np.linalg.norm(bq0, axis=1, keepdims=True) + 1e-12
    bq0 /= n; bqe /= n
    v = p0
    qv = bq0[:, 1:]
    rotated = v + 2 * np.cross(qv, np.cross(qv, v) + bq0[:, :1] * v)
    t = 2 * qmul(bqe, np.concatenate([bq0[:, :1], -bq0[:, 1:]], -1))[:, 1:]
    return rotated + t


if __name__ == "__main__":
    print("joints:", len(JOINT_ORDER), "segments:", len(SEGMENTS))
    print("PLACE=\n", PLACE)
    print("HEAD_M=\n", HEAD_M)
    print("head posed (local):", GLOBAL_POS["head"], "world:", (PLACE[:3, :3] @ GLOBAL_POS["head"] + PLACE[:3, 3]))
    test = np.array([REST["wrist.L"], REST["wrist.R"], REST["toe.L"], REST["head"]])
    print("sample posed:", pose_points(test))
