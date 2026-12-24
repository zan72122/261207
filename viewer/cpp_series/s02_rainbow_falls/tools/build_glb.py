#!/usr/bin/env python3
"""export_scene の出力(.scene/.vol/.info)を読み、削減して scene.glb にする。
使い方: build_glb.py <作業ディレクトリ> <出力 glb>"""
import sys, json, struct, numpy as np, meshoptimizer as mo
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
from glb import GLB

W, OUT = sys.argv[1], sys.argv[2]
rng = np.random.default_rng(7)

# ---------- 読み込み ----------
def reader(path):
    f = open(path, 'rb')
    u = lambda: struct.unpack('<I', f.read(4))[0]
    def arr(dt, k=1):
        n = u(); a = np.frombuffer(f.read(n * k * np.dtype(dt).itemsize), dt); return a.reshape(n, k) if k > 1 else a
    return f, u, arr
def read_scene():
    f, u, arr = reader(W + '/s02.scene')
    mats = [(f.read(u()).decode(), u(), u()) for _ in range(u())]
    geos = []
    for _ in range(u()):
        t, m, own = u(), u(), u(); g = dict(type=t, mat=mats[m][0], own=own - 1)
        if t == 0: g.update(P=arr('f4', 3), N=arr('f4', 3), F=arr('u4', 3), C=arr('f4', 4), L=arr('f4', 2))
        elif t == 1: g.update(P=arr('f4', 4), I=arr('u4'), C=arr('f4', 4), L=arr('f4', 2))
        else: g.update(P=arr('f4', 4))
        geos.append(g)
    return geos, arr('f4', 17)
geos, inst = read_scene()
info = json.load(open(W + '/s02.info'))
eye = np.array(info['eye'], 'f4'); HEAD = eye + np.array([0, -.012, -.045], 'f4')

glb = GLB()
stats = {}
def material(cls):
    pbr = dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=0.0, roughnessFactor=0.6)
    m = dict(pbrMetallicRoughness=pbr, doubleSided=True)
    if cls == 'metal': pbr.update(metallicFactor=1.0, roughnessFactor=0.25)
    if cls in ('water', 'held', 'sheet', 'drop', 'cornea', 'crystal', 'mist', 'veil', 'falls', 'spray'):
        a = dict(water=.45, held=.3, sheet=.3, drop=.5, cornea=.06, crystal=.55, mist=.75, veil=.3, falls=.7, spray=.3)[cls]
        pbr['baseColorFactor'] = [1, 1, 1, a]; pbr['roughnessFactor'] = .05; m['alphaMode'] = 'BLEND'
    return glb.material(cls, m)

def u8(a): return (np.clip(a, 0, 1) * 255 + .5).astype('u1')
def i8n(n):
    n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    return np.round(n * 127).astype('i1')

def compact(F, *attrs):
    used, F2 = np.unique(F.ravel(), return_inverse=True)
    return (F2.reshape(-1, 3).astype('u4'),) + tuple(a[used] for a in attrs)

import ctypes as ct
from meshoptimizer._loader import lib
SWA = lib.meshopt_simplifyWithAttributes
SWA.restype = ct.c_size_t
SWA.argtypes = [ct.c_void_p, ct.c_void_p, ct.c_size_t, ct.c_void_p, ct.c_size_t, ct.c_size_t, ct.c_void_p, ct.c_size_t, ct.c_void_p, ct.c_size_t, ct.c_void_p, ct.c_size_t, ct.c_float, ct.c_uint, ct.c_void_p]
def ptr(a): return a.ctypes.data_as(ct.c_void_p)

def simplify(P, F, target, colors=None, lock=False, sloppy_ok=True):
    """target 三角形まで削減。色の境目はなるべく残す。"""
    if len(F) <= target: return F
    idx = F.astype('u4').ravel(); dst = np.zeros_like(idx)
    P = np.ascontiguousarray(P, 'f4'); opt = 1 if lock else 0
    if colors is not None:
        A = np.ascontiguousarray(colors[:, :3], 'f4').copy()
        n = SWA(ptr(dst), ptr(idx), len(idx), ptr(P), len(P), 12, ptr(A), 12, ptr(np.full(3, .3, 'f4')), 3, None, target * 3, 1.0, opt, None)
    else:
        n = mo.simplify(dst, idx, P, target_index_count=target * 3, target_error=1.0, options=opt)
    out = dst[:n].reshape(-1, 3).copy()
    if sloppy_ok and len(out) > target * 1.6:
        src = out.ravel().copy(); d2 = np.zeros_like(src)
        n = mo.simplify_sloppy(d2, src, P, target_index_count=target * 3, target_error=1.0)
        if n > target: out = d2[:n].reshape(-1, 3).copy()
    return out

