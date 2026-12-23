"""紡ぎ彫り法の場面を GLB へ。
  python3 export.py prep   … 削減版の形を作り、焼き込み用の点を書き出す
  python3 export.py bake   … 元のレイトレーサー（焼き込み版）で放射照度と厚みを測り、反射用の環境を描く
  python3 export.py write  … model.glb（削減版）と model_full_*.glb（原寸版）を書き出す
元の build.sh を先に実行して opus56-methodtest/free/cache/ を作っておくこと。"""
import os, sys, json, pickle, subprocess, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); VIEW = os.path.dirname(HERE); SRC = os.path.abspath(os.path.join(VIEW, '../../opus56-methodtest/free')); WORK = os.path.join(VIEW, 'work'); DIST = os.environ.get('DIST', VIEW)
sys.path.insert(0, os.path.join(SRC, 'forge')); os.makedirs(WORK, exist_ok=True)
import meshoptimizer as mo
from scipy.spatial import cKDTree
from scene import *
from glb import GLB
BAKER = os.path.join(HERE, 'baker/target/release/tsumugi')

# ---------- 材質 ----------
def matdefs():
    sc = scene('wide'); out = {}
    for k, v in sc['materials'].items():
        d = dict(v); d.setdefault('kind', 'solid'); d.setdefault('col', [.8, .8, .8]); d.setdefault('rough', .5); out[k] = d
    return sc, out
def gltf_mat(m):
    k = m.get('kind', 'solid'); g = dict(pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=1 if k == 'metal' else 0, roughnessFactor=float(min(max(m.get('rough', .5), 0), 1))), extras=dict(tsumugi=m), doubleSided=True)
    if k == 'glass':
        sa = m.get('sig_a', [0, 0, 0]); tc = [float(np.exp(-s * .06)) for s in sa]; fr = m.get('frost', 0); g['pbrMetallicRoughness']['baseColorFactor'] = [*tc, 1]
        g['extensions'] = dict(KHR_materials_transmission=dict(transmissionFactor=float(max(0, 1 - fr * 1.5 - min(m.get('sig_s', 0) / 50, .6)))), KHR_materials_ior=dict(ior=m.get('ior', 1.31)))
    return g

# ---------- メッシュの道具 ----------
def weld(P, I, attrs, tol=1e-6):
    key = np.round(np.concatenate([P / tol] + [a * 2000 for a in attrs], 1)).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    I = inv.ravel()[I]; ok = (I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 2] != I[:, 0]); return P[first], I[ok], [a[first] for a in attrs]
def compact(P, I, attrs):
    u, inv = np.unique(I, return_inverse=True); return P[u], inv.reshape(-1, 3).astype(np.uint32), [a[u] for a in attrs]
import ctypes as _ct
from meshoptimizer._loader import lib as _lib
_U, _F, _sz = _ct.POINTER(_ct.c_uint), _ct.POINTER(_ct.c_float), _ct.c_size_t
_lib.meshopt_simplifyWithAttributes.argtypes = [_U, _U, _sz, _F, _sz, _sz, _F, _sz, _F, _sz, _ct.POINTER(_ct.c_ubyte), _sz, _ct.c_float, _ct.c_uint, _F]; _lib.meshopt_simplifyWithAttributes.restype = _sz
_lib.meshopt_simplifySloppy.argtypes = [_U, _U, _sz, _F, _sz, _sz, _sz, _ct.c_float, _F]; _lib.meshopt_simplifySloppy.restype = _sz
def simplify(P, I, col, target, lock=None):
    """三角形数 target 以下へ。色の境目を保つ重み付き。届かなければ sloppy へ。"""
    I = I.astype(np.uint32).ravel(); P32 = np.ascontiguousarray(P, np.float32)
    if len(I) // 3 <= target: return I.reshape(-1, 3)
    A = np.ascontiguousarray(col, np.float32); dst = np.zeros(len(I), np.uint32)
    n = mo.simplify_with_attributes(dst, I, P32, A, np.full(A.shape[1], .25, np.float32), target_index_count=int(target) * 3, target_error=1.0, vertex_lock=lock)
    out = dst[:n].copy()
    if n // 3 > target * 1.5 and lock is None:
        d2 = np.zeros(n, np.uint32); n2 = mo.simplify_sloppy(d2, out, P32, target_index_count=int(target) * 3, target_error=1.0); out = d2[:n2].copy()
    return out.reshape(-1, 3)
def vnormals(P, I): return normals(P, I)

# ---------- 部品 ----------
BUDGET = {  # 削減版の三角形予算（実体ごと、複数配置は1配置あたり）
 'body_d': 290000, 'floor': 56000, 'water': 4000, 'dr_satin': 52000, 'dr_bodice': 52000, 'hall_shell': 26000, 'hall_end': 6000, 'hall_bricks': 24000, 'hall_arcade': 14000, 'hall_pillar': 36000,
 'unicorn': 68000, 'base': 24000, 'swan': 26000, 'plinth': 5000, 'chand': 20000, 'eye_sclera': 9000, 'eye_cornea': 5000, 'eye_iris': 24000, 'eye_pupil': 384, 'tears': 1500, 'drops': 9000, 'uni_eye': 1,
 'gr0': 56, 'gr1': 56, 'gr2': 56, 'gr3': 56, 'gr4': 56, 'voids': 8, 'veil': 60, 'crystal': 44, 'flame': 40}
