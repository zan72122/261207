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
lum = lambda a: a @ np.array([.3, .55, .15])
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
# 主役のまわり（母貝の岩など）は細かいまま残す：許す誤差に掛ける値
HERO = {'s1_sprock': .30, '仰向け帆立': .5, 'ヤドカリ': .5, '割れ壺': .5, '親柱': .6, '縁': .6, '岩': .5, '小石': .6, 's1_shn': .7, '真珠塔': .35, '帆船': .5, '天幕': .6, 'top': .45, 'daiA': .7, 'daiD': .7, 's6_seabed': 2.6, 'cypA': 1.5, 'cypB': 1.3, '弧': 1.4, '頭': 1.35, '尖': 1.35, '骨': 1.4, '軒': 1.4, '楼': 1.4, '胸壁': 1.3}      # 1 より大きい物は粗くてよい
if __name__ == '__main__':
    t0 = time.time(); KF, KB, KC = [float(x) for x in (sys.argv[1:] + ['1.6', '.0026', '7'][len(sys.argv) - 1:])]; z = np.load(f'{TMP}/m1.npz'); P, N, M, I, K, D, d, R, nm = (z[k] for k in ('P', 'N', 'M', 'I', 'K', 'D', 'd', 'R', 'names')); O, m, L, tr = world2(); MK = list(m); f = f'{TMP}/m2.npz'
    # 捨てる物：球の部品（beads で並べ直す）、床の絵で置き換える敷石、もう一度撃っても見えなかった面
    from b1_beads import isball; vh = np.load(f'{TMP}/m1v.npy')[:, 0]; ob = np.array([j for j, i in nm]); ball = np.array([isball(O[j]) for j in ob]); tl = np.array([is_floor(O[j]) or O[j]['name'] in FLOOR1 for j in ob]); cz = P[I][:, :, 2].mean(1); dr = np.array([O[j]['name'] == 's1_drip' for j in ob]); drop = ball[K] | dr[K] | (tl[K] & (cz < ZN2) & (cz > ZF)); from mom_pearls import lidside; ctr = P[I].mean(1).astype(np.float64); gp = np.array([O[j]['name'].startswith('育つ真珠') for j in ob]); drop |= gp[K] & lidside(ctr); gr = np.array([O[j]['name'] in ('s6_seabed', 's3_floor0', 's1_sprock') for j in ob]); kp = ring(P, I, ((vh > 0) | (gr[K] & (np.hypot(ctr[:, 0] - 4.35, ctr[:, 2] - 1.25) < 1.5))) & ~drop, 1) & ~drop; print('捨てる 球', ball[K].sum(), '敷石', (tl[K] & drop).sum(), '見えない', (~kp & ~drop).sum(), '残り', kp.sum())
    if os.path.exists(f) and os.path.getmtime(f) > os.path.getmtime(f'{TMP}/m1.npz'): q = np.load(f); X, lit = q['X'], q['lit']
    else: c, s = smooth_irr(I, N, R[:, :3], R[:, 3:6], R[:, 6:9], (R[:, -1] > 0) & (R[:, :3].sum(1) > .004 * R[:, 6:9].sum(1) + 1e-5), 3); X = disp(c); lum = lambda a: a @ [.3, .55, .15]; lit = np.clip(lum(s) / np.maximum(lum(c), 1e-5), 0, 1).astype(np.float32); np.savez(f, X=X, lit=lit)
    tick(t0, 'display', X.mean(0))
    bz = np.load(f'{TMP}/beads.npz')
    if 'ball' in bz and bz['ball'].any():       # 球の並べ役へ回した「網の中の球」の面は、網の側から消す
        from scipy.spatial import cKDTree; BP, BR = bz['P'][bz['ball']], bz['r'][bz['ball']]; w = np.flatnonzero(kp); ct = P[I[w]].mean(1); fn = ntri(P, I[w]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12); hit = np.zeros(len(w), bool); T = cKDTree(BP)
        dd, ii = T.query(ct, k=6, distance_upper_bound=float(BR.max()) * 1.1)
        for a in range(6): g = np.isfinite(dd[:, a]); q = ii[g, a]; v = ct[g] - BP[q]; l = dd[g, a]; hit[g] |= (np.abs(l - BR[q]) < .10 * BR[q] + .004) & (np.abs((v * fn[g]).sum(1)) > .80 * l)
        kp[w[hit]] = False; print('網から外した球の面', hit.sum(), '球', len(BP))
    from kelp import NAMES as KN; klp = np.array([O[j]['name'].startswith(KN) for j in ob]); kp &= ~klp[K]; kp &= ~np.isin(K, np.concatenate([np.load(f'{TMP}/{f_}.npz')['R'] for f_ in ('refine', 'rho', 'coral') if os.path.exists(f'{TMP}/{f_}.npz')] or [[-1]]))      # 大昆布と草むらは kelp.py の軽い葉で作り直す
    I, K = I[kp], K[kp]; bed = np.array([O[j]['name'].startswith(('s6_seabed', 's1_bed', 's1_sh')) for j in ob]); vb = np.unique(I[bed[K]]); fz = np.load(f'{TMP}/floor.npz'); from scipy.spatial import cKDTree
    for nm_ in ('path', 'corr'): G = (fz[nm_][:, 2:-2] if nm_ == 'path' else fz[nm_]).reshape(-1, 3); dd, ii = cKDTree(G[:, [0, 2]]).query(P[vb][:, [0, 2]], distance_upper_bound=.13); w = np.isfinite(dd); q = vb[w]; P[q, 1] = np.minimum(P[q, 1], G[ii[w], 1] - .10); print('床の下へ下げた砂', nm_, w.sum())
    vb = np.unique(I[np.array([O[j]['name'] == '基壇' for j in ob])[K]]); P[vb, 1] -= .03; print('段の下の土台を下げた', len(vb))      # 段の面から数 mm 出て点線に見えていた
    # 丸い刈り込み珊瑚：近くの株の粒は b2_polyps.py で球として並べるので、網の粒（小さな島）は外す。遠い株は、粒を外して玉を粒の色と大きさにする
    from scipy.sparse.csgraph import connected_components as cc_; from scipy.sparse import coo_matrix as coo_; pt = set(map(tuple, np.load(f'{TMP}/polyps.npz')['T'].tolist())) if os.path.exists(f'{TMP}/polyps.npz') else set(); bb0 = np.flatnonzero(np.r_[True, np.diff(K) != 0, True]); dl = np.zeros(len(I), bool); kof = {}
    for a_, b_ in zip(bb0[:-1], bb0[1:]):
        k = K[a_]
        if O[nm[k][0]]['name'] not in ('topA', 'topB', 'topC'): continue
        kof[tuple(nm[k])] = k; u, r = np.unique(I[a_:b_], return_inverse=True); r = r.reshape(-1, 3); _, w = np.unique(np.round(P[u] / 4e-5).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); e = np.concatenate([w[r[:, [0, 1]]], w[r[:, [1, 2]]]]); _, c_ = cc_(coo_((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(w.max() + 1,) * 2), directed=False); cv = c_[w]; n_ = cv.max() + 1; l_ = np.full((n_, 3), 1e9); h_ = -l_; np.minimum.at(l_, cv, P[u]); np.maximum.at(h_, cv, P[u]); ext = np.linalg.norm(h_ - l_, axis=1); dl[a_:b_] = (ext < .30 * ext.max())[cv[r[:, 0]]]
        sm = (ext < .30 * ext.max())[cv]
        if not sm.any() or sm.all(): continue
        co = np.median(X[u[sm]], 0); bi = np.flatnonzero(~sm); q_ = X[u[bi]]; g_ = lum(q_) / max(np.median(lum(q_)), 1e-3); near_ = tuple(nm[k]) in pt; up_ = P[u[bi], 1] > np.percentile(P[u[sm], 1], 2); mx_ = (.80 if near_ else .85) * up_[:, None]; X[u[bi]] = np.clip(q_ * (1 - mx_) + co * np.clip(g_, .8, 1.25)[:, None] * (.86 if near_ else 1.) * mx_, 0, 1)
        if not near_: P[u[bi]] += N[u[bi]] * (.05 * up_[:, None])
    I, K = I[~dl], K[~dl]; print('外した花びらの面', dl.sum(), '株', len(kof), '/', len(pt))
    # 砂浜の絵（f2_sand.py）を貼る範囲の砂は、色を気にせず形だけで面を減らす
    from f2_sand import sandy, LO as SL, HI as SH; sd = np.array([sandy(O[j]) or O[j]['name'].startswith(('s3_pave', 'stone')) for j in ob])      # 敷石も砂の絵（石ごと写してある）を貼る
    q = P[I][:, :, [0, 2]]; ins = sd[K] & (q > SL + .3).all((1, 2)) & (q < SH - .3).all((1, 2)) & (np.abs(P[I][:, :, 1]) < 4).all(1); od = np.lexsort((~ins, K)); I, K, ins = I[od], K[od], ins[od]
    big = D[K, 1] == 0; b = np.flatnonzero(np.r_[True, (np.diff(K) != 0) | (np.diff(ins.astype(int)) != 0), True]); kb = K[b[:-1]]; ib = ins[b[:-1]]; isb = D[kb, 1] == 0; W = P.copy(); vb = np.unique(I[big]); W[vb] = warp(P[vb]); A = np.c_[N, X, lit * .5]; dk = np.maximum(D[kb, 0], DMIN); FK, FC = [float(x) for x in os.environ.get('W2FAR', '2.0,6').split(',')]
    # 近い物は形をほどほどに、遠い宮殿と街（面の数は少ない）は形も色もこまかく残す
    er = np.where(isb, KB, np.where(dk > 24, FK, KF) * PX * (dk + np.where(dk > 24, 0, .8))); hero = np.array([next((v for q, v in HERO.items() if O[ob[k]]['name'].startswith(q)), 1.) for k in kb]); er = er * hero; Js, ks = [], []
    fw = (dk > 24) & ~isb; hw = ~fw & (hero < 1)
    fw &= ~ib; hw &= ~ib; er = np.where(ib, float(os.environ.get('W2SAND', '9')) * PX * np.where(isb, 1, dk + .8), er); Ss = []; sw_ = np.array([O[ob[k]]['name'].startswith(('s2_steps', 's2_stair')) for k in kb]) & ~fw & ~hw & ~ib      # 長い段は継ぎ目が割れないように減らす
    for w, kc, sl in (fw, FC, 1), (~fw & ~hw & ~ib & ~sw_, KC, 1), (hw, KC, 0), (sw_, KC, 2), (ib, 0, 1):
        sel = np.flatnonzero(w); 
        if not len(sel): continue
        idx = np.concatenate([np.arange(b[q], b[q + 1]) for q in sel]); bb = np.r_[0, np.cumsum(b[sel + 1] - b[sel])]; nw = .35 if kc else .12; j_, r_ = simp(bb, I[idx], W, A, [nw, nw, nw, kc, kc, kc, kc * .6], er[sel], sloppy=sl); Js.append(j_); ks.append(np.repeat(kb[sel], np.diff(r_))); Ss.append(np.full(len(j_), kc == 0)); print('遠い' if kc == FC else '砂' if kc == 0 else '近い' if sl == 1 else '段' if sl else '主役', len(idx), '→', len(j_))
    J = np.concatenate(Js); K = np.concatenate(ks); SN = np.concatenate(Ss); od = np.argsort(K, kind='stable'); J, K, SN = J[od], K[od], SN[od]
    # いちばん近づいても数画素にしかならない島（粒・しずくのかけら）は捨てる
    from scipy.sparse.csgraph import connected_components; e_ = np.concatenate([J[:, [0, 1]], J[:, [1, 2]]]); _, cc = connected_components(coo_matrix((np.ones(len(e_), np.int8), (e_[:, 0], e_[:, 1])), shape=(len(P),) * 2), directed=False); c_ = cc[J.ravel()]; lo_ = np.full((cc.max() + 1, 3), 1e9, np.float32); hi_ = -lo_; [np.minimum.at(lo_[:, a], c_, P[J.ravel()][:, a]) for a in range(3)]; [np.maximum.at(hi_[:, a], c_, P[J.ravel()][:, a]) for a in range(3)]; ce = cc[J[:, 0]]; sz = np.linalg.norm(hi_ - lo_, axis=1)[ce]; dd_ = np.maximum(D[K, 0], DMIN); PI = float(os.environ.get('W2ISL', 14)); g = (sz > PI * PX * (dd_ + .8)) | (D[K, 1] == 0); cy = np.array([O[ob[k]]['name'].startswith('cyp') for k in range(len(nm))])[K] & ~g; h_ = np.random.default_rng(2).random(cc.max() + 1)[ce]; g |= cy & (h_ < .5); print('小さな島を捨てる', (~g).sum(), '糸杉の葉 残す', (cy & (h_ < .5)).sum(), '株', len(np.unique(K[cy]))); J, K, SN = J[g], K[g], SN[g]
    import poke; pk = poke.poke(P, J, K, X, [k for k in range(len(nm)) if O[ob[k]]['name'].startswith(poke.NAMES)]); print('外へ突き出た貝の内壁', pk.sum()); J, K, SN = J[~pk], K[~pk], SN[~pk]
    tick(t0, 'simplified', len(I), '→', len(J))
    q = [np.load(f'{TMP}/{f_}.npz') for f_ in ('blades', 'fans', 'refine', 'coral', 'patch') if os.path.exists(f'{TMP}/{f_}.npz')]; o_ = np.cumsum([0] + [len(a_['P']) for a_ in q]); q = {k_: np.concatenate([a_[k_] + (o_[e_] if k_ == 'I' else 0) for e_, a_ in enumerate(q)]) for k_ in ('P', 'N', 'K', 'I', 'c', 'lit', 'mat')}; qK, qI = q['K'], q['I']; w = qK[qI[:, 0]] >= 0; qI = qI[w]; J = np.concatenate([J, qI + len(P)]); K = np.r_[K, qK[qI[:, 0]]]; SN = np.r_[SN, np.zeros(len(qI), bool)]; P, N, X, lit, M, d = np.r_[P, q['P']], np.r_[N, q['N']], np.r_[X, disp(q['c']).astype(X.dtype)], np.r_[lit, q['lit']], np.r_[M, q['mat'].astype(M.dtype)], np.r_[d, D[np.maximum(qK, 0), 0].astype(d.dtype)]; od = np.argsort(K, kind='stable'); J, K, SN = J[od], K[od], SN[od]; print('海草と草むら', len(np.unique(qK)), '株', len(qI), '三角')
    J, P, N, X, lit, M, d = compact(J, P, N, X, lit, M, d); pr = params(M, MK); by = np.zeros(len(P), np.int32); by[J.ravel()] = np.repeat(K, 3); lo = np.full(len(nm), 1e9); hi = np.full(len(nm), -1e9); np.minimum.at(lo, by, P[:, 1]); np.maximum.at(hi, by, P[:, 1])
    for k, (j, i) in enumerate(nm):
        a = [v for q, v in SWAY.items() if O[j]['name'].startswith(q)]
        if a and a[0]: w = np.flatnonzero(by == k) if False else None
    amp = np.array([next((v for q, v in SWAY.items() if O[j]['name'].startswith(q)), 0.) for j, i in nm]); H = np.maximum(hi - lo, 1e-3); y = (P[:, 1] - lo[by]) / H[by]; pr[:, 2] = np.clip(y * np.sqrt(np.clip(amp[by] * H[by], 0, .42) / .42), 0, 1); st = {}
    for k, n in zip(*np.unique(K, return_counts=True)): o = O[nm[k][0]]; q = f"s{o['sec']}/{o['name']}"; st[q] = st.get(q, 0) + int(n)
    print(sorted(((b, a) for a, b in st.items()), reverse=True)[:30])
    if os.environ.get('DRY'): sys.exit()
    X = np.maximum(X, np.array([.125, .115, .175], X.dtype))      # 影の底は黒ではなく、暗い青紫で止める
    os.makedirs(f'{TMP}/out', exist_ok=True); np.savez(f'{TMP}/out/world.npz', P=P, N=N, X=X, lit=lit, pr=pr, I=J, K=K, d=d, M=M, sand=SN); tick(t0, 'done', len(P), len(J))
