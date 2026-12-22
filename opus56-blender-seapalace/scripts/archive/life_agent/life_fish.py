"""life_fish.py — friendly reef fish, built as real laterally-compressed 3D bodies
(elliptical cross-section sweep) with separate thin-but-solid fins, gold/black eyes
and a procedural scale-shimmer skin. No billboards, no cards.

Species (reference/web/fish/, Wikimedia Commons; see notes/life.md):
  anthias   — orange-pink fairy basslet (Pseudanthias), lyre tail w/ upper filament, schooling.
  damsel    — blue-green Chromis viridis, small oval body, shallow-forked tail, tight schooling.
  butterfly — yellow/white Chaetodon, very deep disc body, black eye-band + rear eyespot, pairs.
  seahorse  — single accent creature: ringed trunk, curled prehensile tail, tube snout, coronet.

    from life_fish import build_fish; build_fish(collection, lod="final", frame=0)
CLI: scripts/bl.sh scripts/life_fish.py [--lod preview] [--tag r01] [--save]
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from mathutils import Vector, Matrix, Quaternion
import sealib as sl
from sealib import ok, material

RNG_SEED = 601


# ------------------------------------------------------------------ small numpy helpers
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def _poly_normal(outline):
    """Newell's method: robust normal of a (possibly non-planar) closed polygon."""
    n = np.zeros(3)
    m = len(outline)
    for i in range(m):
        a, b = outline[i], outline[(i + 1) % m]
        n[0] += (a[1] - b[1]) * (a[2] + b[2])
        n[1] += (a[2] - b[2]) * (a[0] + b[0])
        n[2] += (a[0] - b[0]) * (a[1] + b[1])
    L = np.linalg.norm(n)
    return n / L if L > 1e-9 else np.array([0.0, 1.0, 0.0])


def thin_blade(outline, thickness, normal=None):
    """A flat-ish polygon (vertex 0 = fan apex, star-convex from it) given real thickness:
    two offset copies stitched by a rim. Returns (verts, faces) with faces a mixed tri/quad list."""
    outline = np.asarray(outline, float)
    m = len(outline)
    nrm = np.asarray(normal, float) if normal is not None else _poly_normal(outline)
    nrm = nrm / (np.linalg.norm(nrm) + 1e-12)
    top = outline + nrm * thickness / 2
    bot = outline - nrm * thickness / 2
    V = np.vstack([top, bot])
    F = []
    for i in range(1, m - 1):
        F.append((0, i, i + 1))
        F.append((m, m + i + 1, m + i))
    for i in range(m):
        j = (i + 1) % m
        F.append((i, j, m + j, m + i))
    return V, F


def _frame(P, up=(0, 0, 1)):
    """parallel-transport frame along a path; T~tangent, N~"up"-ish, B~"right"-ish."""
    n = len(P)
    T = np.gradient(P, axis=0)
    T = T / (np.linalg.norm(T, axis=1, keepdims=True) + 1e-12)
    ref = np.array(up, float)
    if abs(np.dot(ref, T[0])) > 0.95:
        ref = np.array([1.0, 0.0, 0.0])
    N = np.zeros_like(P)
    N[0] = np.cross(T[0], np.cross(ref, T[0]))
    N[0] /= np.linalg.norm(N[0]) + 1e-12
    for i in range(1, n):
        v = N[i - 1] - T[i] * np.dot(N[i - 1], T[i])
        N[i] = v / (np.linalg.norm(v) + 1e-12)
    B = np.cross(T, N)
    return T, N, B


def body_sweep(P, rx, ry_top, ry_bot, sides=16):
    """elliptical (laterally-compressed) open tube: rx=lateral half-width, ry_top/bot=
    dorsal/ventral half-height, all (n,) arrays along centreline P (n,3). No caps."""
    n = len(P)
    T, N, B = _frame(P)
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    cosA, sinA = np.cos(a), np.sin(a)
    vert = np.where(sinA[None, :] >= 0, ry_top[:, None], ry_bot[:, None])
    V = (P[:, None, :] + rx[:, None, None] * cosA[None, :, None] * B[:, None, :]
         + vert[:, :, None] * sinA[None, :, None] * N[:, None, :])
    V = V.reshape(-1, 3)
    F = sl.grid_faces(n, sides, closed_v=True)
    return V, F, n, sides


