"""scene.bin → model.glb ＋ sky.jpg。三角形の予算配分・簡略化・間引きはすべてここ。"""
import sys, io, json, collections, numpy as np, meshoptimizer as mo
from PIL import Image
import scene_io
from glb import GLB

src, out = sys.argv[1], sys.argv[2]
S = scene_io.load(src); mats = S['mats']; eye = S['eye'].mean(0).astype(np.float32)
head = eye + np.array([0, -.02, -.03], np.float32)
FACE_R = 0.14     # この半径内の肌は一切削らない
rng = np.random.default_rng(7)
stats = collections.OrderedDict()

def count(group, before, after):
    a = stats.setdefault(group, [0, 0]); a[0] += int(before); a[1] += int(after)

def clean(P, F):
    ok = np.isfinite(P).all(1); F = F[ok[F].all(1)]
    return F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]

def compact(F, *attrs):
    u, inv = np.unique(F, return_inverse=True)
    return (inv.reshape(-1, 3).astype(np.uint32),) + tuple(a[u] for a in attrs)

def weld(P, col, F):
    key = np.concatenate([np.round(np.nan_to_num(P) * 2e5).astype(np.int64), np.round(np.nan_to_num(col) * 48).astype(np.int64)], 1)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return clean(P, first[inv][F].astype(np.uint32))

import ctypes as ct
from meshoptimizer._loader import lib
FP, UP, BP = ct.POINTER(ct.c_float), ct.POINTER(ct.c_uint), ct.POINTER(ct.c_ubyte)
_swa = lib.meshopt_simplifyWithAttributes
_swa.restype = ct.c_size_t
_swa.argtypes = [UP, UP, ct.c_size_t, FP, ct.c_size_t, ct.c_size_t, FP, ct.c_size_t, FP, ct.c_size_t, BP, ct.c_size_t, ct.c_float, ct.c_uint, FP]
_W = np.array([.25, .25, .25], np.float32)

def simplify(P, col, F, target, lock=False, sloppy=True):
    """頂点は元のまま添字だけ減らす。位置の簡略化で届かなければ形を問わない方式に落とす。"""
    target = max(int(target), 4)
    if len(F) <= target: return F
    P = np.ascontiguousarray(np.nan_to_num(P), np.float32); A = np.ascontiguousarray(np.nan_to_num(col), np.float32)
    I = np.ascontiguousarray(F.ravel(), np.uint32); D = np.zeros(len(I), np.uint32)
    p = lambda a, t: a.ctypes.data_as(t)
    n = _swa(p(D, UP), p(I, UP), len(I), p(P, FP), len(P), 12, p(A, FP), 12, p(_W, FP), 3, BP(), target * 3, 1.0, 1 if lock else 0, FP())
    R = D[:n].reshape(-1, 3).copy()
    if sloppy and not lock and len(R) > target * 1.25:
        D2 = np.zeros(len(R) * 3, np.uint32)
        n = mo.simplify_sloppy(D2, np.ascontiguousarray(R.ravel()), P, target_index_count=target * 3, target_error=1.0)
        if n >= 3: R = D2[:n].reshape(-1, 3).copy()
    return R

def vnormals(P, F):
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, F[:, k], n)
    l = np.linalg.norm(N, axis=1, keepdims=True); return np.where(l > 1e-20, N / np.maximum(l, 1e-20), np.array([0, 1, 0], np.float32))

def i8(N): return np.clip(np.round(np.nan_to_num(N) * 127), -127, 127).astype(np.int8)
def u16(c): return np.clip(np.round(np.nan_to_num(c) * 65535), 0, 65535).astype(np.uint16)

G = GLB()
DOUBLE = {'kpaint', 'paint', 'tulle', 'lace', 'petticoat', 'satin', 'sleeveSilk', 'bodiceSatin', 'petal', 'leaf', 'grass', 'hair', 'brow', 'lash', 'shopglass'}

def material(name, rough, metal, alpha, emit=None):
    blend = alpha < .97
    m = dict(pbrMetallicRoughness=dict(metallicFactor=float(round(metal, 2)), roughnessFactor=float(round(max(rough, .02), 2))))
    if name in DOUBLE: m['doubleSided'] = True
    if blend: m['alphaMode'] = 'BLEND'
    key = f"{name}_{int(rough*10)}_{int(metal)}_{int(blend)}"
    if emit is not None and emit.max() > 0:
        k = max(1.0, float(emit.max())); m['emissiveFactor'] = (emit / k).round(4).tolist(); key += '_e'
        if k > 1: m['extensions'] = dict(KHR_materials_emissive_strength=dict(emissiveStrength=round(k, 3)))
    return G.material(key, m)

