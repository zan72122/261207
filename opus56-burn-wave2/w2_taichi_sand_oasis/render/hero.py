"""姫を組み立てる。肌・眉・睫毛・髪・ティアラは princess/export の書き出し、衣装は princess/dress の布。
 確認: python -m render.hero out=名前 views=q,face,back [hair=.2]"""
import bpy, json, math, numpy as np, sys
from mathutils import Matrix, Vector
from core.paths import cache
from core.oklch import col
from core import kit as K
from render import world as W
from render.shots import PRINCESS
HERO = .80; D = cache('princess_hi'); Y = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1); L = lambda n: np.load(f'{D}/{n}.npy')
def obj(n, P, F, mat, M, C=None, UV=None, smooth=True, sub=0, solid=0.):
    at = {}; me = W.raw_mesh(n, P.astype('f4'), F, {}, mats=[mat]); 
    if C is not None: a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C[:, :3], np.ones((len(C), 1))], 1).astype('f4').ravel())
    if UV is not None: a = me.attributes.new('uvw', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.c_[UV, np.zeros(len(UV))].astype('f4').ravel())
    if smooth: me.shade_smooth()
    o = W.link(n, me); o.matrix_world = M
    if solid: m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = solid; m.offset = 0
    if sub: m = o.modifiers.new('d', 'SUBSURF'); m.levels = m.render_levels = sub
    return o
def skin_mat():
    s = W.N('skin'); a = s.attr('Col').outputs['Color']; r = s.attr('Rgh').outputs['Vector']; sp = s.n('SeparateXYZ'); s.l(r, sp.inputs[0]); pos = s.n('TexCoord').outputs['Object']; b = s.n('BsdfPrincipled'); s.l(a, b.inputs['Base Color']); s.l(sp.outputs[0], b.inputs['Roughness']); s.set(b, 'Coat Weight', s.math('MULTIPLY', sp.outputs[1], .16)); s.set(b, 'Coat Roughness', .28); s.set(b, 'Subsurface Weight', s.math('MULTIPLY', sp.outputs[2], .42)); b.inputs['Subsurface Radius'].default_value = (1., .36, .20); s.set(b, 'Subsurface Scale', .0062); s.set(b, 'Specular IOR Level', .42)
    p1 = s.noise(pos, 900, 2, .6); bp = s.n('Bump'); s.set(bp, 'Height', p1); s.set(bp, 'Distance', .00010); s.set(bp, 'Strength', .5); s.l(bp.outputs[0], b.inputs['Normal']); s.l(b.outputs[0], s.out.inputs[0]); return s.m
def attr_mat(n, rough=.4, metal=0., trans=0., coat=0.): s = W.N(n); b = s.n('BsdfPrincipled'); s.l(s.attr('Col').outputs['Color'], b.inputs['Base Color']); s.set(b, 'Roughness', rough); s.set(b, 'Metallic', metal); s.set(b, 'Transmission Weight', trans); s.set(b, 'Coat Weight', coat); s.l(b.outputs[0], s.out.inputs[0]); return s.m
def plain(n, c, rough=.4, metal=0., trans=0., coat=0., sheen=0., ior=1.5): s = W.N(n); b = s.n('BsdfPrincipled'); s.set(b, 'Base Color', c); s.set(b, 'Roughness', rough); s.set(b, 'Metallic', metal); s.set(b, 'Transmission Weight', trans); s.set(b, 'Coat Weight', coat); s.set(b, 'Sheen Weight', sheen); s.set(b, 'IOR', ior); s.l(b.outputs[0], s.out.inputs[0]); return s.m
GOLD = lambda: col(.81, .118, 82)
def weave(s, uv, ku, kv):
    sp = s.n('SeparateXYZ'); s.l(uv, sp.inputs[0]); a = s.math('SINE', s.math('MULTIPLY', sp.outputs[0], ku * 6.283)); b = s.math('SINE', s.math('MULTIPLY', sp.outputs[1], kv * 6.283)); return sp, s.math('MULTIPLY', a, b)
