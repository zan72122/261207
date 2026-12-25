"""Cycles 側の土台: カメラ適応の地形メッシュ、砂・水の材質、空と朝日。H(x,y) は core.terrain の1つの関数だけを見る"""
import bpy, math, numpy as np
from core.oklch import col, oklch
from core import terrain as TR
from core.paths import cache
def fix(v): return np.asarray(v, np.float32)
def grid_mesh(name, P, attrs=None, wrap=False, flip=False):
    """P[i,j,3] の格子を四角面のメッシュにする"""
    n, m = P.shape[:2]; idx = np.arange(n * m, dtype=np.int32).reshape(n, m); 
    if wrap: idx = np.concatenate([idx, idx[:, :1]], 1)
    q = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    if flip: q = q[:, ::-1]
    return raw_mesh(name, P.reshape(-1, 3), q, attrs)
def raw_mesh(name, P, F, attrs=None, smooth=True, mats=None, mi=None):
    me = bpy.data.meshes.new(name); k = F.shape[1]; me.vertices.add(len(P)); me.vertices.foreach_set('co', fix(P).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32)); 
    if mi is not None: me.polygons.foreach_set('material_index', mi.astype(np.int32))
    me.update(calc_edges=True)
    if smooth: me.shade_smooth()
    for a, v in (attrs or {}).items():
        v = fix(v)
        if v.ndim == 1: me.attributes.new(a, 'FLOAT', 'POINT').data.foreach_set('value', v)
        elif v.shape[1] == 3: me.attributes.new(a, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.ravel())
    for m in mats or []: me.materials.append(m)
    return me
def link(name, data): o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o); return o
def ground_z(T, x, y, z):
    if isinstance(z, str): return float(max(T.height(x, y), 0.0)) + float(z[2:])
    return float(z)
def cam_setup(T, s, scale=1.0):
    sc = bpy.context.scene; x, y, z = s['pos']; p = np.array([x, y, ground_z(T, x, y, z)]); a = np.array([s['at'][0], s['at'][1], ground_z(T, *s['at'])], float)
    from mathutils import Vector
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(c); sc.camera = c; c.location = p; c.rotation_euler = Vector(a - p).to_track_quat('-Z', 'Y').to_euler(); c.data.sensor_fit = 'HORIZONTAL'; c.data.angle = math.radians(s['fov']); c.data.clip_end = 90000; c.data.clip_start = .02
    sc.render.resolution_x, sc.render.resolution_y = int(s['res'][0] * scale), int(s['res'][1] * scale); return p, a
RT = {}
def ripple_tile():
    if 'a' not in RT: RT['a'] = np.load(cache('ripples.npy'))
    return RT['a']
WIND = math.radians(196)  # 風下の向き（x軸から反時計）
def ripple_h(x, y, lam=1.0):
    """風紋の高さ（m）。タイルを風向きに回し、大きさの違う2枚を場所ごとに混ぜて繰り返しを隠す"""
    a = ripple_tile(); c, s = math.cos(WIND), math.sin(WIND); wob = .55 * np.sin(x * .21 + y * .13) + .35 * np.sin(y * .33 - x * .08); u, v = x * c + y * s + wob, -x * s + y * c + wob * .6; k = 100 / lam
    m = .5 + .5 * np.sin(x * .157 + 1.3 * np.sin(y * .117)) * np.sin(y * .139 + 1.1 * np.sin(x * .087)); m = TR.smooth(.3, .7, m)
    return .0062 * lam * (TR.sample(a, u * k, v * k, wrap=True, cubic=False) * (1 - m) + TR.sample(a, u * k * .71 + 311, v * k * .71 + 97, wrap=True, cubic=False) * 1.3 * m)
def ripple_mask(T, x, y, z, slope):
    """風紋の出る所: 乾いた緩斜面。滑落面・湿った砂・踏み固めた所には出ない"""
    wet = T.channel('wet', x, y); pat = T.channel('path', x, y); d = TR.shore(x, y); return (1 - TR.smooth(24, 30, slope)) * (1 - TR.smooth(.12, .4, wet)) * (1 - TR.smooth(.1, .6, pat)) * TR.smooth(2.0, 6.0, d)