def cap_fan(V, ring_start, sides, center, reverse=False):
    """triangle fan closing one open ring of a body_sweep to a point (nose/tail tip).
    Winding is auto-detected from the ring geometry (so it is correct regardless of which
    way the parallel-transport frame happened to wind for this particular tube), then the
    `reverse` flag flips that automatic choice if a caller still needs the opposite."""
    base = len(V)
    center = np.asarray(center, float)
    V2 = np.vstack([V, center])
    idx = np.arange(sides) + ring_start
    ring_centroid = V[idx].mean(axis=0)
    outward = center - ring_centroid
    p0, p1 = V[idx[0]], V[idx[1]]
    n_test = np.cross(p1 - p0, center - p0)
    flip = (np.dot(n_test, outward) < 0) != reverse
    F = []
    for i in range(sides):
        j = (i + 1) % sides
        F.append((base, idx[j], idx[i]) if flip else (base, idx[i], idx[j]))
    return V2, F


# ------------------------------------------------------------------ species body profiles
def _profile(t, peak, w_tail, w_nose, peduncle=0.30):
    """bell-shaped half-width/half-height envelope along t in [-1(tail stub), 1(nose tip)]:
    rises from a non-zero peduncle at the tail stub to 1 at `peak`, falls to 0 exactly at the
    nose tip. Asymmetric cosine lobes either side of the peak."""
    left = np.cos(np.clip((peak - t) / w_tail, 0, 1) * math.pi / 2)
    left = peduncle + (1 - peduncle) * left
    right = np.cos(np.clip((t - peak) / w_nose, 0, 1) * math.pi / 2)
    return np.where(t < peak, left, right)


def make_body(BL, depth, thick, peak=0.05, tail_w=1.25, nose_w=None, dorsal_bias=1.12, rings=20, sides=16,
              bend_amp=0.0, bend_phase=0.0, arch=0.0):
    """Returns (V, F, rings_count, sides, t_per_vertex, grad_per_vertex) for one fish torso
    (open tube + nose & tail caps). t:-1 tail..+1 nose. grad: 0 belly..1 back."""
    nose_w = nose_w if nose_w is not None else (1 - peak)
    t = np.linspace(-1, 1, rings)
    halfBL = BL / 2
    f = _profile(t, peak, tail_w * (peak + 1), nose_w)
    rx = halfBL * thick * (0.22 + 0.78 * f)
    ry_top = halfBL * depth * dorsal_bias * f
    ry_bot = halfBL * depth * (2 - dorsal_bias) * f * 0.88
    x = t * halfBL
    y = bend_amp * halfBL * np.sin(math.pi * (t + 1) / 2 * 1.4 + bend_phase)
    z = arch * halfBL * (1 - t * t)
    P = np.stack([x, y, z], -1)
    V, F, n, sides = body_sweep(P, rx, ry_top, ry_bot, sides)
    nose_c = P[-1] + np.array([halfBL * 0.05, 0, 0])
    tail_c = P[0] - np.array([halfBL * 0.02, 0, 0])
    V, Fc1 = cap_fan(V, (n - 1) * sides, sides, nose_c)
    nose_idx = len(V) - 1
    V, Fc2 = cap_fan(V, 0, sides, tail_c)
    tail_idx = len(V) - 1
    F = list(F) + Fc1 + Fc2
    tv = np.repeat(t, sides)
    tv = np.concatenate([tv, [1.0, -1.0]])
    # grad: 0 at belly (angle=-90deg) .. 1 at back (angle=+90deg), independent of radius
    ang = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    gradv = np.tile((np.sin(ang) * 0.5 + 0.5), (n, 1)).reshape(-1)
    gradv = np.concatenate([gradv, [0.85, 0.5]])
    return V, F, n, sides, tv, gradv


def _oval(center, dir_long, dir_short, length, width, n=12, squash=1.0):
    dl = np.asarray(dir_long, float); dl /= np.linalg.norm(dl) + 1e-12
    ds = np.asarray(dir_short, float); ds /= np.linalg.norm(ds) + 1e-12
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    pts = (np.asarray(center) + (length / 2) * np.cos(a)[:, None] * dl[None, :]
           + (width / 2) * squash * np.sin(a)[:, None] * ds[None, :])
    return pts