def emit(name, P, N, col, F, mat, alpha=None, inst=None):
    if len(F) == 0: return
    F, P, N, col, *al = compact(F, P, N, col, *([] if alpha is None else [alpha]))
    V = len(P); I = F.ravel().copy()
    r = np.zeros_like(I); mo.optimize_vertex_cache(r, I, len(I), V); I = r
    order = np.full(V, -1, np.int64); u, first = np.unique(I, return_index=True); seq = u[np.argsort(first)]; order[seq] = np.arange(len(seq))
    I = order[I].astype(np.uint32); P = np.nan_to_num(P[seq]).astype(np.float32); N = N[seq]; col = col[seq]
    C = u16(col) if alpha is None else u16(np.concatenate([col, al[0][seq][:, None]], 1))
    attrs = dict(POSITION=G.attr(P, minmax=True), NORMAL=G.attr(i8(N), True), COLOR_0=G.attr(C, True))
    G.mesh(name, attrs, G.index(I, len(P)), mat, inst=inst)

def parts(P, N, col, F, rough, metal, alpha, emi, name, inst=None):
    """金属・発光が混ざる材質は面ごとに分ける。"""
    for is_metal in (False, True):
        sel = (metal[F[:, 0]] > .5) == is_metal
        if not sel.any(): continue
        f = F[sel]; v = f.ravel()
        al = alpha if alpha[v].min() < .97 else None
        m = material(name, float(rough[v].mean()), float(is_metal), float(alpha[v].mean()), emi[v].mean(0))
        emit(name, P, N, col, f, m, al, inst)

# ---------------- 配置(インスタンス) ----------------
I = S['inst']; byobj = collections.defaultdict(list)
for k, o in enumerate(I['obj']): byobj[int(o)].append(k)
def trs(ids):
    X = I['x'][ids].astype(np.float64); R = X[:, :3, :].transpose(0, 2, 1).copy(); T = X[:, 3, :]
    s = np.linalg.norm(R, axis=1); s = np.maximum(s, 1e-12); R /= s[:, None, :]
    neg = np.linalg.det(R) < 0; s[neg, 0] *= -1; R[neg, :, 0] *= -1
    from_m = np.empty((len(ids), 4))
    for i, m in enumerate(R):
        t = np.trace(m)
        if t > 0: r = np.sqrt(1 + t) * 2; q = [(m[2, 1]-m[1, 2])/r, (m[0, 2]-m[2, 0])/r, (m[1, 0]-m[0, 1])/r, r/4]
        elif m[0, 0] > m[1, 1] and m[0, 0] > m[2, 2]: r = np.sqrt(1+m[0, 0]-m[1, 1]-m[2, 2])*2; q = [r/4, (m[0, 1]+m[1, 0])/r, (m[0, 2]+m[2, 0])/r, (m[2, 1]-m[1, 2])/r]
        elif m[1, 1] > m[2, 2]: r = np.sqrt(1+m[1, 1]-m[0, 0]-m[2, 2])*2; q = [(m[0, 1]+m[1, 0])/r, r/4, (m[1, 2]+m[2, 1])/r, (m[0, 2]-m[2, 0])/r]
        else: r = np.sqrt(1+m[2, 2]-m[0, 0]-m[1, 1])*2; q = [(m[0, 2]+m[2, 0])/r, (m[1, 2]+m[2, 1])/r, r/4, (m[1, 0]-m[0, 1])/r]
        from_m[i] = q
    from_m /= np.linalg.norm(from_m, axis=1, keepdims=True)
    return T.astype(np.float32), from_m.astype(np.float32), s.astype(np.float32)
def instattr(ids, gray=False):
    T, Q, s = trs(ids)
    C = np.array(I['col'][ids], np.float32)
    if gray: C = np.repeat(np.clip(C.mean(1, keepdims=True), .8, 1.25), 3, 1)     # 敷石は明暗の差だけにする
    return dict(TRANSLATION=G.attr(T, target=None), ROTATION=G.attr(Q, target=None), SCALE=G.attr(s, target=None), _COLOR_0=G.attr(np.ascontiguousarray(C), target=None))

