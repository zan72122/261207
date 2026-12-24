"""小さな粒の層: 水面の花びら（流れの粒子）、稜線から飛ぶ砂塵の筋（風の粒子）、朝日を返す砂粒。
 監査を通ったあとの仕上げとして、遠くの霞・蜃気楼の帯も持つ（haze=1 の時だけ）。どれも立体の粒で、絵は貼らない"""
import bpy, math, numpy as np
from core.paths import cache
from core import terrain as TR, kit as K
from core.oklch import col, oklch
from render import world as W, matlib, assemble
CFG = dict(haze=False)
def points(name, P, R, mat, C=None):
    """点群を球として描く（Cycles の点の素）"""
    pc = bpy.data.pointclouds.new(name); pc.resize(len(P)) if hasattr(pc, 'resize') else pc.points.add(len(P)); pc.attributes['position'].data.foreach_set('vector', P.astype('f4').ravel()); a = pc.attributes.get('radius') or pc.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', R.astype('f4'))
    if C is not None: a = pc.attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype('f4').ravel())
    pc.materials.append(mat); o = bpy.data.objects.new(name, pc); bpy.context.scene.collection.objects.link(o); return o
def petals(T):
    import os
    if not os.path.exists(cache('petals.npy')) or not os.path.exists(cache('spring.npz')): return
    p = np.load(cache('petals.npy')); d = np.load(cache('spring.npz')); i = ((p[:, 0] - float(d['x0'])) / float(d['dx'])).astype(int); j = ((p[:, 1] - float(d['y0'])) / float(d['dx'])).astype(int); ok = (i > 0) & (j > 0) & (i < d['eta'].shape[0] - 1) & (j < d['eta'].shape[1] - 1); p, i, j = p[ok], i[ok], j[ok]; ok = d['mask'][i, j]; p, i, j = p[ok], i[ok], j[ok]; z = d['eta'][i, j]; r = np.random.default_rng(8)
    def petal(s, mat):  # 反った一枚の花びら（厚み 0.6mm）
        u, v = np.meshgrid(np.linspace(0, 1, 7), np.linspace(-1, 1, 5), indexing='ij'); w = np.sin(np.pi * u ** .8) * .42 + .02; g = np.stack([(u - .5) * s, v * w * s, (.30 * (u - .5) ** 2 + .22 * (v * w) ** 2) * s * 1.6], -1); return K.grid(g, mat=mat) + K.grid(g - [0, 0, .0006], flip=True, mat=mat)
    Q = [petal(.034, 'flower_pink'), petal(.028, 'flower_white'), petal(.040, 'flower_pink')] + [K.flower_head(.045, 'flower_pink', 1), K.flower_head(.052, 'flower_white', 2)]; w = r.choice(5, len(p), p=[.42, .28, .20, .06, .04])
    for k, m in enumerate(Q): q = w == k; n = int(q.sum()); X = np.c_[p[q], z[q] + .004, r.normal(0, .06, (n, 2)), r.uniform(0, 6.28, n), np.repeat(r.uniform(.8, 1.4, n)[:, None], 3, 1), 1 + r.normal(0, .06, (n, 3))]; me = assemble.proto_mesh(f'petal{k}', m.P, m.F, m.M, m.T, m.names); assemble.instancer(f'petal{k}', me, X)
    print('花びら', len(p))
def dust(T, cam, s, name):
    import os
    if not os.path.exists(cache('blown.npz')): return
    d = np.load(cache('blown.npz')); P, z = d['pts'], d['z']; g = P[:, 3]; P = P[:, :3].copy(); dist = np.linalg.norm(P - cam, axis=1); px = 2 * math.tan(math.radians(s['fov']) / 2) / s['res'][0]; ok = dist > 14; P, z, g, dist = P[ok], z[ok], g[ok], dist[ok]; P[:, 2] -= (P[:, 0] ** 2 + P[:, 1] ** 2) / (2 * 6.371e6); R = np.clip(dist * px * .20, .0012, .035) * (.6 + .8 * g)
    m = W.N('dust'); b = m.n('BsdfTranslucent'); m.set(b, 0, col(.88, .070, 68)); c = m.n('BsdfDiffuse'); m.set(c, 0, col(.88, .070, 68)); x = m.n('MixShader'); m.set(x, 0, .5); m.l(b.outputs[0], x.inputs[1]); m.l(c.outputs[0], x.inputs[2]); m.l(x.outputs[0], m.out.inputs[0]); points('dust', P, R, m.m); print('砂塵', len(P))
