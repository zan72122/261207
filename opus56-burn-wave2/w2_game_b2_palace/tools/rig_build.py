"""姫に骨を入れる。詰め込み済みの姫（右手を上げた姿）を、元の体の骨と重みで「基準の姿勢」へ戻し、骨 56 本＋スカートの籠の骨 192 本の重みを付け、
脚・靴・ペチコートを足して $W2TMP/glb へ書き戻す（元は $W2TMP/pr0 に控えた物だけを読む。何度走らせても同じ結果）。骨の向きは基準の姿勢ですべて体の軸にそろえる（回転なし）"""
import os, sys, json, pickle, time; import numpy as np; from scipy.spatial import cKDTree, ConvexHull
TMP = os.environ.get('W2TMP', '/tmp/claude-0/s/082130935698/scratchpad/w2'); B2 = os.environ.get('B2ROOT', '/tmp/claude-0/s/082130935698/scratchpad/B'); sys.path[:0] = [B2 + '/forge', B2]; os.chdir(B2 + '/forge')
import stance; from witness import catmull, tris; from kit import rot, normals, ss
t0 = time.time(); IN = f'{TMP}/pr0'; OUT = f'{TMP}/glb'; NA, NB = 24, 8; X_ = lambda a: rot([1, 0, 0], a)
# ── 骨の名簿：元の 163 本 → 56 本
def alias(k):
    s = k[-2:] if k[-2:] in ('.L', '.R') else ''; b = k[:-2] if s else k
    if b in ('root', 'pelvis', 'spine05'): return 'hips'
    if b in ('spine04', 'spine03'): return 'spine'
    if b in ('spine02', 'breast'): return 'chest'
    if b == 'spine01': return 'upperChest'
    if b.startswith('neck'): return 'neck'
    if b in ('clavicle', 'shoulder01'): return 'shoulder' + s
    for a, c in (('upperarm01', 'upperArm'), ('upperarm02', 'upperArmTwist'), ('lowerarm01', 'lowerArm'), ('lowerarm02', 'lowerArmTwist'), ('wrist', 'hand'), ('metacarpal', 'hand'), ('upperleg', 'thigh'), ('lowerleg', 'shin'), ('foot', 'foot'), ('toe', 'toe')):
        if b.startswith(a): return c + s
    if b.startswith('finger'): return ['thumb', 'index', 'middle', 'ring', 'little'][int(b[6]) - 1] + b[8] + s
    return 'head'
PAR = dict(hips=None, spine='hips', chest='spine', upperChest='chest', neck='upperChest', head='neck'); HEADJ = dict(hips='spine05', spine='spine04', chest='spine02', upperChest='spine01', neck='neck01', head='head')
for s in ('.L', '.R'):
    for a, p, h in (('shoulder', 'upperChest', 'clavicle'), ('upperArm', 'shoulder', 'upperarm01'), ('upperArmTwist', 'upperArm', 'upperarm02'), ('lowerArm', 'upperArm', 'lowerarm01'), ('lowerArmTwist', 'lowerArm', 'lowerarm02'), ('hand', 'lowerArm', 'wrist'), ('thigh', 'hips', 'upperleg01'), ('shin', 'thigh', 'lowerleg01'), ('foot', 'shin', 'foot'), ('toe', 'foot', 'toe2-1')):
        PAR[a + s] = p if p in ('upperChest', 'hips') else p + s; HEADJ[a + s] = h + s
    for i, f in enumerate(('thumb', 'index', 'middle', 'ring', 'little')):
        for k in '123': PAR[f + k + s] = ('hand' if k == '1' else f + str(int(k) - 1)) + s; HEADJ[f + k + s] = f'finger{i + 1}-{k}{s}'
JN = list(PAR); JI = {k: i for i, k in enumerate(JN)}; print('骨', len(JN))
D = pickle.load(open(f'{IN}/posed.pkl', 'rb')); V, w, M, Jr = D['V'], D['w'], D['M'], {k: (np.asarray(a) * .1, np.asarray(b) * .1) for k, (a, b) in D['J'].items()}
R0 = rot([0, 1, 0], -stance.YAW); T0 = np.eye(4); T0[:3, :3] = R0; T0[:3, 3] = -R0 @ stance.ORIGIN
A = D['acc'].copy(); A[:, :3, 3] *= .1; A = np.einsum('ij,njk->nik', T0, A); Mb = {k: T0 @ np.block([[m[:3, :3], m[:3, 3:] * .1], [np.zeros((1, 3)), 1]]) for k, m in M.items()}
W = np.zeros((len(V), len(JN)))
for k, l in w.items():
    if l and k in D['bones']: a = np.array(l); np.add.at(W[:, JI[alias(k)]], a[:, 0].astype(int), a[:, 1])
