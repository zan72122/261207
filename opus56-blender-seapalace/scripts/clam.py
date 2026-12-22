"""clam.py — the opening shell with the glowing pearl.

    build(collection, lod, open_deg=98, frame=1)
CLI: scripts/bl.sh scripts/clam.py --tag c01 [--size 960x640] [--spp 48] [--open 98]
"""
import bpy, math, sys, os
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
from sealib import ok
import clam_shell as cs, clam_frill as cf, clam_materials as cm

CENTRE = (1.10, 1.52)            # plan position of the pearl
PEARL_Z, PEARL_R, SIZE = 1.02, .222, .82
FACING = Vector((-.40, -.917, 0)).normalized()
TILT = math.radians(11)          # the bowl tips towards the viewer
REST = .72                       # pearl distance from the hinge
FPS = 24


def rig():
    """local (hinge, +Y = opening direction, +Z = out of the bowl) -> world"""
    y = Vector((FACING.x * math.cos(TILT), FACING.y * math.cos(TILT), -math.sin(TILT)))
    x = y.cross(Vector((0, 0, 1))).normalized()
    z = x.cross(y).normalized()
    p = Vector((*CENTRE, PEARL_Z)) - y * REST * SIZE - z * (PEARL_R - .135)
    M = Matrix((x * SIZE, y * SIZE, z * SIZE)).transposed().to_4x4()
    M.translation = p
    return M


def pearls_strand(c, mat, M, n=26):
    """a string of small pearls spilling over the lip, and a few loose ones"""
    me = sphere(mat, "clam_small_pearl", 48, 24)
    rng = np.random.default_rng(5)
    t = np.linspace(0, 1, n)
    th = -.52 + .20 * np.sin(t * 2.2)
    P = np.stack([np.sin(th) * (.98 + .62 * t), np.cos(th) * (.98 + .62 * t), .075 - .50 * np.clip(t - .62, 0, 1) ** 1.25 * 2.3 + .018 * np.sin(t * 15)], -1)
    for i, p in enumerate(P):
        o = bpy.data.objects.new(f"strand_{i}", me)
        o.matrix_world = M @ Matrix.Translation(p) @ Matrix.Scale(.019 + .010 * math.sin(math.pi * t[i]) + rng.uniform(-.001, .001), 4)
        c.objects.link(o)


def sphere(mat, name, seg=192, ring=96):
    ph, th = np.linspace(0, 2 * np.pi, seg, endpoint=False), np.linspace(0, np.pi, ring)
    A, B = np.meshgrid(ph, th, indexing="ij")
    V = np.stack([np.sin(B) * np.cos(A), np.sin(B) * np.sin(A), np.cos(B)], -1).reshape(-1, 3)
    o = sl.mesh_from(name, V, sl.grid_faces(seg, ring, closed_u=True)[:, ::-1], None, material=mat)
    me = o.data
    bpy.data.objects.remove(o, do_unlink=True)
    return me


def build(collection=None, lod="final", open_deg=98.0, frame=1, **_):
    c = collection or sl.coll("clam")
    M = rig()
    k = 1 if lod == "final" else .55
    V, F, A = cs.valve(nt=int(760 * k) | 1, ns=int(240 * k))
    m_shell, m_satin = cm.shell(), cm.satin()
    lo = sl.mesh_from("clam_lower", V, F, c, attrs=A, material=m_shell)
    lo.matrix_world = M
    U, FU, AU = cs.valve(depth=.40, nt=int(760 * k) | 1, ns=int(240 * k))
    U, FU = cs.mirrored(U, FU)
    up = sl.mesh_from("clam_upper", cs.open_rot(U, open_deg), FU, c, attrs=AU, material=m_shell)
    up.matrix_world = M
    ph = 2 * math.pi * frame / (FPS * 8)
    for i, q in enumerate(cf.LAYERS):
        v, f, a = cf.frill(q, 11 + i, ph, nphi=int(1700 * k), nt=int(38 * k))
        o = sl.mesh_from(f"clam_frill_{i}", v, f, c, attrs=a, material=m_satin)
        o.matrix_world = M
    v, f, a = cf.cushion()
    sl.mesh_from("clam_cushion", v, f, c, attrs=a, material=m_satin).matrix_world = M
    pearl = bpy.data.objects.new("pearl", sphere(cm.pearl(), "pearl", 256, 128))
    pearl.matrix_world = Matrix.Translation((*CENTRE, PEARL_Z)) @ Matrix.Scale(PEARL_R, 4)
    c.objects.link(pearl)
    pearls_strand(c, cm.pearl("clam_small_pearl", 0, False), M)
    glow(c, pearl)
    pedestal(c, M, lod)
    return c


def glow(c, pearl):
    """the pearl's own light: a warm lamp of the same size inside it (the mesh casts no shadow for it)"""
    ld = bpy.data.lights.new("pearl_glow", "POINT")
    ld.energy, ld.color, ld.shadow_soft_size = 26, ok(.90, .080, 58, "真珠のあかり")[:3], PEARL_R * 1.02
    o = bpy.data.objects.new("pearl_glow", ld)
    o.location = pearl.location
    o.visible_camera = False
    c.objects.link(o)
    pearl.visible_shadow = False
    return o


