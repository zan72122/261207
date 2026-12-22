# 工房の背景。python scene.py <day|fire|lamp|mask|irr_day|irr_fire|irr_lamp> <幅> <samples> <out.exr>
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *; import toppings as T
layer, WID, SMP, OUT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
sc = reset((WID, round(WID / ASPECT)), SMP); cam = camera(sc); rnd = random.Random(11)
BOWLS = [(-3.5, -2.28), (-4.2, -1.0), (-4.62, .38), (3.5, -2.28), (4.2, -1.0), (4.62, .38)]
OVX, OVY = 3.85, 3.22          # 窯の口

# ---------- 材質 ----------
def wood(name, a, b_, c, scale=1.0, rough=.42, axis='x', flour=0, coat=.12, grain=.10):
    m = mat(name, a, rough, .4, coat=coat); n = N(m); b = bsdf(m)
    tc = n.new('ShaderNodeTexCoord'); oi = n.new('ShaderNodeObjectInfo')
    off = n.new('ShaderNodeCombineXYZ'); r9 = n.math('MULTIPLY', oi.outputs['Random'], 37.0); n.l.new(r9, off.inputs[0]); n.l.new(r9, off.inputs[1]); n.l.new(r9, off.inputs[2])
    va = n.new('ShaderNodeVectorMath', operation='ADD'); n.l.new(tc.outputs['Object'], va.inputs[0]); n.l.new(off.outputs[0], va.inputs[1])
    mp = n.new('ShaderNodeMapping'); n.l.new(va.outputs[0], mp.inputs[0]); s = scale; mp.inputs['Scale'].default_value = (.32 * s, 3.2 * s, 3.2 * s) if axis == 'x' else (3.2 * s, .32 * s, 3.2 * s)
    n1 = n.new('ShaderNodeTexNoise', i_Scale=1.6, i_Detail=8, i_Roughness=.62, i_Distortion=.7); n.l.new(mp.outputs[0], n1.inputs[0])
    wv = n.new('ShaderNodeTexWave', wave_type='BANDS', bands_direction='Y' if axis == 'x' else 'X', i_Scale=.9, i_Distortion=7.0, i_Detail=3.0, i_Detail__Scale=1.2); n.l.new(mp.outputs[0], wv.inputs[0])
    fib = n.new('ShaderNodeTexNoise', i_Scale=9, i_Detail=6, i_Roughness=.7); mp2 = n.new('ShaderNodeMapping'); n.l.new(va.outputs[0], mp2.inputs[0]); mp2.inputs['Scale'].default_value = (.10 * s, 3.0 * s, 3.0 * s) if axis == 'x' else (3.0 * s, .10 * s, 3.0 * s); n.l.new(mp2.outputs[0], fib.inputs[0])
    f = n.math('MULTIPLY_ADD', n1.outputs[0], .62, .02); f = n.math('ADD', f, n.math('MULTIPLY', wv.outputs[1], grain)); f = n.math('ADD', f, n.math('MULTIPLY', fib.outputs[0], .26))
    col = n.ramp(f, [(.25, c), (.5, a), (.78, b_)])
    hsv = n.new('ShaderNodeHueSaturation'); n.l.new(col, hsv.inputs['Color']); n.l.new(n.math('MULTIPLY_ADD', oi.outputs['Random'], .22, .89), hsv.inputs['Value']); col = hsv.outputs[0]
    if flour:
        geo = n.new('ShaderNodeNewGeometry'); fn = n.new('ShaderNodeTexNoise', i_Scale=.75, i_Detail=9, i_Roughness=.72); n.l.new(geo.outputs['Position'], fn.inputs[0])
        fl = n.ramp(fn.outputs[0], [(.50, (0, 0, 0, 1)), (.74, (flour,) * 3 + (1,))]); fine = n.new('ShaderNodeTexNoise', i_Scale=42, i_Detail=4, i_Roughness=.8); n.l.new(geo.outputs['Position'], fine.inputs[0])
        fl2 = n.ramp(fine.outputs[0], [(.40, (.25,) * 3 + (1,)), (.62, (1, 1, 1, 1))]); ff = n.mix(1.0, fl, fl2, 'MULTIPLY'); col = n.mix(ff, col, hexc('#fff6ea'))
        n.l.new(n.mix(ff, (rough,) * 3 + (1,), (.9, .9, .9, 1)), b.inputs['Roughness'])
    n.l.new(col, b.inputs['Base Color']); bp = n.new('ShaderNodeBump', i_Strength=.16, i_Distance=.02); n.l.new(f, bp.inputs['Height']); n.l.new(bp.outputs[0], b.inputs['Normal']); return m