def _ridge(root_pts, heights, out_dir):
    out_dir = np.asarray(out_dir, float); out_dir /= np.linalg.norm(out_dir) + 1e-12
    tips = root_pts + heights[:, None] * out_dir[None, :]
    return np.vstack([root_pts, tips[::-1]])


def _caudal(attach, length, spread, notch, n=12, bias=(1.0, 1.0), filament=0.0):
    ang = np.linspace(-math.pi / 2 * 0.97, math.pi / 2 * 0.97, n)
    lobe = np.abs(np.sin(ang)) ** 0.65
    r = length * ((1 - notch) + notch * lobe)
    r = r * np.where(ang >= 0, bias[0], bias[1])
    x = attach[0] - r * np.cos(ang)
    z = attach[2] + r * np.sin(ang) * spread
    y = np.full_like(x, attach[1])
    pts = np.stack([x, y, z], -1)
    outline = np.vstack([np.asarray(attach), pts])
    if filament > 0:
        outline[1] = outline[1] + np.array([-filament, 0, filament * 0.5])
    return outline


# ------------------------------------------------------------------ one fish, species-driven
SPECIES = {
    "anthias": dict(BL=0.062, depth=.42, thick=.165, peak=.08, tail_w=1.5, dorsal_bias=1.15, arch=.10,
                     base=(.74, .165, 25), warm=(.63, .165, 345), pale=(.90, .06, 345), head=(.60, .15, 335),
                     fin=(.68, .145, 32), iris=(.86, .16, 95), pupil=(.14, .03, 280),
                     tailL=.60, tailspread=.95, notch=.62, filament=.016, dorsal_h=.34, has_band=False),
    "damsel": dict(BL=0.040, depth=.47, thick=.175, peak=-.03, tail_w=1.35, dorsal_bias=1.05, arch=.06,
                    base=(.84, .075, 192), warm=(.78, .095, 185), pale=(.93, .030, 195), head=(.80, .08, 200),
                    fin=(.82, .06, 195), iris=(.55, .15, 235), pupil=(.14, .02, 260),
                    tailL=.30, tailspread=.85, notch=.32, filament=0.0, dorsal_h=.20, has_band=False),
    "butterfly": dict(BL=0.072, depth=.76, thick=.125, peak=.14, tail_w=1.2, dorsal_bias=1.0, arch=.02,
                       base=(.80, .145, 92), warm=(.74, .155, 80), pale=(.95, .018, 96), head=(.82, .14, 92),
                       fin=(.80, .13, 88), iris=(.30, .05, 260), pupil=(.14, .02, 260),
                       tailL=.20, tailspread=1.05, notch=.08, filament=0.0, dorsal_h=.08, has_band=True,
                       band=(.20, .035, 280)),
}