def motif(s, uv, ku, kv, seed=0., keep=1.):
    """三日月と星の刺繍: 格子ごとに円から円を引いた形"""
    mp = s.n('Mapping'); s.l(uv, mp.inputs[0]); mp.inputs['Scale'].default_value = (ku, kv, 1); fr = s.n('VectorMath', operation='FRACTION'); s.l(mp.outputs[0], fr.inputs[0]); c = s.n('VectorMath', operation='SUBTRACT'); s.l(fr.outputs[0], c.inputs[0]); c.inputs[1].default_value = (.5, .5, 0); l1 = s.n('VectorMath', operation='LENGTH'); s.l(c.outputs[0], l1.inputs[0]); c2 = s.n('VectorMath', operation='SUBTRACT'); s.l(fr.outputs[0], c2.inputs[0]); c2.inputs[1].default_value = (.5, .62, 0); l2 = s.n('VectorMath', operation='LENGTH'); s.l(c2.outputs[0], l2.inputs[0]); m = s.math('MULTIPLY', s.ramp(l1.outputs['Value'], .30, .27), s.ramp(l2.outputs['Value'], .20, .23)); st = s.ramp(l2.outputs['Value'], .085, .06); return s.math('MAXIMUM', m, st)
def satin(n, stops, gold=None, rough=.38, sheen=.3, axis=1, ku=220, kv=300, extra=None):
    """光沢のある布。v 方向の色の移ろい＋金の刺繍の帯"""
    s = W.N(n); uv = s.attr('uvw').outputs['Vector']; sp, wv = weave(s, uv, ku, kv); r = s.n('ValToRGB'); c = r.color_ramp.elements; r.color_ramp.interpolation = 'EASE'
    while len(c) < len(stops): c.new(.5)
    for e, (p, k) in zip(c, stops): e.position = p; e.color = (*k, 1)
    s.l(sp.outputs[axis], r.inputs[0]); b = s.n('BsdfPrincipled'); g = 0.
    if gold: g = gold(s, uv, sp)
    s.l(s.mix(g, r.outputs[0], GOLD()), b.inputs['Base Color']); s.set(b, 'Metallic', s.math('MULTIPLY', g, .9)); s.set(b, 'Roughness', s.math('SUBTRACT', rough, s.math('MULTIPLY', g, .08))); s.set(b, 'Sheen Weight', sheen); s.set(b, 'Sheen Roughness', .35); s.set(b, 'Specular IOR Level', .45); bp = s.n('Bump'); s.set(bp, 'Height', s.math('ADD', s.math('MULTIPLY', wv, .3), s.math('MULTIPLY', g, 2.))); s.set(bp, 'Distance', .0005); s.set(bp, 'Strength', .5); s.l(bp.outputs[0], b.inputs['Normal']); s.l(b.outputs[0], s.out.inputs[0]); return s.m
def chiffon(n, a, b_, alpha=.42, gold=None, axis=1):
    """薄い透ける布: 斜めから見るほど濃い"""
    s = W.N(n); uv = s.attr('uvw').outputs['Vector']; sp = s.n('SeparateXYZ'); s.l(uv, sp.inputs[0]); c = s.mix(s.ramp(sp.outputs[axis], .05, .95), a, b_); g = gold(s, uv, sp) if gold else 0.; d = s.n('BsdfPrincipled'); s.l(s.mix(g, c, GOLD()), d.inputs['Base Color']); s.set(d, 'Metallic', s.math('MULTIPLY', g, .85)); s.set(d, 'Roughness', .42); s.set(d, 'Sheen Weight', .5); s.set(d, 'Specular IOR Level', .4); t = s.n('BsdfTranslucent'); s.l(c, t.inputs[0]); m1 = s.n('MixShader'); s.set(m1, 0, s.math('MULTIPLY', .5, s.math('SUBTRACT', 1., g))); s.l(d.outputs[0], m1.inputs[1]); s.l(t.outputs[0], m1.inputs[2]); lw = s.n('LayerWeight', i_Blend=.35); al = s.math('ADD', alpha, s.math('MULTIPLY', lw.outputs['Facing'], .62), clamp=True); al = s.math('MAXIMUM', al, g); tr = s.n('BsdfTransparent'); s.l(s.mix(.35, col(.985, .008, 80), c), tr.inputs[0]); m2 = s.n('MixShader'); s.l(al, m2.inputs[0]); s.l(tr.outputs[0], m2.inputs[1]); s.l(m1.outputs[0], m2.inputs[2]); s.l(m2.outputs[0], s.out.inputs[0]); return s.m