FLOWER_TRIS = 180
MARGIN = dict(body_d=4e-4, floor=2.5e-3, hall_shell=6e-3, hall_end=6e-3, unicorn=1.2e-3, dr_satin=8e-4, dr_bodice=6e-4)

def mat34s(o):
    if not o.get('insts'): return None
    q = np.fromfile(o['insts'], np.float32).reshape(-1, 15); return q[:, :12].reshape(-1, 3, 4).astype(np.float64), q[:, 12:].astype(np.float64)
def xf(M, P): return P @ M[:, :3].T + M[:, 3]

def mesh_part(o, m, full):
    n = os.path.basename(o['file'])[:-4]; d = load(n)
    P = d['P'].astype(np.float64); I = d['I'].astype(np.int64); N = d['N'].astype(np.float64)
    if n in ('dr_satin', 'dr_bodice') and ((N * (P - [P[:, 0].mean(), 0, P[:, 2].mean()]))[:, [0, 2]].sum(1) > 0).mean() < .5: N = -N; I = I[:, ::-1]   # 法線を外向きに
    col = np.array([1.0, 1, 1] if m.get('emit') else m['col'], np.float64) * (d['C'] if 'C' in d else np.ones((len(P), 3)))
    aux = d['A'].astype(np.float64) if 'A' in d else None; tg = d['T'].astype(np.float64) if 'T' in d else None
    if not full:
        target = BUDGET.get(n, FLOWER_TRIS if n.startswith('fl') else 4000)
        aux_ = aux if aux is not None else np.zeros((len(P), 4)); extra = [N, col, aux_] + ([tg] if tg is not None else [])
        if len(I) > target:
            if n not in ('dr_satin', 'dr_bodice') and len(P) < 2_000_000: P, I, extra = weld(P, I, extra) if n in ('hall_bricks', 'hall_arcade', 'hall_pillar', 'chand') else (P, I, extra)
            N, col, aux_ = extra[:3]
            attrs = np.concatenate([col, N * .35, aux_[:, :1] * .5], 1)
            if n == 'body_d':   # 顔・手は細かく、他は粗く
                head = np.load(os.path.join(CACHE, 'head.npz')); E = head['E']; B = np.load(os.path.join(CACHE, 'posed.npz'))
                c = P[I].mean(1); face = (c[:, 1] > E[1] - .12) & (c[:, 2] > E[2] - .07)
                hands = np.zeros(len(I), bool)
                for k in ('J_wrist_L', 'J_wrist_R'): hands |= np.linalg.norm(c - B[k], axis=1) < .17
                face &= ~hands; rest = ~(face | hands); parts = []; lock = np.zeros(len(P), np.uint8)
                use = np.zeros((3, len(P)), bool)
                for i, s in enumerate((face, hands, rest)): use[i, I[s].ravel()] = True
                lock[use.sum(0) > 1] = 1
                for s, t in ((face, target * .66), (hands, target * .22), (rest, target * .12)):
                    parts.append(simplify(P, I[s], attrs, int(t), lock=lock))
                I = np.concatenate(parts)
            else:
                I = simplify(P, I, attrs, target)
            ex = [N, col, aux_] + ([extra[3]] if tg is not None else [])
            P, I, ex = compact(P, I, ex); N, col = ex[0], ex[1]; aux = ex[2] if aux is not None else None; tg = ex[3] if tg is not None else None
    return dict(P=P, I=I.astype(np.uint32), N=N, C=col, A=aux, T=tg)

def resample(S, k):
    """(n,4+3) の点列を弧長で k 点へ"""
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(S[:, :3], axis=0), axis=1))])
    if d[-1] <= 0: return np.repeat(S[:1], k, 0)
    u = np.linspace(0, d[-1], k); return np.stack([np.interp(u, d, S[:, j]) for j in range(S.shape[1])], 1)

# 削減版の糸：(残す割合, 半径の倍率, 点の間隔m, 最小点数, 最大点数)
STRANDS = dict(hair=(.14, 6.0, .040, 7, 13), vellus=(.14, 1.2, 1, 2, 2), lashes=(1, 1.45, .0017, 5, 8), brows=(.9, 2.1, .0022, 3, 5),
    dr_emb=(.8, 1.2, .0045, 2, 40), dr_semb=(.36, 1.9, .006, 2, 20), dr_semf=(.18, 4.0, .006, 2, 3), dr_trim=(.75, 1.3, .004, 2, 260), dr_belt=(.45, 2.0, .004, 2, 320), dr_cuff=(.30, 2.4, .003, 2, 500),
    tiara_wire=(1, 1, .003, 2, 80), jw_chain=(1, 1, .003, 2, 120), chain=(1, 1, .02, 2, 30))