def build_species_mesh(key, rng, variant=0, lod="final"):
    sp = SPECIES[key]
    rings = 20 if lod == "final" else 11
    sides = 16 if lod == "final" else 9
    nfin = 11 if lod == "final" else 7
    bend = rng.uniform(.03, .09) * (-1 if variant % 2 else 1)
    phase = rng.uniform(0, 3.0) + variant * 1.3
    V, F, nrings, sides, tv, gradv = make_body(sp["BL"], sp["depth"], sp["thick"], sp["peak"], sp["tail_w"],
                                                dorsal_bias=sp["dorsal_bias"], rings=rings, sides=sides,
                                                bend_amp=bend, bend_phase=phase, arch=sp["arch"])
    Vall, Fall, Mall = [V], list(F), [0] * len(F)
    attrs_t, attrs_g = [tv], [gradv]

    def add(v, f, mat=0, t_=0.5, g_=0.5, fin=1.0):
        base = sum(len(x) for x in Vall)
        Vall.append(v)
        Fall.extend([tuple(int(i) + base for i in face) for face in f])
        Mall.extend([mat] * len(f))
        attrs_t.append(np.full(len(v), t_))
        attrs_g.append(np.full(len(v), g_))
        return fin

    halfBL = sp["BL"] / 2
    fin_vidx_ranges = []

    def add_fin(v, f, t_=0.5, g_=0.5):
        start = sum(len(x) for x in Vall)
        add(v, f, mat=0, t_=t_, g_=g_)
        fin_vidx_ranges.append((start, start + len(v)))

    # dorsal fin: root along the back, rising then falling, peak near sp['peak']
    tr = np.linspace(-0.55, 0.78, 7)
    root = np.stack([tr * halfBL, np.zeros(7), halfBL * sp["depth"] * 0.92
                      * _profile(tr, sp["peak"], sp["tail_w"] * (sp["peak"] + 1), 1 - sp["peak"]) * sp["dorsal_bias"]], -1)
    hh = sp["dorsal_h"] * halfBL * np.sin(np.clip((tr + 0.55) / 1.33, 0, 1) * math.pi) ** 0.8
    add_fin(*thin_blade(_ridge(root, hh, (0, 0, 1)), halfBL * 0.035), t_=0.3, g_=1.0)
    # anal fin (smaller, further back, underside)
    tr2 = np.linspace(-0.45, 0.25, 5)
    root2 = np.stack([tr2 * halfBL, np.zeros(5), -halfBL * sp["depth"] * 0.85
                       * _profile(tr2, sp["peak"], sp["tail_w"] * (sp["peak"] + 1), 1 - sp["peak"])], -1)
    hh2 = sp["dorsal_h"] * 0.55 * halfBL * np.sin(np.clip((tr2 + 0.45) / 0.7, 0, 1) * math.pi) ** 0.8
    add_fin(*thin_blade(_ridge(root2, hh2, (0, 0, -1)), halfBL * 0.03), t_=0.0, g_=0.0)
    # caudal (tail) fin
    attach = (-halfBL * 0.98, 0, 0)
    add_fin(*thin_blade(_caudal(attach, sp["tailL"] * halfBL * 2.2, sp["tailspread"], sp["notch"],
                                 n=nfin, filament=sp["filament"] * (1 if lod == "final" else 0)),
                         halfBL * 0.03), t_=-1.0, g_=0.5)
    # paired pectoral fins (near gill, flare back-and-out)
    for side in (1, -1):
        c = (halfBL * 0.30, side * halfBL * sp["thick"] * 0.9, halfBL * 0.0)
        out = _oval(c, (-0.55, side * 0.55, -0.55), (0, 0, 1), halfBL * 0.95, halfBL * 0.55, n=10, squash=0.9)
        add_fin(*thin_blade(out, halfBL * 0.02), t_=0.3, g_=0.55)
    # paired pelvic fins (smaller, below)
    for side in (1, -1):
        c = (halfBL * 0.05, side * halfBL * sp["thick"] * 0.7, -halfBL * sp["depth"] * 0.55)
        out = _oval(c, (-0.5, side * 0.2, -0.85), (0, 0, 1), halfBL * 0.55, halfBL * 0.28, n=8, squash=0.85)
        add_fin(*thin_blade(out, halfBL * 0.018), t_=0.1, g_=0.05)
    # eyes: gold iris + dark pupil, both sides
    eye_r = halfBL * sp["thick"] * 0.95
    for side in (1, -1):
        c = Vector((halfBL * 0.78, side * halfBL * sp["thick"] * 0.55, halfBL * sp["depth"] * 0.18))
        th, ph = np.meshgrid(np.linspace(0.15, math.pi - 0.15, 5), np.linspace(0, 2 * math.pi, 8, endpoint=False), indexing="ij")
        def sph(r, off):
            p = (np.stack([np.sin(th) * np.cos(ph), side * 0.35 * np.cos(th), np.sin(th) * np.sin(ph)], -1) * r
                 + np.array(c) + np.array(off))
            return p.reshape(-1, 3), sl.grid_faces(5, 8, closed_v=True)
        v, f = sph(eye_r, (0, side * 0.012, 0))
        add(v, f, mat=1, t_=0.78, g_=0.6)
        v, f = sph(eye_r * 0.42, (side * eye_r * 0.42, side * 0.016, 0))
        add(v, f, mat=2, t_=0.78, g_=0.6)

    V = np.vstack(Vall)
    tv = np.concatenate(attrs_t)
    gv = np.concatenate(attrs_g)
    finmask = np.zeros(len(V))
    for a, b in fin_vidx_ranges:
        finmask[a:b] = 1.0
    bandmask = np.zeros(len(V))
    spotmask = np.zeros(len(V))
    if sp.get("has_band"):
        bandmask = sstep(0.60, 0.665, tv) * (1 - sstep(0.73, 0.80, tv))
        spotmask = np.exp(-(((tv + 0.10) / 0.14) ** 2)) * np.exp(-(((gv - 0.85) / 0.20) ** 2))
    o = sl.mesh_from(f"{key}_{variant}", V, Fall, None, smooth=True,
                      attrs=dict(t=tv, grad=gv, fin=finmask, band=bandmask, spot=spotmask))
    me = o.data
    for mi in range(3):
        me.materials.append(None)
    me.polygons.foreach_set("material_index", np.asarray(Mall, np.int32))
    bpy.data.objects.remove(o, do_unlink=True)
    return me