def emit(name, cls, P, F, N, C, L=None, inst_attr=None, extra=None):
    if len(F) == 0: return
    good = np.isfinite(P).all(1)
    if not good.all():
        print('nonfinite vertices', name, int((~good).sum())); F = F[good[F].all(1)]
        if len(F) == 0: return
    N = np.nan_to_num(N); C = np.nan_to_num(C)
    used, inv = np.unique(F.ravel(), return_inverse=True)
    I = np.ascontiguousarray(inv.reshape(-1, 3).astype('u4'))
    nv = len(used)
    # 頂点キャッシュ順に並べ替える(圧縮がよく効く)
    idx = I.ravel(); o = np.zeros_like(idx); mo.optimize_vertex_cache(o, idx, len(idx), nv)
    order = np.argsort(np.unique(o, return_index=True)[1]); rank = np.empty(nv, 'u4'); rank[order] = np.arange(nv, dtype='u4')
    I = rank[o]; sel = used[order]
    P = P[sel].astype('f8'); lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; s = max((hi - lo).max() / 2, 1e-6)
    if inst_attr is None:
        q = np.round((P - c) / s * 32767).astype('i2'); node = dict(translation=c.tolist(), scale=[s] * 3)
    else:
        q = P.astype('f4'); node = None
    A = dict(POSITION=glb.attr(q, normalized=inst_attr is None, minmax=True), NORMAL=glb.attr(i8n(N[sel]), normalized=True))
    col = C[sel]
    A['COLOR_0'] = glb.attr(u8(col if col.shape[1] == 4 else np.c_[col, np.ones(len(col))]), normalized=True)
    if L is not None:
        A['_LT'] = glb.attr(u8(np.c_[L[sel], np.zeros((nv, 2))]), normalized=True)
    for k, (v, norm) in (extra or {}).items(): A[k] = glb.attr(v[sel], normalized=norm)
    iattr = None
    if inst_attr is not None:
        assert all(np.isfinite(v).all() for v in inst_attr.values()), name
        iattr = {k: glb.attr(v.astype('f4'), target=None) for k, v in inst_attr.items()}
    glb.mesh(name, A, glb.index(I, nv), material(cls), node=node, extras=dict(cls=cls), inst=iattr)
    n = len(I) // 3 * (len(next(iter(inst_attr.values()))) if inst_attr is not None else 1)
    stats[name.split('#')[0]] = stats.get(name.split('#')[0], 0) + n

def merge(items):
    off = 0; F = []
    for g in items: F.append(g['F'] + off); off += len(g['P'])
    return {k: np.concatenate([g[k] for g in items]) for k in ('P', 'N', 'C', 'L')} | dict(F=np.concatenate(F))

top = {}
for g in geos:
    if g['own'] < 0: top.setdefault(g['mat'], []).append(g)

# ---------- 肌: 顔まわりは無削減、体と手は削減 ----------
for g in top.pop('skin'):
    P, F = g['P'], g['F']; cen = P[F].mean(1)
    face = (np.linalg.norm(cen - HEAD, axis=1) < .125)
    emit('face', 'skin', P, F[face], g['N'], g['C'], g['L'])
    emit('body', 'skin', P, simplify(P, F[~face], 70000, g['C'], lock=True, sloppy_ok=False), g['N'], g['C'], g['L'])

# ---------- 水面と水底: 格子を間引く ----------
def grid_reduce(g, fine, coarse, box):
    P = g['P']; U = int(np.argmax(P[1:, 0] < P[:-1, 0])) + 1; V = len(P) // U
    X = P[:U, 0]; Z = P[::U, 2]
    def pick(a, lo, hi):
        out = [0]
        for i in range(1, len(a)):
            step = fine if lo < a[i] < hi else coarse
            if a[i] - a[out[-1]] >= step: out.append(i)
        if out[-1] != len(a) - 1: out.append(len(a) - 1)
        return np.array(out)
    xi = pick(X, *box[0]); zi = pick(Z, *box[1])
    v = (zi[:, None] * U + xi[None, :]).ravel()
    n = len(xi); j, i = np.mgrid[0:len(zi) - 1, 0:n - 1]; a = (j * n + i).ravel()
    F = np.concatenate([np.c_[a, a + n, a + n + 1], np.c_[a, a + n + 1, a + 1]]).astype('u4')
    return v, F