def glitter(T, cam, at, s):
    """朝日・粒の面・目を結ぶ向きが合った砂粒だけが光る。向きの乱れた 4千万粒を統計で間引き、合った粒を小さな結晶として置く"""
    r = np.random.default_rng(5); a0 = math.atan2(at[0] - cam[0], at[1] - cam[1]); half = math.radians(s['fov']) / 2 * 1.05; n = 260000; hc = max(cam[2] - float(T.height(cam[0], cam[1])), 1.); rr = np.exp(r.uniform(math.log(max(2., hc * .8)), math.log(260), n)); az = a0 + r.uniform(-half, half, n); x, y = cam[0] + rr * np.sin(az), cam[1] + rr * np.cos(az); z = T.height(x, y); N = T.normal(x, y, .15); a, e = math.radians(TR.SUN_AZ), math.radians(TR.SUN_EL); L = np.array([math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)]); V = cam - np.stack([x, y, z], -1); V /= np.linalg.norm(V, axis=1)[:, None]; H = V + L; H /= np.linalg.norm(H, axis=1)[:, None]; c = np.clip((H * N).sum(1), 0, 1); p = np.exp(-(np.arccos(c) / .62) ** 2) * ((N * L).sum(1) > .03) * (TR.shore(x, y) > .3) * (1 - .8 * T.channel('path', x, y)) * (1 - T.rock(x, y, z)); keep = r.random(n) < p * .055; x, y, z, rr = x[keep], y[keep], z[keep], np.hypot(x[keep] - cam[0], y[keep] - cam[1]); k = len(x)
    if not k: return
    px = 2 * math.tan(math.radians(s['fov']) / 2) / s['res'][0]; R = np.clip(rr * px * r.uniform(.22, .48, k), .0006, .02); h = r.choice([62., 74., 84., 40., 195.], k, p=[.34, .30, .2, .1, .06]); C = oklch(r.uniform(.86, .96, k), r.uniform(.05, .11, k), h); m = W.N('glint'); em = m.n('Emission'); m.l(m.attr('Col').outputs['Color'], em.inputs[0]); em.inputs[1].default_value = 5.5; m.l(em.outputs[0], m.out.inputs[0]); m.m.cycles.emission_sampling = 'NONE'; points('glint', np.c_[x, y, z + R * .6], R, m.m, C=C); print('光る砂粒', k)
def build(T, cam, at, s, name):
    petals(T); dust(T, np.asarray(cam), s, name); glitter(T, np.asarray(cam), np.asarray(at), s)
    if CFG['haze']: haze(T, cam, s, name)
def haze(T, cam, s, name):
    """蜃気楼の帯: 熱い砂のすぐ上の空気の層を、浅い角度でだけ空を映す薄い面として砂丘の谷に敷く。
    見下ろす角度が 1.6 度を超えると透ける（上空からは見えない）。面はゆっくり波打ち、像が縦に揺らぐ"""
    r = np.linspace(620, 3600, 150); a = np.radians(np.linspace(-50, 50, 700)); X = 3 + r[:, None] * np.sin(a); Y = -61 + r[:, None] * np.cos(a); H = T.height(X, Y); from scipy.ndimage import minimum_filter, gaussian_filter, uniform_filter
    lo = minimum_filter(H, (7, 11)); Z = np.minimum(gaussian_filter(lo, (4, 7)) + 1.1, 9.) + .16 * np.sin(X * .021 + Y * .034) + .10 * np.sin(X * .047 - Y * .019); ok = Z > H - .3; me = W.grid_mesh('mirage', np.stack([X, Y, Z - (X * X + Y * Y) / (2 * 6.371e6)], -1), {}, wrap=False)
    m = W.N('mirage'); g = m.n('NewGeometry'); nz = m.n('SeparateXYZ'); m.l(g.outputs['Incoming'], nz.inputs[0]); graz = m.ramp(m.math('ABSOLUTE', nz.outputs[2]), .030, .010); pos = g.outputs['Position']; mp = m.n('Mapping'); m.l(pos, mp.inputs[0]); mp.inputs['Scale'].default_value = (.05, .012, .05); n = m.noise(mp.outputs[0], 1., 3); edge = m.ramp(n, .40, .62); bp = m.n('Bump'); m.set(bp, 'Height', n); m.set(bp, 'Distance', .05); m.set(bp, 'Strength', .12); gl = m.n('BsdfGlossy', i_Roughness=.015); gl.inputs[0].default_value = (*col(.94, .030, 40), 1); m.l(bp.outputs[0], gl.inputs['Normal']); t = m.n('BsdfTransparent'); x = m.n('MixShader'); m.l(m.math('MULTIPLY', m.math('MULTIPLY', graz, edge), .80), x.inputs[0]); m.l(t.outputs[0], x.inputs[1]); m.l(gl.outputs[0], x.inputs[2]); m.l(x.outputs[0], m.out.inputs[0]); me.materials.append(m.m); o = W.link('mirage', me); o.visible_shadow = False; o.visible_diffuse = False