# ------------------------------------------------------------------ materials
def fish_material(key):
    sp = SPECIES[key]
    m, n = material(f"fish_{key}")
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    grad, fin, tt = n.attr("grad"), n.attr("fin"), n.attr("t")
    base = ok(*sp["base"], f"fish.{key}.back")
    pale = ok(*sp["pale"], f"fish.{key}.belly")
    warm = ok(*sp["warm"], f"fish.{key}.flank")
    head = ok(*sp["head"], f"fish.{key}.head")
    fincol = ok(*sp["fin"], f"fish.{key}.fin")
    col = n.mix(n.maprange(grad, .15, .55, 0, 1, True), pale, base)
    col = n.mix(n.math("MULTIPLY", n.maprange(grad, .35, .75), .6), col, warm)
    col = n.mix(n.math("MULTIPLY", n.maprange(tt, .55, .95, 0, 1, True), .7), col, head)
    if sp.get("has_band"):
        col = n.mix(n.attr("band"), col, ok(*sp["band"], f"fish.{key}.band"))
        col = n.mix(n.attr("spot"), col, ok(*sp["band"]))
    scale1 = n("ShaderNodeTexVoronoi", Vector=geo, Scale=680, feature="F1").outputs[0]
    scale2 = n("ShaderNodeTexNoise", Vector=geo, Scale=1400, Detail=2, Roughness=.55).outputs[0]
    glint = n.math("MULTIPLY", n.maprange(scale1, .55, .9, 0, 1, True), n.maprange(scale2, .4, .8, .2, 1))
    col = n.mix(n.math("MULTIPLY", glint, .22), col, ok(*sp["pale"]))
    col = n.mix(fin, col, fincol)
    h = n.math("SUBTRACT", scale1, n("ShaderNodeTexNoise", Vector=geo, Scale=180, Detail=3).outputs[0])
    b = n.bump(h, .18, .0004)
    rough = n.maprange(fin, .20, .50)
    trans = n.math("MULTIPLY", fin, .62)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=rough, Normal=b)
    n.set(p, "Specular IOR Level", .55)
    n.set(p, "Transmission Weight", trans)
    n.set(p, "Subsurface Weight", n.math("MULTIPLY", fin, .25))
    n.set(p, "Subsurface Radius", (.01, .006, .003))
    n.out(p.outputs[0])
    iris, ni = material(f"fish_{key}_iris")
    pw = ni("ShaderNodeBsdfPrincipled", Base_Color=ok(*sp["iris"], f"fish.{key}.iris"), Roughness=.12)
    ni.set(pw, "Specular IOR Level", .7)
    ni.out(pw.outputs[0])
    pupil, np2 = material(f"fish_{key}_pupil")
    pp = np2("ShaderNodeBsdfPrincipled", Base_Color=ok(*sp["pupil"], f"fish.{key}.pupil"), Roughness=.04)
    np2.set(pp, "Specular IOR Level", .85)
    np2.out(pp.outputs[0])
    return m, iris, pupil


# ------------------------------------------------------------------ placement
def place(obj, loc, forward, up=(0, 0, 1), bank=0.0, pitch=0.0):
    f = Vector(forward)
    if f.length < 1e-9:
        f = Vector((1, 0, 0))
    f.normalize()
    u = Vector(up)
    if abs(f.dot(u)) > 0.98:
        u = Vector((1, 0, 0))
    nz = (u - f * f.dot(u)); nz.normalize()
    by = f.cross(nz)
    R = Matrix(((f.x, by.x, nz.x), (f.y, by.y, nz.y), (f.z, by.z, nz.z)))
    obj.location = loc
    obj.rotation_mode = "QUATERNION"
    q = R.to_quaternion() @ Quaternion((1, 0, 0), bank) @ Quaternion((0, 1, 0), pitch)
    obj.rotation_quaternion = q