for name, cls, fine, coarse, box in [('water', 'water', .019, .14, ((-1.5, 1.7), (-1.5, 1.6))), ('bed', 'bed', .045, .22, ((-2.2, 2.4), (-1.8, 2.8)))]:
    g = merge(top.pop(name)); v, F = grid_reduce(g, fine, coarse, box)
    emit(name, cls, g['P'][v], F, g['N'][v], g['C'][v], g['L'][v])

# ---------- その他の固定メッシュ ----------
BUDGET = dict(basalt=75000, satin=80000, organza=50000, bodiceSatin=14000, lace=14000, piping=12000, gold=22000, silver=8000,
              sheet=16000, held=20000, drop=18000, fishbody=55000, fishfin=34000, fisheye=4000, fishpupil=4000, fishcornea=3000,
              caruncle=10**7)
CLS = dict(gold='metal', silver='metal', basalt='rock', satin='cloth', organza='sheer', bodiceSatin='cloth', lace='cloth', piping='cloth',
           sheet='sheet', held='held', drop='drop', fishbody='fish', fishfin='fin', fisheye='eye', fishpupil='eye', fishcornea='cornea',
           caruncle='skin')
for name, items in top.items():
    items = [g for g in items if g['type'] == 0]
    if not items: continue
    g = merge(items); cls = CLS.get(name, 'misc')
    F = simplify(g['P'], g['F'], BUDGET.get(name, 20000), g['C'], sloppy_ok=name in ('sheet', 'drop', 'piping'))
    emit(name, cls, g['P'], F, g['N'], g['C'], None if cls in ('sheet', 'held', 'drop') else g['L'])

# ---------- 実体化(花・葉・石・目) ----------
def quat_scale(M):
    """3x4 の列ベクトル → 平行移動・回転(四元数)・拡大率"""
    c = M[:, :9].reshape(-1, 3, 3).transpose(0, 2, 1).astype('f8'); t = M[:, 9:12]
    U_, S, Vt = np.linalg.svd(c); R = U_ @ Vt
    bad = np.linalg.det(R) < 0; U_[bad, :, 2] *= -1; R[bad] = U_[bad] @ Vt[bad]
    St = np.einsum('nij,nik->njk', R, c); s = np.einsum('nii->ni', St)
    from scipy.spatial.transform import Rotation
    return t, Rotation.from_matrix(R).as_quat(), s
obj = {}
for g in geos:
    if g['own'] >= 0: obj.setdefault(g['own'], []).append(g)
oid = inst[:, 0].astype(int)
# 物体の種類ごとの (1 個あたりの三角形, 残す割合)
def plan(mats):
    if 'sclera' in mats or 'cornea' in mats: return 10**7, 1.0
    if 'silkblossom' in mats: return 76, 1.0
    if 'petal' in mats: return 40, .8
    if 'leaf' in mats: return 6, .3
    if 'pebble' in mats: return 28, .8
    if 'thread' in mats: return 10, 1.0
    if 'diadem gem' in mats: return 100, 1.0
    if 'crystal' in mats: return 24, 1.0
    return 80, 1.0
for o, items in sorted(obj.items()):
    mine = np.nonzero(oid == o)[0]
    if not len(mine): continue
    mats = {g['mat'] for g in items}; budget, keep = plan(mats)
    if keep < 1: mine = np.sort(rng.choice(mine, max(1, int(len(mine) * keep)), replace=False))
    t, q, s = quat_scale(inst[mine, 1:13])
    L = inst[mine, 16]; sun = np.floor(L) / 10; ao = L - np.floor(L)
    col = inst[mine, 13:16] * (.45 + .3 * sun + .25 * ao)[:, None]
    if keep < .5: s = s * 1.45  # 間引いた葉は少し大きくして覆う
    total = sum(len(g['F']) for g in items if g['type'] == 0)
    for g in items:
        if g['type'] != 0: continue
        cls = 'cornea' if g['mat'] == 'cornea' else 'crystal' if g['mat'] in ('crystal', 'gem', 'diadem gem') else 'metal' if g['mat'] == 'silver' else 'eye' if g['mat'] == 'sclera' else 'flora'
        target = max(4, int(budget * len(g['F']) / max(total, 1)))
        F = simplify(g['P'], g['F'], target, g['C'], sloppy_ok=True)
        ic = col if cls == 'flora' else np.ones_like(col)
        emit(f"{g['mat']}#{o}", cls, g['P'], F, g['N'], g['C'], None,
             inst_attr=dict(TRANSLATION=t, ROTATION=q, SCALE=s, _COLOR_0=ic))

