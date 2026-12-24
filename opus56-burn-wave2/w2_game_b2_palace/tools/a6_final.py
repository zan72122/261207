"""工程A6：焼いた色ごと最後の簡略化 → 物質の光り方・ゆれの重みを付け、場所ごとの塊に分けて $W2TMP/out/world.npz へ"""
from a5_bake import *; from kit import develop
GLOSS = dict(pearl=(.34, .30), pearl_s=(.75, .75), nacre=(.62, .85), tile=(.55, .70), gold=(1, .05), s1_gold=(1, .05), rosegold=(1, .05), silverp=(1, .05), s1_inlay=(.9, .05), fish=(.4, .3), s4_roof=(.5, .5), s5_pane=(.8, .3), s5_milk=(.8, .7), s3_dew=(.7, .3), s6_shell=(.5, .3), aqua=(1, .2))
EMIT = dict(lamp=1., window=.9, windowc=.9, s4_lit=.9, s4_litc=.9, glow=1.)
SWAY = {'草むら': .16, '海草': .22, '藻': .16, '大昆布': .30, '帯昆布': .24, '羽藻': .12, 'あおさ': .10, 'ribB': .20, 'gra': .12, 'mos': .05, 'ane': .10, 'dai': .05, 'lil': .10, 'par': .035, 'fan': .045, '扇': .045, '花': .05, '管': .03, '貝の鉢': .06, '海草の株': .2, 'petal': 0}
def smooth_irr(I, N, c, s, a, ok, it=2):
    """焼きむら取り：地の色を割った光だけを、向きの近い隣どうしでならす。当たらなかった点は隣から埋める"""
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); e.sort(1); e = np.unique(e[:, 0] * (len(N) + 1) + e[:, 1]); i, j = e // (len(N) + 1), e % (len(N) + 1); w = np.clip((np.einsum('ij,ij->i', N[i], N[j]) - .7) / .3, 0, 1).astype(np.float32) + .02; A = coo_matrix((np.r_[w, w], (np.r_[i, j], np.r_[j, i])), shape=(len(N),) * 2).tocsr(); al = a + .03; X = np.c_[c / al, s / al, al].astype(np.float32); v = ok.astype(np.float32)
    for k in range(12):                 # 穴埋め
        b = v == 0
        if not b.any(): break
        d = A[b] @ v; g = d > 0; q = np.flatnonzero(b)[g]; X[q] = (A[q] @ (X * v[:, None])) / d[g][:, None]; v[q] = 1
    al = X[:, 6:]; X = X[:, :6]; d = np.asarray(A.sum(1)).ravel()[:, None] + 1e-6
    # 光の色（色み）はなだらか、明るさは細かい：色みは広く、明るさは段差を残してならす
    lw = np.array([.3, .55, .15], np.float32); Y = np.stack([X[:, :3] @ lw, X[:, 3:] @ lw], 1); H = np.concatenate([X[:, :3], X[:, 3:]], 1)
    for k in range(it * 4): H = .25 * H + .75 * (A @ H) / d
    for k in range(it): M = (A @ Y) / d; g = np.exp(-((M - Y) / (.35 * np.abs(M) + .02)) ** 2 * .5); Y = Y + .65 * (M - Y) * np.maximum(g, .3)
    HY = np.stack([H[:, :3] @ lw, H[:, 3:] @ lw], 1); X = np.concatenate([H[:, :3] / np.maximum(HY[:, :1], 1e-5) * Y[:, :1], H[:, 3:] / np.maximum(HY[:, 1:], 1e-5) * Y[:, 1:]], 1)
    return X[:, :3] * al, X[:, 3:] * al
def disp(c):
    """線形の放射 → 表示の値（B2 と同じ階調）"""
    out = np.zeros(c.shape, np.float32)
    for a in range(0, len(c), 500000): out[a:a + 500000] = develop(c[a:a + 500000])
    return out
def params(mat, MK):
    p = np.zeros((len(mat), 4), np.float32)
    for k, n in enumerate(MK):
        w = mat == k
        if n in GLOSS: p[w, 0], p[w, 1] = GLOSS[n]
        if n in EMIT: p[w, 3] = EMIT[n]
    return p
if __name__ == '__main__':
    t0 = time.time(); KF, KB, KC = [float(x) for x in (sys.argv[1:] + ['1.6', '.0026', '7'][len(sys.argv) - 1:])]; z = np.load(f'{TMP}/m1.npz'); P, N, M, I, K, D, d, R, nm = (z[k] for k in ('P', 'N', 'M', 'I', 'K', 'D', 'd', 'R', 'names')); O, m, L, tr = world2(); MK = list(m); f = f'{TMP}/m2.npz'
    if os.path.exists(f) and os.path.getmtime(f) > os.path.getmtime(f'{TMP}/m1.npz'): q = np.load(f); X, lit = q['X'], q['lit']
    else: c, s = smooth_irr(I, N, R[:, :3], R[:, 3:6], R[:, 6:9], R[:, -1] > 0, 3); X = disp(c); lum = lambda a: a @ [.3, .55, .15]; lit = np.clip(lum(s) / np.maximum(lum(c), 1e-5), 0, 1).astype(np.float32); np.savez(f, X=X, lit=lit)
    tick(t0, 'display', X.mean(0))
    big = D[K, 1] == 0; b = np.flatnonzero(np.r_[True, np.diff(K) != 0, True]); kb = K[b[:-1]]; isb = D[kb, 1] == 0; W = P.copy(); vb = np.unique(I[big]); W[vb] = warp(P[vb]); er = np.where(isb, KB, KF * PX * np.maximum(D[kb, 0], DMIN)); A = np.c_[N, X, lit * .5]; J, r = simp(b, I, W, A, [.35, .35, .35, KC, KC, KC, KC * .6], er, sloppy=1); K = np.repeat(kb, np.diff(r)); tick(t0, 'simplified', len(I), '→', len(J), 'big', int(np.diff(r)[isb].sum()))
    J, P, N, X, lit, M, d = compact(J, P, N, X, lit, M, d); pr = params(M, MK); by = np.zeros(len(P), np.int32); by[J.ravel()] = np.repeat(K, 3); lo = np.full(len(nm), 1e9); hi = np.full(len(nm), -1e9); np.minimum.at(lo, by, P[:, 1]); np.maximum.at(hi, by, P[:, 1])
    for k, (j, i) in enumerate(nm):
        a = [v for q, v in SWAY.items() if O[j]['name'].startswith(q)]
        if a and a[0]: w = np.flatnonzero(by == k) if False else None
    amp = np.array([next((v for q, v in SWAY.items() if O[j]['name'].startswith(q)), 0.) for j, i in nm]); H = np.maximum(hi - lo, 1e-3); y = (P[:, 1] - lo[by]) / H[by]; pr[:, 2] = np.clip(y * np.sqrt(np.clip(amp[by] * H[by], 0, .42) / .42), 0, 1); st = {}
    for k, n in zip(*np.unique(K, return_counts=True)): o = O[nm[k][0]]; q = f"s{o['sec']}/{o['name']}"; st[q] = st.get(q, 0) + int(n)
    print(sorted(((b, a) for a, b in st.items()), reverse=True)[:30])
    if os.environ.get('DRY'): sys.exit()
    os.makedirs(f'{TMP}/out', exist_ok=True); np.savez(f'{TMP}/out/world.npz', P=P, N=N, X=X, lit=lit, pr=pr, I=J, K=K, d=d, M=M); tick(t0, 'done', len(P), len(J))