def _swim_offset(idx, frame, speed=.9, amp=.05, rng=None):
    ph = (idx * 2.399 + 1.0)
    w = frame * .05 * speed + ph
    return amp * math.sin(w), amp * 0.4 * math.sin(w * 1.7 + 1.1)


def _school(meshes, mats, col, key, n, center, spread, heading, idx0, rng, frame, size=(.85, 1.25)):
    m, iris, pupil = mats[key]
    objs = []
    for i in range(n):
        variant = i % len(meshes[key])
        me = meshes[key][variant]
        lat, up = _swim_offset(idx0 + i, frame, rng=rng)
        jitter = rng.normal(0, 1, 3) * np.array(spread)
        loc = np.array(center) + jitter
        loc[0] += lat; loc[2] += up * .3
        hd = np.array(heading, float) + rng.normal(0, .25, 3)
        o = bpy.data.objects.new(f"{key}_{idx0 + i}", me)
        col.objects.link(o)
        sc = rng.uniform(*size)
        o.scale = (sc, sc, sc)
        place(o, tuple(loc), tuple(hd), bank=rng.uniform(-.12, .12), pitch=rng.uniform(-.1, .1))
        o.data.materials[0] = m
        o.data.materials[1] = iris
        o.data.materials[2] = pupil
        objs.append(o)
    return objs


def build_fish(collection=None, lod="final", frame=0, seed=RNG_SEED):
    col = collection or sl.coll("life_fish")
    rng = np.random.default_rng(seed)
    n_var = 3 if lod == "final" else 2
    meshes = {k: [build_species_mesh(k, rng, v, lod) for v in range(n_var if k != "butterfly" else 2)]
              for k in SPECIES}
    mats = {k: fish_material(k) for k in SPECIES}
    idx = 0
    # (1) mid-ground school crossing between the palace spires (damsel, tight small school)
    _school(meshes, mats, col, "damsel", 14, (0, 24, 7.2), (3.2, 1.6, 1.3), (0.15, 1, -0.05), idx, rng, frame, (.8, 1.2))
    idx += 14
    # (2) small group hovering just over the reef, mid-distance
    _school(meshes, mats, col, "anthias", 9, (-5.0, 2.5, 1.0), (1.6, 1.3, .4), (0.9, 0.35, 0.05), idx, rng, frame, (.85, 1.3))
    idx += 9
    _school(meshes, mats, col, "anthias", 5, (4.4, -5.5, .8), (1.1, 1.0, .3), (-0.7, 0.6, 0.0), idx, rng, frame, (.8, 1.15))
    idx += 5
    # butterflyfish pair, nosing along a reef mound near the courtyard edge
    for i, (dx, dy) in enumerate([(-0.10, 0.0), (0.16, -0.22)]):
        me = meshes["butterfly"][i % len(meshes["butterfly"])]
        m, iris, pupil = mats["butterfly"]
        o = bpy.data.objects.new(f"butterfly_{i}", me)
        col.objects.link(o)
        lat, up = _swim_offset(idx, frame, speed=.5, amp=.04)
        loc = (2.55 + dx + lat, -4.2 + dy, 0.62 + up * .2)
        place(o, loc, (0.55 + dx * .4, -0.25, 0.08), bank=rng.uniform(-.08, .08))
        o.scale = (1.0, 1.0, 1.0)
        o.data.materials[0] = m; o.data.materials[1] = iris; o.data.materials[2] = pupil
        idx += 1
    # curious trio near the princess & pearl, kept low (below the pearl & her face) so neither is hidden
    curious = [("damsel", (1.05, 0.95, 0.60), (0.4, 0.9, 0.1)),
               ("anthias", (1.55, 1.35, 0.72), (-0.5, -0.6, 0.15)),
               ("damsel", (0.80, 1.55, 0.55), (0.6, -0.3, -0.05))]
    for i, (key, loc, hd) in enumerate(curious):
        me = meshes[key][i % len(meshes[key])]
        m, iris, pupil = mats[key]
        o = bpy.data.objects.new(f"curious_{key}_{i}", me)
        col.objects.link(o)
        lat, up = _swim_offset(idx, frame, speed=.7, amp=.03)
        o.scale = (.9, .9, .9)
        place(o, (loc[0] + lat, loc[1], loc[2] + up * .2), hd, bank=rng.uniform(-.1, .1))
        o.data.materials[0] = m; o.data.materials[1] = iris; o.data.materials[2] = pupil
        idx += 1
    build_seahorse(col, lod, frame, rng)
    n_uni = sum(len(m.polygons) for ms in meshes.values() for m in ms)
    print(f"[life_fish] species={list(SPECIES)} schools+curious+seahorse, unique tris~{n_uni}, lod={lod}", flush=True)
    return col


