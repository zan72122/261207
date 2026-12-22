# 肌：部位ごとの色と質感を頂点属性で持たせ、散乱する肌として描く
from nf import *
import face_spec as FS


def finish(ob, J):
    G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
    with bpy.data.libraries.load(os.path.join(ASSETS, 'body_rest.blend')) as (a, b):
        b.objects = ['Body']
    rb = b.objects[0]
    V = verts(rb.data).astype(float)
    bpy.data.objects.remove(rb)
    n_ = len(V)
    LM = json.load(open(os.path.join(ASSETS, 'lid_margins.json')))
    c, R = FS.eye(V, G)
    lip = V[G['lips']]
    mc = (lip.max(0) + lip.min(0)) / 2
    g = lambda p, r: np.exp(-(((V - np.asarray(p)) / np.asarray(r)) ** 2).sum(1))
    face = np.zeros(n_); face[G['body']] = 1
    nose = V[(np.abs(V[:, 0]) < .006) & (V[:, 2] < c[2]) & (V[:, 2] > mc[2]) & (face > 0)]
    tip = nose[nose[:, 1].argmin()]
    A = {}
    A['blush'] = np.clip(sum(g((s * (c[0] + .012), tip[1] + .030, tip[2] + .006), (.021, .035, .015)) for s in (1, -1)), 0, 1)
    A['nosep'] = g(tip, (.011, .014, .010))
    A['lidc'] = np.clip(sum(g((s * (c[0] + .003), c[1] - R, c[2] + R * .60), (.021, .02, .0085)) for s in (1, -1)), 0, 1)
    er = np.zeros(n_); er[G['ears']] = 1
    A['earp'] = er
    lp = np.zeros(n_); lp[G['lips']] = 1
    # 唇の群は口の内側まで含むので、外縁は楕円で締める
    e = ((V[:, 0]) / (np.abs(lip[:, 0]).max() * 1.02)) ** 2 + ((V[:, 2] - mc[2]) / ((lip[:, 2].max() - lip[:, 2].min()) * .54)) ** 2
    A['lip'] = lp * (e < 1.0)
    f_, e_ = FS.polar(V - FS.head_center(V, G))
    inside = np.where(np.abs(f_) < 93, e_ - FS.hairline(f_), 20.0 * np.isin(np.arange(n_), G['scalp']))
    A['scalpv'] = np.clip(inside / 9.0, 0, 1) * (V[:, 2] > c[2] - .09) * face
    nl = np.zeros(n_); nl[G['fingernails']] = 1
    A['nail'] = nl
    for k, v in A.items():
        ob.data.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', v.astype(np.float32))
    ob.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', V.astype(np.float32).ravel())
    # 衣装に隠れる胴と脚は描かない（突き抜け防止）
    P = verts(ob.data)
    arm = np.zeros(n_, bool)
    names = ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'shoulder')
    ix = {g_.index for g_ in ob.vertex_groups if g_.name.startswith(names)}
    for v in ob.data.vertices:
        arm[v.index] = sum(q.weight for q in v.groups if q.group in ix) > .5
    keep = (face > 0) & (arm | (P[:, 2] > 1.055))
    vg = ob.vertex_groups.new(name='keep')
    vg.add(np.nonzero(keep)[0].tolist(), 1, 'REPLACE')
    ob.modifiers.clear()
    mk = ob.modifiers.new('mask', 'MASK')
    mk.vertex_group = 'keep'
    sb = ob.modifiers.new('sub', 'SUBSURF')
    sb.levels, sb.render_levels = 2, 3
    ob.data.polygons.foreach_set('use_smooth', np.ones(len(ob.data.polygons), bool))
    ob.data.materials.clear()
    ob.data.materials.append(shader())
    return detail(ob, LM)