# ---------------- 三角形の予算 ----------------
# 固定物(配置しない形)は材質名ごとの合計目標、配置物は 1 個あたりの目標
STATIC = dict(joint=14000, paint=70000, pane=2784, shopglass=176, glow=2500, rock=24000, kstone=62000, kpaint=48000,
              satin=34000, tulle=24000, petticoat=22000, sleeveSilk=24000, lace=12000, bodiceSatin=10000, piping=16000,
              silver=5000, caruncle=672, leaf=10000)
PER_INST = dict(sett=(12, 6), kroof=6, bead=8, petal=110, stamen=24, crystal=12, gem=24, thread=None, kpaint=12, paint=40, leaf=None)

tot = collections.Counter()
for g in S['geos']:
    if g['obj'] < 0 and g['type'] == 0: tot[mats[g['mat']]['name']] += len(g['F'])

water_done = False
for gi, g in enumerate(S['geos']):
    name = mats[g['mat']]['name']; obj = g['obj']; ids = byobj.get(obj, []) if obj >= 0 else []
    if obj >= 0 and not ids: continue          # どこにも置かれていない部品
    if g['type'] == 0:
        P, col, F = np.array(g['P']), np.clip(np.nan_to_num(np.array(g['col'])), 0, 1), clean(g['P'], np.array(g['F']))
        N = np.array(g['N']); N = N.copy(); bad = ~np.isfinite(N).all(1); N[bad] = (0, 1, 0)
        rough, metal, alpha, emi = [np.nan_to_num(np.array(g[k])) for k in ('rough', 'metal', 'alpha', 'emit')]
        if name == 'kroof': col = np.ones_like(col)     # 屋根色は配置ごとの色がそのまま持つ
        if name == 'sett':                      # 濡れた石：艶を出し、色のばらつきを抑える
            rough = np.full(len(P), .42, np.float32); col = col * .45 + col.mean(0) * .55
        n0 = len(F)
        if name == 'puddle':
            F = simplify(P, col, F, 16000)
            F, P, N = compact(F, P, N)
            uv = np.stack([(P[:, 0] + 3.4) / 6.6, (P[:, 2] + .4) / 6.7], 1).astype(np.float32)
            png = io.BytesIO(); Image.fromarray(np.fromfile(src + '.water.rgba', np.uint8).reshape(2048, 2048, 4)).resize((1024, 1024), Image.LANCZOS).save(png, 'PNG', optimize=True)
            tex = G.image(png.getvalue(), 'image/png')
            m = G.material('puddle', dict(alphaMode='BLEND', pbrMetallicRoughness=dict(baseColorTexture=dict(index=tex), metallicFactor=0, roughnessFactor=.03)))
            G.mesh('puddle', dict(POSITION=G.attr(P, minmax=True), NORMAL=G.attr(i8(N), True), TEXCOORD_0=G.attr(uv)), G.index(F, len(P)), m)
            count('水面', n0, len(F)); continue
        if name == 'skin':
            d = np.linalg.norm(P[F].mean(1) - head, axis=1); face, body = F[d < FACE_R], F[d >= FACE_R]
            body2 = simplify(P, col, body, 30000, lock=True)
            parts(P, N, col, face, rough, metal, alpha, emi, name)
            parts(P, N, col, body2, rough, metal, alpha, emi, name)
            count('肌：顔まわり(削減なし)', len(face), len(face)); count('肌：体・手足', len(body), len(body2)); continue
        if name in ('sclera', 'cornea'):
            if name == 'cornea': alpha = np.full(len(P), .06, np.float32); col = np.full_like(col, .9); rough = np.full(len(P), .02, np.float32)
            parts(P, N, col, F, rough, metal, alpha, emi, name, instattr(ids)); count('目(削減なし)', n0 * len(ids), len(F) * len(ids)); continue
        if name in ('crystal', 'gem', 'bead'):
            alpha = np.full(len(P), dict(crystal=.45, gem=.85, bead=.3)[name], np.float32); rough = np.full(len(P), .02, np.float32)
            if name != 'gem': col = np.full((len(P), 3), .85, np.float32)
            elif col.max() > .99 or col.std() < 1e-3: col = np.tile(np.array([.22, .09, .55], np.float32), (len(P), 1))
        # 顔まわりの装身具(ティアラ・耳飾り)は削らない
        facegear = obj < 0 and name == 'silver' and len(F) and np.linalg.norm(P[F.ravel()].mean(0) - head) < FACE_R + .02
        if facegear:
            parts(P, N, col, F, rough, metal, alpha, emi, name); count('装身具：顔まわり(削減なし)', n0, len(F)); continue
        if obj < 0 and name == 'paint':          # 近景(店先・縁石)は形を崩さない方式で厚めに残す
            c = P[F].mean(1); near = ((np.abs(c[:, 0]) < 6) & (c[:, 2] > -3.5) & (c[:, 1] < 4)) | ((np.abs(c[:, 0]) < 9) & (c[:, 2] > -11) & (c[:, 1] < 1.3))
            W = weld(P, col, F[near]); a = simplify(P, col, W, 74000, sloppy=False); b = simplify(P, col, weld(P, col, F[~near]), 10000)
            F = np.concatenate([a, b])
        if obj < 0:
            # 店の中(ガラスの奥)は影の代わりに色を落としておく
            if name in ('paint', 'glow'):
                inside = (P[:, 2] < -1.8) & (P[:, 0] > 1.2) & (P[:, 0] < 5.6) & (P[:, 1] < 2.6)
                col = col.copy(); col[inside] *= np.array([.42, .30, .22], np.float32) if name == 'paint' else 1
            target = max(12, STATIC.get(name, 20000) * n0 / max(tot[name], 1))
            keep = np.zeros((0, 3), np.uint32)
            if name == 'kpaint':       # 帆船 6 隻は薄い帆が消えるので削らない(位置は kingdom.cpp の boat() と同じ)
                c = P[F].mean(1); d = np.full(len(F), 9.0)
                for bx, bz in ((27, 25), (-14, 29), (36, 33), (-33, 32), (14, 23.6), (-24, -20)):
                    d = np.minimum(d, np.hypot(c[:, 0] - (-.98 + bx * .012), c[:, 2] - (2.02 + bz * .012)))
                sel = (d < .048) & (c[:, 1] < .1); keep, F = F[sel], F[~sel]; target -= len(keep)
            if name != 'paint': F = simplify(P, col, weld(P, col, F), target, sloppy=name not in ('kpaint', 'kstone', 'silver'))
            F = np.concatenate([F, keep])
            if name == 'piping' or name == 'silver': N = vnormals(P, F)
            parts(P, N, col, F, rough, metal, alpha, emi, name)
            group = {'joint': '街角', 'paint': '街角', 'pane': '街角', 'shopglass': '街角', 'glow': '灯り', 'rock': '王国', 'kstone': '王国', 'kpaint': '王国', 'silver': '装身具', 'caruncle': '目(削減なし)', 'leaf': '花'}.get(name, 'ドレス')
            count(group, n0, len(F))
        else:
            F = weld(P, col, F)
            t = PER_INST.get(name, 60)
            if name in ('petal', 'leaf', 'stamen') and np.median(I['x'][ids][:, 3, 2]) < -1.8 and np.median(I['x'][ids][:, 3, 1]) < 2.6: col = col * np.array([.5, .4, .33], np.float32)
            if name == 'thread': t = 12 if n0 > 500 else 6
            if name == 'leaf':                      # 街路樹の葉(3000枚)と花束の葉
                t = 36 if n0 == 3000 else 44
            if name == 'sett':
                near = np.hypot(I['x'][ids][:, 3, 0], I['x'][ids][:, 3, 2] - 1.5) < 3.2
                for sel, tt, label in ((near, t[0], 'near'), (~near, t[1], 'far')):
                    sub = [k for k, s in zip(ids, sel) if s]
                    if not sub: continue
                    f = simplify(P, col, F, tt)
                    parts(P, vnormals(P, f), col, f, rough, metal, alpha, emi, name, instattr(sub, True)); count('敷石', n0 * len(sub), len(f) * len(sub))
                continue
            if name in ('petal', 'stamen') or (name == 'leaf' and n0 < 3000):
                big = np.nanmax(np.ptp(P[F.ravel()], axis=0)) > .08     # 大きな株(紫陽花)は多めに
                if big: t *= 5
            if name == 'leaf' and n0 == 3000:       # 葉は数を間引いて 1 枚を大きくする
                f = F.reshape(-1, 3)
                step = max(1, n0 // t); tri = f[(np.arange(len(f)) // 2) % step == 0]
                Q = P[tri]; c = Q.mean(1, keepdims=True); Q = (c + (Q - c) * min(2.0, step ** .5)).reshape(-1, 3).astype(np.float32)
                col = col[tri].reshape(-1, 3); rough, metal, alpha, emi = [a[tri].reshape(-1, *a.shape[1:]) for a in (rough, metal, alpha, emi)]
                P = Q; F = np.arange(len(Q), dtype=np.uint32).reshape(-1, 3); N = vnormals(P, F)
                f = F
            else:
                f = simplify(P, col, F, t); N = vnormals(P, f) if name in ('kroof', 'bead', 'crystal', 'gem') else N
            parts(P, N, col, f, rough, metal, alpha, emi, name, instattr(ids))
            count({'petal': '花', 'stamen': '花', 'leaf': '花・樹', 'kroof': '王国', 'kpaint': '王国', 'paint': '街角', 'bead': '水滴', 'crystal': '装身具', 'gem': '装身具', 'thread': '刺繍'}.get(name, name), n0 * len(ids), len(f) * len(ids))
    elif g['type'] == 1:
        # ---- 曲線(髪・まつ毛・眉・草) ----
        P4 = np.array(g['P']); Ix = np.array(g['I']).astype(np.int64); col = np.clip(np.nan_to_num(np.array(g['col'])), 0, 1)
        brk = np.concatenate([[0], np.nonzero(np.diff(Ix) != 1)[0] + 1, [len(Ix)]])
        ns = len(brk) - 1
        if name == 'hair':
            total = sum(len(x['I']) for x in S['geos'] if x['type'] == 1 and mats[x['mat']]['name'] == 'hair')
            keep_frac = min(1.0, 72000 / total); nseg = 22
        elif name == 'grass': nseg = 1; keep_frac = min(1.0, 6500 / max(ns, 1))
        else: nseg, keep_frac = 64, 1.0     # まつ毛・眉は全本数・全分割
        if name == 'hair':
            mean_len = len(Ix) / ns; keep_frac = min(1.0, keep_frac * mean_len / nseg)
        chosen = np.arange(ns) if keep_frac >= 1 else np.sort(rng.choice(ns, max(1, int(ns * keep_frac)), replace=False))
        V, Nn, C, F = [], [], [], []; base = 0
        for s in chosen:
            a, b = brk[s], brk[s + 1]; first = Ix[a]; m = b - a
            pts = P4[first:first + m + 3]
            if len(pts) < 4 or not np.isfinite(pts).all(): continue
            # 一様 3 次 B スプラインの節点位置
            knot = (pts[:-2] + 4 * pts[1:-1] + pts[2:]) / 6
            k = min(nseg, len(knot) - 1); t = np.linspace(0, len(knot) - 1, k + 1); i = np.minimum(t.astype(int), len(knot) - 2); fr = (t - i)[:, None]
            q = knot[i] * (1 - fr) + knot[i + 1] * fr
            x = q[:, :3].astype(np.float32); r = q[:, 3].astype(np.float32)
            tan = np.gradient(x, axis=0); tan /= np.maximum(np.linalg.norm(tan, axis=1, keepdims=True), 1e-9)
            c = col[a:b][np.minimum((t / max(len(knot) - 1, 1) * m).astype(int), m - 1)]
            if name in ('lash', 'brow'):
                u = np.cross(tan, [0, 0, 1]); u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); w = np.cross(tan, u)
                rr = np.maximum(r * 1.15, 2.2e-5)[:, None]
                ring = np.stack([x + rr * (np.cos(a_) * u + np.sin(a_) * w) for a_ in (0, 2.094, 4.189)], 1)
                nr = ring - x[:, None]; nr /= np.maximum(np.linalg.norm(nr, axis=2, keepdims=True), 1e-12)
                V.append(ring.reshape(-1, 3)); Nn.append(nr.reshape(-1, 3)); C.append(np.repeat(c, 3, 0))
                for j in range(k):
                    for e in range(3):
                        p0, p1 = base + j*3 + e, base + j*3 + (e+1) % 3
                        F.append((p0, p1, p1 + 3)); F.append((p0, p1 + 3, p0 + 3))
                base += 3 * (k + 1)
            else:
                out_ = x - (head if name == 'hair' else x - np.array([0, 1, 0], np.float32))
                out_ /= np.maximum(np.linalg.norm(out_, axis=1, keepdims=True), 1e-9)
                side = np.cross(tan, out_); side /= np.maximum(np.linalg.norm(side, axis=1, keepdims=True), 1e-9)
                nr = np.cross(side, tan); nr *= np.where((nr * out_).sum(1, keepdims=True) < 0, -1, 1)
                taper = np.clip(np.linspace(k, 0, k + 1) / max(k * .25, 1), .12, 1)[:, None]
                wid = (np.maximum(r * 16, 6.5e-4)[:, None] if name == 'hair' else np.maximum(r * 3, .0007)[:, None]) * taper
                V.append(np.stack([x - side * wid, x + side * wid], 1).reshape(-1, 3)); Nn.append(np.repeat(nr, 2, 0)); C.append(np.repeat(c, 2, 0))
                for j in range(k):
                    p = base + 2 * j; F.append((p, p + 1, p + 3)); F.append((p, p + 3, p + 2))
                base += 2 * (k + 1)
        if not V: continue
        V = np.concatenate(V).astype(np.float32); Nn = np.concatenate(Nn).astype(np.float32); C = np.concatenate(C).astype(np.float32); F = np.array(F, np.uint32)
        rough = dict(hair=.42, grass=.6).get(name, .55)
        emit(name, V, Nn, C, F, material(name, rough, 0, 1.0))
        count(dict(hair='髪', grass='草', lash='まつ毛・眉', brow='まつ毛・眉')[name], len(Ix), len(F))
        stats.setdefault('_strands', {}).setdefault(name, [0, 0]); stats['_strands'][name][0] += ns; stats['_strands'][name][1] += len(chosen)
    else:
        # ---- 球(真珠・小花) ----
        def ico(sub):
            t = (1 + 5 ** .5) / 2
            v = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
            f = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
            v = [np.array(p, float) / np.linalg.norm(p) for p in v]
            for _ in range(sub):
                mid = {}; nf = []
                def m(a, b):
                    k = (min(a, b), max(a, b))
                    if k not in mid: p = v[a] + v[b]; v.append(p / np.linalg.norm(p)); mid[k] = len(v) - 1
                    return mid[k]
                for a, b, c in f:
                    ab, bc, ca = m(a, b), m(b, c), m(c, a); nf += [(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)]
                f = nf
            return np.array(v, np.float32), np.array(f, np.uint32)
        Pc = np.array(g['P']); col = np.clip(np.array(g['col']), 0, 1); rough = .2 if name == 'pearl' else .6
        m = material(name, rough, 0, 1.0)
        if obj >= 0:
            v, f = ico(0); c = np.tile(col[0], (len(v), 1))
            V = v * Pc[0, 3] + Pc[0, :3]; emit(name, V.astype(np.float32), v, c, f, m, inst=instattr(ids)); count('刺繍', len(f) * len(ids), len(f) * len(ids)); continue
        near = np.linalg.norm(Pc[:, :3] - head, axis=1) < FACE_R + .03
        for sel, sub, label in ((near, 1, '装身具：顔まわりの真珠'), (~near, 0, '装身具' if name == 'pearl' else '王国')):
            if not sel.any(): continue
            v, f = ico(sub); q = Pc[sel]; k = len(q)
            if not sub:                      # 遠目の小粒は八面体
                v = np.array([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)], np.float32) * 1.15
                f = np.array([(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)], np.uint32)
            V = (v[None] * q[:, None, 3:4] + q[:, None, :3]).reshape(-1, 3).astype(np.float32)
            F = (f[None] + (np.arange(k) * len(v))[:, None, None]).reshape(-1, 3).astype(np.uint32)
            emit(name, V, np.tile(v, (k, 1)), np.repeat(col[sel], len(v), 0), F, m); count(label, len(F), len(F))

strands = stats.pop('_strands', {})
total = sum(v[1] for v in stats.values()); before = sum(v[0] for v in stats.values())
G.write(out + '/model.glb', extras=dict(eye=eye.tolist(), sun=S['sun'].tolist(), triangles=total))
sky = np.array(Image.open(src + '.sky.ppm').convert('RGB')); Image.fromarray(np.roll(sky, sky.shape[1] // 2, 1)).save(out + '/sky.jpg', quality=88)   # three.js の正距円筒の向きに合わせる
for k, v in stats.items(): print(f"| {k} | {v[0]:,} | {v[1]:,} |")
print(f"| 合計 | {before:,} | {total:,} |"); print('strands', strands)