def stone(name, cols, scale, disp, rough=.75):
    m = mat(name, cols[0], rough, .3); n = N(m); b = bsdf(m); tc = n.new('ShaderNodeTexCoord')
    ns = n.new('ShaderNodeTexNoise', i_Scale=2.2, i_Detail=3); n.l.new(tc.outputs['Object'], ns.inputs[0]); wp = n.mix(.10, tc.outputs['Object'], ns.outputs[1])
    vo = n.new('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', i_Scale=scale); n.l.new(wp, vo.inputs[0])
    vc = n.new('ShaderNodeTexVoronoi', feature='F1', i_Scale=scale); n.l.new(wp, vc.inputs[0]); rn = n.new('ShaderNodeSeparateColor'); n.l.new(vc.outputs['Color'], rn.inputs[0])
    col = n.ramp(rn.outputs[0], [(k / max(1, len(cols) - 1), c) for k, c in enumerate(cols)])
    fine = n.new('ShaderNodeTexNoise', i_Scale=16, i_Detail=8, i_Roughness=.7); n.l.new(tc.outputs['Object'], fine.inputs[0])
    col = n.mix(.35, col, n.ramp(fine.outputs[0], [(.3, (.45, .4, .38, 1)), (.7, (1, 1, 1, 1))]), 'MULTIPLY')
    e = n.ramp(vo.outputs['Distance'], [(0, (0, 0, 0, 1)), (.045, (.55, .55, .55, 1)), (.16, (1, 1, 1, 1))], 'EASE'); col = n.mix(n.ramp(vo.outputs['Distance'], [(.0, (1, 1, 1, 1)), (.05, (0, 0, 0, 1))]), col, hexc('#c9ad90')); n.l.new(col, b.inputs['Base Color'])
    h = n.math('ADD', e, n.math('MULTIPLY', fine.outputs[0], .22)); d = n.new('ShaderNodeDisplacement', i_Scale=disp, i_Midlevel=.6); n.l.new(h, d.inputs['Height'])
    n.l.new(d.outputs[0], m.node_tree.nodes['Material Output'].inputs['Displacement']); m.displacement_method = 'BOTH'; return m

W_table = wood('table', hexc('#dcab74'), hexc('#ecc697'), hexc('#c48d56'), .7, flour=.75)
W_shelf = wood('shelf', hexc('#dba46a'), hexc('#f0c793'), hexc('#b97c46'), 1.3)
W_dark = wood('dark', hexc('#8f5a34'), hexc('#b27a4c'), hexc('#643a20'), 1.6)
P_mint = mat('mint', hexc('#a9dccb'), .45, .4); P_cream = mat('cream', hexc('#fff3df'), .5, .4); P_pink = mat('pink', hexc('#f8b9c4'), .45, .4)
cloth = mat('cloth', hexc('#fffaf2'), .85, .2, sheen=.4)
STN = stone('stone', [hexc('#e8c3a0'), hexc('#d9a27c'), hexc('#f0d6b8'), hexc('#cf8f6e'), hexc('#e6b795')], 2.1, .085)
BRK = [mat('b%d' % i, hexc(c), .72, .3) for i, c in enumerate(['#d98a66', '#c9724f', '#e3a27c', '#b9623f', '#dd9670'])]
for m in BRK:
    n = N(m); b = bsdf(m); tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise', i_Scale=9, i_Detail=8, i_Roughness=.7); n.l.new(tc.outputs['Object'], no.inputs[0]); c0 = tuple(b.inputs['Base Color'].default_value)
    n.l.new(n.mix(.45, c0, n.ramp(no.outputs[0], [(.3, (.4, .32, .3, 1)), (.7, (1, 1, 1, 1))]), 'MULTIPLY'), b.inputs['Base Color']); bp = n.new('ShaderNodeBump', i_Strength=.5, i_Distance=.03); n.l.new(no.outputs[0], bp.inputs['Height']); n.l.new(bp.outputs[0], b.inputs['Normal'])