def detail(ob, LM):
    """細分化した面を実体化し、素の姿勢の座標を手がかりに細部を彫る"""
    ob.modifiers['sub'].levels = opt('skin', 3, int)
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    P, N = verts(me).astype(float), normals(me).astype(float)
    a = np.empty(len(P) * 3, np.float32)
    me.attributes['rest'].data.foreach_get('vector', a)
    Q = a.reshape(-1, 3).astype(float)
    # 頭皮の色は細かい頂点で計算し直す（粗い頂点の補間だと縁がギザギザになる）
    G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
    HC = np.array(LM['HC'])
    f_, e_ = FS.polar(Q - HC)
    old = np.empty(len(P), np.float32)
    me.attributes['scalpv'].data.foreach_get('value', old)
    ins = np.where(np.abs(f_) < 93, e_ - FS.hairline(f_), 20.0 * old) * (Q[:, 2] > LM['l']['c'][2] - .09)
    me.attributes['scalpv'].data.foreach_set('value', np.clip((ins - 1.5) / 16, 0, 1).astype(np.float32))
    # 唇の境目も細かい面の上でならす
    ED = np.empty(len(me.edges) * 2, np.int32)
    me.edges.foreach_get('vertices', ED)
    ED = ED.reshape(-1, 2)
    hd_ = Q[:, 2] > LM['l']['c'][2] - .10
    ED = ED[hd_[ED].all(1)]
    cnt = np.bincount(ED.ravel(), minlength=len(P)).astype(float)
    lpv = np.empty(len(P), np.float32)
    me.attributes['lip'].data.foreach_get('value', lpv)
    lpv = lpv.astype(float)
    for _ in range(14):
        a_ = np.bincount(ED[:, 0], lpv[ED[:, 1]], len(P)) + np.bincount(ED[:, 1], lpv[ED[:, 0]], len(P))
        lpv = np.where(cnt > 0, .45 * lpv + .55 * a_ / np.maximum(cnt, 1), lpv)
    me.attributes['lip'].data.foreach_set('value', lpv.astype(np.float32))
    d = np.zeros(len(P))
    for s, sg in (('l', 1), ('r', -1)):
        up = np.array(LM[s]['up'])
        c, R = np.array(LM[s]['c']), LM[s]['R']
        x = (Q[:, 0] - up[0, 0]) / (up[-1, 0] - up[0, 0])         # 目頭0 → 目尻1
        o = np.argsort(up[:, 0])
        zu = np.interp(Q[:, 0], up[o, 0], up[o, 2])
        h = np.interp(x, [-.05, .15, .5, .85, 1.15], [.0022, .0040, .0056, .0050, .0036])
        e = Q[:, 2] - (zu + h)
        w = smooth(-.02, .14, x) * (1 - smooth(1.0, 1.22, x)) * (Q[:, 1] < c[1] - .15 * R) * (np.abs(Q[:, 2] - c[2]) < 2 * R)
        d += w * (-.00125 * np.exp(-(e / .00085) ** 2) + .00060 * np.exp(-((e - .0021) / .0016) ** 2))
    # 人中：鼻の下の浅い溝
    lip = np.empty(len(P), np.float32)
    me.attributes['lip'].data.foreach_get('value', lip)
    L_ = Q[lip > .5]
    zt = L_[np.abs(L_[:, 0]) < .004][:, 2].max()
    w = smooth(zt - .001, zt + .003, Q[:, 2]) * (1 - smooth(zt + .008, zt + .013, Q[:, 2])) * (Q[:, 1] < -.06) * (np.abs(Q[:, 0]) < .02)
    d += w * (-.00050 * np.exp(-(Q[:, 0] / .0026) ** 2) + .00030 * np.exp(-((np.abs(Q[:, 0]) - .0052) / .0020) ** 2))
    me.vertices.foreach_set('co', (P + N * d[:, None]).astype(np.float32).ravel())
    me.update()
    nm = ob.name
    new = bpy.data.objects.new('Skin', me)
    for c_ in ob.users_collection:
        c_.objects.link(new)
    bpy.data.objects.remove(ob)
    return new


def shader():
    m, n = material('NF_Skin')
    p = n.attr('rest', 'Vector')
    a = lambda k: n.attr(k)
    mott = n.noise(p, 34, 5, .6)
    fine = n.noise(p, 210, 4, .6)
    base = n.mix(n.rng(mott, .25, .78, 0, 1, True), ok(.835, .048, 57, 'skin_light'), ok(.808, .057, 48, 'skin_mid'))
    base = n.mix(n.rng(fine, .45, .8, 0, .16), base, ok(.72, .085, 35, 'skin_blood'))
    c = n.mix(n.m('MULTIPLY', a('blush'), .55), base, ok(.725, .115, 22, 'skin_blush'))
    c = n.mix(n.m('MULTIPLY', a('nosep'), .32), c, ok(.735, .105, 27))
    c = n.mix(n.m('MULTIPLY', a('earp'), .30), c, ok(.72, .110, 28))
    c = n.mix(n.m('MULTIPLY', a('lidc'), .22), c, ok(.72, .070, 5, 'skin_lid'))
    lip = n.rng(a('lip'), .38, .66, 0, 1, True)
    streak = n.noise(n.vm('MULTIPLY', p, (520, 520, 60)), 1.0, 3)
    c = n.mix(n.m('MULTIPLY', lip, .82), c, n.mix(streak, ok(.665, .115, 14, 'lip_a'), ok(.725, .105, 19, 'lip_b')))
    c = n.mix(n.m('MULTIPLY', a('nail'), .6), c, ok(.83, .060, 20, 'nail'))
    c = n.mix(n.rng(n.m('ADD', a('scalpv'), n.m('MULTIPLY', n.m('SUBTRACT', n.noise(p, 330, 3), .5), .35)), .10, 1.0, 0, .60, True), c, ok(.60, .075, 60, 'scalp'))
    ro = n.m('ADD', .455, n.m('MULTIPLY', n.m('SUBTRACT', mott, .5), .10))
    ro = n.m('SUBTRACT', ro, n.m('MULTIPLY', a('nosep'), .07))
    ro = n.mixf(lip, ro, .30)
    ro = n.mixf(n.m('MULTIPLY', a('nail'), .9), ro, .24)
    pore = n.voro(p, 1150, 'SMOOTH_F1')
    hgt = n.m('ADD', n.m('MULTIPLY', pore, .55), n.m('MULTIPLY', n.noise(p, 900, 3), .6))
    hgt = n.mixf(lip, hgt, n.m('MULTIPLY', streak, 2.6))
    nr = n.bump(hgt, .55, .00020)
    b = n('ShaderNodeBsdfPrincipled', {'subsurface_method': 'RANDOM_WALK_SKIN'}, Base_Color=c, Roughness=ro, IOR=1.40, Subsurface_Weight=1.0, Subsurface_Radius=(1.0, .50, .30), Subsurface_Scale=.0023,
          Specular_IOR_Level=.5, Sheen_Weight=.10, Sheen_Roughness=.35, Sheen_Tint=ok(.93, .03, 60), Coat_Weight=n.m('MULTIPLY', lip, .22), Coat_Roughness=.18, Normal=nr)
    n.out(b)
    return m
