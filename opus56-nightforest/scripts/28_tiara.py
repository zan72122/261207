# 工程6：金の葉とホタルの石のティアラ、編み込みに挿す白い小花 → assets/tiara.blend
from nf import *
from mathutils.bvhtree import BVHTree
from headgear import ring_path
import dress_mats as DM, face_spec as FS
bpy.ops.wm.open_mainfile(filepath=os.path.join(ASSETS, 'body_posed.blend'))
G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
J = json.load(open(os.path.join(ASSETS, 'pose.json')))
body = bpy.data.objects['Body']
P0 = verts(body.data).astype(float)
isb = np.zeros(len(P0), bool); isb[G['body']] = True
bvh = BVHTree.FromPolygons([tuple(v) for v in P0], [tuple(p.vertices) for p in body.data.polygons if isb[list(p.vertices)].all()])
H = np.array(J['head']['M']) @ np.linalg.inv(np.array(J['head']['rest']))
Hi = np.linalg.inv(H)
SC = P0[G['scalp']] @ Hi[:3, :3].T + Hi[:3, 3]
HS = FS.HEAD_SCALE
HC = np.array([0, (SC[:, 1].max() + SC[:, 1].min()) / 2 + .004, SC[:, 2].max() - .098 * HS])
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
M = DM.make()
rng = np.random.default_rng(4)
n = 420
F1 = math.radians(80)
C, N = ring_path(bvh, H, HC, HS, lambda f: 37 + 5 * np.cos(f * 1.3), .0092, n, -F1, F1)
T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
U = np.cross(N, T)
ez = H[:3, 2]
if (U @ ez).mean() < 0:
    U = -U
U = U * .86 + N * .16                                 # わずかに外へ開く
U /= np.linalg.norm(U, axis=1)[:, None]
s = np.linspace(-1, 1, n)
wire, leaf, pearl, gem = [], [], [], []
wire.append(tube(C, .00125, 10))
wire.append(tube(C + U * .0042, .00080, 8))
at = lambda x: tuple(np.array([np.interp(x, s, A[:, i]) for i in range(3)]) for A in (C, U, T, N))


def leafmesh(p, d, side, nn, ln, wd, cup=.18, k=16, m=9):
    u, v = np.meshgrid(np.linspace(0, 1, k), np.linspace(-1, 1, m), indexing='ij')
    w = wd * .5 * np.sin(np.pi * np.clip(u, .015, .985) ** .72) ** .9
    Q = p + (u * ln)[..., None] * d + (v * w)[..., None] * side + ((-(np.abs(v) ** 1.3) * w * cup * 2.2 + ln * .16 * np.sin(np.pi * u * .9) + .0002 * (np.abs(v) < .12)))[..., None] * nn
    return Q.reshape(-1, 3), [tuple(f) for f in grid_faces(k, m)]


hgt = lambda x: .0095 + .0215 * math.exp(-(x / .33) ** 2)
for x in np.linspace(-.93, .93, 27):
    p, up, t, nn = at(x)
    h = hgt(x)
    if abs(x) < .02:
        continue
    sg = 1 if x > 0 else -1
    lean = .75 * sg
    d = up * math.cos(lean * .62) + t * math.sin(lean * .62)
    d /= np.linalg.norm(d)
    sd = np.cross(nn, d)
    leaf.append(leafmesh(p + up * .003, d, sd, nn, h, h * .40))
    q = p + up * (h * .50 + .004) - t * sg * h * .34
    pearl.append((q + nn * .0014, .00125 + .0006 * math.exp(-(x / .4) ** 2)))
    wire.append(tube(np.array([p + up * .002, p + up * h * .3 - t * sg * h * .12, q]), [.0006, .0005, .0004], 6))
p, up, t, nn = at(0.0)
for an, ln in ((0, .039), (.62, .026), (-.62, .026)):
    d = up * math.cos(an) + t * math.sin(an)
    leaf.append(leafmesh(p + up * (.009 if an == 0 else .005) + nn * (.0006 if an == 0 else 0), d, np.cross(nn, d), nn, ln, ln * .42))
gem.append((p + up * .0095 + nn * .0040, .0047))
for an in np.linspace(0, 2 * np.pi, 12, endpoint=False):
    pearl.append((p + up * .0095 + nn * .0026 + (up * math.cos(an) + t * math.sin(an)) * .0066, .00095))