W[W.sum(1) < 1e-6, 0] = 1; W /= W.sum(1, keepdims=True)
J = {k: Jr[HEADJ[k]][0].copy() for k in JN}; J['hips'] = np.array([0, (J['thigh.L'][1] + J['thigh.R'][1]) / 2 + .012, J['thigh.L'][2]])
z_ = np.load(f'{IN}/base.npz'); F, G = z_['F'], z_['G']      # 基準人体（MakeHuman/MPFB2、CC0）の面。元の作業場が無くても動くよう控えた物
F = F[G == 'body']; u = np.unique(F); r = np.full(len(V), -1); r[u] = np.arange(len(u)); v0, f0 = V[u], r[F]; at = (A[u, :3].reshape(-1, 12), W[u]); v1, f1, A1, W1 = catmull(v0, f0, *at); v2, f2, A2, W2 = catmull(v1, f1, A1, W1); A2 = A2.reshape(-1, 3, 4); Q2 = np.einsum('nij,nj->ni', A2[:, :, :3], v2) + A2[:, :, 3]; W2 = np.maximum(W2, 0); print('密な体', len(v2), '姿勢あり', Q2.min(0).round(3), Q2.max(0).round(3))
# ── かかとのある靴に合わせて、基準の足を爪先立ちぎみに（足首の高さは変えない）
HEEL = 24.
def heel(P, Wt):
    P = P.copy()
    for s in ('.L', '.R'):
        a, b = J['foot' + s], J['toe' + s]; R = X_(HEEL); wf = Wt[:, JI['foot' + s]] + Wt[:, JI['toe' + s]]; q = (P - a) @ R.T + a; b2 = R @ (b - a) + a; wt = Wt[:, JI['toe' + s]]; q2 = (P - a) @ (R @ X_(0)).T + a; q2 = (q2 - b2) @ X_(-HEEL).T + b2; t = (wt / np.maximum(wf, 1e-6))[:, None]; P = P * (1 - wf[:, None]) + (q * (1 - t) + q2 * t) * wf[:, None]
    return P