def hair_mat():
    s = W.N('hair'); h = s.n('HairInfo'); a = s.attr('Col').outputs['Color']; b = s.n('BsdfHairPrincipled'); 
    try: b.model = 'CHIANG'
    except Exception: pass
    b.parametrization = 'COLOR'; s.l(a, b.inputs['Color']); b.inputs['Roughness'].default_value = .26; b.inputs['Radial Roughness'].default_value = .42; b.inputs['Random Roughness'].default_value = .15; b.inputs['Coat'].default_value = .15; s.l(b.outputs[0], s.out.inputs[0]); return s.m
def curves(n, P, O, C, mat, M, frac=1., pts=1, rscale=1., gain=1., seed=0):
    r = np.random.default_rng(seed); k = np.arange(len(O) - 1); k = k[r.random(len(k)) < frac] if frac < 1 else k; ln = np.diff(O)[k]; idx = []; sz = []
    for a, m in zip(O[k], ln): i = np.arange(0, m, pts); i = i if i[-1] == m - 1 else np.r_[i, m - 1]; idx.append(a + i); sz.append(len(i))
    idx = np.concatenate(idx); Q = np.asarray(P)[idx]; hc = bpy.data.hair_curves.new(n); hc.add_curves(sz); hc.points.foreach_set('position', Y(Q[:, :3]).astype('f4').ravel()); hc.points.foreach_set('radius', (Q[:, 3] * rscale).astype('f4')); a = hc.attributes.new('Col', 'FLOAT_COLOR', 'CURVE'); a.data.foreach_set('color', np.c_[np.clip(C[k, :3] * gain, 0, .95), np.ones(len(k))].astype('f4').ravel()); hc.materials.append(mat); o = bpy.data.objects.new(n, hc); bpy.context.scene.collection.objects.link(o); o.matrix_world = M; return o
def fb(p, seed, oct=4):
    r = np.random.default_rng(seed); z = 0; a = 1.
    for o in range(oct): k = r.normal(0, 1, (8, 3)) * 2 ** o * .8; ph = r.uniform(0, 6.28, 8); z = z + a * np.sin(p @ k.T + ph).mean(-1) * 1.3; a *= .55
    return z
def eyes(J, M):
    from core.oklch import oklch
    R = J['eyeR']; ri = .5 * R * J['iris']; zl = math.sqrt(R * R - ri * ri); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); n = 160; pr = []
    a0 = math.asin(ri / R); pr += [(R * math.sin(math.pi - (math.pi - a0) * i / 70), R * math.cos(math.pi - (math.pi - a0) * i / 70), 0) for i in range(71)]; pr += [(ri * (1 - t), zl - .0016 * float(sm(0, .12, t)) - .0009 * float(sm(.1, .66, t)), 1) for t in np.arange(1, 41) / 40]; pr = np.array(pr); th = np.arange(n) * 2 * np.pi / n
    P = np.stack([np.maximum(pr[:, None, 0], 1e-6) * np.cos(th), np.maximum(pr[:, None, 0], 1e-6) * np.sin(th), np.repeat(pr[:, None, 1], n, 1)], -1); k = len(pr); i, j = np.meshgrid(np.arange(k - 1), np.arange(n), indexing='ij'); F = np.stack([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j], -1).reshape(-1, 4)
    r = np.hypot(P[..., 0], P[..., 1]); a = np.arctan2(P[..., 1], P[..., 0]); t = r / ri; fib = fb(np.stack([np.cos(a) * 9, np.sin(a) * 9, t * 1.6], -1), 1); f2 = fb(np.stack([np.cos(a) * 26, np.sin(a) * 26, t * 2.4], -1), 2, 2); mx = lambda x, y, w: x * (1 - w[..., None]) + y * w[..., None]; pu = .37; O = lambda l, c, h: np.stack([np.broadcast_to(q, a.shape) for q in oklch(l, c, h)] , -1) if np.isscalar(l) else oklch(l, np.full(a.shape, c), np.full(a.shape, h))
    c = mx(O(.60, .060, 85), oklch(np.clip(.56 + .15 * fib + .10 * f2, .2, .85), np.full(a.shape, .085), np.full(a.shape, 212.)), sm(pu - .02, pu + .20, t + .09 * fib)); c = mx(c, O(.27, .060, 240), sm(.68, .99, t + .05 * fib)); c = mx(O(.13, .02, 285), c, sm(pu - .012, pu + .018, t)); c = c * (1 - .42 * sm(-.05, .95, P[..., 1] / ri))[..., None]; ang = np.arctan2(r, P[..., 2]); w = mx(O(.875, .012, 75), O(.77, .036, 32), sm(.62, 1.25, ang) * .75); w = w * (1 - .34 * sm(.10, .62, P[..., 1] / R))[..., None]; w = mx(O(.62, .03, 240), w, sm(ri, ri * 1.09, r)); iris = np.repeat(pr[:, 2:3], n, 1) > .5; C = np.where(iris[..., None], c, w).reshape(-1, 3)
    rc = ri * 1.05; zc = math.sqrt(R * R - rc * rc) - .00012; bul = .0027 * R / .012; Rc = (rc * rc + bul * bul) / (2 * bul); q = np.array([(rc * (1 - i / 40), zc + math.sqrt(max(0, Rc * Rc - (rc * (1 - i / 40)) ** 2)) - (Rc - bul)) for i in range(41)]); Pc = np.stack([np.maximum(q[:, None, 0], 1e-6) * np.cos(th), np.maximum(q[:, None, 0], 1e-6) * np.sin(th), np.repeat(q[:, None, 1], n, 1)], -1); i, j = np.meshgrid(np.arange(40), np.arange(n), indexing='ij'); Fc = np.stack([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j], -1).reshape(-1, 4)
    mb = attr_mat('eyeball', .42, coat=.0); s = W.N('cornea'); fr = s.n('Fresnel', i_IOR=1.38); gl = s.n('BsdfGlossy', i_Roughness=.03); gl.inputs[0].default_value = (*col(.97, .01, 80), 1); tr = s.n('BsdfTransparent'); mxs = s.n('MixShader'); s.l(fr.outputs[0], mxs.inputs[0]); s.l(tr.outputs[0], mxs.inputs[1]); s.l(gl.outputs[0], mxs.inputs[2]); s.l(mxs.outputs[0], s.out.inputs[0]); w2 = plain('sclera_wet', col(.9, .01, 80), .05)
    for k, e in enumerate(J['eyes']):
        z = np.array(e['a']); z /= np.linalg.norm(z); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x); B = np.stack([x, y, z], 1); f = lambda p: Y(p.reshape(-1, 3) @ B.T + np.array(e['c'])); obj(f'eye{k}', f(P), F, mb, M, C=C); obj(f'cornea{k}', f(Pc), Fc, s.m, M)