SOOT = mat('soot', hexc('#6a4334'), .9, .1); FLOOR = mat('ofloor', hexc('#c79a78'), .8, .2)

# ---------- 台 ----------
y = -4.4; k = 0
while y < 3.1:
    w = .92; box('plank%d' % k, (22, w - .012, .3), (rnd.uniform(-1, 1), y + w / 2, -.15), W_table, .018, 2); y += w; k += 1
box('under', (22, 8, .1), (0, -.6, -.36), W_dark, 0)
lathe('pin', [(0, -1.0), (.12, -1.0), (.135, -.97), (.135, .97), (.12, 1.0), (0, 1.0)], W_shelf, (-3.6, 2.9, .135), 48, (0, math.pi / 2, .05))
for s in (-1, 1): lathe('hd', [(0, 0), (.045, 0), (.04, .06), (.062, .2), (.066, .34), (.05, .42), (0, .44)], P_pink, (-3.6 + s * 1.0 * math.cos(.05), 2.9 + s * math.sin(.05), .135), 32, (0, s * math.pi / 2, .05), sub=1)

# ---------- 陳列棚（ひな壇） ----------
TI = [(.12, 3.32, 4.26), (.95, 4.26, 5.18), (1.78, 5.18, 6.15)]; SX0, SX1 = -7.6, 1.42
for i, (z, y0, y1) in enumerate(TI):
    box('top%d' % i, (SX1 - SX0, y1 - y0 + .1, .09), ((SX0 + SX1) / 2, (y0 + y1) / 2, z - .045), W_shelf, .03)
    box('rise%d' % i, (SX1 - SX0 - .06, .08, .9), ((SX0 + SX1) / 2, y0 + .1, z - .5), [P_mint, P_cream, P_pink][i], .01)
    # 波形レースの布
    seg = 260; v = []; f = []
    for a in range(seg + 1):
        x = SX0 + (SX1 - SX0) * a / seg; ph = (x - SX0) / .42; d = .10 + .085 * abs(math.sin(math.pi * ph)) ** .6
        fold = .018 * math.sin(2 * math.pi * ph)
        for q in range(6): t = q / 5; v.append((x, y0 - .055 - (.012 + fold * t), z + .006 - d * t * 1.2))
    for a in range(seg):
        for q in range(5): p = a * 6 + q; f.append((p, p + 6, p + 7, p + 1))
    me = bpy.data.meshes.new('lace'); me.from_pydata(v, [], f); l = obj('lace', me, cloth); so = l.modifiers.new('s', 'SOLIDIFY'); so.thickness = .012
box('side', (.10, 3.0, 2.0), (SX1 + .03, 4.75, .5), W_shelf, .03)
box('wall', (26, .1, 8), (0, 6.6, 1), mat('wall', hexc('#ffe1cf'), .8, .2), 0)
box('floor', (26, 10, .1), (0, 6, -1.4), W_dark, 0)