vh = heel(v2, W2); [J.__setitem__('toe' + s, X_(HEEL) @ (J['toe' + s] - J['foot' + s]) + J['foot' + s]) for s in ('.L', '.R')]; sole = {s: vh[(W2[:, JI['foot' + s]] + W2[:, JI['toe' + s]]) > .9][:, 1].min() for s in ('.L', '.R')}; print('足の裏', sole)
# ── 部品
MF = {e['name']: e for e in json.load(open(f'{IN}/manifest.json'))}
def rd(n): e = MF[n]; b = open(f'{IN}/{n}.bin', 'rb').read(); return {k: np.frombuffer(b, dtype=t, count=l // np.dtype(t).itemsize, offset=o).reshape(-1, m).copy() for k, (o, l, t, m) in e['attrs'].items()}
def top4(W): i = np.argsort(-W, 1)[:, :4]; q = np.take_along_axis(W, i, 1); q[q < .012] = 0; q /= q.sum(1, keepdims=True); return i.astype(np.uint8), q
def unpose(P, N, A): R = A[:, :, :3]; Ri = np.linalg.inv(R); p = np.einsum('nij,nj->ni', Ri, P - A[:, :, 3]); n = np.einsum('nji,nj->ni', R, N); return p, n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
arm = lambda s: [JI[k] for k in JN if k.endswith(s) and not k.startswith(('thigh', 'shin', 'foot', 'toe', 'shoulder'))]; dom = np.argmax(W2, 1); ALLARM = arm('.L') + arm('.R')
def near(P, sel=None, k=8, smooth=.006): i0 = np.arange(len(Q2)) if sel is None else np.flatnonzero(sel); d, i = cKDTree(Q2[i0]).query(P, k=k); q = 1 / (d + smooth) ** 2; q /= q.sum(1, keepdims=True); i = i0[i]; return (A2[i] * q[..., None, None]).sum(1), (W2[i] * q[..., None]).sum(1)
def rigid(n, k): return np.tile(Mb[HEADJ[k] if k != 'head' else 'head'][:3], (n, 1, 1)), np.tile(np.eye(len(JN))[JI[k]], (n, 1))
def blend(L): Ws = sum(np.asarray(c)[:, None] * np.eye(len(JN))[JI[k]] for k, c in L); return sum(np.asarray(c)[:, None, None] * Mb[HEADJ[k]][:3] for k, c in L), Ws
def hairw(P): h = ss(1.17, 1.43, P[:, 1]); c = (1 - h) * ss(.98, 1.16, P[:, 1]); return [('head', h), ('upperChest', c), ('chest', 1 - h - c)]
MAN = [e for e in json.load(open(f'{OUT}/manifest.json')) if not e['name'].startswith('pr_') and e['name'] != 'rig']
def out(name, at, I, tex=None, extra=None, grp='princess'):
    at = {k: np.ascontiguousarray(a) for k, a in at.items() if a is not None}; e = dict(name=name, n=len(at['POSITION']), nt=len(I) // 3 if I.ndim == 1 else len(I), attrs={}, tex=tex, extra=extra, group=grp, skin=1); f = open(f'{OUT}/{name}.bin', 'wb'); o = 0
    for k, a in list(at.items()) + [('INDEX', I.astype(np.uint32).ravel())]: b = a.tobytes(); f.write(b); e['attrs'][k] = [o, len(b), str(a.dtype), a.shape[1] if a.ndim > 1 else 1]; o += len(b)
    f.close(); MAN.append(e); print(name, e['n'], e['nt'])
def skin(at, Wr): i, q = top4(Wr); at['JOINTS_0'] = i; at['WEIGHTS_0'] = q.astype(np.float32); return at
body_arm = np.isin(dom, ALLARM); R_ = {}
for n in ('face', 'eyes', 'lash', 'jewel', 'body', 'bodice', 'sleeves', 'hair', 'fiber'):
    q = rd('pr_' + n); P, N = q['POSITION'].astype(float), q['NORMAL'].astype(float)
    if n in ('eyes', 'lash'): a, wr = rigid(len(P), 'head')
    elif n == 'jewel': a, wr = near(P, ~body_arm); ah, wh = rigid(len(P), 'head'); k = ((P[:, 1] > 1.42) | (np.abs(P[:, 0] - .03) > .062) & (P[:, 1] > 1.385))[:, None]; a = np.where(k[..., None], ah, a); wr = np.where(k, wh, wr)
    elif n == 'bodice':
        a, wr = near(P, ~body_arm, 24, .03); lo = 1 - ss(.99, 1.10, P[:, 1]); hb = np.eye(len(JN))[0]; wr = wr * (1 - lo[:, None]) + hb * lo[:, None]; a = a * (1 - lo[:, None, None]) + Mb['spine05'][:3] * lo[:, None, None]
    elif n == 'sleeves':
        a, wr = np.zeros((len(P), 3, 4)), np.zeros((len(P), len(JN)))
        for s, m in (('.L', P[:, 0] > 0), ('.R', P[:, 0] <= 0)): k = np.isin(dom, [JI[b + s] for b in ('shoulder', 'upperArm', 'upperArmTwist')]) | (np.isin(dom, [JI['upperChest'], JI['chest']]) & (v2[:, 0] * (1 if s == '.L' else -1) > .07)); a[m], wr[m] = near(P[m], k, 40, .03)
    elif n in ('hair', 'fiber'): a, wr = blend(hairw(P))
    else: a, wr = near(P)
    p, nn = unpose(P, N, a)
    if n == 'sleeves':      # 右袖は、腕をのばした形で縫われているので、下ろした左袖の鏡写しに替える
        I0 = q['INDEX'].reshape(-1, 3); Lm = P[:, 0] > 0; tl = I0[Lm[I0].all(1)]; uq, iv = np.unique(tl, return_inverse=True); iv = iv.reshape(-1, 3); m_ = len(uq); mir = [JI[k[:-2] + ('.R' if k.endswith('.L') else '.L')] if k.endswith(('.L', '.R')) else JI[k] for k in JN]; uvL = q['TEXCOORD_0'][uq]; print('袖の番地', uvL.min(0), uvL.max(0)); uvR = uvL.copy(); uvR[:, 1] = (uvL[:, 1] + .5) % 1; wr = np.concatenate([wr[uq], wr[uq][:, mir]]); p = np.concatenate([p[uq], p[uq] * [-1, 1, 1]]); nn = np.concatenate([nn[uq], nn[uq] * [-1, 1, 1]]); q['TEXCOORD_0'] = np.concatenate([uvL, uvR]).astype(np.float32); q['_PARAM'] = np.concatenate([q['_PARAM'][uq]] * 2); q['INDEX'] = np.concatenate([iv, iv[:, ::-1] + m_]).ravel()
    if n == 'body':         # 腕を下ろすと見える、髪と袖の裏の穴を、元の体の網でふさぐ（1 mm 沈める）
        d1, i1 = cKDTree(p).query(v1); nn1 = normals(v1, tris(f1)); dm1 = np.argmax(W1, 1); up = np.isin(dm1, ALLARM) | (np.isin(dm1, [JI[k] for k in ('upperChest', 'chest', 'neck', 'shoulder.L', 'shoulder.R')]) & (v1[:, 1] > 1.12)); T1 = tris(f1); fg = np.array([JN[j][:4] in ('thum', 'inde', 'midd', 'ring', 'litt') for j in dm1]); ed = np.linalg.norm(v1[T1[:, 0]] - v1[T1[:, 1]], axis=1); k = up[T1].all(1) & ~fg[T1].any(1) & (d1[T1].max(1) > np.maximum(.0035, ed * .75)); big = np.zeros(len(v1), bool); big[T1[k]] = True; ring = np.zeros(len(v1), bool); ring[T1[big[T1].any(1) & up[T1].all(1)]] = True; k = up[T1].all(1) & ~fg[T1].any(1) & ring[T1].all(1) & big[T1].any(1); T1 = T1[k]; uq, iv = np.unique(T1, return_inverse=True); o0 = len(p); print('ふさいだ三角形', len(T1)); p = np.concatenate([p, v1[uq] - nn1[uq] * .0012]); nn = np.concatenate([nn, nn1[uq]]); wr = np.concatenate([wr, np.maximum(W1[uq], 0)]); q['COLOR_0'] = np.concatenate([q['COLOR_0'], q['COLOR_0'][i1[uq]]]); q['_PARAM'] = np.concatenate([q['_PARAM'], q['_PARAM'][i1[uq]]]); q['INDEX'] = np.concatenate([q['INDEX'].ravel(), iv.ravel() + o0])
    q['POSITION'] = p.astype(np.float32); q['NORMAL'] = nn.astype(np.float32); I = q.pop('INDEX').ravel(); R_[n] = p
    if n in ('hair', 'fiber'): wr = blend(hairw(p))[1]
    if n == 'fiber': out('pr_fiber', q, I, e_['tex'], e_['extra'], e_['group']) if (e_ := MF['pr_fiber']) else 0; MAN[-1].pop('skin'); continue
    e = MF['pr_' + n]; out('pr_' + n, skin(q, wr), I, e['tex'], e['extra'], e['group'])
# ── スカート：面の上の番地 (a=まわり, b=腰→裾) で籠 24×8 の骨へ
q = rd('pr_skirt'); P, N, uv = q['POSITION'].astype(float), q['NORMAL'].astype(float), q['TEXCOORD_0'].astype(float); a, b = uv[:, 0] % 1, np.clip(uv[:, 1], 0, 1); lo = 1 - ss(0, .30, b); Hm = Mb['spine05'][:3]; I3 = np.eye(4)[:3]; hx = np.array([J['hips'][0], 0, 0]); As = Hm * lo[:, None, None] + I3 * (1 - lo)[:, None, None]; P, N = unpose(P, N, As); bk = np.linspace(0, 1, NB); T3 = cKDTree(np.c_[np.cos(a * 2 * np.pi), np.sin(a * 2 * np.pi), b * 3.2])
def smooth_surf(aa, bb, h=.16):      # ひだをならした面
    d, i = T3.query(np.c_[np.cos(aa * 2 * np.pi), np.sin(aa * 2 * np.pi), bb * 3.2], k=900); w_ = np.exp(-(d / h) ** 2); X = np.c_[np.ones(i.size), ]; pa = (a[i] - aa[:, None] + .5) % 1 - .5; pb = b[i] - bb[:, None]; o = np.zeros((len(aa), 3))
    for k in range(len(aa)): B = np.stack([np.ones(900), pa[k] * 6, pb[k] * 3, (pa[k] * 6) ** 2], 1); s = np.sqrt(w_[k] + 1e-9)[:, None]; o[k] = np.linalg.lstsq(B * s, P[i[k]] * s, rcond=None)[0][0]
    return o
# 仕立て直し：床に引く裾 → くるぶし丈（足の運びが見え、段でも踏まない）。ひだは元の布のまま、土台の形だけを変える
MA, MB = 48, 25; fa, fb = np.meshgrid(np.arange(MA) / MA, np.linspace(0, 1, MB), indexing='ij'); SG = smooth_surf(fa.ravel(), fb.ravel()).reshape(MA, MB, 3); HEM = .285
def tailor():
    c = SG[:, :1].mean(0, keepdims=True); th = fa * 2 * np.pi; r = np.hypot(SG[..., 0] - c[..., 0], SG[..., 2] - c[..., 2]); u = np.stack([(SG[..., 0] - c[..., 0]) / r, (SG[..., 2] - c[..., 2]) / r], -1); back = ss(-.05, -.9, np.cos(th)); R1 = r[:, -1:] * .90; R1 = np.minimum(R1, .435 + .095 * back[:, :1]); r0 = r[:, :1]; k = fb; rn = r0 + (R1 - r0) * (.62 * np.sin(k * np.pi / 2) ** 1.05 + .38 * k ** 1.7); w = np.clip(k * 3, 0, 1); rn = r * (1 - w) + rn * w; y0 = SG[:, :1, 1]; yn = y0 + (HEM - y0) * (k ** 1.02); yn = SG[..., 1] * (1 - w) + yn * w; return np.stack([c[..., 0] + u[..., 0] * rn, yn, c[..., 2] + u[..., 1] * rn], -1)
SN = tailor(); from scipy.ndimage import map_coordinates
def at2(G, a, b): g = np.concatenate([G[-3:], G, G[:4]]); return np.stack([map_coordinates(g[..., c], [(a % 1) * MA + 3, np.clip(b, 0, 1) * (MB - 1)], order=1, mode='nearest') for c in range(G.shape[2])], 1)
def fr(G): tu = np.roll(G, -1, 0) - np.roll(G, 1, 0); tv = np.gradient(G, axis=1); tu /= np.linalg.norm(tu, axis=2, keepdims=True); tv -= tu * (tu * tv).sum(2, keepdims=True); tv /= np.linalg.norm(tv, axis=2, keepdims=True); return np.stack([tu, tv, np.cross(tu, tv)], -1)
F0, F1 = fr(SG), fr(SN); RR_ = np.einsum('abik,abjk->abij', F1, F0).reshape(MA, MB, 9); d = P - at2(SG, a, b); Rv = at2(RR_, a, b).reshape(-1, 3, 3); P = at2(SN, a, b) + np.einsum('nij,nj->ni', Rv, d); N = np.einsum('nij,nj->ni', Rv, N); N /= np.linalg.norm(N, axis=1, keepdims=True); P[:, 1] = np.maximum(P[:, 1], .10); print('裾の高さ', np.percentile(P[b > .985, 1], [0, 50, 100]).round(3), '裾の奥行き', P[:, 2].min().round(3), P[:, 2].max().round(3))
ga, gb = np.meshgrid(np.arange(NA) / NA, bk, indexing='ij'); CG = at2(SN, ga.ravel(), gb.ravel()).reshape(NA, NB, 3); surf = lambda aa, bb: at2(SN, aa, bb)
def cagew(a, b):
    x = (a % 1) * NA; i = np.floor(x).astype(int); f = x - i; y = np.clip(b, 0, 1) * (NB - 1); j = np.minimum(np.floor(y).astype(int), NB - 2); g = y - j; idx = lambda i, j: (len(JN) + (i % NA) * NB + j).astype(np.uint8); return np.stack([idx(i, j), idx(i + 1, j), idx(i, j + 1), idx(i + 1, j + 1)], 1), np.stack([(1 - f) * (1 - g), f * (1 - g), (1 - f) * g, f * g], 1).astype(np.float32)
q['POSITION'], q['NORMAL'] = P.astype(np.float32), N.astype(np.float32); q['JOINTS_0'], q['WEIGHTS_0'] = cagew(a, b); I = q.pop('INDEX').ravel(); out('pr_skirt', q, I, MF['pr_skirt']['tex'])
sq = lambda c: np.sqrt(np.clip(np.asarray(c, float), 0, 1)); prm = lambda n, g, s=0.: np.tile((np.array([g, s, 0, 0]) * 255 + .5).astype(np.uint8), (n, 1)); col = lambda c, l: np.c_[sq(c), l].clip(0, 1)
def col8(c, l): return (np.c_[sq(np.broadcast_to(c, (len(l), 3))), l].clip(0, 1) * 255 + .5).astype(np.uint8)
def grid(nu, nv, wrap=False): i, j = np.meshgrid(np.arange(nu - (0 if wrap else 1)), np.arange(nv - 1), indexing='ij'); k = lambda i, j: (i % nu) * nv + j; return np.concatenate([np.stack([k(i, j), k(i + 1, j), k(i + 1, j + 1)], -1).reshape(-1, 3), np.stack([k(i, j), k(i + 1, j + 1), k(i, j + 1)], -1).reshape(-1, 3)])
def orient(P, I, c): n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); return I if (n * (P[I].mean(1) - c)).sum() > 0 else I[:, ::-1]
# ペチコート：スカートの 2 cm 内がわ。下の 2 段は細かなフリル
nu, nv = 168, 17; bb = np.r_[np.linspace(.30, .66, 5), np.linspace(.70, .83, 6), np.linspace(.86, .965, 6)]; aa = np.arange(nu) / nu; X = np.stack([surf(aa[::4], np.full(nu // 4, b_)) for b_ in bb], 1); ext = np.concatenate([X[-3:], X, X[:4]]); xp = np.arange(-3, nu // 4 + 4) * 4; X = np.stack([np.stack([np.interp(np.arange(nu), xp, ext[:, j, c]) for c in range(3)], 1) for j in range(nv)], 1); ce = X.mean(0, keepdims=True); rd_ = (X - ce) * [1, 0, 1]; rd_ /= np.linalg.norm(rd_, axis=2, keepdims=True); fr = np.where(bb < .68, 0, np.where(bb < .85, (bb - .70) / .13, (bb - .86) / .105)); wv = np.sin(aa * 2 * np.pi * 42)[:, None] * fr * .015 + np.sin(aa * 2 * np.pi * 17 + 1)[:, None] * fr * .006; X = X + rd_ * (-.052 + .006 * fr + wv * .8)[..., None]; X[..., 1] += .012
ga, gb = np.meshgrid(aa, bb, indexing='ij'); P = X.reshape(-1, 3); I = grid(nu, nv, True); I = I[~np.isin(I.min(1) % nv, (4, 10)) | True]; I = orient(P, I, P.mean(0)); N = normals(P, I); l = np.clip(.62 + .25 * np.tile(fr, nu) + 9 * wv.ravel(), .3, 1.); C = np.array([.80, .66, .665]) * (.66 + .34 * np.clip(.55 + .45 * np.tile(fr, nu) + 16 * wv.ravel(), 0, 1))[:, None]; ji, jw = cagew(ga.ravel(), gb.ravel()); out('pr_petti', dict(POSITION=P.astype(np.float32), NORMAL=N.astype(np.float32), COLOR_0=col8(C, l), _PARAM=prm(len(P), .10, .10), JOINTS_0=ji, WEIGHTS_0=jw), I)
# 袖の絵：元の姿では左袖に髪の影と体のめりこみが焼きこまれている。腕を下ろすと見えるので、その所だけ右袖の布で張りかえる
# 顔：止まった一枚のために焼いた髪の影（青紫）が、動くと痣のように見えるので、肌の低い周波数だけ暖かい側へ戻す。髪の下地の絵は少しだけ強く縮める
from PIL import Image; from scipy.ndimage import gaussian_filter
im = np.array(Image.open(f'{IN}/pr_face.webp').convert('RGBA')).astype(np.float32); rgb = im[..., :3] / 255; low = np.stack([gaussian_filter(rgb[..., c], 22) for c in range(3)], -1); lum = low @ np.array([.3, .55, .15]); want = np.stack([lum * 1.17, lum * .955, lum * .835], -1); cool = np.clip((low[..., 2] / np.maximum(low[..., 0], .01) - .69) / .10, 0, 1) * np.clip((lum - .35) / .1, 0, 1); hf = np.abs(rgb - low).max(-1); keep = gaussian_filter((hf > .16).astype(np.float32), 8); w = np.clip(cool * (1 - 2.5 * keep), 0, 1)[..., None]; up = 1 + .10 * w * np.clip((.72 - lum) / .15, 0, 1)[..., None]; out_ = rgb * (1 - w) + rgb * (want / np.maximum(low, .02)) * up * w; print('顔の青みを戻した画素', float((w > .3).mean().round(3))); im[..., :3] = out_.clip(0, .985) * 255; Image.fromarray((im + .5).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/pr_face.webp', 'WEBP', quality=92, method=6, exact=True, alpha_quality=90)
if os.path.exists(f'{IN}/pr_hair.webp') is False: import shutil; shutil.copy(f'{OUT}/pr_hair.webp', f'{IN}/pr_hair.webp')
Image.open(f'{IN}/pr_hair.webp').save(f'{OUT}/pr_hair.webp', 'WEBP', quality=82, method=6)
from PIL import Image; from scipy.ndimage import gaussian_filter, binary_dilation, distance_transform_edt; im = np.array(Image.open(f'{IN}/pr_sleeves.webp').convert('RGBA')).astype(float); hh = im.shape[0] // 2; Lt, Rt = im[:hh], im[hh:]; bad = (Rt[..., :3].mean(-1) < 150) & (np.arange(hh)[:, None] > 14) & (np.arange(hh)[:, None] < hh - 16); bad = binary_dilation(bad, iterations=5); i_ = distance_transform_edt(bad, return_distances=False, return_indices=True); Rt[:] = Rt[tuple(i_)]; dk = (Lt[..., :3].mean(-1) < Rt[..., :3].mean(-1) - 26) | (Lt[..., 2] < Lt[..., 0] - 48); dk = binary_dilation(dk & (np.arange(hh)[:, None] < hh - 12), iterations=9); m_ = np.clip(gaussian_filter(dk.astype(float), 5) * 1.6, 0, 1)[..., None]; Lt[:] = Lt * (1 - m_) + Rt * m_; Image.fromarray((np.concatenate([Lt, Rt]) + .5).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/pr_sleeves.webp', 'WEBP', quality=90, method=6, exact=True, alpha_quality=80)
# 脚（白い靴下）と靴
v1h = heel(v1, W1); v0h, Wb = heel(v0, W[u]), W[u]; f0t = f0; PL, NL, CL, LL, WL, GL, IL, o = [], [], [], [], [], [], [], 0; dm = np.argmax(W1, 1)
for s, sx in (('.L', 1), ('.R', -1)):
    m = (v0[:, 1] < .74) & (v0[:, 0] * sx > 0); fk = f0t[m[f0t].all(1)]; T = tris(fk); n1 = normals(v0h, tris(f0t)); P = v0h + n1 * .0022; ft = J['foot' + s]; tk = P[T].mean(1); hide = (Wb[T][:, :, JI['toe' + s]].mean(1) > .25) | (tk[:, 1] < sole[s] + .012); T = T[~hide]; uq, inv = np.unique(T, return_inverse=True); P, n = P[uq], n1[uq]; PL.append(P); NL.append(n); CL.append(np.tile([.80, .68, .67], (len(uq), 1))); LL.append(np.clip(.45 + .5 * ss(.6, .1, P[:, 1]), 0, 1)); WL.append(np.maximum(Wb[uq], 0)); GL.append(np.full(len(uq), .16)); IL.append(inv.reshape(-1, 3) + o); o += len(uq)
    # 靴の木型：足の輪切りの外がわをなめらかにつないだ筒
    k = (W2[:, JI['foot' + s]] + W2[:, JI['toe' + s]] > .5) & (v2[:, 0] * sx > 0); Fp = vh[k]; ball = J['toe' + s]; hz = Fp[:, 2].min(); tz = Fp[:, 2].max(); Ls = tz - hz; ns, nf = 34, 28; S = np.linspace(0, 1, ns); zs = hz - .004 + (Ls + .016) * S; TH = np.linspace(-1, 1, nf); C0 = np.zeros((ns, 2)); Rr = np.zeros((ns, 72)); ang = np.arange(72) / 72 * 2 * np.pi - np.pi; tilt = np.tan(np.radians(HEEL))
    for i, z in enumerate(zs):
        zc = np.clip(z, hz + .010, tz - .010); h = Fp[np.abs(Fp[:, 2] - zc) < .010]; h = h[h[:, 1] < sole[s] + .030 + .085 * ss(.75, .1, S[i]) + .05]; lo_ = h[:, 1].min(); hh = h[h[:, 1] < lo_ + .062]; c = np.array([(hh[:, 0].min() + hh[:, 0].max()) / 2, lo_ + .024]); C0[i] = c; d = np.stack([np.sin(ang), -np.cos(ang)], 1); pr = (hh[:, :2] - c) @ d.T; sp = pr.max(0); al = np.cos(ang[:, None] - ang[None]); rr = np.where(al > .25, sp[None] / np.maximum(al, .25), 9).min(1); Rr[i] = np.maximum(rr, .012)
    from scipy.ndimage import gaussian_filter1d as g1; Rr = g1(g1(Rr, 1.6, axis=0, mode='nearest'), 1.5, axis=1, mode='wrap'); C0 = g1(C0, 1.4, axis=0, mode='nearest'); cap = np.sqrt(np.clip(1 - np.clip((S - .90) / .10, 0, 1) ** 2, 0, 1)) * np.sqrt(np.clip(1 - np.clip((.07 - S) / .07, 0, 1) ** 2 * .45, 0, 1)); cap = np.maximum(cap, .05)
    top = np.interp(S, [0, .10, .30, .50, .60, .68, .74, 1], [.66, .60, .47, .44, .50, .72, 1., 1.]); rim = []; PS = np.zeros((ns, nf, 3))
    for i in range(ns): th = TH * np.pi * top[i]; r_ = np.interp(th, np.r_[ang, np.pi], np.r_[Rr[i], Rr[i, 0]]) * cap[i] + .0035; r_ = r_ * (1 + .0 * th); PS[i, :, 0] = C0[i, 0] + np.sin(th) * r_; PS[i, :, 1] = C0[i, 1] - np.cos(th) * r_; PS[i, :, 2] = zs[i]
    PS[..., 1] = np.maximum(PS[..., 1], .008); P = PS.reshape(-1, 3); I = grid(ns, nf); I = orient(P, I, np.r_[C0.mean(0), zs.mean()]); n = normals(P, I); wt = np.zeros((len(P), len(JN))); tt = ss(ball[2] - .018, ball[2] + .018, P[:, 2]); wt[:, JI['foot' + s]] = 1 - tt; wt[:, JI['toe' + s]] = tt
    def add(P, N, I, c, l, g, wt): 
        global o
        PL.append(P); NL.append(N); CL.append(np.broadcast_to(c, (len(P), 3))); LL.append(np.broadcast_to(l, len(P))); WL.append(wt); GL.append(np.full(len(P), g)); IL.append(I + o); o += len(P)
    SH = np.array([.70, .30, .40]); add(P, n, I, SH, np.clip(.72 + .25 * n[:, 1], 0, 1), .62, wt)
    # 縁の細い金の玉縁
    for e in (0, nf - 1):
        i_ = np.flatnonzero(top < .995); L = PS[i_, e]; t = np.gradient(L, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); u_ = np.cross(t, [0, 1., .2]); u_ /= np.linalg.norm(u_, axis=1, keepdims=True); v_ = np.cross(t, u_); q_ = np.arange(5) * 2 * np.pi / 5; Nn = u_[:, None] * np.cos(q_)[None, :, None] + v_[:, None] * np.sin(q_)[None, :, None]; Pt = (L[:, None] + Nn * .0021).reshape(-1, 3); nn = len(i_); a_, b_ = np.meshgrid(np.arange(nn - 1), np.arange(5), indexing='ij'); k0, k1 = a_ * 5 + b_, a_ * 5 + (b_ + 1) % 5; It = np.concatenate([np.stack([k0, k1, k1 + 5], -1).reshape(-1, 3), np.stack([k0, k1 + 5, k0 + 5], -1).reshape(-1, 3)]); Nn = Nn.reshape(-1, 3); fn = np.cross(Pt[It[:, 1]] - Pt[It[:, 0]], Pt[It[:, 2]] - Pt[It[:, 0]]); It = It if (fn * Nn[It[:, 0]]).sum() > 0 else It[:, ::-1]; w_ = np.zeros((len(Pt), len(JN))); w_[:, JI['foot' + s]] = 1; add(Pt, Nn, It, [.72, .50, .22], .9, .8, w_)
    # 靴底（前は薄く、かかとは細くなる台）
    hx_, hzc = C0[2, 0], hz + .024; yb = PS[4, nf // 2, 1]; q_ = np.arange(14) * 2 * np.pi / 14; lv = np.linspace(0, 1, 5); Ph = np.stack([np.stack([hx_ + np.cos(q_) * (.0120 + .0085 * t ** 2.2), np.full(14, .001 + (yb + .010) * t), hzc - .006 * (1 - t) + np.sin(q_) * (.0125 + .0110 * t ** 2.2)], 1) for t in lv], 1).reshape(-1, 3); Ih = grid(14, 5, True); cap_ = np.array([[5 * i, 5 * ((i + 1) % 14), 5 * 7] for i in range(1, 14) if i not in (6, 7)]); Ih = np.concatenate([orient(Ph, Ih, Ph.mean(0)), cap_]); w_ = np.zeros((len(Ph), len(JN))); w_[:, JI['foot' + s]] = 1; add(Ph, normals(Ph, Ih), Ih, [.74, .55, .30], .7, .7, w_)
    # 爪先の真珠
    c = PS[int(ns * .80), 0] * .5 + PS[int(ns * .80), nf - 1] * .5 + [0, .004, 0]; a_ = np.linspace(0, np.pi, 8); b_ = np.arange(12) * 2 * np.pi / 12; Ns = np.stack([np.sin(a_)[None] * np.cos(b_)[:, None], np.cos(a_)[None] * np.ones((12, 1)), np.sin(a_)[None] * np.sin(b_)[:, None]], -1).reshape(-1, 3); Is = grid(12, 8, True); Is = orient(Ns, Is, 0); w_ = np.zeros((len(Ns), len(JN))); w_[:, JI['toe' + s]] = 1; add(c + Ns * .0085, Ns, Is, [.86, .74, .74], .95, .95, w_)
P, N, C, L, Wt, Gg, I = map(np.concatenate, (PL, NL, CL, LL, WL, GL, IL)); pr = np.zeros((len(P), 4), np.uint8); pr[:, 0] = Gg * 255; pr[:, 1] = 12; out('pr_legs', skin(dict(POSITION=P.astype(np.float32), NORMAL=N.astype(np.float32), COLOR_0=col8(C, L), _PARAM=pr), Wt), I)
# ── 骨の表（親・位置）。籠の骨は腰の子
def quat(R): w = np.sqrt(max(0, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2; return [(R[2, 1] - R[1, 2]) / (4 * w), (R[0, 2] - R[2, 0]) / (4 * w), (R[1, 0] - R[0, 1]) / (4 * w), w]
def orth(R): U, _, Vt = np.linalg.svd(R); return U @ Vt
reach = [np.round(quat(orth(Mb[HEADJ[k]][:3, :3])), 5).tolist() for k in JN]      # 元の作品の姿勢（右手を上げた姿）：基準の姿勢からの回転（体の座標）
JT = [dict(name=k.replace('.', ''), parent=-1 if PAR[k] is None else JI[PAR[k]], p=J[k].round(5).tolist()) for k in JN] + [dict(name=f'skirt_{i:02d}_{j}', parent=0, p=CG[i, j].round(5).tolist()) for i in range(NA) for j in range(NB)]
json.dump(dict(joints=JT, reach=reach, na=NA, nb=NB, sole=float(np.mean(list(sole.values())))), open(f'{OUT}/rig.json', 'w')); json.dump(MAN, open(f'{OUT}/manifest.json', 'w')); print(f'[{time.time() - t0:.0f}s] 骨', len(JT), '姫の三角形', sum(e['nt'] for e in MAN if e['name'].startswith('pr_') and e['group'] != 'fiber'))