def build(T=None, name='full', hair=None, z=None):
    x, y = PRINCESS['xy']; close = name in ('face',); mid = name in ('princess',); hair = hair or (.75 if close else .5 if mid else .12); J = json.load(open(f'{D}/manifest.json')); g = z if z is not None else float(np.min(T.height(np.array([x - .2, x, x + .2]), np.array([y, y, y])))) - .010; M = Matrix.Translation((x, y, g)) @ Matrix.Rotation(math.radians(180 - PRINCESS['yaw']), 4, 'Z') @ Matrix.Scale(HERO, 4)
    sk = skin_mat(); o = obj('skin', Y(L('skin0_P')), L('skin0_F'), sk, M, C=L('skin0_C')); a = o.data.attributes.new('Rgh', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', L('skin0_R')[:, :3].astype('f4').ravel()); eyes(J, M); car = attr_mat('caruncle', .4, coat=.6)
    for i in (0, 1): obj(f'car{i}', Y(L(f'lash{i}_P')), L(f'lash{i}_F'), car, M, C=L(f'lash{i}_C'))
    lash = attr_mat('lash', .5)
    for i in (2, 3): curves(f'lash{i}', L(f'lash{i}_P'), L(f'lash{i}_O').astype(np.int64), L(f'lash{i}_C'), lash, M, rscale=1.0)
    hm = hair_mat(); rs = min(3.2, (1 / hair) ** .5)
    for i, f in ((0, 1.), (1, .5), (2, 1.4)): curves(f'hair{i}', np.load(f'{D}/hair{i}_P.npy', mmap_mode='r'), L(f'hair{i}_O').astype(np.int64), L(f'hair{i}_C'), hm, M, frac=min(1, hair * f), pts=2 if close else 3 if i != 1 else 8, rscale=rs * 1.05, gain=1.05, seed=i)
    gold = plain('p_gold', GOLD(), .20, 1.); gem = plain('p_gem', col(.86, .085, 192), .06, 0, .45, coat=1., ior=1.6); pearl = plain('p_pearl', col(.92, .025, 60), .18, coat=.8)
    for p in J['parts']:
        n = p['name']
        if p['mat'] == 'silver': obj(n, Y(L(n + '_P')), L(n + '_F'), gold, M)
        elif p['mat'] == 'crystal': obj(n, Y(L(n + '_P')), L(n + '_F'), gem, M, smooth=False)
        elif p['mat'] == 'pearl':
            q = L(n + '_P'); b = K.lathe([(1e-4, -1), (.5, -.87), (.87, -.5), (1, 0), (.87, .5), (.5, .87), (1e-4, 1)], 14); P = np.concatenate([Y(c[None, :3]) + b.P * c[3] for c in q]); F = np.concatenate([b.F + len(b.P) * i for i in range(len(q))]); obj(n, P, F, pearl, M)
    d = np.load(cache('dress.npz')); hv = np.array(J['headX']).reshape(4, 3) if 'headX' in J else None
    band = lambda lo, hi, w=.004: (lambda s, uv, sp, a=1: s.math('MULTIPLY', s.ramp(sp.outputs[a], lo - w, lo), s.ramp(sp.outputs[a], hi + w, hi)))
    def g_under(s, uv, sp): return s.math('MAXIMUM', s.math('MULTIPLY', motif(s, uv, 30, 14), band(.855, .925)(s, uv, sp)), s.math('MAXIMUM', band(.955, 1.01)(s, uv, sp), band(.835, .843, .002)(s, uv, sp)))
    def g_over(s, uv, sp): return s.math('MAXIMUM', band(.982, 1.01, .003)(s, uv, sp), s.math('MULTIPLY', motif(s, uv, 44, 22), s.math('MULTIPLY', s.ramp(sp.outputs[1], .45, .95), .8)))
    def g_veil(s, uv, sp): e = s.math('ABSOLUTE', s.math('SUBTRACT', sp.outputs[0], .5)); return s.math('MAXIMUM', s.math('MAXIMUM', s.ramp(e, .488, .492), band(.985, 1.01, .003)(s, uv, sp)), s.math('MULTIPLY', motif(s, uv, 13, 22), .75))
    def g_sleeve(s, uv, sp): return s.math('MAXIMUM', band(.965, 1.01, .004)(s, uv, sp), band(-.01, .03, .004)(s, uv, sp))
    def g_sash(s, uv, sp): return s.math('MAXIMUM', s.math('MULTIPLY', motif(s, uv, 1.0, 11), s.ramp(sp.outputs[1], .55, .6)), band(.93, 1.01, .004)(s, uv, sp))
    ivory, rose = col(.925, .030, 78), col(.80, .095, 18); O = lambda n, m, sub=1, solid=0.: obj(n, d[n + '_P'], d[n + '_F'], m, M, UV=d[n + '_UV'], sub=sub, solid=solid)
    O('under', satin('d_under', [(0, ivory), (.45, col(.90, .045, 50)), (.85, col(.84, .080, 25)), (1, rose)], g_under), 1, .0012); O('over', chiffon('d_over', col(.94, .035, 70), col(.86, .085, 22), .30, g_over), 1); O('veil', chiffon('d_veil', col(.86, .080, 30), col(.80, .110, 20), .26, g_veil), 1)
    sl = chiffon('d_sleeve', col(.94, .030, 72), col(.87, .070, 28), .34, g_sleeve); O('sleeveL', sl); O('sleeveR', sl); sa = satin('d_sash', [(0, col(.68, .100, 195)), (1, col(.56, .105, 215))], g_sash, .32, ku=30, kv=400); O('sash0', sa, 1, .0012); O('sash1', sa, 1, .0012)
    def g_bod(s, uv, sp): return s.math('MULTIPLY', motif(s, uv, 34, 26), .85)
    O('bodice', satin('d_bod', [(0, ivory), (1, ivory)], g_bod, ku=500, kv=900), 0); s = W.N('d_yoke'); uv = s.attr('uvw').outputs['Vector']; m = motif(s, uv, 40, 32); oc = s.n('TexCoord').outputs['Object']; vr = s.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); s.l(oc, vr.inputs[0]); s.set(vr, 'Scale', 95.); v = s.ramp(vr.outputs[0], .060, .025); dt = s.n('TexVoronoi'); s.l(oc, dt.inputs[0]); s.set(dt, 'Scale', 95.); pt = s.ramp(dt.outputs['Distance'], .20, .14); g = s.math('MAXIMUM', s.math('MAXIMUM', m, v), pt); wv = s.noise(oc, 1500, 1); b = s.n('BsdfPrincipled'); s.l(s.mix(g, s.mix(s.ramp(s.noise(oc, 9, 2), .4, .6), col(.60, .098, 205), col(.68, .092, 192)), GOLD()), b.inputs['Base Color']); s.set(b, 'Metallic', s.math('MULTIPLY', g, .95)); s.set(b, 'Roughness', .34); s.set(b, 'Sheen Weight', .3); bp = s.n('Bump'); s.set(bp, 'Height', s.math('ADD', g, s.math('MULTIPLY', wv, .15))); s.set(bp, 'Distance', .0009); s.set(bp, 'Strength', .8); s.l(bp.outputs[0], b.inputs['Normal']); s.l(b.outputs[0], s.out.inputs[0]); O('yoke', s.m, 0); O('shoe', plain('p_shoe', col(.66, .100, 200), .35, 0, coat=.3), 0)
    w = d['waist']; c = w.mean(0); ring = lambda z, r, m, sc: (lambda q: obj('belt', q.P, q.F, m, M))(K.tube([tuple((p - c) * sc + c + [0, 0, z]) for p in np.concatenate([w, w[:1]])[::4]], r, 10)); ring(.004, .017, sa if 0 else plain('p_belt', col(.62, .105, 205), .3, 0, coat=.4), 1.035); ring(.023, .0045, gold, 1.05); ring(-.015, .0045, gold, 1.05)
    f = c + [0, -np.ptp(w[:, 1]) / 2 * 1.10, .004]; b = K.moon_finial(.085).move(0, 0, -.045); obj('buckle', b.P + f, b.F, gold, M)
    for side in 'LR':
        e, wr = d[f'J_lowerarm01.{side}'], d[f'J_wrist.{side}']; u = (wr - e) / np.linalg.norm(wr - e); a1 = np.cross(u, [0, 0, 1.]); a1 /= np.linalg.norm(a1); a2 = np.cross(u, a1); th = np.linspace(0, 2 * np.pi, 33)
        for q, rr in ((-.018, .030), (-.008, .031), (.002, .030)): t = K.tube([tuple(wr + u * q + rr * (math.cos(t) * a1 * 1.08 + math.sin(t) * a2 * .86)) for t in th], .0022, 8); obj('bangle', t.P, t.F, gold, M)
    return M
