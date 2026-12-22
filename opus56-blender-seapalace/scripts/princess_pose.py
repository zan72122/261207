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
    # measured off the real A-pose mesh (scan of body_L2 cross-sections at x>0.12,
    # see notes/gown.md): the arm hangs essentially straight, angled out and back from
    # the shoulder, reaching to x~0.40 at the hand — not tucked in close to the ribs as
    # the first hand-guessed rig assumed (that mismatch let the reaching arm's rotation
    # drag real hand/finger vertices through a wide, "clawed" arc).
    "clavicle.L": ("upperchest", (0.078, -0.010, 1.330)),
    "shoulder.L": ("clavicle.L", (0.160, -0.005, 1.335)),
    "elbow.L": ("shoulder.L", (0.232, 0.015, 1.080)),
    "wrist.L": ("elbow.L", (0.345, -0.060, 0.820)),
    "palm.L": ("wrist.L", (0.390, -0.075, 0.750)),
    "clavicle.R": ("upperchest", (-0.078, -0.010, 1.330)),
    "shoulder.R": ("clavicle.R", (-0.160, -0.005, 1.335)),
    "elbow.R": ("shoulder.R", (-0.232, 0.015, 1.080)),
    "wrist.R": ("elbow.R", (-0.345, -0.060, 0.820)),
    "palm.R": ("wrist.R", (-0.390, -0.075, 0.750)),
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

def _chain_of(name):
    """which limb a joint belongs to, for skinning isolation (see CHAIN_MEMBERS below):
    an A-pose hand rests right beside the thigh in *space*, so naive nearest-bone
    skinning lets the reaching arm drag thigh vertices along with it. Gating candidate
    bones by chain first (then by distance within the chain) avoids that cross-talk."""
    base = name.split(".")[0]
    if base in ("hip", "knee", "ankle", "toe"):
        return "leg." + name[-1]
    if base in ("clavicle", "shoulder", "elbow", "wrist", "palm") or base[-1:].isdigit() or base in (
            "thumb1", "thumb2", "thumb3"):
        return "arm." + name[-1]
    return "spine"


# Chains always carry the *whole* spine (pelvis..head) alongside exactly one limb, so a
# point's weighting is never forced to pick spine vs. limb — it just naturally falls off
# with distance, the way the original (buggy) global scheme did — while still making it
# impossible for a leg bone and an arm bone to ever share a vertex's blend (the actual
# bug: an A-pose hand rests right beside the thigh, so raw nearest-bone skinning let the
# reaching arm drag thigh vertices along with it).
LIMB_CHAINS = ("leg.L", "leg.R", "arm.L", "arm.R")

SEGMENTS = []   # (owner_joint, a, b, sigma, chain)
for n in JOINT_ORDER:
    # a segment's chain follows its *distal* end (the child it reaches towards), so a
    # shared proximal joint like "pelvis" or "upperchest" naturally becomes a valid,
    # smoothly-blending candidate bone in each of the limb chains it bridges into.
    tails = [(TAIL[n], _chain_of(n))] if n in TAIL else []
    for c in JOINT_ORDER:
        if PARENT.get(c) == n:
            tails.append((REST[c], _chain_of(c)))
    sigma = 0.012 if "." in n and n.split(".")[0] not in ("hip", "knee", "ankle", "toe", "shoulder", "elbow", "wrist", "clavicle") else 0.09
    for t, chain in tails:
        chains = LIMB_CHAINS if chain == "spine" else (chain,)
        for ch in chains:
            SEGMENTS.append((n, REST[n], np.asarray(t), sigma, ch))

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
_set("pelvis", (0, 1, 0), 2.0)            # tiny forward/back list
_set("pelvis", (1, 0, 0), -3.0)           # hip hiked a touch on the standing (−X) side
_set("spine1", (1, 0, 0), 3.0)            # counter-curve back up through the waist
_set("spine1", (0, 0, 1), 3.0)
_set("chest", (1, 0, 0), 2.0)
_set("chest", (0, 0, 1), 5.0)
_set("upperchest", (1, 0, 0), -2.0)       # ribcage eases back level, shoulders settle
_set("clavicle.L", (1, 0, 0), -6.0)
_set("clavicle.R", (1, 0, 0), -4.0)
# 改訂2026-12-22 09:55: PLACE の体の向きが浅くなった分、首でさらに真珠側(+X)を向く
_set("neck", (0, 0, 1), -3.0)             # head opens towards the visitor (3/4 view); the eyes carry the attention to the pearl
_set("neck", (1, 0, 0), 2.0)              # chin dips (うつむき)
_set("head", (0, 0, 1), -2.0)
_set("head", (1, 0, 0), 2.0)
_set("head", (0, 1, 0), 6.0)              # slight tilt