def curve_part(o, m, full):
    n = os.path.basename(o['file'])[:-4]; d = load(n); CP = d['CP'].astype(np.float64); off = d['off'].ravel().astype(np.int64)
    h = np.fromfile(o['file'], np.uint32, 6); cc = None
    if h[5]:
        cc = np.fromfile(o['file'], np.float32)[-len(CP) * 3:].reshape(-1, 3).astype(np.float64)
    base = np.array(m['col'], np.float64)
    col = base * (cc if cc is not None else np.ones((len(CP), 3)))
    if full: return dict(CP=CP, off=off, col=col)
    frac, rm, step, kmin, kmax = STRANDS.get(n, (1, 1, .005, 2, 40))
    rg = np.random.default_rng(5); ns = len(off) - 1; keep = np.sort(rg.permutation(ns)[:max(1, int(round(ns * frac)))])
    NB = 2040 if n == 'hair' else 0   # 末尾の 2040 本は三つ編み：多めに残して細かく折る
    if NB: keep = np.concatenate([keep[keep < ns - NB], ns - NB + np.sort(rg.permutation(NB)[:620])])
    A = np.concatenate([CP, col], 1); out = []; lens = []
    for i in keep:
        S = A[off[i]:off[i + 1]]; L = np.linalg.norm(np.diff(S[:, :3], axis=0), axis=1).sum(); br = NB and i >= ns - NB
        k = int(np.clip(math.ceil(L / (.007 if br else step)) + 1, kmin, 55 if br else kmax))
        if n == 'hair':   # 細かな縮れは間引くと折れ線になるので、先に均す
            from scipy.ndimage import gaussian_filter1d
            sg = 1.0 if br else 4.0; a0, a1 = S[0].copy(), S[-1].copy(); S = S.copy(); S[:, :3] = gaussian_filter1d(S[:, :3], sg, axis=0, mode='nearest'); S[0] = a0
        R = resample(S, k); R[:, 3] *= rm * (1.7 if br else 1)
        if n == 'vellus' or (k == 2 and len(S) > 2): R = np.stack([S[0], S[-1]]); R = R.copy(); R[:, 3] = S[:, 3].max() * rm * .85
        out.append(R); lens.append(len(R))
    A = np.concatenate(out); return dict(CP=A[:, :4], off=np.concatenate([[0], np.cumsum(lens)]), col=A[:, 4:7])

def sheet_parts(mats):
    """削減版の薄布：糸の網の代わりに、同じ布の格子を半透明の面にする"""
    f = dress.bodyfield(); th, v, surf = dress.bodice(f); out = []
    def grid(name, fn, nu, nv, col, alpha):
        a, b = np.meshgrid(np.arange(nu) / nu, np.linspace(0, .992, nv), indexing='ij'); P = fn(a, b).reshape(-1, 3); I = cloth.gridtris(nu, nv).astype(np.uint32)
        N = normals(P, I).astype(np.float64); out.append(dict(name=name, mat='veil_' + name, kind=1, part=dict(P=P, I=I, N=N, C=np.tile(col, (len(P), 1)), A=None, T=None), alpha=alpha))
    d = np.load(os.path.join(CACHE, 'sk_tulle1.npz')); S = dress.Sheet(dress.rest(dress.tuck(np.asarray(d['X'], float), surf), int(d['nu']), int(d['nv']), .0060), int(d['nu']), int(d['nv']), sm=1)
    col = np.array(mats['tulle']['col'])
    grid('dr_net1', lambda a, b: S(a, b, .0002), 200, 60, col, .15)
    grid('dr_net2', lambda a, b: S(a + .0004, b, .0015 + .012 * ss(0, .35, b) * (1 - .6 * ss(.85, 1, b)) * (1 + .7 * np.sin(a * 2 * np.pi * 26 + 3 * b))), 260, 60, col, .12)
    for sd in 'LR':
        d = np.load(os.path.join(CACHE, f'sk_sleeve{sd}.npz')); S2 = dress.Sheet(d['X'], int(d['nu']), int(d['nv']), sm=1)
        grid('dr_sleeve' + sd, lambda a, b, S2=S2: S2(a, b, 0), 160, 60, np.array(mats['organza']['col']), .34)
    return out

