"""他区画が実際に使っている床の表（2m 格子）を作る：python3 world/s6_sea/occupy.py → world/s6_sea/occ.npz。gen.py はこの表だけを読む（他区画の途中の版に左右されない）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import json
from world.layout import *
from scipy.ndimage import binary_dilation
def main():
    H = np.zeros((1000, 950), bool); n = {}
    for s in ('s1', 's2', 's3', 's4', 's5'):
        f = os.path.join(CACHE, s + '.json')
        if not os.path.exists(f): continue
        for o in json.load(open(f))['objects']:
            if 'insts' in o:
                d = load(o['file']); V = (d['P'] if 'P' in d else d['CP'][:, :3]); M = np.fromfile(os.path.join(ROOT, o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); lo, hi = V.min(0), V.max(0); g = [np.array([x, y, z]) for x in np.linspace(lo[0], hi[0], 5) for y in (lo[1],) for z in np.linspace(lo[2], hi[2], 5)]; P = np.concatenate([M[:, :, :3] @ q + M[:, :, 3] for q in g])
            else: d = load(o['file']); P = (d['P'] if 'P' in d else d['CP'][:, :3])[::7]
            i, j = ((P[:, 0] + 1000) / 2).astype(int), ((P[:, 2] + 1400) / 2).astype(int); k = (i >= 0) & (i < 1000) & (j >= 0) & (j < 950); H[i[k], j[k]] = True
        n[s] = int(H.sum())
    H = binary_dilation(H, iterations=1); np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'occ.npz'), H=np.packbits(H)); print('床の表', n, H.mean())
BOX, CV = np.array([[-240, -50, -500], [270, 80, 100]]), .5                                # 立体の表を持つ範囲と升の大きさ（姫と宮殿のまわり）
def solid():
    """他区画の実形状が占める升（0.5m 立方）。泳ぐ者・植物・岩が建物へ刺さらないよう gen.py が読む"""
    n = ((BOX[1] - BOX[0]) / CV).astype(int); A = np.zeros(n.prod(), bool); B = np.zeros(n.prod(), bool)      # B＝S2・S4 の珊瑚・草・岩だけの物を除いた表（建物・人・滝）。岩はこちらだけをよける
    HM, HL = [], []                                                                        # 窓のある家の全部（範囲の限り無し）：姿勢と、中身の箱
    for s in ('s1', 's2', 's3', 's4', 's5'):
        f = os.path.join(CACHE, s + '.json')
        if not os.path.exists(f): continue
        for o in json.load(open(f))['objects']:
            if 'bub' in o['file']: continue
            d = load(o['file']); V = (d['P'] if 'P' in d else d['CP'][:, :3]).astype(float); M = np.eye(3, 4)[None]
            if s == 's5' and 'insts' in o and {'window', 's5_pane'} & set(o.get('mats') or []):
                Mh = np.fromfile(os.path.join(ROOT, o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); lo, hi = V.min(0), V.max(0); e = (hi - lo) * np.linalg.norm(Mh[0, :, :3], axis=0)
                if e[1] > 2.5 and min(e[0], e[2]) > 2: HM.append(Mh); HL.append(np.tile(np.r_[lo + (hi - lo) * [.12, .03, .12], lo + (hi - lo) * [.88, .62, .88]], (len(Mh), 1)))
            if 'insts' in o: M = np.fromfile(os.path.join(ROOT, o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); M = M[(np.abs(M[:, 0, 3]) < 310) & (M[:, 2, 3] > -540)]; V = V[np.random.default_rng(1).integers(0, len(V), int(min(len(V), max(40, min(3000, 4e6 // max(len(M), 1))))))]
            hard = not (s in ('s2', 's4') and set(o.get('mats') or [o.get('mat')]) <= {'coral', 'weed', 'rock', 'soft'})
            if len(M) and s == 's5' and {'window', 's5_pane'} & set(o.get('mats') or []):                          # 家は中身まで詰める：壁に触れずに中へ入った珊瑚や岩も見つける
                V0 = d['P'] if 'P' in d else d['CP'][:, :3]; lo, hi = V0.min(0).astype(float), V0.max(0).astype(float); e = hi - lo; sc = np.linalg.norm(M[:, :, :3], axis=1).max(0); g = [np.linspace(lo[i] + a * e[i], lo[i] + b * e[i], max(2, int((b - a) * e[i] * sc[i] / .28) + 1)) for i, (a, b) in enumerate(((.12, .88), (.03, .62), (.12, .88)))]
                if (e * sc)[1] > 2.5 and min((e * sc)[[0, 2]]) > 2 and len(g[0]) * len(g[1]) * len(g[2]) < 250000: V = np.concatenate([V, np.stack(np.meshgrid(*g, indexing='ij'), -1).reshape(-1, 3)])
            for i in range(0, len(M), max(1, min(20000, int(8e6 // len(V))))): P = (V.astype(np.float32) @ M[i:i + 20000, :, :3].astype(np.float32).transpose(0, 2, 1) + (M[i:i + 20000, None, :, 3] - BOX[0]).astype(np.float32)).reshape(-1, 3) * np.float32(1 / CV); k = (P[:, 0] >= 0) & (P[:, 1] >= 0) & (P[:, 2] >= 0) & (P[:, 0] < n[0]) & (P[:, 1] < n[1]) & (P[:, 2] < n[2]); q = P[k].astype(np.int32).astype(np.int64); q = (q[:, 0] * n[1] + q[:, 1]) * n[2] + q[:, 2]; A[q] = True; B[q[:len(q) if hard else 0]] = True
    np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'solid.npz'), A=np.packbits(A), B=np.packbits(B), HM=np.concatenate(HM) if HM else np.zeros((0, 3, 4)), HL=np.concatenate(HL) if HL else np.zeros((0, 6))); print('立体の表', int(A.sum()), '升 うち建物・滝', int(B.sum()))
def touch():
    """足元の表：他区画の面が地面のそば（-2.5〜+0.6m）にある 1m 升。bbox でなく実際の面を撃つので、橋の下や建物の隣の急斜面は空いたまま残る。S1・S3 だけの表も別に持つ"""
    T = {k: np.zeros((2000, 1900), bool) for k in ('all', 's1', 's3', 'hard')}; SOFT = {'coral', 'weed', 'rock', 'bubble', 'nacre', 'pearl_s', 'soft'}; PE = []; rg = np.random.default_rng(7); a, b = np.meshgrid(np.arange(2000) - 999.5, np.arange(1900) - 1399.5, indexing='ij'); GG = ground(a.ravel(), b.ravel()).reshape(2000, 1900).astype(np.float32)      # 1m 格子の地面（点ごとに ground を呼ばず表を引く）
    for s in ('s1', 's2', 's3', 's4', 's5'):
        f = os.path.join(CACHE, s + '.json')
        if not os.path.exists(f): continue
        for o in json.load(open(f))['objects']:
            if 'bub' in o['file']: continue
            d = load(o['file']); V = (d['P'] if 'P' in d else d['CP'][:, :3]).astype(float); M = np.eye(3, 4)[None]; mt = set(o.get('mats') or [o.get('mat')]); hard = not (mt <= SOFT or 's1_fall' in o['file']) or s == 's3'      # 岩・珊瑚・草だけの物は「足元」でなく、急斜面では岩肌を寄せてよい
            if 'insts' in o: M = np.fromfile(os.path.join(ROOT, o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float)
            if 'insts' in o and mt == {'rock'} and s in ('s2', 's4'): r = np.linalg.norm(V, axis=1).max() * np.linalg.norm(M[:, :, 0], axis=1); q = np.einsum('nij,mj->nmi', M[:, 1:2, :3], V[::max(1, len(V) // 300)])[..., 0].min(1) + M[:, 1, 3]; k = (r > .7) & (np.hypot(M[:, 0, 3], M[:, 2, 3]) < 260); PE.append(np.stack([M[k, 0, 3], q[k], M[k, 2, 3], r[k]], 1))
            if 'insts' in o:                                                                       # 地面から遠い実体（塔の上の飾りなど）は先に捨てる
                a, c = M[:, 1, :3] * V.min(0), M[:, 1, :3] * V.max(0); yl, yh = np.minimum(a, c).sum(1) + M[:, 1, 3], np.maximum(a, c).sum(1) + M[:, 1, 3]; R = np.linalg.norm(M[:, :, :3], axis=(1, 2)) * np.abs(V).max() * 2.5; g = ground(M[:, 0, 3], M[:, 2, 3]); M = M[(yl < g + .6 + R) & (yh > g - 2.5 - R)]
                if not len(M): continue
            n = int(np.clip(1.2e7 / len(M), 50, 1500)) if 'insts' in o else 0
            if 'I' in d and len(d['I']):
                I = d['I'].astype(np.int64); ar = np.linalg.norm(np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]), axis=1) / 2; y = V[I, 1].min(1); k = ar * (y < V[:, 1].min() + max(3.5 / max(np.linalg.norm(M[0, :, 1]), 1e-6), .15 * np.ptp(V[:, 1]))) if n else ar; m = n or int(np.clip(ar.sum() * 5, 200, 400000)); cs = np.cumsum(k); t = np.clip(np.searchsorted(cs, rg.random(m) * cs[-1]), 0, len(I) - 1); u = rg.random((m, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); S = V[I[t, 0]] * (1 - u.sum(1))[:, None] + V[I[t, 1]] * u[:, :1] + V[I[t, 2]] * u[:, 1:]; V = np.concatenate([S, V[rg.integers(0, len(V), max(n // 3, 20))] if n else V[::2]])
            elif n: V = V[rg.integers(0, len(V), n)]
            c = max(1, int(4e6 // len(V)))
            for i in range(0, len(M), c):
                P = (V.astype(np.float32) @ M[i:i + c, :, :3].astype(np.float32).transpose(0, 2, 1) + M[i:i + c, None, :, 3].astype(np.float32)).reshape(-1, 3); a, b = (P[:, 0] + 1000).astype(np.int32), (P[:, 2] + 1400).astype(np.int32); k = np.flatnonzero((a >= 0) & (a < 2000) & (b >= 0) & (b < 1900)); a, b = a[k], b[k]; g = P[k, 1] - GG[a, b]; k = (g > -2.5) & (g < .6); T['all'][a[k], b[k]] = True
                if hard: T['hard'][a[k], b[k]] = True
                if s in T: T[s][a[k], b[k]] = True
    np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'touch.npz'), **{k: np.packbits(v) for k, v in T.items()}, perch=np.concatenate(PE) if PE else np.zeros((0, 4))); print('足元の表', {k: int(v.sum()) for k, v in T.items()})
def foot():
    """他区画の物が海底に触れている点（海底の面から上下 20cm 以内にある頂点の x,z。中心から 210m 以内は 25cm、外は 50cm の升に一つ）→ foot.npz。unfold.py が海底の折れ目をならす時、この点の高さを守る。海底の高さはこの表では変わらず、他区画が動いた時は solid・seam と一緒に作り直してよい"""
    from world.s6_sea.unfold import lift_; d = load('s6_seabed0'); H = lift_(d['P'].astype(float), d['I'].astype(np.int64)); rg = np.random.default_rng(6); near_, far_ = set(), set()
    for s in ('s1', 's2', 's3', 's4', 's5'):
        for o in json.load(open(os.path.join(CACHE, s + '.json')))['objects']:
            q = load(o['file']); V = (q['P'] if 'P' in q else q['CP'][:, :3]).astype(np.float64); one = 'insts' not in o; lo = np.argsort(V[:, 1])[:max(1, len(V) // 5)]; V = V if one else np.concatenate([V[rg.choice(lo, min(len(lo), 160), replace=False)], V[rg.choice(len(V), min(len(V), 80), replace=False)]]); A = np.eye(3, 4)[None] if one else np.fromfile(os.path.join(os.path.dirname(CACHE), o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float)
            for i in range(0, len(A), 4000):
                W = (np.einsum('nij,mj->nmi', A[i:i + 4000, :, :3], V) + A[i:i + 4000, None, :, 3]).reshape(-1, 3); W = W[(np.abs(W[:, 0]) < 990) & (W[:, 2] > -1390) & (W[:, 2] < 490)]; W = W[np.abs(W[:, 1] - ground(W[:, 0], W[:, 2])) < 4]
                if not len(W): continue
                W = W[np.abs(W[:, 1] - H(W[:, 0], W[:, 2])) < .20]; n = np.hypot(W[:, 0], W[:, 2]) < 210
                for S_, c, w in ((near_, .25, W[n]), (far_, .5, W[~n])): S_.update(np.unique(((np.floor(w[:, 0] / c).astype(np.int64) + 8000) << 20) + np.floor(w[:, 2] / c).astype(np.int64) + 8000).tolist())
    g = lambda S_, c: (lambda k: np.stack([((k >> 20) - 8000 + .5) * c, ((k & 0xfffff) - 8000 + .5) * c], 1))(np.array(sorted(S_), np.int64)); P = np.concatenate([g(near_, .25), g(far_, .5)]); np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'foot.npz'), P=P.astype(np.float32)); print('足もとの点', len(near_), len(far_))
def seam():
    """庭の礁の床（S3 の s3_reef）の端の高さの表：detail.py が床の端の線を砂で埋めるのに使う"""
    import world.s6_sea.common as K; d = load('s3_reef'); P, I = d['P'].astype(np.float64), d['I'].astype(np.int64); x, z = np.meshgrid(np.arange(36, 84.1, .2), np.arange(-95.4, -86, .2), indexing='ij'); H = K._hit(P, I, *K._bins(P, I, 800, 760, 2.5), 800, 760, 2.5, x.ravel().copy(), z.ravel().copy(), np.full(x.size, -99.)).reshape(x.shape); np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'seam.npz'), H=H, o=[36., -95.4], h=.2); print('床の端の表', H.shape)
if __name__ == '__main__':
    import time; t = time.time()
    if len(sys.argv) > 1: [dict(foot=foot, solid=solid, seam=seam, touch=touch, main=main)[a]() for a in sys.argv[1:]]; sys.exit()      # 一部の表だけ作り直す（solid・seam・foot は海底の大きな形を変えない。touch と main は変える）
    seam(); main(); print(f'{time.time() - t:.0f}s'); solid(); print(f'{time.time() - t:.0f}s'); touch(); print(f'{time.time() - t:.0f}s')