# ---------- 石窯 ----------
MW, MH = 1.08, 1.34        # 口の半幅と高さ
def arch(t, r=1.0):        # t 0..1 左下→上→右下
    H0 = .42
    L = [H0, math.pi * .5 * (MW + MH - H0) * .98, H0]; S = sum(L); d = t * S
    if d < L[0]: return Vector((-MW * r, 0, d)), Vector((-1, 0, 0))
    d -= L[0]
    if d < L[1]: a = math.pi * (1 - d / L[1]); return Vector((MW * r * math.cos(a), 0, H0 + (MH - H0) * r * math.sin(a))), Vector((math.cos(a), 0, math.sin(a) * 1.05)).normalized()
    d -= L[1]; return Vector((MW * r, 0, H0 - d)), Vector((1, 0, 0))
NB = 19
for i in range(NB):
    p, nn = arch((i + .5) / NB); ang = math.atan2(nn.z, nn.x) - math.pi / 2; ln = .195 if 0 < i < NB - 1 else .19
    box('ab%d' % i, (ln, .62, .36), (OVX + p.x + nn.x * .17, OVY + .06 + rnd.uniform(-.02, .02), p.z + nn.z * .17), BRK[rnd.randrange(5)], .035, 3, (0, -ang, rnd.uniform(-.02, .02)))
# 丸い石のドーム（口の部分をくり抜く）
me = None; v = []; f = []; SEG, RNG = 220, 90; RX, RY, RZ = 2.35, 2.1, 2.62; cy = OVY + 2.0
for j in range(RNG + 1):
    t = (math.pi / 2) * j / RNG
    for i in range(SEG): a = 2 * math.pi * i / SEG; e = .93; c, s = math.cos(a), math.sin(a); v.append((RX * math.copysign(abs(c) ** e, c) * math.cos(t) ** .82, RY * math.copysign(abs(s) ** e, s) * math.cos(t) ** .82, RZ * math.sin(t)))
for j in range(RNG):
    for i in range(SEG): a, b = j * SEG + i, j * SEG + (i + 1) % SEG; f.append((a, b, b + SEG, a + SEG))
def inside(p): # 口の穴
    x, z = p[0], p[2]; return p[1] < 0 and abs(x) < MW * 1.05 and z < .42 + (MH + .03 - .42) * math.sqrt(max(0, 1 - (x / (MW * 1.06)) ** 2))
f = [q for q in f if not all(inside(v[k]) for k in q)]
me = bpy.data.meshes.new('dome'); me.from_pydata(v, [], f); me.validate(); me.update(); dome = obj('dome', me, STN, (OVX, cy, -.02)); s = dome.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
# 窯の中
seg = 40; v = []; f = []
for a in range(seg + 1):
    p, nn = arch(a / seg); v += [(OVX + p.x, OVY, p.z), (OVX + p.x, OVY + 1.6, p.z), (OVX + p.x * .8, OVY + 2.35, p.z * .8)]
