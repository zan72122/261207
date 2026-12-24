"""書き出した場面(.scene)を削減して scene.glb / sky.jpg / film.png を作る。
使い方: python3 convert.py [作業ディレクトリ(.cache)]"""
import sys, os, json, numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
import meshoptimizer as mo
from PIL import Image
from load import load
from glb import GLB

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
WORK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(OUT, '.cache')
items, inst, sun = load(os.path.join(WORK, 'bubble.scene'))
rng = np.random.default_rng(4)
BUB_C = np.array([.95, 2.05, .90]); PELVIS = BUB_C + [.03, -.675, -.05]
FACE = PELVIS + [-.14, .648, .07]; CAM = np.array([0, 2.25, 5.9]); HOME = np.array([0, 0, 2.0])
report = {}

def srgb2lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def rgba(C):  # uint32 表示色 -> float RGBA(表示空間)
    return (C.view(np.uint8).reshape(-1, 4).astype(np.float32)) / 255

# ---------- 出力用のまとまり ----------
groups = {}
def emit(group, cls, P, C, F, note=None, **extra):
    if len(F) == 0: return
    g = groups.setdefault((group, cls), dict(P=[], C=[], F=[], n=0, ex={}))
    used, inv = np.unique(F.ravel(), return_inverse=True)
    g['P'].append(P[used].astype(np.float32)); g['C'].append(C[used].astype(np.float32)); g['F'].append(inv.reshape(-1, 3) + g['n']); g['n'] += len(used)
    for k, v in extra.items(): g['ex'].setdefault(k, []).append(v[used])
    if note:
        r = report.setdefault(note, [0, 0]); r[1] += len(F)
def before(note, n): report.setdefault(note, [0, 0])[0] += int(n)

# ---------- 簡略化 ----------
def weld(P, F, eps=1e-5):
    q = np.round(P / eps).astype(np.int64)
    _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    F = inv.ravel()[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0])]
    return first, F
def simplify(P, F, target, lock=False):
    """頂点は元の部分集合のまま(色もそのまま使える)。"""
    target = max(int(target), 4)
    if len(F) <= target: return F
    idx = np.ascontiguousarray(F.ravel(), np.uint32); pos = np.ascontiguousarray(P, np.float32)
    dst = np.zeros_like(idx)
    n = mo.simplify(dst, idx, pos, target_index_count=target * 3, target_error=1.0, options=1 if lock else 0)
    if n > target * 3 * 1.6 and not lock:
        d2 = np.zeros_like(idx); n2 = mo.simplify_sloppy(d2, dst[:n].copy(), pos, target_index_count=target * 3, target_error=1.0)
        if n2 > 0: return d2[:n2].reshape(-1, 3).astype(np.int64)
    return dst[:n].reshape(-1, 3).astype(np.int64)
def add_mesh(group, cls, it, target, note, mask=None, lock=False, color=None):
    P = it['P']; F = it['F'].astype(np.int64); C = rgba(it['C']) if color is None else color
    if mask is not None: F = F[mask]
    before(note, len(F))
    if len(F) == 0: return
    first, Fw = weld(P, F)
    Pw, Cw = P[first], C[first]
    Fs = simplify(Pw, Fw, target, lock)
    emit(group, cls, Pw, Cw, Fs, note)

