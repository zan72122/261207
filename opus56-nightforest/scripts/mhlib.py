# 人体の基本メッシュ hm08 と変形ターゲット・骨格（MakeHuman/MPFB の CC0 データ）を、アドオンを使わず自前で読む。
# 出所: github.com/makehumancommunity/mpfb2 の src/mpfb/data（データは CC0。コードは実行していない）
import gzip
from nf import *

MH = os.path.join(ASSETS, 'dl_mpfb_data')
TG = os.path.join(MH, 'targets')
conv = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1) * 0.1      # Yが上・デシメートル → Zが上・メートル


def load_obj():
    V, F, g, grp = [], [], None, {}
    for ln in open(os.path.join(MH, '3dobjs/base.obj')):
        p = ln.split()
        if not p:
            continue
        if p[0] == 'v':
            V.append([float(x) for x in p[1:4]])
        elif p[0] == 'g':
            g = p[1]
        elif p[0] == 'f':
            F.append([int(x.split('/')[0]) - 1 for x in p[1:]])
    return conv(np.array(V)), F


def groups():
    """{群名: 頂点番号}"""
    J = json.load(open(os.path.join(MH, 'mesh_metadata/basemesh_vertex_groups.json')))
    out = {k: np.unique(np.concatenate([np.arange(a, b + 1) for a, b in v])) if v else np.zeros(0, int) for k, v in J.items()}
    # 唇・頭皮・耳・爪などの追加の群（頂点番号の一覧だけを取り出して保存したもの）
    out.update({k: np.array(v, int) for k, v in json.load(open(os.path.join(ASSETS, 'extra_groups.json'))).items() if k not in out})
    return out


def load_target(name):
    f = os.path.join(TG, name + '.target.gz')
    if not os.path.exists(f):
        return None
    I, D = [], []
    for ln in gzip.open(f, 'rt'):
        p = ln.split()
        if len(p) == 4 and p[0].isdigit():
            I.append(int(p[0]))
            D.append([float(x) for x in p[1:]])
    return (np.array(I), conv(np.array(D))) if I else None


def macro_stack(M):
    """体格の指定 → [(ターゲット名, 重み)]。値の割り振りは macro.json の区間表に従う"""
    T = json.load(open(os.path.join(TG, 'macrodetails/macro.json')))['macrotargets']

    def comp(k):
        out = []
        for p in T[k]['parts']:
            if p['lowest'] < M[k] < p['highest']:
                w = (M[k] - p['lowest']) / (p['highest'] - p['lowest'])
                out += [(p['low'], 1 - w)] * bool(p['low']) + [(p['high'], w)] * bool(p['high'])
        return out
    C = {k: comp(k) for k in ('gender', 'age', 'muscle', 'weight', 'proportions', 'height', 'cupsize', 'firmness')}
    S = []
    for g, wg in C['gender']:
        for a, wa in C['age']:
            for r, wr in M['race'].items():
                S.append((f'macrodetails/{r}-{g}-{a}', wr * wg * wa))
            for m, wm in C['muscle']:
                for w, ww in C['weight']:
                    k = wg * wa * wm * ww
                    S.append((f'macrodetails/universal-{g}-{a}-{m}-{w}', k))
                    S += [(f'macrodetails/height/{g}-{a}-{m}-{w}-{h}', k * x) for h, x in C['height']]
                    S += [(f'macrodetails/proportions/{g}-{a}-{m}-{w}-{h}', k * x) for h, x in C['proportions']]
                    if g == 'female':
                        S += [(f'breast/{g}-{a}-{m}-{w}-{c}-{f}', k * x * y) for c, x in C['cupsize'] for f, y in C['firmness']]
    return [(n, w) for n, w in S if w > .01]


def shape(MACRO, DETAIL):
    """基本メッシュ＋体格＋細部の指定 → (V, F, 群)"""
    V, F = load_obj()
    G = groups()
    used = 0
    for n, w in macro_stack(MACRO):
        t = load_target(n)
        if t is not None:
            V[t[0]] += t[1] * w
            used += 1
    miss = []
    for k, w in DETAIL.items():
        for n in ([k.replace('*', s) for s in 'lr'] if '*' in k else [k]):
            t = load_target(n)
            if t is None:
                miss.append(n)
            else:
                V[t[0]] += t[1] * w
    print('macro targets', used, 'missing detail', miss)
    return V, F, G


def add_weights(ob):
    W = json.load(open(os.path.join(MH, 'rigs/standard/weights.default.json')))['weights']
    for b, L in W.items():
        vg = ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)
        for i, w in L:
            vg.add([i], w, 'REPLACE')


def add_rig(ob, V, G):
    """変形後の関節の位置に骨を置く"""
    B = json.load(open(os.path.join(MH, 'rigs/standard/rig.default.json')))
    B = B.get('bones', B)

    def at(e):
        s = e['strategy']
        if s == 'CUBE':
            return V[G[e['cube_name']]].mean(0)
        if s == 'VERTEX':
            return V[e['vertex_index']]
        return V[e['vertex_indices']].mean(0)
    arm = bpy.data.armatures.new('Rig')
    rig = link(bpy.data.objects.new('Rig', arm))
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for n, b in B.items():
        e = arm.edit_bones.new(n)
        e.head, e.tail, e.roll = at(b['head']), at(b['tail']), b['roll']
    for n, b in B.items():
        if b['parent']:
            arm.edit_bones[n].parent = arm.edit_bones[b['parent']]
        arm.edit_bones[n].use_inherit_rotation = b['use_inherit_rotation']
    bpy.ops.object.mode_set(mode='OBJECT')
    add_weights(ob)
    m = ob.modifiers.new('arm', 'ARMATURE')
    m.object = rig
    return rig