if __name__ == '__main__':
    import time, os
    from core import terrain as TR; from render import grade; from PIL import Image
    o = dict(a.split('=', 1) for a in sys.argv[1:]); t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; W.sky(); M = build(None, 'full', hair=float(o.get('hair', .15)), z=0.); x, y = PRINCESS['xy']; from render import matlib; g = W.raw_mesh('g', np.array([[-400., -400, 0], [400, -400, 0], [400, 400, 0], [-400, 400, 0]]), np.array([[0, 1, 2, 3]]), mats=[matlib.get('sand_pile')]); W.link('g', g)
    ex = M @ Vector(tuple(Y(np.array(json.load(open(f'{D}/manifest.json'))['head'])))); h = np.array(ex); V = {'q': ((3.4, -3.0, 1.1), (-.25, 0, .66), 24), 'south': ((0, -4.6, 1.2), (-.3, 0, .66), 24), 'face': ((1.15, -.62, .06), (0, 0, .02), 15), 'side': ((.55, -1.25, .10), (0, 0, .02), 17), 'back': ((-3.2, -2.6, 1.6), (-.3, 0, .66), 26), 'waist': ((1.3, -1.0, .1), (0, 0, -.30), 26)}; ims = []; res = (int(o.get('w', 460)), int(o.get('h', 600)))
    class F0: height = staticmethod(lambda x, y: 0.)
    for v in o.get('views', 'q,face').split(','):
        p, a, f = V[v]; b = np.array([x, y, 0]) if v in ('q', 'south', 'back') else h; W.cam_setup(F0, dict(pos=tuple(b + p), at=tuple(b + a), fov=f, res=res)); W.cycles(int(o.get('spp', 24)), int(o.get('th', 3)), bounces=6); e = cache('zv', f'_{os.getpid()}.exr'); sc.render.filepath = e; bpy.ops.render.render(write_still=True); ims.append(Image.fromarray(grade.finish(grade.tone(grade.read_exr(e))))); os.remove(e); print(v, '%.0fs' % (time.time() - t0), flush=True)
    S = Image.new('RGB', (res[0] * len(ims), res[1])); [S.paste(i, (k * res[0], 0)) for k, i in enumerate(ims)]; S.save(cache('zv', o.get('out', 'hero') + '.png'))