def terrain_mesh(T, cam, at, fov, resx, q=3.0, rmax=26000., focus=None, mats=None, name='sand'):
    """カメラを中心にした極座標の網。画角の中だけ画素に比例した細かさ、外は影と照り返しのために粗く敷く"""
    a0 = math.atan2(at[0] - cam[0], at[1] - cam[1]); half = math.radians(fov) / 2 * 1.06 + .01; d = math.radians(fov) / resx * q
    ins = np.arange(-half, half + d, d); out = []; t, st = half + d, d
    while t < math.pi: out.append(t); st = min(st * 1.13, .022); t += st
    out = np.array(out); az = np.concatenate([-out[::-1], ins, out]) + a0; rs = [max(.35, .05 * abs(cam[2]))]; hc = max(cam[2] - float(T.height(cam[0], cam[1])), .5)
    while rs[-1] < rmax:
        r = rs[-1]; st = max(r * d * 1.9, .012)
        if focus: lo, hi, mn = focus; st = max(st, mn) if lo < r < hi else max(r * .012, mn)
        rs.append(r + min(st, r * .03))
    r = np.array(rs); X = cam[0] + r[:, None] * np.sin(az)[None]; Y = cam[1] + r[:, None] * np.cos(az)[None]
    Z = T.height(X, Y); e = np.maximum(r[:, None] * d * 1.2, .06) ; gx = np.gradient(Z, axis=0) / np.gradient(r)[:, None]; gt = np.gradient(Z, axis=1) / np.maximum(r[:, None] * np.gradient(az)[None], 1e-4); slope = np.degrees(np.arctan(np.hypot(gx, gt)))
    att = {}; m = ripple_mask(T, X, Y, Z, slope); geo = (1 - TR.smooth(.020, .036, np.broadcast_to(np.gradient(r)[:, None], X.shape))) * (1 - TR.smooth(.02, .035, r[:, None] * d))
    near = geo > 0
    if near.any(): Z[near] += ripple_h(X[near], Y[near]) * m[near] * geo[near]
    fine = (1 - TR.smooth(.045, .085, np.broadcast_to(np.gradient(r)[:, None], X.shape))) * (1 - TR.smooth(.045, .085, r[:, None] * d)); q = fine > 0
    if T.ground and q.any(): Z[q] += T.ground.tracks(X[q], Y[q]) * fine[q]
    att['rip'] = m * (1 - geo); att['slope'] = slope / 45.
    for c in ('wet', 'salt', 'dep', 'slide', 'streak', 'path', 'green', 'water'): att[c] = T.channel(c, X, Y)
    att['rock'] = T.rock(X, Y, Z); att['rip'] *= 1 - att['rock']
    Z -= (X * X + Y * Y) / (2 * 6.371e6)  # 地球の丸み
    P = np.stack([X, Y, Z], -1); keep = None; me = grid_mesh(name, P, {k: v.ravel() for k, v in att.items()}, wrap=True, flip=True, )
    for mt in mats or []: me.materials.append(mt)
    # カメラ直下のふた
    print(f'地形 {X.shape} = {X.size/1e6:.1f}M 点'); return link(name, me)