def gather(full):
    sc, mats = matdefs(); parts = []
    for o in sc['objects']:
        f = o['file']; o = dict(o, file=f if f.endswith('.tsg') else path(f)); n = os.path.basename(o['file'])[:-4]; m = mats[o['mat']]
        if n == 'gobo': continue   # カメラに写らない光の型抜き。影は焼き込みに入る
        kind = int(np.fromfile(o['file'], np.uint32, 2)[1]); inst = mat34s(o); mat = o['mat']
        if not full and n in ('dr_net1', 'dr_net2', 'dr_sleeveL', 'dr_sleeveR'): continue
        if kind != 0 and inst:   # 糸と粒の配置変換（シャンデリアの飾り・鎖）
            M, t = inst[0][0], inst[1][0]; inst = None; o['xf'] = (M, t)
        if kind == 0:
            part = mesh_part(o, m, full)
            if inst and len(inst[0]) <= 6 and n != 'veil':   # 少数の配置は世界座標へ展開（配置ごとに光が違う）
                Ms, tints = inst
                for k, (M, t) in enumerate(zip(Ms, tints)):
                    s = np.linalg.norm(M[:, 0]); Nw = part['N'] @ (M[:, :3] / s).T
                    q = dict(part, P=xf(M, part['P']), N=Nw, C=part['C'] * t)
                    if np.linalg.det(M[:, :3]) < 0: q['I'] = q['I'][:, ::-1]
                    parts.append(dict(name=f'{n}_{k}', src=n, mat=mat, kind=0, part=q))
            elif inst:
                parts.append(dict(name=n, src=n, mat=mat, kind=0, part=part, inst=inst))
            else: parts.append(dict(name=n, src=n, mat=mat, kind=0, part=part))
        elif kind == 1:
            c = curve_part(o, m, full)
            if 'xf' in o: c['CP'] = c['CP'].copy(); c['CP'][:, :3] = xf(o['xf'][0], c['CP'][:, :3])
            parts.append(dict(name=n, src=n, mat=mat, kind=2, curve=c))
        else:
            d = load(n); CP = d['CP'].astype(np.float64); h = np.fromfile(o['file'], np.uint32, 6)
            cc = np.fromfile(o['file'], np.float32)[-len(CP) * 3:].reshape(-1, 3) if h[5] else np.ones((len(CP), 3))
            col = np.array(m['col']) * cc
            if 'xf' in o: CP = CP.copy(); CP[:, :3] = xf(o['xf'][0], CP[:, :3])
            parts.append(dict(name=n, src=n, mat=mat, kind=3, sph=dict(P=CP[:, :3], r=CP[:, 3], C=col)))
    if not full: parts += sheet_parts(mats)
    seen = {}   # 左右の目・二羽の白鳥などは同じ名になるので番号で区別する
    for p in parts:
        k = seen.get(p['name'], 0); seen[p['name']] = k + 1
        if k: p['name'] += f'.{k}'
    return parts, mats

# ---------- 糸の法線（刺繍は下地の布の向きを使う） ----------
def ribbon_data(c):
    CP, off = c['CP'], c['off']; n = len(CP); first = np.zeros(n, bool); last = np.zeros(n, bool); first[off[:-1]] = True; last[off[1:] - 1] = True
    nxt = np.where(last, np.arange(n), np.arange(n) + 1); prv = np.where(first, np.arange(n), np.arange(n) - 1); T = norm(CP[nxt, :3] - CP[prv, :3])
    return T, np.nonzero(~last)[0]
ON_CLOTH = ('dr_emb', 'dr_semb', 'dr_semf', 'dr_trim', 'dr_belt', 'dr_cuff')
def cloth_normals(parts):
    P, N = [], []
    for p in parts:
        if p['name'] in ('dr_satin', 'dr_bodice'): q = p['part']; P.append(q['P']); N.append(q['N'])
    P = np.concatenate(P); N = np.concatenate(N); N = N * np.where((N[:, [0, 2]] * (P[:, [0, 2]] - [P[:, 0].mean(), P[:, 2].mean()])).sum(1) < 0, -1, 1)[:, None]
    return cKDTree(P), N