for x in np.linspace(-.97, .97, 61):
    p, up, t, nn = at(x)
    pearl.append((p + up * .0021 + nn * .0011, .00085))
V, F = join_geo(wire); mesh_ob('TI_Wire', V, F, 'TIARA', mats=[M['gold']])
V, F = join_geo(leaf); o = mesh_ob('TI_Leaves', V, F, 'TIARA', mats=[M['gold']])
sb = o.modifiers.new('sub', 'SUBSURF'); sb.levels = sb.render_levels = 1
o.modifiers.new('sol', 'SOLIDIFY').thickness = .00055


def balls(name, L_, mat, sub):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    S = np.array([v.co for v in bm.verts]); Fi = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free()
    P, r = np.array([a for a, _ in L_]), np.array([b for _, b in L_])
    mesh_ob(name, (S[None] * r[:, None, None] + P[:, None]).reshape(-1, 3), (Fi[None] + (np.arange(len(P)) * len(S))[:, None, None]).reshape(-1, 3), 'TIARA', mats=[mat])


balls('TI_Pearls', pearl, M['pearl'], 3)
balls('TI_Gem', gem, M['gem'], 4)
# 白い小花：編み込みに沿って挿す
mp, nd = material('NF_FlowerPetal')
nd.out(nd('ShaderNodeBsdfPrincipled', Base_Color=nd.mix(nd.attr('u'), ok(.90, .06, 100, 'flower_base'), ok(.95, .020, 330, 'flower_tip')), Roughness=.5, Subsurface_Weight=.4, Subsurface_Radius=(1, .8, .7), Subsurface_Scale=.003, Sheen_Weight=.2))
my, nd = material('NF_FlowerCore')
nd.out(nd('ShaderNodeBsdfPrincipled', Base_Color=ok(.84, .15, 88, 'flower_core'), Roughness=.6, Normal=nd.bump(nd.voro(nd.obj(), 2600), .6, .0004)))
C2, N2 = ring_path(bvh, H, HC, HS, lambda f: 25 + 25 * np.cos(f) + 3 * np.cos(2 * f), .0190, 900)
PV, PF, PA, o = [], [], [], 0
core = []
angs = [-2.35, -1.95, -1.62, -1.38, -1.05, -.78, -.55, .62, .9, 1.25, 1.6, 2.0, 2.4]
for q, f in enumerate(angs):
    i = int((f + math.pi) / (2 * math.pi) * 899)
    T2 = C2[(i + 1) % 899] - C2[i]; T2 /= np.linalg.norm(T2)
    nn = N2[i] + rng.normal(0, .22, 3); nn /= np.linalg.norm(nn)
    x = np.cross(nn, T2); x /= np.linalg.norm(x); y = np.cross(nn, x)
    c = C2[i] + x * rng.uniform(-.006, .006)
    R = rng.uniform(.0085, .0125)
    a0 = rng.uniform(0, 6.28)
    for k in range(5):
        an = a0 + k * 2 * np.pi / 5 + rng.normal(0, .05)
        d, sd = x * math.cos(an) + y * math.sin(an), -x * math.sin(an) + y * math.cos(an)
        u, v = np.meshgrid(np.linspace(0, 1, 12), np.linspace(-1, 1, 9), indexing='ij')
        w = R * .52 * np.sin(np.pi * np.clip(u * .80 + .06, 0, 1)) ** .8 * (1 - .12 * (np.abs(v) < .2) * (u > .95))
        Q = c + ((.12 + u * .95) * R)[..., None] * d + (v * w)[..., None] * sd + (R * (.10 + .42 * u ** 1.6 * (1 - .6 * u) + .14 * v ** 2 * u) + rng.normal(0, .0002))[..., None] * nn
        PV.append(Q.reshape(-1, 3)); PF.append(grid_faces(12, 9) + o); PA.append(u.ravel()); o += 108
    core.append((c + nn * R * .16, R * .20))
o_ = mesh_ob('TI_Flowers', np.concatenate(PV), np.concatenate(PF), 'TIARA', mats=[mp], attrs={'u': np.concatenate(PA)})
sb = o_.modifiers.new('sub', 'SUBSURF'); sb.levels = sb.render_levels = 1
balls('TI_FlowerCore', core, my, 3)
save(os.path.join(ASSETS, 'tiara.blend'))