# ---- 節の小道具 ----
class N:
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.t.nodes.new('ShaderNodeOutputMaterial')
    def n(s, ty, **kw):
        x = s.t.nodes.new('ShaderNode' + ty)
        for k, v in kw.items():
            if k.startswith('i_'):
                k2 = k[2:]; k2 = int(k2) if k2.isdigit() else k2.replace('_', ' '); s.set(x, k2, v)
            else: setattr(x, k, v)
        return x
    def set(s, x, k, v):
        i = x.inputs[k]
        if hasattr(v, 'is_output') or hasattr(v, 'links') and hasattr(v, 'node'): s.t.links.new(v, i)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and i.type == 'RGBA': i.default_value = (*v, 1)
        else: i.default_value = v
    def l(s, a, b): s.t.links.new(a, b)
    def attr(s, n, ty='GEOMETRY'): a = s.n('Attribute', attribute_name=n, attribute_type=ty); return a
    def math(s, op, a, b=None, c=None, clamp=False):
        x = s.n('Math', operation=op, use_clamp=clamp); s.set(x, 0, a)
        if b is not None: s.set(x, 1, b)
        if c is not None: s.set(x, 2, c)
        return x.outputs[0]
    def mix(s, f, a, b, blend='MIX'):
        x = s.n('Mix', data_type='RGBA', blend_type=blend); s.set(x, 0, f); s.set(x, 6, a if not isinstance(a, tuple) else (*a[:3], 1)); s.set(x, 7, b if not isinstance(b, tuple) else (*b[:3], 1)); return x.outputs[2]
    def ramp(s, v, lo, hi): x = s.n('MapRange', interpolation_type='SMOOTHSTEP'); s.set(x, 0, v); s.set(x, 1, lo); s.set(x, 2, hi); return x.outputs[0]
    def noise(s, vec, scale, detail=3., rough=.5, dim='3D'): x = s.n('TexNoise', noise_dimensions=dim); s.set(x, 'Vector', vec); s.set(x, 'Scale', scale); s.set(x, 'Detail', detail); s.set(x, 'Roughness', rough); return x.outputs[0]
def image_from(name, a):
    n, m = a.shape; im = bpy.data.images.new(name, n, m, float_buffer=True, is_data=True); b = np.ones((m, n, 4), np.float32); b[..., :3] = a.T[..., None]; im.pixels.foreach_set(b.ravel()); im.update(); im.pack(); return im