# ---------- prep ----------
def prep():
    parts, mats = gather(False); tree, CN = cloth_normals(parts); pts = []; off = 0; counts = {}
    for p in parts:
        k = p['kind']
        if k in (0, 1):
            q = p['part']; counts[p['name']] = len(q['I']) * (len(p['inst'][0]) if p.get('inst') else 1)
            if p.get('inst'):
                Ms = p['inst'][0]; c = q['P'].mean(0); X = np.stack([xf(M, c[None])[0] for M in Ms]); Nx = np.tile([0, 1.0, 0], (len(Ms), 1)); leafy = p['name'][:2] in ('fl', 'gr'); B = np.concatenate([X + Nx * (.012 if leafy else 0), Nx, np.full((len(X), 1), .006 if leafy else .002), np.full((len(X), 1), 2)], 1)
            else:
                B = np.concatenate([q['P'], q['N'], np.full((len(q['P']), 1), MARGIN.get(p['name'], 1e-3 if k == 0 else 0)), np.full((len(q['P']), 1), k)], 1)
                if p['mat'].startswith('eye_') or p['mat'] in ('tears',): B[:, 6] = 0
                if p['mat'] in ('leaf', 'petal'): B[:, 7] = 3; B[:, 6] = 0
        elif k == 2:
            c = p['curve']; T, seg = ribbon_data(c); counts[p['name']] = len(seg) * 2; X = c['CP'][:, :3]
            if p['name'] in ON_CLOTH:
                _, j = tree.query(X); B = np.concatenate([X + CN[j] * 1.5e-3, CN[j], np.zeros((len(X), 1)), np.zeros((len(X), 1))], 1); B[:, 6] = 0
            else: B = np.concatenate([X, np.tile([0, 1.0, 0], (len(X), 1)), c['CP'][:, 3:4] / STRANDS.get(p['name'], (1, 1))[1], np.full((len(X), 1), 2)], 1)
        else:
            s = p['sph']; X = s['P']; counts[p['name']] = len(X) * (80 if np.median(s['r']) > .003 else 20); B = np.concatenate([X, np.tile([0, 1.0, 0], (len(X), 1)), s['r'][:, None], np.full((len(X), 1), 2)], 1)
        if k == 3 and p['name'].startswith('dr_'):   # 布の上の真珠は、布の外向きに少し浮かせて測る
            _, j = tree.query(X); B = np.concatenate([X + CN[j] * (s['r'][:, None] + 8e-4), CN[j], np.zeros((len(X), 2))], 1)
        p['bake'] = (off, len(B)); off += len(B); pts.append(B.astype(np.float32))
    np.concatenate(pts).tofile(os.path.join(WORK, 'points.f32'))
    pickle.dump(parts, open(os.path.join(WORK, 'reduced.pkl'), 'wb'), protocol=4)
    for k, v in sorted(counts.items(), key=lambda x: -x[1])[:40]: print(f'{k:16s} {v:9d}')
    print('TOTAL tris', sum(counts.values()), 'bake points', off)

# ---------- bake ----------
def run_baker(job, name):
    js = os.path.join(WORK, name + '.json'); json.dump(job, open(js, 'w'), default=lambda x: np.asarray(x).tolist()); subprocess.run([BAKER, js], check=True)
def job(**kw):
    sc = scene('wide')
    for o in sc['objects']:
        if not o['file'].endswith('.tsg'): o['file'] = path(o['file'])
    sc.update(kw); return sc
def bake(spp):
    run_baker(job(w=1, h=1, spp=spp, bake=os.path.join(WORK, 'points.f32'), out=os.path.join(WORK, 'irr.f32')), 'bake')
# 反射用の環境（立方体の6面）：three.js の CubeCamera と同じ並び
ENVPOS = [0.0, 1.35, 0.75]
FACES = [((1, 0, 0), (0, 1, 0)), ((-1, 0, 0), (0, 1, 0)), ((0, 1, 0), (0, 0, -1)), ((0, -1, 0), (0, 0, 1)), ((0, 0, 1), (0, 1, 0)), ((0, 0, -1), (0, 1, 0))]
def envmap(n=192, spp=48):
    out = []
    for k, (f, u) in enumerate(FACES):
        out_f = os.path.join(WORK, f'env{k}.raw'); run_baker(job(w=n, h=n, spp=spp, out=out_f, cam=cam(ENVPOS, np.add(ENVPOS, f), 90, up=u)), f'env{k}')
        b = np.fromfile(out_f, np.float32); im = b[4:].reshape(n, n, 12)[..., :3]; out.append(np.minimum(im, 60))
    np.stack(out).astype(np.float32).tofile(os.path.join(WORK, 'env.f32'))

# ---------- write ----------
EMAX = 16.0; TMAX = 1.0
def enc_irr(E):
    E = np.asarray(E, np.float64); out = np.zeros((len(E), 4), np.uint16); out[:, :3] = np.round(np.sqrt(np.clip(E[:, :3] / EMAX, 0, 1)) * 65535); out[:, 3] = np.round(np.clip(E[:, 3] / TMAX, 0, 1) * 65535); return out
def u16c(C): return np.round(np.clip(np.concatenate([C, np.ones((len(C), 1))], 1), 0, 1) * 65535).astype(np.uint16)
def i8n(N, w=0): return np.round(np.clip(np.concatenate([N, np.full((len(N), 1), w)], 1), -1, 1) * 127).astype(np.int8)
def quant(P):
    lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; s = max(float((hi - lo).max()) / 2, 1e-6) / 32767
    q = np.zeros((len(P), 3), np.int16); q[:] = np.round((P - c) / s); return q, dict(translation=c.tolist(), scale=[s] * 3)
def reorder(I, nv, arrays):
    I = np.ascontiguousarray(I.ravel(), np.uint32); J = np.zeros_like(I); mo.optimize_vertex_cache(J, I, len(I), nv)
    remap = np.zeros(nv, np.uint32); nu = mo.optimize_vertex_fetch_remap(remap, J, len(J), nv); J = remap[J]; used = remap != 0xffffffff
    inv = np.zeros(nu, np.int64); inv[remap[used]] = np.nonzero(used)[0]; return J, [a[inv] for a in arrays]
