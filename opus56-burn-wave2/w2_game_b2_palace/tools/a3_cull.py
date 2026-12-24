"""工程A3-4：選んだ部品を世界座標の一枚の網へ → 遊び場の目から見えない面を捨てる（見えた面の隣は残す）→ $W2TMP/m1.npz"""
from a2_merge import *; import ctypes, a1_visible
_L = ctypes.CDLL(os.environ.get('W2SIMP', '/tmp/claude-0/s/082130935698/scratchpad/libsimp.so'))
def simp(ranges, I, P, A, wa, err, lock=None, sloppy=0):
    """ranges: 三角形の区切り (n+1,)。戻り値 (新しい I, 区切り)"""
    I = np.ascontiguousarray(I, np.uint32); P = np.ascontiguousarray(P, np.float32); A = np.ascontiguousarray(A, np.float32); io = np.ascontiguousarray(np.asarray(ranges) * 3, np.int64); n = len(io) - 1; out = np.zeros(I.size, np.uint32); on = np.zeros(n, np.int64); p = lambda a, t: a.ctypes.data_as(ctypes.POINTER(t)); wa = np.asarray(wa, np.float32); err = np.ascontiguousarray(err, np.float32); lk = None if lock is None else np.ascontiguousarray(lock, np.uint8)
    _L.simp(ctypes.c_int(n), p(io, ctypes.c_longlong), p(I, ctypes.c_uint), p(P, ctypes.c_float), p(A, ctypes.c_float), ctypes.c_int(A.shape[1]), p(wa, ctypes.c_float), p(err, ctypes.c_float), None if lk is None else p(lk, ctypes.c_uint8), p(out, ctypes.c_uint), p(on, ctypes.c_longlong), ctypes.c_int(sloppy)); return np.concatenate([out[io[k]:io[k] + on[k]] for k in range(n)]).reshape(-1, 3).astype(np.int64), np.concatenate([[0], np.cumsum(on // 3)])
def ntri(P, I): return np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
if __name__ == '__main__':
    t0 = time.time(); a = pickle.load(open(f'{TMP}/a2.pkl', 'rb')); U = a['use']; EW = float(sys.argv[1]) if len(sys.argv) > 1 else .0011; O, m, L, tr = world2(); MK = list(m); PP, NN, CC, MM, II, KK, DD = [], [], [], [], [], [], []; o_ = 0; names = []; o1 = np.argsort(U[:, 0] * 100000 + (U[:, 2] + 100), kind='stable'); k = 0
    def add(P, N, C, S, I, j, d, sl, e):
        global o_
        mv = np.zeros(len(P), np.uint8); mv[I.ravel()] = np.repeat(np.array([MK.index(x) for x in sl], np.uint8)[S], 3); PP.append(P.astype(np.float32)); NN.append(N.astype(np.float32)); CC.append(C.astype(np.float32)); MM.append(mv); II.append(I + o_); KK.append(np.full(len(I), len(names), np.int32)); DD.append((d, e)); names.append(j); o_ += len(P)
    cache = {}
    for q in o1:
        j, i, l = U[q]; o = O[j]; f = f"{TMP}/lod/{os.path.basename(o['path'])[:-4]}_{l}.tsg"
        if f not in cache: cache = {f: read(f)}
        g = cache[f]; M = o['M'][i].astype(float); N = g['N'] @ np.linalg.inv(M[:, :3]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); I = g['I'].astype(np.int64); I = I if np.linalg.det(M[:, :3]) > 0 else I[:, ::-1]; add(g['P'] @ M[:, :3].T + M[:, 3], N, g['C'] * o['tn'][i], g['S'], I, (j, i), a['d'][q], o.get('mats') or [o['mat']], Q ** l * float(np.linalg.norm(M[:, 0])))
    tick(t0, 'small', o_, sum(map(len, II)))
    for j, c, d in a['big']:
        o = O[j]; h = head(o['path']); sl = o.get('mats') or [o['mat']]
        if h[1]:
            if o['name'] in FLOOR1: continue
            f = f"{TMP}/lod/{o['name']}_b.tsg"; lods([(o['path'], f, 1.2 * PX * d)], tag='a3'); g = read(f)
        else:
            g = read(o['path']); I = g['I'].astype(np.int64); S = g.get('S'); S = np.zeros(len(I), np.uint8) if S is None else S; C = g.get('C'); C = np.ones_like(g['P']) if C is None else C; P = g['P']
            if o['name'] in FLOOR1: zc = P[I][:, :, 2].mean(1); e = (zc < ZF) | (zc > ZN); I, S = I[e], S[e]
            if not len(I): continue
            if o['name'] == 's6_seabed': e = np.linalg.norm(P[I].mean(1) - [-3, 0, -13], axis=1) < 1400; I, S = I[e], S[e]
            if len(sl) > 1: nv = len(P); u, r = np.unique(I.ravel() * 256 + np.repeat(S, 3), return_inverse=True); P, N, C = P[u // 256], g['N'][u // 256], C[u // 256]; I = r.reshape(-1, 3)
            else: N = g['N']
            Wp = warp(P); od = np.argsort(S, kind='stable'); I, S = I[od], S[od]; rg = np.r_[0, np.cumsum(np.bincount(S, minlength=len(sl)))]; A = np.c_[N, np.sqrt(np.maximum(C, 0)), np.ones(len(P))]; J, rr = simp(rg, I, Wp, A, [.45, .45, .45, 4, 4, 4, 0], np.full(len(rg) - 1, EW)); S = np.repeat(np.arange(len(sl)), np.diff(rr)).astype(np.uint8); u, r = np.unique(J, return_inverse=True); g = dict(P=P[u], N=N[u], C=C[u], S=S, I=r.reshape(-1, 3))
        if len(g['I']): add(g['P'] @ o['M'][0][:, :3].T + o['M'][0][:, 3], g['N'], g['C'] * o['tn'][0], g['S'], g['I'].astype(np.int64), (j, 0), d, sl, 0 if h[1] == 0 else 1.2 * PX * d); print(o['name'], h[3], '→', len(g['I']), end=' | ')
    P, N, C, M, I, K = map(np.concatenate, (PP, NN, CC, MM, II, KK)); print(); tick(t0, 'merged verts', len(P), 'tris', len(I)); f = f'{TMP}/m0.tsg'; write(f, P, N, C, I); D = np.array(DD, np.float32)
    # 光を遮る物（開く貝）も入れて、見えるかどうかを撃つ
    s = scene([dict(file=f, mat='chalk')] + sceneobs([o for o in O if o['dyn']]), m); cm = np.load(f'{TMP}/cams.npy'); rgx = np.random.default_rng(8); extra = cm + rgx.normal(0, .5, cm.shape); np.concatenate([cm, extra]).astype(np.float32)[::int(os.environ.get('W2CS', 1))].tofile(f'{TMP}/v2.in'); s['vis'] = f'{TMP}/v2.in'; s['visn'] = int(sys.argv[2]) if len(sys.argv) > 2 else 300000; s['prim'] = True; run(s, f'{TMP}/v2.out'); q = np.fromfile(f'{TMP}/v2.out', np.uint32); ni = len(s['objects']); hit = q[ni * 2:ni * 2 + len(I)]; os.remove(f'{TMP}/v2.out'); np.savez(f'{TMP}/m0.npz', P=P, N=N, C=C, M=M, I=I, K=K, D=D, names=np.array(names), hit=hit); tick(t0, 'tris seen', (hit > 0).sum(), '/', len(I))