# -- legs: ballerina floating underwater — both legs stay close together, only the
# free (+X) knee softens a little, toes pointed; the skirt hides almost all of this.
_set("hip.R", (1, 0, 0), -1.0)
_set("knee.R", (1, 0, 0), 3.0)
_set("ankle.R", (1, 0, 0), 12.0)          # pointed toe
_set("hip.L", (1, 0, 0), 2.0)
_set("knee.L", (1, 0, 0), 20.0)           # the one lightly bent knee (15-25°)
_set("ankle.L", (1, 0, 0), 14.0)

def _accum_rot(joint):
    """global rotation of `joint` (inclusive), composed from the *current* POSE_LOCAL."""
    chain = []
    j = joint
    while j is not None:
        chain.append(j)
        j = PARENT[j]
    R = np.eye(3)
    for j in reversed(chain):
        R = R @ qmat(POSE_LOCAL[j])
    return R


def _aim(joint, rest_dir_world, target_dir_world):
    """set POSE_LOCAL[joint] so that its *global* direction (inherited parent rotation
    included) points along target_dir_world, given its un-rotated rest direction."""
    parent_R = _accum_rot(PARENT[joint])
    want_global = qmat(qfrom_to(rest_dir_world, target_dir_world))
    POSE_LOCAL[joint] = qfrom_mat(parent_R.T @ want_global)


# -- right arm: held 20-30° away from the body, hand relaxed open on the skirt
_RSH, _REL, _RWR = REST["shoulder.R"], REST["elbow.R"], REST["wrist.R"]
_d1 = np.array([-0.42, -0.07, -0.90]); _d1 /= np.linalg.norm(_d1)       # ~25° abducted, slight forward
_d2 = np.array([-0.30, -0.34, -0.89]); _d2 /= np.linalg.norm(_d2)       # soft elbow bend, drifts forward
_aim("shoulder.R", REST["elbow.R"] - REST["shoulder.R"], _d1)
_aim("elbow.R", REST["wrist.R"] - REST["elbow.R"], _d2)
_set("wrist.R", (1, 0, 0), -6.0)
_set("wrist.R", (0, 0, 1), 3.0)

# -- left arm (far from camera): a soft, loosely-bent offer toward the pearl, held a
# little below shoulder height rather than a full stretched reach.
PEARL_WORLD = np.array([1.75, 1.75, 1.1])      # SPEC改訂09:55: 胸〜腰の高さ

_LSH, _LEL, _LWR = REST["shoulder.L"], REST["elbow.L"], REST["wrist.L"]
_ltarget = _LSH + np.array([0.15, -0.38, -0.10])
_mid, _d1, _d2 = _two_bone_ik(_LSH, _ltarget, np.linalg.norm(_LEL - _LSH), np.linalg.norm(_LWR - _LEL),
                              pole=np.array([0.2, -0.4, -1.0]))
_aim("shoulder.L", REST["elbow.L"] - REST["shoulder.L"], _d1)
_aim("elbow.L", REST["wrist.L"] - REST["elbow.L"], _d2)


def _twist(joint, axis_world, deg):
    """roll `joint` by `deg` about its *own current bone direction* (axis_world), in the
    global frame, then store it back as a local quat. Using a fixed world axis like
    (0,1,0) here would be wrong — the forearm doesn't point along world Y — and would
    swing the whole hand through a wide arc instead of rolling it about its own axis."""
    parent_R = _accum_rot(PARENT[joint])
    cur_global = parent_R @ qmat(POSE_LOCAL[joint])
    new_global = rotmat(axis_world, deg) @ cur_global
    POSE_LOCAL[joint] = qfrom_mat(parent_R.T @ new_global)


# a soft, open offer — not a flat "stop" palm: a little supination, the wrist arched
# back gently (extension), nowhere near a full 90° twist.
_twist("wrist.L", _d2, 28.0)
_set("wrist.L", (1, 0, 0), 14.0)
_set("wrist.L", (0, 0, 1), -6.0)

# -- hands: unclenched, soft — every joint bends 10-25°; index reaches a touch further,
# middle & ring are drawn in close together.
for side in ("L", "R"):
    for name, curls in (("index", (5, 9, 7)), ("middle", (17, 22, 14)), ("ring", (23, 28, 18)), ("pinky", (13, 20, 14))):
        for i, c in enumerate(curls, 1):
            _set(f"{name}{i}.{side}", (1, 0, 0), c + RNG.uniform(-2, 2))
    for i, c in enumerate((-4, 16, 11)):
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