for a in range(seg): q = a * 3; f += [(q, q + 3, q + 4, q + 1), (q + 1, q + 4, q + 5, q + 2)]
f.append(tuple(a * 3 + 2 for a in range(seg + 1)))
me = bpy.data.meshes.new('cave'); me.from_pydata(v, [], f); cave = obj('cave', me, SOOT)
fl = box('ofloor', (2.9, 2.7, .12), (OVX, OVY + 1.02, -.055), FLOOR, .03)
box('sill', (2.95, .42, .17), (OVX, OVY - .1, -.075), BRK[2], .04)
lathe('chim', [(.42, 0), (.42, 1.6), (.5, 1.65), (.5, 1.85), (0, 1.85)], STN, (OVX + .1, cy + .3, 2.35), 48)
LOG = wood('log', hexc('#7a4526'), hexc('#a0653c'), hexc('#4a2714'), 3, .8)
for i, (x, yy, z, r, a) in enumerate([(-.50, .92, .12, .11, .5), (.50, .95, .115, .105, -.5), (-.02, 1.06, .12, .10, .06)]): tube('log%d' % i, [(OVX + x - .5 * math.cos(a), OVY + yy - .5 * math.sin(a), z), (OVX + x, OVY + yy, z + .02), (OVX + x + .5 * math.cos(a), OVY + yy + .5 * math.sin(a), z)], r, LOG, 6)
# 木べら（ピール）と花
box('peelh', (.09, 3.0, .07), (6.05, 1.5, .10), W_shelf, .03, 3, (0, 0, .22))
box('peel', (.85, 1.05, .05), (5.62, 3.3, .13), W_shelf, .025, 3, (.04, 0, .22))
def pot(x, y, z, s, col, fc):
    lathe('pot', [(0, 0), (.2 * s, 0), (.235 * s, .03 * s), (.29 * s, .36 * s), (.32 * s, .38 * s), (.32 * s, .44 * s), (.28 * s, .44 * s), (.26 * s, .36 * s), (0, .34 * s)], col, (x, y, z), 48, sub=1)
    lf = mat('lf', hexc('#79b85a'), .5, .4, sss=.2, sssr=(.4, 1, .2)); pt = mat('pt', hexc(fc), .5, .4, sss=.4, sssr=(1, .7, .7)); yc = mat('yc', hexc('#ffc93c'), .6)
    for i in range(26):
        a = rnd.uniform(0, 6.28); q = rnd.uniform(.05, .36) * s; p = Vector((x + q * math.cos(a), y + q * math.sin(a), z + (.62 - q * .5 + rnd.uniform(-.06, .1)) * s)); tube('st', [(x + q * .3 * math.cos(a), y + q * .3 * math.sin(a), z + .3 * s), (x + q * .8 * math.cos(a), y + q * .8 * math.sin(a), z + .48 * s), tuple(p)], .009 * s, lf, 2)
        if i % 3: 
            for h in range(6): b = h / 6 * 6.283 + a; sphere('pe', .052 * s, pt, tuple(p + Vector((math.cos(b), math.sin(b) * .8, math.sin(b) * .6)) * .062 * s), 12, 8, (1, 1, .55))
            sphere('ye', .036 * s, yc, tuple(p + Vector((0, -.02, .02)) * s), 12, 8)
        else: sphere('le', .1 * s, lf, tuple(p - Vector((0, 0, .1 * s))), 12, 8, (1, .45, .3), (rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), a))
pot(-5.55, 2.72, 0, 1.0, P_pink, '#ffffff'); pot(1.72, 2.98, 0, .8, P_mint, '#ffd0e0')

# ---------- 具材のボウル ----------
M = T.materials(); CER = [mat('c%d' % i, hexc(c), .16, .5, coat=.7) for i, c in enumerate(['#ffc2cf', '#fff0c4', '#bfe8dc', '#fff0c4', '#d4c8f5', '#ffc2cf'])]; WHT = mat('wht', hexc('#fffaf0'), .14, .5, coat=.7)
protos = {}; SIZE = dict(straw=.205, blue=.145, choco=.125, orange=.235, kiwi=.215)
def proto(kind):
    if kind in protos: return protos[kind]
    fn = {'straw': lambda: T.strawberry(M, .5), 'blue': lambda: T.blueberry(M, .5), 'choco': lambda: T.choco(M, .5), 'orange': lambda: T.orange(M, .5), 'kiwi': lambda: T.kiwi(M, .5)}
    parts = fn[kind]() if kind in fn else T.konpeito(M, .5, kind); protos[kind] = T.join(parts, 'P' + kind); return protos[kind]