# ------------------------------------------------------------------ seahorse (single accent creature)
def build_seahorse_mesh(rng, lod="final"):
    rings = 46 if lod == "final" else 24
    sides = 12 if lod == "final" else 8
    s = np.linspace(0, 1, rings)
    # path: head drops, neck bends forward, trunk curves down, tail curls into a tight spiral
    head_h = .017
    x = np.zeros(rings); y = np.zeros(rings); z = np.zeros(rings)
    neck = sstep(.0, .22, s)
    trunk = sstep(.18, .55, s)
    tail = sstep(.55, 1.0, s)
    z = -s * .085 - 0.01 * np.sin(s * 3)
    x = neck * .012 + trunk * .006 * np.sin((s - .35) * 3.2)
    curl_t = np.clip((s - .60) / .40, 0, 1)
    turns = 1.55
    rad = .024 * (1 - curl_t) ** 1.3 + .003
    ang = curl_t * turns * 2 * math.pi
    x = x + curl_t * (rad * np.sin(ang))
    z = z - curl_t * (rad * (1 - np.cos(ang))) * 1.0
    P = np.stack([x, y, z], -1) * 1.0
    P[:, 0] += np.linspace(0, .006, rings)
    r = (.0105 * (1 - sstep(.0, .9, s)) + .0028) * (1 - 0.55 * tail)
    rx = r * .80
    V, F, n, sides = body_sweep(P, rx, r, r * .92, sides)
    nose_c = P[0] + np.array([0, 0, head_h * .3])
    tail_c = P[-1]
    V, Fc1 = cap_fan(V, 0, sides, nose_c)
    V, Fc2 = cap_fan(V, (n - 1) * sides, sides, tail_c)
    F = list(F) + Fc1 + Fc2
    # tube snout
    ns = 10
    ts = np.linspace(0, 1, ns)
    snout_dir = np.array([0.55, 0, 0.55]); snout_dir /= np.linalg.norm(snout_dir)
    Ps = P[0] + ts[:, None] * snout_dir[None, :] * .028
    rs = np.linspace(.0062, .0016, ns)
    Vs, Fs, nss, sidess = body_sweep(Ps, rs * .75, rs, rs * .95, 8)
    base = len(V); V = np.vstack([V, Vs]); F = F + [tuple(i + base for i in f) for f in Fs]
    V, Fc3 = cap_fan(V, base, sidess, Ps[-1] + snout_dir * .003)
    F = F + Fc3
    # small dorsal fin mid-back
    tr = np.linspace(.42, .62, 5)
    idxs = (tr * (rings - 1)).astype(int)
    root = P[idxs].copy(); root[:, 2] += r[idxs] * .8
    hh = .013 * np.sin(np.linspace(0, math.pi, 5)) ** .7
    Vf, Ff = thin_blade(_ridge(root, hh, (0.3, 0, 1)), .0012)
    base = len(V); V = np.vstack([V, Vf]); F = F + [tuple(i + base for i in f) for f in Ff]
    # coronet (small crown bump) on head crest
    ang = np.linspace(0, 2 * math.pi, 7, endpoint=False)
    crown = P[0] + np.array([0, 0, .006]) + .003 * np.stack([np.cos(ang), np.sin(ang) * .6, np.sin(ang) * 0], -1)
    Vc, Fc = thin_blade(crown, .0015, normal=(0, 0, 1))
    base = len(V); V = np.vstack([V, Vc]); F = F + [tuple(i + base for i in f) for f in Fc]
    matidx = [0] * len(F)
    # eyes
    for side in (1, -1):
        c = P[0] + np.array([snout_dir[0] * .006, side * .0055, snout_dir[2] * .006 + .002])
        th, ph = np.meshgrid(np.linspace(.15, math.pi - .15, 5), np.linspace(0, 2 * math.pi, 7, endpoint=False), indexing="ij")
        pts = (np.stack([np.sin(th) * np.cos(ph), side * .35 * np.cos(th), np.sin(th) * np.sin(ph)], -1) * .0032 + c)
        f_ = sl.grid_faces(5, 7, closed_v=True)
        base = len(V); V = np.vstack([V, pts.reshape(-1, 3)])
        F = F + [tuple(i + base for i in fa) for fa in f_]; matidx += [1] * len(f_)
        pts2 = (np.stack([np.sin(th) * np.cos(ph), side * .35 * np.cos(th), np.sin(th) * np.sin(ph)], -1) * .0014
                + c + np.array([side * .0012, 0, 0]))
        base = len(V); V = np.vstack([V, pts2.reshape(-1, 3)])
        F = F + [tuple(i + base for i in fa) for fa in f_]; matidx += [2] * len(f_)
    o = sl.mesh_from("seahorse", V, F, None, smooth=True)
    me = o.data
    for _ in range(3):
        me.materials.append(None)
    me.polygons.foreach_set("material_index", np.asarray(matidx, np.int32))
    bpy.data.objects.remove(o, do_unlink=True)
    return me