# ground clearance: shift the whole fixed pose up so the pointed toes clear the sand
# (local space, pre-PLACE) by a small margin, however the leg lengthening/foot-point
# angles above happen to land — keeps "足先は...砂からわずかに浮く" true without
# hand-tuning magic numbers every time the leg pose changes.
_toe_tip = {s: GLOBAL_ROT[f"toe.{s}"] @ (TAIL[f"toe.{s}"] - REST[f"toe.{s}"]) + GLOBAL_POS[f"toe.{s}"] for s in "LR"}
GROUND_LIFT = max(0.0, 0.015 - min(v[2] for v in _toe_tip.values()))
for n in JOINT_ORDER:
    GLOBAL_POS[n] = GLOBAL_POS[n] + np.array([0, 0, GROUND_LIFT])

# per-joint rigid "rest -> posed" transform, as (R, t) and as a dual quaternion
BONE_R, BONE_T, BONE_DQ = {}, {}, {}
for n in JOINT_ORDER:
    R = GLOBAL_ROT[n]
    t = GLOBAL_POS[n] - R @ REST[n]
    BONE_R[n], BONE_T[n] = R, t
    q0 = qfrom_mat(R)
    qe = 0.5 * qmul(np.array([0.0, *t]), q0)
    BONE_DQ[n] = (q0, qe)

# HEAD_M maps a rest-space point rigidly attached to the head onto princess-local space
# (pre-PLACE): HEAD_M @ [p,1] == BONE_R['head'] @ p + BONE_T['head'].
HEAD_M = np.eye(4)
HEAD_M[:3, :3] = BONE_R["head"]
HEAD_M[:3, 3] = BONE_T["head"]
assert np.allclose(HEAD_M[:3, :3] @ REST["head"] + HEAD_M[:3, 3], GLOBAL_POS["head"])

# SPEC改訂 2026-12-22 09:55: 構図テストの結果、立ち位置とZ回りを変更（体は(0.57,-0.82)を向く＝カメラへ開く）。
# 地面の高さは env.sand_height(-0.30, 2.25) ≈ 0.0311 を一度だけ数値で取り込んだもの（このモジュールは
# bpy/env に依存しないため定数化。env.py を変える人がいれば、値のズレは次の反復で合わせ直す）。
_GROUND_Z = 0.0311
PLACE = np.eye(4)
PLACE[:3, :3] = rotz(35.0)
PLACE[:3, 3] = (-0.30, 2.25, _GROUND_Z + 0.10)

LANDMARKS_REST = {n: REST[n].copy() for n in JOINT_ORDER}
LANDMARKS_POSED = {n: GLOBAL_POS[n].copy() for n in JOINT_ORDER}

# ------------------------------------------------------------------ 5) skinning: chain -> distance -> top-K -> DQS
# All owners across every chain (a shared bridge joint like "pelvis" appears once here,
# even though it is a candidate inside several chains below).
_OWNERS = sorted({s[0] for s in SEGMENTS}, key=JOINT_ORDER.index)
_OWNER_IDX = {o: i for i, o in enumerate(_OWNERS)}
_Q0 = np.stack([BONE_DQ[o][0] for o in _OWNERS])
_QE = np.stack([BONE_DQ[o][1] for o in _OWNERS])
CHAINS = sorted({s[4] for s in SEGMENTS})


def _point_segment_dist(p, a, b):
    """p:(N,3); a,b:(M,3) segment endpoints -> (N,M) distances."""
    ab = b - a
    ab2 = np.einsum("md,md->m", ab, ab) + 1e-12
    t = np.clip(((p[:, None, :] - a[None]) * ab[None]).sum(-1) / ab2[None], 0, 1)
    closest = a[None] + t[..., None] * ab[None]
    return np.linalg.norm(p[:, None, :] - closest, axis=-1)


class _ChainTable:
    """pre-split, per-chain segment tables, so a point is only ever skinned against the
    bones of the one limb it geometrically belongs to (see `_chain_of`'s docstring)."""

    def __init__(self, chain):
        segs = [s for s in SEGMENTS if s[4] == chain]
        self.owners = sorted({s[0] for s in segs}, key=JOINT_ORDER.index)
        self.owner_idx = {o: i for i, o in enumerate(self.owners)}
        self.a = np.array([s[1] for s in segs])
        self.b = np.array([s[2] for s in segs])
        self.seg_owner = [s[0] for s in segs]
        sig_by_owner = {s[0]: s[3] for s in segs}       # one sigma per owner (a palm, say, owns several)
        self.sigma = np.array([sig_by_owner[o] for o in self.owners])
        self.global_idx = np.array([_OWNER_IDX[o] for o in self.owners])   # -> index into _OWNERS/_Q0/_QE

    def owner_dist(self, points):
        d = _point_segment_dist(points, self.a, self.b)                    # (n, n_seg_in_chain)
        best = np.full((len(points), len(self.owners)), np.inf)
        for s, owner in enumerate(self.seg_owner):
            oi = self.owner_idx[owner]
            np.minimum(best[:, oi], d[:, s], out=best[:, oi])
        return best