def bowl(x, y, i, kinds, r, count, flat=False):
    lathe('bowl', [(0, .03), (.26, .03), (.28, 0), (.33, 0), (.345, .035), (.46, .12), (.565, .27), (.605, .43), (.615, .46), (.60, .475), (.58, .46), (.565, .42), (.525, .27), (.42, .135), (.3, .08), (0, .07)], CER[i], (x, y, 0), 72, sub=1)
    lathe('band', [(.601, .375), (.612, .378), (.619, .41), (.612, .41)], WHT, (x, y, 0), 72)
    P = []
    for k in range(count):             # 上から落として、当たるまで沈める
        best = None
        for _ in range(26):
            a, q = rnd.uniform(0, 6.283), .46 * math.sqrt(rnd.random()); px, py = q * math.cos(a), q * math.sin(a); lim = (.40 if k < count * .35 else .52) - r * .62
            if math.hypot(px, py) > lim: px *= lim / math.hypot(px, py); py *= lim / math.hypot(px, py)
            z = .24 + r * .5 + .9 * max(0, math.hypot(px, py) - .28) ** 1.5
            for (ox, oy, oz) in P:
                d2 = (px - ox) ** 2 + (py - oy) ** 2; m = (1.55 if flat else 1.72) * r
                if d2 < m * m: z = max(z, oz + math.sqrt(m * m - d2) * (.55 if flat else .92))
            if best is None or z < best[2]: best = (px, py, z)
        P.append(best); kd = kinds[k % len(kinds)]
        rot = (rnd.uniform(-.5, .5) + (.15 if flat else 0), rnd.uniform(-.5, .5), rnd.uniform(0, 6.28)) if flat else ((rnd.uniform(1.0, 2.6), 0, rnd.uniform(0, 6.28)) if kd == 'straw' else (rnd.uniform(-.7, .9) if kd in ('blue', 'choco') else rnd.uniform(0, 6), rnd.uniform(-.7, .7), rnd.uniform(0, 6.28)))
        o = bpy.data.objects.new('t', proto(kd)); sc.collection.objects.link(o); o.location = (x + best[0], y + best[1], best[2]); o.rotation_euler = rot; o.scale = (2 * SIZE.get(kd, .115),) * 3
bowl(*BOWLS[0], 0, ['straw'], .175, 24); bowl(*BOWLS[1], 1, ['choco'], .115, 62); bowl(*BOWLS[2], 2, ['orange'], .17, 16, True)
bowl(*BOWLS[3], 3, ['blue'], .135, 48); bowl(*BOWLS[4], 4, ['k0', 'k1', 'k2', 'k3', 'k4', 'k5'], .10, 86); bowl(*BOWLS[5], 5, ['kiwi'], .17, 16, True)

# ---------- 豆電球（夜） ----------
BULB = mat('bulb', hexc('#fff0c8'), .3, emit=hexc('#ffc46b'), estr=(26 if layer == 'lamp' else 0)); WIRE = mat('wire', hexc('#5b7a58'), .6)
for (z, y0, y1) in TI[1:]:
    pts = []; nx = 19
    for a in range(nx + 1):
        x = SX0 + .3 + (SX1 - SX0 - .4) * a / nx; pts.append((x, y0 - .10, z - .19 - (.045 if a % 2 else 0)))
        sphere('bulb', .034, BULB, (x, y0 - .115, z - .235 - (.045 if a % 2 else 0)), 14, 10, (1, 1, 1.3))
    tube('wire', pts, .007, WIRE, 2)

# ---------- 光 ----------
w = sc.world.node_tree.nodes['Background']
def sunlight():
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 5.2; l.angle = .012; l.color = (1, .83, .62); o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o)
    d = Vector((-.74, .30, .60)).normalized(); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    # 窓わく（影だけ落とす）
    fr = mat('fr', (.02, .02, .02, 1)); C = d * 14; R = d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); X, Y = R @ Vector((1, 0, 0)), R @ Vector((0, 1, 0))
    def bar(cx, cy_, sx, sy): b = box('bar', (sx, sy, .05), (0, 0, 0), fr, 0); b.matrix_world = Matrix.Translation(C + X * cx + Y * cy_) @ R; b.visible_camera = False; b.visible_diffuse = False; b.visible_glossy = False
    for k in range(-3, 4): bar(k * 2.35 + .5, 0, .30 if k % 2 else .62, 30)
    for k in range(-3, 4): bar(0, k * 2.5 + .3, 30, .24)