def quat_of(M):
    from scipy.spatial.transform import Rotation
    s = np.linalg.norm(M[:, :3], axis=0); R = M[:, :3] / s
    if np.linalg.det(R) < 0: s[0] = -s[0]; R[:, 0] = -R[:, 0]
    return M[:, 3], Rotation.from_matrix(R).as_quat(), s
def icosphere(sub):
    t = (1 + 5 ** .5) / 2; V = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    V = [np.array(v) / np.linalg.norm(v) for v in V]
    for _ in range(sub):
        mid = {}; G = []
        def md(a, b):
            k = (min(a, b), max(a, b))
            if k not in mid: v = V[a] + V[b]; mid[k] = len(V); V.append(v / np.linalg.norm(v))
            return mid[k]
        for a, b, c in F: x, y, z = md(a, b), md(b, c), md(c, a); G += [(a, x, z), (b, y, x), (c, z, y), (x, y, z)]
        F = G
    return np.array(V, np.float32), np.array(F, np.uint32)

def octahedron():
    V = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], np.float32) * 1.12
    F = np.array([(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)], np.uint32); return V, F
def add_part(g, p, mats, E, full):
    name, mn, k = p['name'], p['mat'], p['kind']
    if mn.startswith('veil_'):
        base = mats['organza' if 'sleeve' in mn else 'tulle']; md = dict(base, kind='sheer', alpha=p['alpha']); gm = gltf_mat(md); gm['alphaMode'] = 'BLEND'; gm['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, p['alpha']]
    else:
        md = mats[mn]; gm = gltf_mat(md)
        if md.get('emit'): gm['extensions'] = dict(gm.get('extensions', {}), KHR_materials_unlit={})
    mi = g.material(mn, gm)
    if k in (0, 1):
        q = p['part']; P, I, N, C = q['P'], q['I'], q['N'], q['C']
        if mn == 'dawn': s = float(C.max()); C = C / s; g.j['materials'][mi]['extras']['tsumugi']['emit_scale'] = s
        inst = p.get('inst')
        arrays = [P, N, C] + ([q['A']] if q['A'] is not None else []) + ([q['T']] if q['T'] is not None else []) + ([] if inst else [E])
        J, arrays = reorder(I, len(P), arrays); it = iter(arrays); P, N, C = next(it), next(it), next(it)
        A = next(it) if q['A'] is not None else None; T = next(it) if q['T'] is not None else None; Ev = None if inst else next(it)
        att = dict(NORMAL=g.attr(i8n(N)[:, :3], True), COLOR_0=g.attr(u16c(C), True))
        if inst:
            att['POSITION'] = g.attr(P.astype(np.float32), minmax=True)
        else:
            Q, node = quant(P); att['POSITION'] = g.attr(Q, minmax=True); att['_IRR'] = g.attr(enc_irr(Ev), True)
        if A is not None: att['_AUX'] = g.attr(np.round(np.clip(A, -1, 1) * 127).astype(np.int8), True)
        if T is not None: att['TANGENT'] = g.attr(i8n(norm(T), 1), True)
        if inst:
            Ms, tints = inst; tr, rq, sc_ = zip(*[quat_of(M) for M in Ms])
            ia = dict(TRANSLATION=g.attr(np.array(tr, np.float32), target=None), ROTATION=g.attr(np.array(rq, np.float32), target=None), SCALE=g.attr(np.array(sc_, np.float32), target=None), _COLOR_0=g.attr(np.clip(tints, 0, 4).astype(np.float32), target=None), _IIRR=g.attr(E.astype(np.float32), target=None))
            g.mesh(name, att, g.index(J, len(P)), mi, inst=ia)
        else: g.mesh(name, att, g.index(J, len(P)), mi, node=node)
    elif k == 2:
        c = p['curve']; CP, off, col = c['CP'], c['off'], c['col']; T, seg = ribbon_data(c); X = CP[:, :3]; r = CP[:, 3]
        if not full:
            head = np.load(os.path.join(CACHE, 'head.npz'))['E'] + [0, 0, -.08]; out = X - head
            if name.startswith('dr_'): out = X - np.array([X[:, 0].mean(), 0, X[:, 2].mean()]); out[:, 1] = 0
            side = np.cross(T, out); bad = np.linalg.norm(side, axis=1) < 1e-9; side[bad] = np.cross(T[bad], [0, 0, 1]); side = norm(side)
            ov = (side * r[:, None]).astype(np.float32); V = np.stack([X - side * r[:, None], X + side * r[:, None]], 1).reshape(-1, 3)
            HO = np.stack([-ov, ov], 1).reshape(-1, 3); HT = np.stack([np.c_[T, -r], np.c_[T, r]], 1).reshape(-1, 4).astype(np.float32)
            a = seg * 2; I = np.stack([a, a + 1, a + 3, a, a + 3, a + 2], 1).astype(np.uint32).reshape(-1, 3)
            Cv = np.repeat(col, 2, 0); Ev = np.repeat(E, 2, 0)
            Q, node = quant(V); sc_ = node['scale'][0]
            att = dict(POSITION=g.attr(Q, minmax=True), COLOR_0=g.attr(u16c(Cv), True), _IRR=g.attr(enc_irr(Ev), True), _HO=g.attr(HO.astype(np.float32)), _HT=g.attr(HT))
            g.mesh(name, att, g.index(I, len(V)), mi, node=node, extras=dict(ribbon=1, onCloth=int(name in ON_CLOTH)))
        else:
            Q, node = quant(X)
            I = np.stack([seg, seg + 1], 1).astype(np.uint32)
            att = dict(POSITION=g.attr(Q, minmax=True), COLOR_0=g.attr(u16c(col), True), _IRR=g.attr(enc_irr(E), True), _RADIUS=g.attr(r.astype(np.float32)))
            g.mesh(name, att, g.line_index(I, len(X)), mi, node=node, mode=1, extras=dict(strands=int(len(off) - 1), onCloth=int(name in ON_CLOTH)))
    else:
        s = p['sph']; big = np.median(s['r']) > .003; V, F = icosphere(2 if len(s['r']) == 1 else 1 if (big or full) else 0)
        if not full and name == 'dr_semf_k': V, F = octahedron()          # 裾の極小の真珠と
        if not full and name == 'chand_beads': V, F = icosphere(0)       # 遠い飾り玉は粗く（全体を200万以下に）
        att = dict(POSITION=g.attr(V, minmax=True), NORMAL=g.attr(i8n(V / np.linalg.norm(V, axis=1, keepdims=True))[:, :3], True))
        ia = dict(TRANSLATION=g.attr(s['P'].astype(np.float32), target=None), SCALE=g.attr(np.repeat(s['r'][:, None], 3, 1).astype(np.float32), target=None), _COLOR_0=g.attr(s['C'].astype(np.float32), target=None), _IIRR=g.attr(E.astype(np.float32), target=None))
        g.mesh(name, att, g.index(F, len(V)), mi, inst=ia)

def views():
    return {k: dict(pos=v['pos'], look=v['look'], fov=v['fov'], focus=v['focus']) for k, v in CAMS.items() if k in ('wide', 'bust', 'face', 'eye', 'touch', 'lhand', 'bloom', 'dress', 'emb', 'stitch')}
def extras():
    L = lights()
    return dict(views=views(), lights=L, env=ENV, envPos=ENVPOS, grade=GRADE, emax=EMAX, tmax=TMAX)

def write():
    parts = pickle.load(open(os.path.join(WORK, 'reduced.pkl'), 'rb')); irr = np.fromfile(os.path.join(WORK, 'irr.f32'), np.float32).reshape(-1, 4)
    _, mats = matdefs()
    # 肌と雪は、隣り合う頂点で放射照度を均して粒を取る（肌は赤ほど広く＝皮下散乱の代わり）
    for p in parts:
        o, n = p['bake']; E = irr[o:o + n]; k = p['kind']
        if k in (0, 1) and not p.get('inst'):
            q = p['part']; I = q['I']; kind = mats.get(p['mat'], {}).get('kind'); it = 6 if kind == 'skin' else 3 if k == 0 else 1
            src = np.concatenate([I[:, 0], I[:, 1], I[:, 2], I[:, 1], I[:, 2], I[:, 0]]); dst = np.concatenate([I[:, 1], I[:, 2], I[:, 0], I[:, 0], I[:, 1], I[:, 2]]); deg = np.bincount(dst, minlength=n) + 1
            for t in range(it):
                S = np.stack([(np.bincount(dst, E[src, j], n) + E[:, j]) / deg for j in range(3)], 1)
                w = np.array([1, .75, .55]) if kind == 'skin' else 1
                E[:, :3] = E[:, :3] * (1 - w) + S * w
        elif k == 2:
            off = p['curve']['off']
            if p['name'] == 'hair':   # 髪の光は近くの毛で均す（一本ごとの粒はざらつきになる）
                X = p['curve']['CP'][:, :3]; _, J = cKDTree(X).query(X, 24, workers=-1); E[:, :3] = E[J, :3].mean(1)
            for t in range(2):
                first = np.zeros(n, bool); last = np.zeros(n, bool); first[off[:-1]] = True; last[off[1:] - 1] = True; a = np.arange(n)
                E[:] = (E * 2 + E[np.where(first, a, a - 1)] + E[np.where(last, a, a + 1)]) / 4
    # 髪の下の頭皮：削減版は本数が少なく透けるので、毛根の周りは髪の色と光に寄せる
    hp = next(p for p in parts if p['name'] == 'hair'); o, n = hp['bake']; roots = hp['curve']['off'][:-1]; rt = cKDTree(hp['curve']['CP'][roots, :3])
    bp = next(p for p in parts if p['name'] == 'body_d'); q = bp['part']; bo, bn = bp['bake']; d, j = rt.query(q['P']); cnt = rt.query_ball_point(q['P'], .009, return_length=True, workers=-1); w = (.8 * (1 - ss(.004, .009, d)) * ss(.35, 1.0, cnt / np.median(cnt[d < .003])))[:, None]
    q['C'] = q['C'] * (1 - w) + np.array([.70, .52, .29]) * w; irr[bo:bo + bn, :3] = irr[bo:bo + bn, :3] * (1 - w) + np.maximum(irr[bo:bo + bn, :3], irr[o:o + n, :3][roots][j] * .9 + .1) * w
    envf = np.fromfile(os.path.join(WORK, 'env.f32'), np.float32).reshape(6, -1, 3)
    # 環境（反射用）は sqrt 符号化の PNG で同梱
    from PIL import Image
    n = int(envf.shape[1] ** .5); Image.fromarray((np.sqrt(np.clip(envf.reshape(6 * n, n, 3) / EMAX, 0, 1)) * 255 + .5).astype(np.uint8)).save(os.path.join(DIST, 'env.png'))
    g = GLB()
    for p in parts: o, n = p['bake']; add_part(g, p, mats, irr[o:o + n].copy(), False)
    g.write(os.path.join(DIST, 'model.glb'), extras()); print('model.glb', os.path.getsize(os.path.join(DIST, 'model.glb')) / 1e6, 'MB')
    if "--no-full" not in sys.argv: write_full(parts, irr, mats)

def write_full(red, irr, mats):
    """原寸版：放射照度は削減版の点から最近傍で移す"""
    by = {}
    for p in red:
        if p['kind'] == 0: by[p['name']] = p
        elif p['kind'] in (2, 3): by[p['name']] = p
    full, _ = gather(True); sheer = {p['name']: p for p in red if p['kind'] == 1}
    groups = []; cur = GLB(); files = []; size = 0
    def flush():
        nonlocal cur, size
        if not cur.j['nodes']: return
        f = f'model_full_{len(files) + 1}.glb'; cur.write(os.path.join(DIST, f), extras()); files.append(f); print(f, os.path.getsize(os.path.join(DIST, f)) / 1e6, 'MB', flush=True); cur = GLB(); size = 0
    for p in full:
        name = p['name']; r = by.get(name)
        if p['kind'] == 0:
            o, n = r['bake']; E = irr[o:o + n]
            if not p.get('inst'):
                _, j = cKDTree(np.c_[r['part']['P'], r['part']['N'] * .004]).query(np.c_[p['part']['P'], p['part']['N'] * .004], workers=-1); E = E[j]
        elif name in ('dr_net1', 'dr_net2', 'dr_sleeveL', 'dr_sleeveR'):
            r = sheer[name]; o, n = r['bake']; _, j = cKDTree(r['part']['P']).query(p['curve']['CP'][:, :3], workers=-1); E = irr[o:o + n][j]
        elif p['kind'] == 2:
            o, n = r['bake']; _, j = cKDTree(r['curve']['CP'][:, :3]).query(p['curve']['CP'][:, :3], workers=-1); E = irr[o:o + n][j]
        else: o, n = r['bake']; E = irr[o:o + n]
        # 大きすぎる部品は分割して 1 ファイル 80MB 前後に保つ
        for q, Eq in split(p, np.asarray(E)):
            add_part(cur, q, mats, Eq.copy(), True)
            if len(cur.bin) > 60e6: flush()
    flush()
    json.dump(dict(full=files), open(os.path.join(DIST, 'manifest.json'), 'w'))

def split(p, E, maxv=2_000_000):
    if p['kind'] == 0 and not p.get('inst') and len(p['part']['P']) > maxv:
        q = p['part']; I = q['I']; nk = math.ceil(len(q['P']) / maxv); step = math.ceil(len(I) / nk)
        for k in range(nk):
            J = I[k * step:(k + 1) * step]; u, inv = np.unique(J, return_inverse=True)
            yield dict(p, name=f"{p['name']}_{k}", part={a: (None if v is None else (inv.reshape(-1, 3).astype(np.uint32) if a == 'I' else v[u])) for a, v in q.items()}), E[u]
    elif p['kind'] == 2 and len(p['curve']['CP']) > maxv:
        c = p['curve']; off = c['off']; nk = math.ceil(len(c['CP']) / maxv); cuts = np.searchsorted(off, np.linspace(0, len(c['CP']), nk + 1)); cuts[0] = 0; cuts[-1] = len(off) - 1
        for k in range(nk):
            a, b = off[cuts[k]], off[cuts[k + 1]]
            yield dict(p, name=f"{p['name']}_{k}", curve=dict(CP=c['CP'][a:b], off=off[cuts[k]:cuts[k + 1] + 1] - a, col=c['col'][a:b])), E[a:b]
    else: yield p, E

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'prep': prep()
    elif cmd == 'bake': bake(int(sys.argv[2]) if len(sys.argv) > 2 else 96); envmap()
    elif cmd == 'write': write()
    elif cmd == 'env': envmap()