def sand_material():
    s = N('sand'); geo = s.n('NewGeometry'); pos = geo.outputs['Position']; A = lambda n: s.attr(n).outputs['Fac']
    rip = image_from('ripples', ripple_tile() * .5 + .5)
    def tile(scale, off, ang):
        mp = s.n('Mapping'); s.l(pos, mp.inputs[0]); mp.inputs['Rotation'].default_value = (0, 0, -WIND + ang); mp.inputs['Scale'].default_value = (scale, scale, scale); mp.inputs['Location'].default_value = (off, off * .37, 0); i = s.n('TexImage', image=rip, interpolation='Cubic'); s.l(mp.outputs[0], i.inputs[0]); return i.outputs[0]
    big = s.noise(pos, .035, 4); med = s.noise(pos, .35, 4); fine = s.noise(pos, 9., 3); grain = s.noise(pos, 900., 2, .7)
    wet, salt, dep, slide, path, green, streak = A('wet'), A('salt'), A('dep'), A('slide'), A('path'), A('green'), A('streak')
    dry = s.mix(s.ramp(big, .35, .65), col(.775, .083, 71), col(.735, .092, 62)); dry = s.mix(s.math('MULTIPLY', s.ramp(med, .4, .7), .35), dry, col(.80, .070, 78))
    mw = s.n('Mapping'); s.l(pos, mw.inputs[0]); mw.inputs['Rotation'].default_value = (0, 0, -WIND); mw.inputs['Scale'].default_value = (.030, .36, .05); wv = s.noise(mw.outputs[0], 1., 5, .62); flat = s.math('SUBTRACT', 1., s.ramp(A('slope'), .42, .60))  # 風に沿った細い筋（粗い粒の帯と細かい粒の帯）
    dry = s.mix(s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(wv, .50, .68), flat), .55), dry, col(.695, .100, 58)); dry = s.mix(s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(wv, .47, .30), flat), .46), dry, col(.845, .062, 79))
    # 滑落面: 地は粗い暗い粒、流れた舌は新しい明るい砂（暗くする段は斜面だけ。平らな所に輪を残さない）
    steep = s.ramp(A('slope'), .30, .46); dry = s.mix(s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(slide, .04, .22), steep), .24), dry, col(.690, .088, 64)); dry = s.mix(s.math('MULTIPLY', s.ramp(slide, .24, 2.4), .46), dry, col(.855, .064, 78)); tr = s.math('MULTIPLY', path, s.math('ADD', .55, s.math('MULTIPLY', s.ramp(s.noise(pos, 2.2, 3), .38, .62), .45))); dry = s.mix(s.math('MULTIPLY', streak, .48), dry, col(.695, .100, 60)); dry = s.mix(s.math('MINIMUM', s.math('MULTIPLY', tr, 1.25), .92), dry, col(.590, .080, 58))
    dry = s.mix(s.math('MULTIPLY', s.ramp(dep, .25, 1.1), .42), dry, col(.84, .056, 80))  # 風下に降り積もった細かい砂の堆積の筋
    gc = s.mix(s.ramp(grain, .3, .7), col(.60, .09, 55), col(.90, .06, 85)); dry = s.mix(.16, dry, gc)
    wn = s.math('ADD', wet, s.math('MULTIPLY', s.math('SUBTRACT', fine, .5), .10)); w = s.ramp(wn, .10, .75); wc = s.mix(s.ramp(wn, .45, 1.0), col(.630, .082, 77), col(.495, .070, 80)); c = s.mix(w, dry, wc)
    c = s.mix(s.math('MULTIPLY', s.ramp(s.math('ADD', s.math('MULTIPLY', salt, s.math('ADD', .62, s.math('MULTIPLY', s.ramp(s.noise(pos, 1.3, 4, .65), .38, .62), .48))), s.math('MULTIPLY', s.math('SUBTRACT', fine, .5), .70)), .16, .95), .62), c, col(.90, .028, 82)); c = s.mix(s.math('MULTIPLY', green, .8), c, col(.50, .085, 118))
    sx = s.n('SeparateXYZ'); s.l(pos, sx.inputs[0]); rn = s.noise(pos, .045, 5)
    # 岩の地層: sim/rock.py の硬さ hard(z) と同じ式で境を決める（硬い冠岩＝明るい崖、軟らかい層＝暗い棚）。都の台地は層が薄い
    dc = s.n('VectorMath', operation='DISTANCE'); s.l(pos, dc.inputs[0]); dc.inputs[1].default_value = (*TR.CITY, 40.); per = s.math('ADD', 6.5, s.math('MULTIPLY', s.math('GREATER_THAN', dc.outputs['Value'], 520.), 10.5)); far_ = s.math('GREATER_THAN', dc.outputs['Value'], 520.); M, AD, SN = (lambda a, b: s.math('MULTIPLY', a, b)), (lambda a, b: s.math('ADD', a, b)), (lambda a: s.math('SINE', a)); px, py = sx.outputs[0], sx.outputs[1]
    dp = M(AD(M(1.15, SN(AD(M(px, .0019), M(1.3, SN(M(py, .0013)))))), M(.70, SN(AD(M(py, .0031), M(px, .0023))))), AD(.55, M(far_, .45))); zz = AD(sx.outputs[2], M(s.math('SUBTRACT', s.noise(pos, .012, 4), .5), M(per, .45))); uu = AD(s.math('DIVIDE', zz, per), dp); t = AD(uu, AD(SN(M(uu, .357)), M(.5, SN(AD(M(uu, .83), 1.))))); f = s.math('FRACT', t); hd = s.math('MULTIPLY', s.ramp(f, .40, .60), s.math('SUBTRACT', 1., s.ramp(f, .93, 1.)))
    def layer(k): wn1 = s.n('TexWhiteNoise', noise_dimensions='1D'); s.l(s.math('ADD', s.math('FLOOR', t), k), wn1.inputs['W']); return wn1.outputs['Value']
    st = s.n('Mapping'); s.l(pos, st.inputs[0]); st.inputs['Scale'].default_value = (.13, .13, .011); vein = s.noise(st.outputs[0], 1., 4, .6); thin = s.noise(s.math('MULTIPLY', zz, .9), 1., 3, .6, dim='1D') if False else s.noise(st.outputs[0], 3.1, 3)
    mid_ = s.mix(s.ramp(rn, .35, .65), col(.655, .078, 50), col(.715, .070, 62)); soft = s.mix(layer(.0), col(.585, .072, 42), col(.665, .070, 56)); cap = s.mix(layer(7.), col(.700, .080, 58), col(.765, .062, 72)); t2 = s.math('ADD', s.math('MULTIPLY', t, 1.9), .3); f2 = s.math('FRACT', t2); fine_l = s.math('MULTIPLY', s.ramp(f2, .35, .55), s.math('SUBTRACT', 1., s.ramp(f2, .88, 1.)))  # 層ごとに濃さが違い、ほとんど見えない層もある（等間隔の縞に見せない）
    rc = s.mix(s.math('ADD', .10, s.math('MULTIPLY', s.ramp(layer(3.), .20, .85), .70)), mid_, s.mix(hd, soft, cap)); rc = s.mix(s.math('MULTIPLY', fine_l, .16), rc, col(.77, .058, 70)); rc = s.mix(s.math('MULTIPLY', s.ramp(rn, .44, .27), .35), rc, col(.79, .055, 72))
    rc = s.mix(s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(vein, .50, .70), s.ramp(A('slope'), .6, 1.0)), .50), rc, col(.525, .064, 40)); rc = s.mix(s.math('MULTIPLY', s.ramp(thin, .55, .72), .22), rc, col(.57, .066, 46)); c = s.mix(A('rock'), c, rc)
    b = s.n('BsdfPrincipled'); s.l(c, b.inputs['Base Color']); s.set(b, 'Roughness', s.mix(s.ramp(wn, .70, 1.0), (.86, .86, .86), (.52, .52, .52))); s.set(b, 'Specular IOR Level', .35)
    try: s.set(b, 'Diffuse Roughness', .7)
    except KeyError: pass
    r1, r2 = tile(1 / 10.24, 0, 0), tile(.71 / 10.24, .3, .06); f = s.ramp(s.noise(pos, .11, 1), .42, .58); rh = s.math('ADD', s.math('MULTIPLY', r1, s.math('SUBTRACT', 1., f)), s.math('MULTIPLY', r2, s.math('MULTIPLY', f, 1.3)))
    b1 = s.n('Bump'); s.set(b1, 'Height', rh); s.set(b1, 'Distance', .0124); s.set(b1, 'Strength', s.math('MULTIPLY', A('rip'), .95)); tb = s.n('Bump'); s.set(tb, 'Height', s.math('ADD', s.math('MULTIPLY', s.noise(pos, 5.2, 3), .6), s.math('MULTIPLY', s.noise(pos, 2.2, 2), 1.))); s.set(tb, 'Distance', .055); s.set(tb, 'Strength', s.math('MULTIPLY', path, .75)); s.l(b1.outputs[0], tb.inputs['Normal'])  # 踏み荒らされた面
    gr = s.math('ADD', s.math('MULTIPLY', grain, 1.0), s.math('MULTIPLY', fine, 2.0)); b2 = s.n('Bump'); s.set(b2, 'Height', gr); s.set(b2, 'Distance', .0011); s.set(b2, 'Strength', .5); s.l(tb.outputs[0], b2.inputs['Normal']); s.l(b2.outputs[0], b.inputs['Normal']); s.l(b.outputs[0], s.out.inputs[0]); return s.m