# ---------- 同一の実体の重複を除く(元の main.cpp は parts=all で肌・目・まつげを二重に組む) ----------
seen = set(); uniq = []
for it in items:
    if it['obj'] == 0 and len(it['P']):
        k = (it['mat'], it['type'], len(it['P']), tuple(np.round(it['P'][::max(1, len(it['P']) // 50), :3].sum(0), 3)))
        if k in seen: report.setdefault('重複(肌・目・まつげの二重分)', [0, 0])[0] += len(it['F']) if it['type'] == 0 else len(it['I']); continue
        seen.add(k)
    uniq.append(it)

def centre(it): P = it['P'][:, :3]; return (P.min(0) + P.max(0)) / 2
def who(it):
    c = centre(it)
    if np.linalg.norm(c - PELVIS) < 1.4 and c[2] > .2: return 'princess'
    if np.hypot(c[0] + 3.25, c[2] + 5.6) < 2.5: return 'post'
    return 'world'

# ---------- 物体(インスタンス元) ----------
libs = {}
for it in uniq:
    if it['obj']: libs.setdefault(it['obj'], []).append(it)
insts = {}
for r in inst: insts.setdefault(int(r['obj']), []).append(r)
def xform(P, r): M = r['x']; return P @ M[:3] + M[3]

# ---------- 地面: 花畑の縞は頂点では潰れるので、真上から見た画像(近景・遠景の 2 枚)にする ----------
# 画像は地面の格子と同じ極座標(横=方角, 縦=距離の対数)。どの距離でも画面上の細かさがそろう
LC = np.array([0, 5.0]); R0, R1, LW, LH = .25, 7000.0, 4096, 2048
def polar(P):
    dx = P[:, 0] - LC[0]; dz = P[:, 2] - LC[1]
    u = np.mod(np.arctan2(dx, -dz) / (2 * np.pi), 1.0)
    v = np.log(np.clip(np.hypot(dx, dz), R0, R1) / R0) / np.log(R1 / R0)
    return np.stack([u, v], 1)
land = {}
def add_land(it, target):
    P = it['P']; F = it['F'].astype(np.int64); C = rgba(it['C'])[:, :3]
    before('地面', len(F))
    first, Fw = weld(P, F); P = P[first]; C = C[first]
    Fs = simplify(P, Fw, target)
    uv = polar(P); tree = cKDTree(np.r_[uv, uv + [1, 0], uv - [1, 0]] * [LW, LH])
    gu, gv = np.meshgrid(np.arange(LW) + .5, np.arange(LH) + .5)
    d, i = tree.query(np.stack([gu.ravel(), gv.ravel()], 1), k=3, workers=-1)
    w = 1 / (d + .3); img = (C[i % len(C)] * w[..., None]).sum(1) / w.sum(1)[:, None]
    land.update(P=P, F=Fs, img=img.reshape(LH, LW, 3))
    report.setdefault('地面', [0, 0])[1] += len(Fs)

# ---------- 静的な形 ----------
BUDGET = {  # mat: {group: 三角形数}
    'land': 120000, 'river': 6000, 'castle': 12000, 'roof': 1792, 'bark': 4000,
    'ivorySatin': 36000, 'tulle': 26000, 'satin': 18000, 'lace': 16000, 'bodiceSatin': 12000, 'sash': 5000, 'piping': 9000, 'gold': 24000,
    'woolRed': 16000, 'woolNavy': 9000, 'cream': 14000, 'leather': 14000, 'wood': 8000, 'brass': 8000, 'silver': 5000,
    'petal': 3000, 'leaf': 3000, 'stamen': 1500,
}
tot = {}
for it in uniq:
    if it['type'] == 0 and not it['obj']: tot[(it['mat'], who(it))] = tot.get((it['mat'], who(it)), 0) + len(it['F'])
hair_items = [it for it in uniq if it['type'] == 1 and not it['obj']]
for it in uniq:
    if it['obj']: continue
    m, g = it['mat'], who(it)
    if it['type'] == 0:
        P, F = it['P'], it['F'].astype(np.int64)
        if m.startswith('film'):
            C = rgba(it['C']); nu = int(F[0, 2] - F[0, 1]); nv = len(P) // nu - 1
            before('シャボン玉の膜', len(F))
            want = 128 if nu >= 600 else (64 if np.ptp(P[:, 0]) > .28 else (32 if np.ptp(P[:, 0]) > .12 else 16))
            si = max(1, nu // want); sj = max(1, nv // (want // 2 if nu != 480 else 40))
            J = np.unique(np.r_[np.arange(0, nv + 1, sj), nv]); I = np.arange(0, nu, si)
            V = (J[:, None] * nu + I[None, :]).ravel(); n = len(I)
            a = (np.arange(len(J) - 1)[:, None] * n + np.arange(n)[None, :]).ravel(); b = a - a % n + (a % n + 1) % n
            Fn = np.r_[np.c_[a, b, b + n], np.c_[a, b + n, a + n]]
            ior = {'filmBig': 1.46, 'filmSmall': 1.60, 'filmHero': 1.74}[m]
            emit('bubbles', 'film_%d' % round(ior * 100), P[V], C[V], Fn, 'シャボン玉の膜', N=it['N'][V], T=it['thick'][V])
            continue
        if m == 'skin':
            cen = F if True else None
            d = np.linalg.norm(P[F].mean(1) - FACE, axis=1)
            if g == 'princess':
                face = d < .15
                before('姫の顔まわりの肌(削減なし)', face.sum()); emit('princess', 'solid', P, rgba(it['C']), F[face], '姫の顔まわりの肌(削減なし)')
                # 境目が開かないように縁の頂点を固定して簡略化する
                add_mesh('princess', 'solid', it, 70000, '姫の体と手の肌', mask=~face, lock=True)
            else:
                add_mesh(g, 'solid', it, 55000, '郵便屋さんの肌')
            continue
        if m == 'sclera':
            add_mesh(g, 'solid', it, len(F) if g == 'princess' else 3000, '目(姫は削減なし)'); continue
        if m == 'cornea': add_mesh(g, 'cornea', it, 3000 if g == 'princess' else 300, '角膜'); continue
        if m == 'caruncle': add_mesh(g, 'solid', it, len(F), '目(姫は削減なし)'); continue
        b = BUDGET.get(m)
        tgt = len(F) if b is None else b * len(F) / tot[(m, g)]
        if m == 'land': add_land(it, BUDGET['land']); continue
        note = {'land': '地面', 'river': '川', 'castle': '城', 'roof': '城'}.get(m, '衣装・小物' if g != 'world' else '景色の小物')
        cls = 'sheer' if m in ('tulle', 'lace') else 'solid'
        col = None
        if m == 'river':  # 粗い頂点では波の法線が縞になるため、静かな水色にならす
            col = rgba(it['C']).copy(); col[:, :3] = col[:, :3] * .2 + np.array([.47, .68, .74]) * .8
        add_mesh(g, cls, it, tgt, note, color=col)
    elif it['type'] == 2:  # 球(真珠・金の珠)
        ico = Rotation.identity()
        t = (1 + 5 ** .5) / 2
        V = np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], float); V /= np.linalg.norm(V[0])
        T = np.array([[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]])
        O = np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], float); OT = np.array([[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])
        C = rgba(it['C'])
        for p, c in zip(it['P'], C):
            v, tr = (V, T) if p[3] > .0026 else (O, OT)
            shade = .82 + .30 * np.clip(v @ sun, 0, 1)
            emit(g, 'solid', p[:3] + v * p[3], np.c_[np.clip(c[:3] * shade[:, None], 0, 1), np.ones(len(v))], tr, '真珠・金の珠')
            before('真珠・金の珠', len(tr))

# ---------- 毛(曲線)を帯にする ----------
def strands(it):
    I = it['I'].astype(np.int64)
    cut = np.flatnonzero(np.diff(I) != 1) + 1
    s = np.r_[0, cut]; e = np.r_[cut, len(I)]
    return I, s, e
def ribbons(group, it, nsel, nseg, widen, maxw, note, full=False):
    I, s, e = strands(it); C = rgba(it['C']); P = it['P']
    before(note, len(I) * 1)
    N = len(s); sel = np.arange(N) if nsel >= N else np.sort(rng.choice(N, nsel, replace=False))
    k = N / len(sel)
    V, Cv, Fv, base = [], [], [], 0
    c0 = P[:, :3].mean(0)
    for j in sel:
        i0, i1 = I[s[j]] + 1, I[e[j] - 1] + 2
        m = i1 - i0 + 1
        ns = min(nseg, m - 1)
        t = np.linspace(0, m - 1, ns + 1).round().astype(int)
        q = P[i0 + t]
        p = q[:, :3]; rad = q[:, 3]
        T = np.gradient(p, axis=0)
        out = p - (FACE + [0, .02, -.03]) if group == 'princess' else p - c0
        side = np.cross(T, out); ln = np.linalg.norm(side, axis=1, keepdims=True); side /= np.maximum(ln, 1e-12)
        w = np.minimum(rad * widen(k), maxw)[:, None]
        V.append(np.c_[p - side * w, p + side * w].reshape(-1, 3))
        cc = C[np.minimum(s[j] + np.minimum(t, e[j] - s[j] - 1), len(C) - 1)]
        Cv.append(np.repeat(cc, 2, axis=0))
        a = base + np.arange(ns) * 2
        Fv.append(np.r_[np.c_[a, a + 1, a + 3], np.c_[a, a + 3, a + 2]]); base += (ns + 1) * 2
    emit(group, 'solid', np.concatenate(V), np.concatenate(Cv), np.concatenate(Fv), note)
phair = [it for it in hair_items if it['mat'] == 'hair']
htot = sum(len(strands(it)[1]) for it in phair)
for it in hair_items:
    g = who(it); m = it['mat']
    if m == 'hair':
        N = len(strands(it)[1])
        ribbons('princess', it, max(min(N, 700), int(11000 * N / htot)), 12, lambda k: max(1.2, k * .8), .0009, '姫の髪')
    elif m == 'hair2': ribbons('post', it, 1400, 7, lambda k: max(1.2, k * .8), .0022, '郵便屋さんの髪')
    else: ribbons(g, it, 10 ** 9 if g == 'princess' else 500, 4 if m == 'brow' else 5, lambda k: 1.1, .0002, 'まつげ・眉(全本数)')

# ---------- インスタンス ----------
mats = {o: [it['mat'] for it in l] for o, l in libs.items()}
def is_flora(o): return any(m in ('petal', 'grass', 'stamen') for m in mats[o]) or mats[o] == ['leaf']
def is_tree(o): return 'foliage' in mats[o]

# 花と草: 花は小さな星形、草は 1 枚 1 三角形にまとめ直す
def flower_cells(it):
    P = it['P']; C = rgba(it['C'])
    cell = np.floor(P / .035).astype(np.int64)
    _, inv = np.unique(cell, axis=0, return_inverse=True); inv = inv.ravel(); n = inv.max() + 1
    cnt = np.bincount(inv, minlength=n)
    cen = np.stack([np.bincount(inv, P[:, k], n) / cnt for k in range(3)], 1)
    col = np.stack([np.bincount(inv, C[:, k], n) / cnt for k in range(3)], 1)
    d2 = ((P - cen[inv]) ** 2).sum(1); r = np.sqrt(np.bincount(inv, d2, n) / cnt) * 1.35
    keep = cnt > 8
    return cen[keep], col[keep], r[keep]
def blades(objitems):
    out = []
    for it in objitems:
        if it['type'] == 1:
            I, s, e = strands(it); C = rgba(it['C'])
            base = it['P'][I[s] + 1, :3]; tip = it['P'][I[e - 1] + 2, :3]
            out.append((base, tip, C[(s + e) // 2, :3]))
        elif it['mat'] == 'leaf':
            F = it['F'].astype(np.int64); P = it['P']; C = rgba(it['C'])
            F = F[::max(1, len(F) // 400)]
            a = P[F[:, 0]]; b = P[F[:, 2]]
            out.append((a, b, C[F[:, 0], :3]))
    if not out: return np.zeros((0, 3)), np.zeros((0, 3)), np.zeros((0, 3))
    return tuple(np.concatenate([o[k] for o in out]) for k in range(3))
FL = {o: None for o in libs if is_flora(o)}
for o in FL:
    pet = [it for it in libs[o] if it['mat'] == 'petal']
    hd = flower_cells(pet[0]) if pet else (np.zeros((0, 3)),) * 2 + (np.zeros(0),)
    FL[o] = (hd, blades(libs[o]))
def weight(r, obj):
    d = np.linalg.norm(r['x'][3][[0, 2]] - HOME[[0, 2]])
    return min(1.0, (5.0 / max(d, 1e-3)) ** 2.0)
def scatter(kind, budget_elems):
    recs = [(o, r) for o in FL for r in insts.get(o, [])]
    cnt = np.array([len(FL[o][kind][0]) for o, _ in recs], float)
    w = np.array([weight(r, o) for o, r in recs])
    lo, hi = 0.0, 1e3
    for _ in range(60):
        mid = (lo + hi) / 2
        if (cnt * np.minimum(1, mid * w)).sum() > budget_elems: hi = mid
        else: lo = mid
    return recs, np.minimum(1, lo * w), cnt
# 花
recs, prob, cnt = scatter(0, 23500)
before('花(花びら・しべ)', sum(sum(len(it['F']) for it in libs[o] if it['mat'] in ('petal', 'stamen')) * len(insts.get(o, [])) for o in FL))
heads_P, heads_C, heads_F, base = [], [], [], 0
ang = np.arange(6) / 6 * 2 * np.pi
star = np.r_[[[0, .15, 0]], np.c_[np.cos(ang), np.zeros(6), np.sin(ang)]]
starF = np.array([[0, (i + 1) % 6 + 1, i + 1] for i in range(6)])
for (o, r), p in zip(recs, prob):
    cen, col, rad = FL[o][0]
    if not len(cen): continue
    m = rng.random(len(cen)) < p
    if not m.any(): continue
    c = xform(cen[m], r); n = len(c)
    far = np.linalg.norm(c - CAM, axis=1)
    R = rad[m] * 1.3 * min(2.6, p ** -.35) * np.linalg.norm(r['x'][0])
    yaw = rng.random(n) * 6.28
    cs, sn = np.cos(yaw), np.sin(yaw)
    local = star[None] * R[:, None, None]
    x = local[..., 0] * cs[:, None] - local[..., 2] * sn[:, None]; z = local[..., 0] * sn[:, None] + local[..., 2] * cs[:, None]
    y = local[..., 1] + z * .45  # 花の面を手前(+z)へ少し傾ける
    V = np.stack([x, y, z * .9], -1) + c[:, None]
    cv = np.repeat(np.c_[col[m], np.ones(n)][:, None], 7, 1)
    cv[:, 0, :3] = cv[:, 0, :3] * .55 + np.array([.93, .76, .28]) * .45
    fog = np.clip((far - 20) / 260, 0, .6)[:, None, None]
    cv[..., :3] = cv[..., :3] * (1 - fog) + np.array([.74, .80, .88]) * fog
    heads_P.append(V.reshape(-1, 3)); heads_C.append(cv.reshape(-1, 4))
    heads_F.append((starF[None] + (np.arange(n) * 7)[:, None, None]).reshape(-1, 3) + base); base += n * 7
def split_near(P, C, F, group, note):
    d = np.linalg.norm(P[F[:, 0]][:, [0, 2]] - HOME[[0, 2]], axis=1)
    for name, m in (('near', d < 14), ('mid', (d >= 14) & (d < 60)), ('far', d >= 60)):
        emit(group + '_' + name, 'solid', P, C, F[m], note)
split_near(np.concatenate(heads_P), np.concatenate(heads_C), np.concatenate(heads_F), 'flora', '花(花びら・しべ)')
# 立体で置けなかった花の色は、地面の画像に点で描き足す
acc = np.zeros((LH * LW, 3)); num = np.zeros(LH * LW)
for o in FL:
    cen, col, rad = FL[o][0]
    if not len(cen) or not insts.get(o): continue
    M = np.array([r['x'] for r in insts[o]])
    X = np.einsum('ij,njk->nik', cen, M[:, :3]) + M[:, 3][None].swapaxes(0, 1).swapaxes(0, 1) if False else (cen[None] @ M[:, :3] + M[:, 3][:, None])
    X = X.reshape(-1, 3); uv = polar(X)
    k = (np.clip((uv[:, 1] * LH).astype(int), 0, LH - 1) * LW + np.clip((uv[:, 0] * LW).astype(int), 0, LW - 1))
    cc = np.tile(col[:, :3], (len(M), 1))
    num += np.bincount(k, minlength=LH * LW)
    for c in range(3): acc[:, c] += np.bincount(k, cc[:, c], LH * LW)
from scipy.ndimage import uniform_filter
num = uniform_filter(num.reshape(LH, LW), 5, mode=('nearest', 'wrap')); acc = np.stack([uniform_filter(acc[:, c].reshape(LH, LW), 5, mode=('nearest', 'wrap')) for c in range(3)], -1)
rr = R0 * (R1 / R0) ** ((np.arange(LH) + .5) / LH)
alpha = np.clip(num * 3.0, 0, 1) * np.clip((rr - 5) / 15, 0, 1)[:, None] * .8
fogk = np.clip((rr - 30) / 400, 0, .45)[:, None, None]
flower = acc / np.maximum(num, 1e-9)[..., None]; flower = flower * (1 - fogk) + np.array([.74, .80, .88]) * fogk
land['img'] = land['img'] * (1 - alpha[..., None]) + flower * alpha[..., None]

# 草と茎
recs, prob, cnt = scatter(1, 70000)
before('草・茎・葉', sum(sum(len(it.get('F', it.get('I'))) for it in libs[o] if it['mat'] in ('leaf', 'grass')) * len(insts.get(o, [])) for o in FL))
gp, gc = [], []
for (o, r), p in zip(recs, prob):
    a, b, col = FL[o][1]
    if not len(a): continue
    m = rng.random(len(a)) < p
    if not m.any(): continue
    A = xform(a[m], r); B = xform(b[m], r); n = len(A)
    side = np.cross(B - A, A - CAM); side /= np.maximum(np.linalg.norm(side, axis=1, keepdims=True), 1e-9)
    w = .0028 * min(5, p ** -.45)
    gp.append(np.stack([A - side * w, A + side * w, B], 1).reshape(-1, 3))
    cc = np.repeat(np.c_[col[m], np.ones(n)][:, None], 3, 1); cc[:, :2, :3] *= .78
    gc.append(cc.reshape(-1, 4))
gp = np.concatenate(gp); gc = np.concatenate(gc)
split_near(gp, gc, np.arange(len(gp)).reshape(-1, 3), 'grass', '草・茎・葉')

# 木: 葉を間引いて拡大し、距離で 2 段階にして GPU インスタンスにする
tree_meshes = []
for o in [o for o in libs if is_tree(o)]:
    bark = next(i for i in libs[o] if i['mat'] == 'bark'); leaf = next(i for i in libs[o] if i['mat'] == 'foliage')
    rec = insts[o]; before('木', (len(bark['F']) + len(leaf['F'])) * len(rec))
    d = np.array([np.linalg.norm(r['x'][3] - CAM) for r in rec])
    for lod, mask, nleaf, nbark, grow in (('hero', d < 30, 2400, 700, 1.0), ('near', (d >= 30) & (d < 80), 420, 160, 1.0), ('far', d >= 80, 34, 8, 1.05)):
        rs = [r for r, k in zip(rec, mask) if k]
        if not rs: continue
        P = leaf['P']; F = leaf['F'].astype(np.int64); C = rgba(leaf['C'])
        tri = P[F]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) / 2
        pink = C[:, 0].mean() > C[:, 1].mean() * 1.1  # 桜は花房が細かいので、数を増やして小さくする
        sel = rng.choice(len(F), min(nleaf * (3 if pink else 1), len(F)), replace=False)
        cen = tri[sel].mean(1)
        side = np.sqrt(area.sum() * grow / len(sel) * .55) * 1.02
        u = rng.normal(size=(len(sel), 3)); u /= np.linalg.norm(u, axis=1, keepdims=True)
        v = np.cross(u, rng.normal(size=(len(sel), 3))); v /= np.linalg.norm(v, axis=1, keepdims=True)
        V = np.stack([cen + u * side * .66, cen - u * side * .33 + v * side * .58, cen - u * side * .33 - v * side * .58], 1).reshape(-1, 3)
        VC = np.repeat(C[F[sel, 0]], 3, axis=0); VF = np.arange(len(V)).reshape(-1, 3)
        first, Fw = weld(bark['P'], bark['F'].astype(np.int64)); BP = bark['P'][first]; BF = simplify(BP, Fw, nbark)
        used, inv = np.unique(BF, return_inverse=True)
        V2 = np.concatenate([V, BP[used]]); C2 = np.concatenate([VC, rgba(bark['C'])[first][used]]); F2 = np.concatenate([VF, inv.reshape(-1, 3) + len(V)])
        T = np.array([r['x'][3] for r in rs], np.float32)
        S = np.array([np.linalg.norm(r['x'][:3], axis=1) for r in rs], np.float32)
        Q = np.array([Rotation.from_matrix((r['x'][:3] / s[:, None]).T).as_quat() for r, s in zip(rs, S)], np.float32)
        tree_meshes.append(('tree%d_%s' % (o, lod), V2, C2, F2, T, Q, S))
        report.setdefault('木', [0, 0])[1] += len(F2) * len(rs)

# 石
for o in [o for o in libs if mats[o] == ['stone']]:
    it = libs[o][0]; first, Fw = weld(it['P'], it['F'].astype(np.int64)); P = it['P'][first]; C = rgba(it['C'])[first]; F = simplify(P, Fw, 28)
    for r in insts[o]:
        before('川の石', len(it['F']))
        if np.linalg.norm(r['x'][3] - CAM) < 60: emit('world', 'solid', xform(P, r), C, F, '川の石')

# 衣装の小花と葉(刺繍)
def oklch(L, C, h):
    a = C * np.cos(np.radians(h)); b = C * np.sin(np.radians(h))
    l = (L + .3963377774 * a + .2158037573 * b) ** 3; m = (L - .1055613458 * a - .0638541728 * b) ** 3; s = (L - .0894841775 * a - 1.2914855480 * b) ** 3
    lin = np.array([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s])
    lin = np.clip(lin, 0, 1); return np.where(lin <= .0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - .055)
def small_parts(o, rec):
    """1 個ずつ置く小さな部品(刺繍の花と葉・宝石・ボタン)。"""
    for it in libs[o]:
        m = it['mat']
        if it['type'] == 2:
            for r in rec: emit('princess', 'solid', xform(star * it['P'][0, 3] * 1.2, r), np.tile([.95, .92, .86, 1], (7, 1)), starF, '刺繍・宝石・ボタン')
            continue
        P = it['P']; F = it['F'].astype(np.int64); C = rgba(it['C'])
        before('刺繍・宝石・ボタン', len(F) * len(rec))
        if m == 'thread':
            r0 = np.ptp(P, axis=0).max() / 2
            leafy = np.ptp(P[:, 0]) > np.ptp(P[:, 2]) * 1.4
            for r in rec:
                j, isleaf, onsk = r['a'][:3]
                if isleaf > .5: col = oklch(.84, .080, 88 + 14 * j)
                elif onsk > .5: col = oklch(.62, .125, 250) if j < .52 else (oklch(.94, .035, 78) if j < .88 else oklch(.70, .150, 26))
                else: col = oklch(.95, .030, 70)
                V = star.copy() * r0; V[:, 1] = .0008
                if leafy: V[:, 0] = V[:, 0] * .9 + r0 * .9; V[:, 2] *= .4
                emit('princess', 'solid', xform(V, r), np.tile(np.r_[col * .95, 1], (7, 1)), starF, '刺繍・宝石・ボタン')
        else:
            first, Fw = weld(P, F); Q = P[first]; Fs = simplify(Q, Fw, 30)
            for r in rec:
                x = xform(Q, r)
                emit('princess' if np.linalg.norm(r['x'][3] - PELVIS) < 1.5 else 'post', 'solid', x, C[first], Fs, '刺繍・宝石・ボタン')
for o in libs:
    if o in FL or is_tree(o) or mats[o] == ['stone'] or 'paper' in mats[o]: continue
    small_parts(o, insts.get(o, []))

# ---------- 手紙 ----------
tex = open(os.path.join(WORK, 'bubble.tex'), 'rb').read()
TW, TH = 512, 360
pages = {}
# 見出し(名前 8 バイト + 変種, 幅, 高さ)と画素が順に並ぶ
off = 0
while off < len(tex):
    name = tex[off:off + 8].rstrip(b'\0').decode(); var, w, h = np.frombuffer(tex, np.uint32, 3, off + 8); off += 20
    pages[(name, int(var))] = np.frombuffer(tex, np.uint8, int(w) * int(h) * 4, off).reshape(int(h), int(w), 4); off += int(w) * int(h) * 4
atlas = np.concatenate([pages[('paper', v)][..., :3] for v in range(4)], axis=1)  # 横に 4 色、縦に表・裏
Image.fromarray(atlas).save(os.path.join(WORK, 'letters.jpg'), quality=88)
letter_o = next(o for o in libs if 'paper' in mats[o])
paper = {'P': [], 'UV': [], 'C': [], 'F': []}; pn = 0
parts = []
for it in libs[letter_o]:
    first, Fw = weld(it['P'], it['F'].astype(np.int64), 2e-4); P = it['P'][first]
    tgt = {'paper': 350, 'wax': 220, 'stamp': 80}[it['mat']]
    parts.append((it['mat'], P, it['N'][first], rgba(it['C'])[first], simplify(P, Fw, tgt), len(it['F'])))
for r in insts[letter_o]:
    var = int(r['a'][0]) & 3
    M = r['x'][:3]; unit = M / np.linalg.norm(M, axis=1, keepdims=True)
    for mat, P, N, C, F, nf in parts:
        before('手紙', nf)
        nw = N @ unit; sh = (.86 + .16 * np.clip(nw @ sun, -.3, 1))[:, None]
        X = xform(P, r)
        g = 'letters'
        if mat != 'paper':
            emit(g, 'solid', X, np.c_[np.clip(C[:, :3] * sh, 0, 1), np.ones(len(P))], F, '手紙'); continue
        # 面ごとに表裏を決めて UV を貼る
        side = (N[F].sum(1)[:, 2] < 0).astype(int)
        for s in (0, 1):
            Fs = F[side == s]
            used, inv = np.unique(Fs, return_inverse=True)
            if not len(used): continue
            u = (np.clip(P[used, 0] + .5, .004, .996) + var) / 4
            v = (np.clip((P[used, 1] + .35) / .7, .004, .996) + s) / 2
            paper['P'].append(X[used]); paper['UV'].append(np.c_[u, v]); paper['C'].append(np.c_[np.clip(sh[used], 0, 1).repeat(3, 1), np.ones(len(used))])
            paper['F'].append(inv.reshape(-1, 3) + pn); pn += len(used)
            report.setdefault('手紙', [0, 0])[1] += len(Fs)

# ---------- GLB ----------
G = GLB()
def mat(name, alpha=None, tex_index=None, base=None):
    m = dict(pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=1), doubleSided=True, extensions=dict(KHR_materials_unlit={}))
    if alpha: m['alphaMode'] = alpha
    if tex_index is not None: m['pbrMetallicRoughness']['baseColorTexture'] = dict(index=tex_index)
    if base: m['pbrMetallicRoughness']['baseColorFactor'] = base
    return G.material(name, m)
def quant(P):
    lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; s = max((hi - lo).max() / 2, 1e-6) / 32767
    q = np.round((P - c) / s).astype(np.int16)
    return q, dict(translation=c.tolist(), scale=[float(s)] * 3)
def lin16(C):
    out = C.copy(); out[:, :3] = srgb2lin(C[:, :3]); return np.round(np.clip(out, 0, 1) * 65535).astype(np.uint16)
def add_prim(name, P, C, F, material, extra_attr={}, extras=None, inst_attr=None, node=None):
    # 三角形の順と頂点の順を圧縮向けに並べ替える
    idx = np.ascontiguousarray(F.ravel(), np.uint32); opt = np.zeros_like(idx); mo.optimize_vertex_cache(opt, idx, len(idx), len(P))
    order = []; _, firstpos = np.unique(opt, return_index=True); used = opt[np.sort(firstpos)]
    remap = np.zeros(len(P), np.uint32); remap[used] = np.arange(len(used)); idx = remap[opt]
    q, nd = quant(P[used])
    if node is None: node = nd
    at = dict(POSITION=G.attr(q, minmax=True), COLOR_0=G.attr(lin16(C[used]), normalized=True))
    for k, v in extra_attr.items():
        v = v[used]
        if k == 'NORMAL': at[k] = G.attr(np.round(v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9) * 127).astype(np.int8), normalized=True)
        else: at[k] = G.attr(v.astype(np.float32))
    G.mesh(name, at, G.index(idx, len(used)), material, node=node, extras=extras, inst=inst_attr)
tris = 0
for (group, cls), g in sorted(groups.items()):
    P = np.concatenate(g['P']); C = np.concatenate(g['C']); F = np.concatenate(g['F']); ex = {}; extras = dict(cls=cls.split('_')[0])
    if cls.startswith('film'):
        ex = dict(NORMAL=np.concatenate(g['ex']['N']), _THICK=np.concatenate(g['ex']['T']))
        extras['ior'] = int(cls[5:]) / 100; m = mat('film', alpha='BLEND', base=[1, 1, 1, .16])
    elif cls == 'sheer': m = mat('sheer', alpha='BLEND')
    elif cls == 'cornea': m = mat('cornea', alpha='BLEND', base=[1, 1, 1, .05])
    else: m = mat('solid')
    add_prim(group + '_' + cls, P, C, F, m, ex, extras); tris += len(F)
# 手紙(テクスチャ)
while len(G.bin) % 4: G.bin.append(0)
jpg = open(os.path.join(WORK, 'letters.jpg'), 'rb').read()
G.j['bufferViews'].append(dict(buffer=0, byteOffset=len(G.bin), byteLength=len(jpg))); G.bin += jpg
G.j['images'] = [dict(bufferView=len(G.j['bufferViews']) - 1, mimeType='image/jpeg')]; G.j['textures'] = [dict(source=0)]
P = np.concatenate(paper['P']); F = np.concatenate(paper['F'])
add_prim('letters_paper', P, np.concatenate(paper['C']), F, mat('paper', tex_index=0), dict(TEXCOORD_0=np.concatenate(paper['UV'])), dict(cls='paper')); tris += len(F)
P, F = land['P'], land['F']; uv = polar(P)[F]
span = uv[..., 0].max(1) - uv[..., 0].min(1)
uv[..., 0] += (uv[..., 0] < .5) & (span > .5)[:, None]  # 継ぎ目をまたぐ三角形
key = np.c_[F.ravel(), np.round(uv.reshape(-1, 2) * [LW * 4, LH * 4])]
_, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
V = P[F.ravel()[first]]; UV = uv.reshape(-1, 2)[first]; F2 = inv.ravel().reshape(-1, 3)
path = os.path.join(WORK, 'land.jpg')
Image.fromarray((np.clip(land['img'], 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=85)
# 近くと遠くで分けて、位置の量子化の誤差を小さくする
rad = np.hypot(*(V[F2].mean(1)[:, [0, 2]] - LC).T)
while len(G.bin) % 4: G.bin.append(0)
data = open(path, 'rb').read()
G.j['bufferViews'].append(dict(buffer=0, byteOffset=len(G.bin), byteLength=len(data))); G.bin += data
G.j['images'].append(dict(bufferView=len(G.j['bufferViews']) - 1, mimeType='image/jpeg')); G.j['textures'].append(dict(source=len(G.j['images']) - 1))
lm = mat('land', tex_index=len(G.j['textures']) - 1)
for name, m in (('near', rad < 60), ('mid', (rad >= 60) & (rad < 600)), ('far', rad >= 600)):
    used, inv = np.unique(F2[m], return_inverse=True)
    add_prim('land_' + name, V[used], np.ones((len(used), 4), np.float32), inv.reshape(-1, 3), lm, dict(TEXCOORD_0=UV[used]), dict(cls='paper')); tris += int(m.sum())
for name, V, C, F, T, Q, S in tree_meshes:
    # 頂点の量子化を戻す拡大・移動は、インスタンス行列の側に織り込む
    _, nd = quant(V); c = np.array(nd['translation']); k = nd['scale'][0]
    T2 = (T + Rotation.from_quat(Q).apply(S * c)).astype(np.float32); S2 = (S * k).astype(np.float32)
    ia = dict(TRANSLATION=G.attr(T2, target=None), ROTATION=G.attr(Q, target=None), SCALE=G.attr(S2, target=None))
    add_prim(name, V, C, F, mat('solid'), extras=dict(cls='solid'), inst_attr=ia, node={})
    tris += len(F) * len(T)
G.write(os.path.join(OUT, 'scene.glb'), extras=dict(sun=[float(x) for x in sun]))

# ---------- 空と薄膜の表 ----------
Image.open(os.path.join(WORK, 'bubble.sky.ppm')).save(os.path.join(OUT, 'sky.jpg'), quality=90)
def film(ior, NT=256, NC=64, DMAX=2400):
    l = np.arange(385, 741, 5.0)
    g = lambda x, m, a, b: np.exp(-.5 * ((x - m) / np.where(x < m, a, b)) ** 2)
    X = 1.056 * g(l, 599.8, 37.9, 31) + .362 * g(l, 442, 16, 26.7) - .065 * g(l, 501.1, 20.4, 26.2); Y = .821 * g(l, 568.8, 46.9, 40.5) + .286 * g(l, 530.9, 16.3, 31.1); Z = 1.217 * g(l, 437, 11.8, 36) + .681 * g(l, 459, 26, 13.8)
    rgb = np.stack([3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .2040 * Y + 1.0570 * Z], 1); W = rgb.sum(0)
    d = DMAX * np.arange(NT) / (NT - 1); ci = np.maximum(1e-3, np.arange(NC) / (NC - 1)) ** 2
    ct = np.sqrt(1 - (1 - ci * ci) / ior ** 2)
    rs = (ci - ior * ct) / (ci + ior * ct); rp = (ior * ci - ct) / (ior * ci + ct)
    c = np.cos(4 * np.pi * ior * d[:, None, None] * ct[None, :, None] / l[None, None, :])
    A = lambda r: 2 * r[None, :, None] ** 2 * (1 - c) / (1 - 2 * r[None, :, None] ** 2 * c + r[None, :, None] ** 4)
    R = .5 * (A(rs) + A(rp)); s = R @ rgb / W
    lum = np.maximum(1e-6, s @ [.2126, .7152, .0722]); mn = s.min(-1)
    k = np.where(mn < 0, lum / (lum - mn), 1)[..., None]; s = np.clip(lum[..., None] * (1 - k) + s * k, 0, 1)
    return (np.sqrt(s).transpose(1, 0, 2) * 255 + .5).astype(np.uint8)  # 横=膜厚, 縦=入射角
Image.fromarray(np.concatenate([film(n) for n in (1.46, 1.60, 1.74)], 0)).save(os.path.join(OUT, 'film.png'))
print('triangles', tris, 'bytes', os.path.getsize(os.path.join(OUT, 'scene.glb')))
for k, v in report.items(): print(f'{k}\t{v[0]}\t{v[1]}')
json.dump(dict(triangles=int(tris), bytes=os.path.getsize(os.path.join(OUT, 'scene.glb')), report={k: [int(a), int(b)] for k, (a, b) in report.items()}), open(os.path.join(WORK, 'report.json'), 'w'), ensure_ascii=False)