if layer in ('day', 'irr_day'):
    w.inputs[0].default_value = (.60, .72, 1, 1); w.inputs[1].default_value = .42; sunlight()
    area('sky', (-9, 1, 6), (0, 0, 0), 5, 420, (.70, .82, 1), 4); area('fill', (3, -10, 9), (0, 2, 0), 8, 330, (1, .9, .82))
elif layer in ('fire', 'irr_fire'):
    w.inputs[1].default_value = 0
    for (x, yy, z, e, r) in [(-.45, 1.1, .50, 24, .2), (.45, 1.1, .48, 24, .2), (0, 1.2, .8, 14, .25)]:
        l = bpy.data.lights.new('f', 'POINT'); l.energy = e; l.color = (1, .42, .10); l.shadow_soft_size = r; o = bpy.data.objects.new('f', l); sc.collection.objects.link(o); o.location = (OVX + x, OVY + yy, z)
    area('spill', (OVX, OVY + .1, .75), (OVX - .5, -1, 0), 1.6, 44, (1, .45, .14), 1.0)
elif layer in ('lamp', 'irr_lamp'):
    w.inputs[0].default_value = (.16, .20, .5, 1); w.inputs[1].default_value = .10
    for x in (-3.2, 2.6): area('pend', (x, -1.2, 5.2), (x * .8, 0, 0), 1.1, 230, (1, .66, .34))
if layer.startswith('irr'):                # 台の上に落ちる光の分布（真上から、白い板で測る）
    wh = mat('wh', (.8, .8, .8, 1), 1, 0); box('probe', (13.6, 6.8, .02), (0, .1, .32), wh, 0)
    for o in list(sc.collection.objects):
        if o.name.startswith(('t.', 'bowl', 'band', 't')) and o.type == 'MESH' and o.name not in ('top0', 'top1', 'top2'): o.hide_render = True
    c = cam.data; c.type = 'ORTHO'; c.ortho_scale = 13.6; cam.location = (0, .1, 12); cam.rotation_euler = (0, 0, 0); c.sensor_fit = 'HORIZONTAL'
    sc.render.resolution_x, sc.render.resolution_y = WID, WID // 2
if layer == 'mask':                        # R=窯の口の中、B=台の上の置き物、G=置き物の奥行き（前後関係の判定用）
    mm = mat('mk', (0, 0, 0, 1), 1, 0); n = N(mm); oi = n.new('ShaderNodeObjectInfo'); em = n.new('ShaderNodeEmission'); n.l.new(oi.outputs['Color'], em.inputs[0]); n.l.new(em.outputs[0], mm.node_tree.nodes['Material Output'].inputs[0])
    for me in list(bpy.data.meshes) + list(bpy.data.curves):
        me.materials.clear(); me.materials.append(mm)
    bpy.context.view_layer.update()
    for o in sc.objects:
        if o.type not in ('MESH', 'CURVE'): continue
        nm = o.name.split('.')[0]; o.color = (0, 0, 0, 1); yy = None
        if nm in ('cave', 'ofloor') or nm.startswith('log'): o.color = (1, 0, 0, 1)
        elif nm in ('bowl', 'band', 't'): yy = min(BOWLS, key=lambda q: (q[0] - o.location.x) ** 2 + (q[1] - o.location.y) ** 2)[1]
        elif nm in ('pin', 'hd'): yy = 2.85
        elif nm in ('peel', 'peelh'): yy = 3.0
        elif nm in ('pot', 'st', 'pe', 'ye', 'le'):
            c = o.matrix_world @ Vector(o.bound_box[0]); yy = 2.7 if c.x < 0 else 2.95
        if yy is not None: o.color = (0, (yy + 3) / 8, 1, 1)
    w.inputs[1].default_value = 0; sc.cycles.max_bounces = 0; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