def pedestal(c, M, lod):
    """reef knoll under the shell: rounded rocks, colonies crowding it, sand drifting up"""
    import coral, env
    rng = np.random.default_rng(21)
    cx, cy = CENTRE
    gz = float(env.sand_height(cx, cy))

    def put(sp, x, y, z, s, rz=0, tilt=(0, 0)):
        o = bpy.data.objects.new(f"knoll_{sp}", coral.shared_mesh(sp, lod))
        o.location, o.rotation_euler, o.scale = (x, y, z), (*tilt, rz), (s, s, s)
        c.objects.link(o)

    knoll(c, cx, cy, gz)
    for sp, a, r, z, s in COLONIES:
        an = math.radians(a)
        x, y = cx + r * math.cos(an), cy + r * math.sin(an)
        put(sp, x, y, float(env.sand_height(x, y)) + z, s, rng.uniform(0, 6.28), (rng.uniform(-.12, .12), rng.uniform(-.12, .12)))


# species, bearing from the pearl (deg), distance, lift, scale — crowding the front of the knoll, tall ones to the sides
COLONIES = [("acro_yellow_a", 238, .90, .02, .95), ("cauliflower_pink", 262, .84, .05, 1.10), ("acro_yellow_b", 288, .92, .02, 1.0),
            ("acro_lilac", 310, .96, .03, .80), ("table_pink", 336, 1.02, .10, .95), ("acro_brown_finger", 214, 1.00, .02, 1.0),
            ("cauliflower_aqua", 275, 1.16, -.02, .72), ("acro_peach", 250, 1.18, .0, .62), ("cauliflower_pink", 356, .92, .08, 1.1),
            ("fan_purple", 22, 1.00, .06, 1.6), ("acro_lilac", 194, 1.05, .0, .72), ("cauliflower_pink", 300, 1.22, -.01, .7),
            ("acro_peach", 322, 1.24, .0, .72), ("fan_purple", 176, .92, .06, 1.2), ("tree_big", 40, 1.10, .0, 1.2),
            # second tier, growing on the rock itself just below the shell
            ("cauliflower_aqua", 246, .60, .30, .62), ("acro_peach", 272, .62, .27, .58), ("cauliflower_pink", 222, .68, .24, .78),
            ("acro_lilac", 294, .64, .27, .52), ("table_pink", 258, .70, .18, .42), ("cauliflower_pink", 316, .70, .24, .80), ("acro_yellow_b", 204, .74, .22, .55)]


def knoll(c, cx, cy, gz, n=(420, 170), top=.50, r1=1.08):
    """craggy reef rock as a polar height field; crevices are ridged noise, sand laps over its foot"""
    import coral
    a, r = np.linspace(0, 2 * np.pi, n[0], endpoint=False), np.linspace(0, 1, n[1])
    A, R = np.meshgrid(a, r, indexing="ij")
    d = np.stack([np.cos(A), np.sin(A), 0 * A], -1)
    rad = r1 * (1 + .13 * np.sin(3 * A + 1) + .08 * np.sin(5 * A + 2.2)) * R
    P = d * rad[..., None]
    q = P.reshape(-1, 3) + 7
    ridge = lambda f, s: (1 - 2 * np.abs(sl.fbm(q * f, 4, seed=s) - .5)).reshape(R.shape)
    fall = 1 - cs.smooth(.52, 1.0, R)
    P[..., 2] = -.10 + (top + .10) * fall + fall * (1 - fall * .6) * (.16 * (ridge(2.6, 3) - .7) + .07 * (ridge(7, 5) - .7)) + .012 * ridge(26, 9)
    o = sl.mesh_from("clam_knoll", P.reshape(-1, 3), sl.grid_faces(*n, closed_u=True), c, material=coral.get_mat("rock_angular"))
    o.location = (cx, cy, gz)
    return o


def main():
    import env, shots
    a = sl.args()
    g = lambda k, d: a[a.index(k) + 1] if k in a else d
    w, h = (int(x) for x in g("--size", "960x640").split("x"))
    sl.reset()
    sl.setup_cycles(w, h, int(g("--spp", "48")), look=shots.LOOK, exposure=float(g("--ev", "0")))
    env.build(sl.coll("env"), **{"cau_contrast": .7, **{k: float(v) for k, v in (q.split("=") for q in g("--env", "").split(",") if q)}})
    build(None, g("--lod", "preview"), float(g("--open", "98")))
    cam = g("--cam", "0.55,-1.9,1.55:1.75,1.9,1.15:38").split(":")
    v = [Vector([float(x) for x in q.split(",")]) for q in cam[:2]]
    bpy.context.scene.camera = sl.camera("cam", v[0], v[1], float(cam[2]))
    sl.render(os.path.join(sl.RENDERS, "dev", f"clam_{g('--tag', 'c')}.png"))


if __name__ == "__main__":
    main()