_CHAIN_TABLES = {c: _ChainTable(c) for c in CHAINS}


TORSO_Z = (.86, 1.0, 1.05, 1.10, 1.15, 1.20)
TORSO_HALF = (.200, .155, .130, .130, .132, .130)      # middle of the measured gap between torso and arms (slender space)


def skin_weights(points, k=4, torso_only=False):
    """points (n,3) in slender-rest space -> (global_owner_indices (n,k) int, weights (n,k)).
    Each point first picks its nearest limb chain as a whole, then blends only within it."""
    points = np.asarray(points, float)
    n = len(points)
    chain_best = {c: tbl.owner_dist(points) for c, tbl in _CHAIN_TABLES.items()}
    chain_min = np.stack([b.min(1) for b in chain_best.values()], 1)       # (n, n_chains)
    # the relaxed forearms pass close to the waist: anything inside the measured torso silhouette is never arm
    x, z = np.abs(points[:, 0]), points[:, 2]
    torso = np.ones(n, bool) if torso_only else (z > TORSO_Z[0]) & (z < TORSO_Z[-1]) & (x < np.interp(z, TORSO_Z, TORSO_HALF))
    for ci, c in enumerate(_CHAIN_TABLES):
        if c.startswith("arm"):
            chain_min[:, ci] += 1.0 * torso
    winner = np.argmin(chain_min, 1)
    idx = np.zeros((n, k), int)
    w = np.zeros((n, k))
    for ci, c in enumerate(CHAINS):
        sel = winner == ci
        if not sel.any():
            continue
        tbl = _CHAIN_TABLES[c]
        best = chain_best[c][sel]
        g = np.exp(-(best / tbl.sigma) ** 2)
        kk = min(k, len(tbl.owners))
        local_idx = np.argpartition(-g, kk - 1, axis=1)[:, :kk]
        lw = np.take_along_axis(g, local_idx, axis=1)
        lw /= np.clip(lw.sum(1, keepdims=True), 1e-9, None)
        gi = tbl.global_idx[local_idx]
        if kk < k:
            pad_n = k - kk
            gi = np.concatenate([gi, np.repeat(gi[:, :1], pad_n, axis=1)], axis=1)
            lw = np.concatenate([lw, np.zeros((lw.shape[0], pad_n))], axis=1)
        idx[sel] = gi
        w[sel] = lw
    return idx, w


def nearest_owner_names(co_rest):
    """co_rest (n,3), same raw rest space as pose_points' input -> (n,) array of the single
    nearest-owner joint name per point, using the same chain-gated classification pose_points
    itself relies on. Lets other gown modules pick an anatomical region (e.g. "torso surface,
    never arm/leg") without re-deriving geometry or risking the cross-limb leakage a naive
    Euclidean cut would have."""
    p0 = slender(np.asarray(co_rest, float))
    idx, _ = skin_weights(p0, k=1)
    return np.array(_OWNERS, dtype=object)[idx[:, 0]]


def pose_points(co_rest, torso_only=False):
    """co_rest (n,3), rest space (post princess_face.deform) -> co_posed (n,3), princess-local
    (pre-PLACE) space. Dual-quaternion skin blend over the fixed pose above."""
    p0 = slender(np.asarray(co_rest, float))
    idx, w = skin_weights(p0, torso_only=torso_only)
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
    print("ground lift:", GROUND_LIFT, "toe tips(local):", _toe_tip)
    print("PLACE=\n", PLACE)
    print("HEAD_M=\n", HEAD_M)
    print("head posed (local):", GLOBAL_POS["head"], "world:", (PLACE[:3, :3] @ GLOBAL_POS["head"] + PLACE[:3, 3]))
    for name in ("shoulder.L", "elbow.L", "wrist.L", "shoulder.R", "elbow.R", "wrist.R", "hip.L", "knee.L", "ankle.L", "toe.L"):
        print(f"{name:12s} rest={REST[name]} posed={GLOBAL_POS[name]}")
    test = np.array([REST["wrist.L"], REST["wrist.R"], REST["toe.L"], REST["head"]])
    print("sample posed:", pose_points(test))
    print("arm span L (shoulder->wrist):", np.linalg.norm(GLOBAL_POS["wrist.L"] - GLOBAL_POS["shoulder.L"]),
          "rest:", np.linalg.norm(REST["wrist.L"] - REST["shoulder.L"]))