# ---------- 球(水滴・真珠) ----------
V = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], 'f4') * 1.15
F = np.array([(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)], 'u4')
for name, cls, keep, color in [('drop', 'drop', 1600, (1, 1, 1)), ('pearl', 'pearl', None, (.83, .76, .76))]:
    S = np.concatenate([g['P'] for g in geos if g['type'] == 2 and g['mat'] == name])
    if keep and len(S) > keep:
        p = S[:, 3] ** 2; S = S[rng.choice(len(S), keep, replace=False, p=p / p.sum())]
    emit(name + '_points', cls, V, F, V, np.tile(np.array(color, 'f4'), (len(V), 1)), None,
         inst_attr=dict(TRANSLATION=S[:, :3], SCALE=np.repeat(S[:, 3:4], 3, 1)))

# ---------- 曲線(髪・眉・まつ毛・草) → 帯 ----------
def strands(g):
    I = g['I']; brk = np.nonzero(np.diff(I.astype('i8')) != 1)[0] + 1
    st = np.r_[0, brk]; en = np.r_[brk, len(I)]
    return st, en
def ribbons(name, cls, gs, keep, npts, widen):
    Ps, Ns, Tg, Wd, Cs, Ls, Fs = [], [], [], [], [], [], []; off = 0
    for g in gs:
        st, en = strands(g); n = len(st)
        sel = np.arange(n) if keep >= 1 else np.sort(rng.choice(n, int(n * keep), replace=False))
        st, en = st[sel], en[sel]; m = len(st)
        t = np.linspace(0, 1, npts)
        seg = st[:, None] + np.round(t[None, :] * (en - st - 1)[:, None]).astype('i8')  # 区間番号
        cp = g['I'][seg].astype('i8') + 1
        cp[:, -1] += 1                                                               # 末端の点
        P = g['P'][cp]; pos = P[..., :3].astype('f8'); rad = P[..., 3] * widen
        tang = np.gradient(pos, axis=1); tang /= np.maximum(np.linalg.norm(tang, axis=2, keepdims=True), 1e-9)
        nr = pos - HEAD; nr -= tang * (nr * tang).sum(2, keepdims=True); nr /= np.maximum(np.linalg.norm(nr, axis=2, keepdims=True), 1e-9)
        side = np.cross(tang, nr)
        C = g['C'][seg]
        # 4 区間ごとに焼いた日当たり
        L = g['L'][(seg // 4) * 4]
        for sgn in (-1, 1):
            Ps.append((pos + side * (rad * sgn)[..., None]).reshape(-1, 3))
        k = m * npts
        Ps[-2:] = [np.stack([Ps[-2].reshape(m, npts, 3), Ps[-1].reshape(m, npts, 3)], 2).reshape(-1, 3)]
        Ns.append(np.repeat(nr.reshape(-1, 3), 2, 0)); Tg.append(np.repeat(tang.reshape(-1, 3), 2, 0))
        Wd.append(np.stack([-rad, rad], 2).reshape(-1)); Cs.append(np.repeat(C.reshape(-1, 4), 2, 0)); Ls.append(np.repeat(L.reshape(-1, 2), 2, 0))
        a = off + (np.arange(m)[:, None] * npts + np.arange(npts - 1)[None, :]).ravel() * 2
        Fs.append(np.concatenate([np.c_[a, a + 1, a + 3], np.c_[a, a + 3, a + 2]])); off += k * 2
    P = np.concatenate(Ps); Tg = np.concatenate(Tg); Wd = np.concatenate(Wd).astype('f4')
    emit(name, cls, P, np.concatenate(Fs).astype('u4'), np.concatenate(Ns), np.concatenate(Cs), np.concatenate(Ls),
         extra=dict(_TG=(i8n(Tg), True), _WD=(np.c_[Wd].astype('f4'), False)))
curves = lambda m: [g for g in geos if g['type'] == 1 and g['mat'] == m]
hs = curves('hair')   # 0:地の髪 1:三つ編み 2:顔まわりの房 3-:ほつれ毛など
ribbons('hair', 'hair', hs[:1], .085, 16, 6.0)
ribbons('hair_braid', 'hair', hs[1:2], .20, 26, 3.8)
ribbons('hair_lock', 'hair', hs[2:], .08, 21, 5.0)
ribbons('brow', 'brow', curves('brow'), 1, 4, 1.0)
ribbons('lash', 'lash', curves('lash'), 1, 6, .7)
ribbons('grass', 'grass', curves('grass'), .065, 4, 1.8)

# ---------- 体積(滝・雲) → 等値面 ----------
def volumes():
    f, u, arr = reader(W + '/s02.vol')
    for _ in range(u()):
        v = dict(name=f.read(u()).decode()); nx, ny, nz = u(), u(), u()
        v['lo'] = np.frombuffer(f.read(12), 'f4'); v['h'] = struct.unpack('<f', f.read(4))[0]
        sx, sy, sz = u(), u(), u(); v['sh'], v['smax'] = struct.unpack('<ff', f.read(8))
        v['d'] = arr('u1').reshape(nz, ny, nx); hue = arr('u1'); amt = arr('u1')
        v['hue'] = hue.reshape(nz, ny, nx) if len(hue) else None; v['amt'] = amt.reshape(nz, ny, nx) if len(amt) else None
        v['tau'] = arr('f4').reshape(sz, sy, sx); v['lut'] = arr('f4', 3)
        yield v
def surface(name, cls, v, step, sigma, iso, target, white):
    d = gaussian_filter(v['d'].astype('f4') / 255, sigma * step)[::step, ::step, ::step]
    d = np.pad(d, 1)
    if d.max() <= iso: return
    V, F, N, _ = marching_cubes(d, iso, spacing=(v['h'] * step,) * 3, gradient_direction='descent')
    V = V - v['h'] * step
    P = (V[:, ::-1] + v['lo']).astype('f4'); N = N[:, ::-1].astype('f4'); F = np.ascontiguousarray(F[:, ::-1], 'u4')
    F = simplify(P, F, target)
    ijk = np.clip(((P - v['lo']) / v['h'] + .5).astype(int), 0, np.array(v['d'].shape[::-1]) - 1)
    col = np.tile(np.array(white, 'f4'), (len(P), 1))
    if v['amt'] is not None:
        a = v['amt'][ijk[:, 2], ijk[:, 1], ijk[:, 0]].astype('f4') / 255
        c = v['lut'][v['hue'][ijk[:, 2], ijk[:, 1], ijk[:, 0]]]
        col = col + (c - col) * a[:, None]
    q = np.clip(((P - v['lo']) / v['sh'] + .5).astype(int), 0, np.array(v['tau'].shape[::-1]) - 1)
    sun = np.exp(-.12 * v['tau'][q[:, 2], q[:, 1], q[:, 0]])
    emit(name, cls, P, F, N, col, np.c_[sun, np.clip(.55 + P[:, 1] * 1.2, .35, 1)])
for v in volumes():
    if v['name'].startswith('falls'):
        surface('falls_core', 'falls', v, 3, 1.35, .17, 65000, (.95, .96, .98))
        surface('falls_veil', 'spray', v, 5, 1.3, .045, 24000, (.95, .96, .98))
    elif v['name'].startswith('near'):
        surface('cloud_near', 'mist', v, 2, 1.3, .15, 100000, (.93, .9, .9))
        surface('cloud_soft', 'veil', v, 4, 1.4, .05, 26000, (.93, .9, .9))
    else:
        surface('cloud_far', 'mist', v, 3, .8, .12, 16000, (.93, .87, .85))

glb.write(OUT, extras=dict(sun=info['sun'], eye=info['eye'], cup=info['cup']))
import os
tot = sum(stats.values())
for k, v in sorted(stats.items(), key=lambda x: -x[1]): print(f'{k:14s} {v:9d}')
print('total triangles', tot, ' size %.2f MB' % (os.path.getsize(OUT) / 1e6))
json.dump(dict(stats=stats, total=tot, bytes=os.path.getsize(OUT)), open(W + '/stats.json', 'w'))