def water_material():
    s = N('water'); s.m.use_screen_refraction = False if hasattr(s.m, 'use_screen_refraction') else False
    lp = s.n('LightPath'); g = s.n('BsdfGlass', i_Color=col(.965, .022, 200), i_Roughness=.012, i_IOR=1.333); t = s.n('BsdfTransparent', i_Color=col(.93, .035, 195)); m = s.n('MixShader'); s.l(s.math('MAXIMUM', lp.outputs['Is Shadow Ray'], s.math('GREATER_THAN', lp.outputs['Diffuse Depth'], .5)), m.inputs[0]); s.l(g.outputs[0], m.inputs[1]); s.l(t.outputs[0], m.inputs[2])
    s.l(m.outputs[0], s.out.inputs[0]); v = s.n('VolumeAbsorption', i_Color=col(.80, .110, 190), i_Density=.34); s.l(v.outputs[0], s.out.inputs[1]); return s.m
def sky(strength=1.0, sun=1.0):
    """空は OKLCH の色の階段（地平の杏色→桃→藤→青）。朝日は 80 度の低い太陽、色は暖色"""
    w = bpy.data.worlds.new('sky'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); n = lambda ty: t.nodes.new('ShaderNode' + ty); out = n('OutputWorld'); bg = n('Background'); t.links.new(bg.outputs[0], out.inputs[0])
    tc = n('TexCoord'); sep = n('SeparateXYZ'); t.links.new(tc.outputs['Generated'], sep.inputs[0]); a = math.radians(TR.SUN_AZ); e = math.radians(TR.SUN_EL); L = (math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))
    def ramp(stops):
        r = n('ValToRGB'); r.color_ramp.interpolation = 'EASE'; c = r.color_ramp.elements
        while len(c) < len(stops): c.new(.5)
        for q, (p, k) in zip(c, stops): q.position = p; q.color = (*k, 1)
        return r
    # z = sin(高度)。sqrt で地平の近くを引き伸ばす
    ab = n('Math'); ab.operation = 'ABSOLUTE'; t.links.new(sep.outputs[2], ab.inputs[0]); sq = n('Math'); sq.operation = 'SQRT'; t.links.new(ab.outputs[0], sq.inputs[0])
    away = ramp([(0, col(.80, .055, 38)), (.16, col(.80, .062, 12)), (.30, col(.755, .065, 330)), (.48, col(.69, .068, 285)), (.72, col(.60, .080, 262)), (1, col(.50, .085, 262))])
    tow = ramp([(0, col(.93, .095, 72)), (.14, col(.915, .090, 66)), (.27, col(.865, .075, 45)), (.44, col(.79, .055, 350)), (.70, col(.665, .070, 272)), (1, col(.54, .080, 262))])
    for r in (away, tow): t.links.new(sq.outputs[0], r.inputs[0])
    dot = n('VectorMath'); dot.operation = 'DOT_PRODUCT'; t.links.new(tc.outputs['Generated'], dot.inputs[0]); dot.inputs[1].default_value = L; mr = n('MapRange'); mr.interpolation_type = 'SMOOTHERSTEP'; t.links.new(dot.outputs['Value'], mr.inputs[0]); mr.inputs[1].default_value = -.35; mr.inputs[2].default_value = 1.0
    mx = n('Mix'); mx.data_type = 'RGBA'; t.links.new(mr.outputs[0], mx.inputs[0]); t.links.new(away.outputs[0], mx.inputs[6]); t.links.new(tow.outputs[0], mx.inputs[7])
    def halo(prev, A, width):  # 太陽のまわりのにじみ: 角距離で指数的に弱まる（縁が円盤に見えない）
        su = n('Math'); su.operation = 'SUBTRACT'; su.inputs[1].default_value = 1.; t.links.new(dot.outputs['Value'], su.inputs[0]); dv = n('Math'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = width; t.links.new(su.outputs[0], dv.inputs[0]); ex = n('Math'); ex.operation = 'EXPONENT'; t.links.new(dv.outputs[0], ex.inputs[0])
        gm = n('Mix'); gm.data_type = 'RGBA'; gm.blend_type = 'ADD'; gm.clamp_factor = True; t.links.new(ex.outputs[0], gm.inputs[0]); t.links.new(prev, gm.inputs[6]); gm.inputs[7].default_value = (*[A * q for q in col(.90, .11, 70)], 1); return gm
    gm = halo(halo(mx.outputs[2], 1.7, .075).outputs[2], 16., .0055)
    t.links.new(gm.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = strength; w.cycles.sampling_method = 'AUTOMATIC'
    s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 7.2 * sun; s.data.angle = math.radians(1.1); c = np.array(col(.90, .105, 66)); s.data.color = tuple(c / c.max()); bpy.context.scene.collection.objects.link(s)
    from mathutils import Vector
    s.rotation_euler = Vector(L).to_track_quat('Z', 'Y').to_euler(); return s
def cycles(spp=64, threads=0, denoise=True, bounces=8):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = denoise; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = bounces; c.diffuse_bounces = 4; c.glossy_bounces = 4; c.transmission_bounces = 8; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    if threads: sc.render.threads_mode = 'FIXED'; sc.render.threads = threads
    sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_mode = 'RGB'; sc.render.image_settings.color_depth = '16'; sc.render.use_persistent_data = False