def build_seahorse(col, lod, frame, rng):
    me = build_seahorse_mesh(rng, lod)
    m, n = material("seahorse_skin")
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    base = ok(.70, .075, 72, "seahorse.body")
    ridge = ok(.52, .065, 66, "seahorse.ridge")
    v = n("ShaderNodeTexVoronoi", Vector=geo, Scale=900, feature="F1").outputs[0]
    col_ = n.mix(n.maprange(v, .5, .85), base, ridge)
    b = n.bump(n.math("SUBTRACT", v, .5), .35, .0004)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col_, Roughness=.55, Normal=b)
    n.set(p, "Specular IOR Level", .35)
    n.out(p.outputs[0])
    iris, ni = material("seahorse_iris")
    pi = ni("ShaderNodeBsdfPrincipled", Base_Color=ok(.80, .12, 85, "seahorse.iris"), Roughness=.15)
    ni.out(pi.outputs[0])
    pupil, npp = material("seahorse_pupil")
    pp = npp("ShaderNodeBsdfPrincipled", Base_Color=ok(.14, .02, 260, "seahorse.pupil"), Roughness=.05)
    npp.out(pp.outputs[0])
    for _ in range(3 - len(me.materials)):
        me.materials.append(None)
    me.materials[0] = m; me.materials[1] = iris; me.materials[2] = pupil
    o = bpy.data.objects.new("seahorse", me)
    col.objects.link(o)
    sway = 0.04 * math.sin(frame * .03)
    place(o, (1.05, 1.15, 0.33), (0.4, 0.75, 0.05), bank=sway * .3, pitch=0)
    o.rotation_quaternion = Quaternion((0, 0, 1), math.radians(22)) @ o.rotation_quaternion
    return o


def main():
    a = sl.args()
    lod = a[a.index("--lod") + 1] if "--lod" in a else "final"
    tag = a[a.index("--tag") + 1] if "--tag" in a else "fish"
    sl.reset()
    env_c = sl.coll("env")
    import env
    env.build(env_c)
    c = sl.coll("life_fish")
    build_fish(c, lod)
    sl.setup_cycles(960, 540, 48)
    cam = sl.camera("cam_mid", (.35, -3.4, 1.0), (.9, 1.6, .75), 50)
    bpy.context.scene.camera = cam
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_fish_{tag}_mid.png"))
    cam2 = sl.camera("cam_far", (-2.0, -9.6, 1.6), (.5, 18, 6), 28)
    bpy.context.scene.camera = cam2
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_fish_{tag}_school.png"))
    if "--save" in a:
        sl.save_blend(sl.next_version("life_fish", ".blend", os.path.join(sl.SCENE, "assets")))


if __name__ == "__main__":
    main()
