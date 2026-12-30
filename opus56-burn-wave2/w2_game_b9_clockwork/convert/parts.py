#!/usr/bin/env python3
"""parts.py SAMPLES TIMES.txt BIND.tsv WORLD_MECH.json GAME_MECH.json OUTDIR
原版をいろいろな時刻に組んだ控え（SAMPLES/k.tsv と k.tsv.inst）から、軸に付いて回るだけではない動き —
梁ポンプの四節リンク、カムで開く花、オルガンの鍵、果物リフトの桶 — を写し取る。
 ・軸の回転だけで説明できる塊 → その軸へ結ぶ
 ・自分の軸で一定に回る塊 → 新しい軸を足す
 ・行ったり来たりする塊 → 受け持ちの軸の一回転ぶんの動きを 32 コマで持つ（links）
出力: OUTDIR/parts.tsv（一点物の塊 → 軸）, OUTDIR/bind.tsv（置いた物 → 軸）, GAME_MECH.json に軸と links を足す"""
import sys, json, os, numpy as np, collections
D, tf, bindf, wm, gm, od = sys.argv[1:7]; T = np.array([float(v) for v in open(tf)]) - 1200.; NT = len(T); NK = 32
WS = json.load(open(wm))['shafts']; sp = np.array([s['p'] for s in WS]); sA = np.array([s['A'] for s in WS]); sw = np.array([s['w'] for s in WS]); nsh = len(WS)
G = json.load(open(gm)); n0 = G.setdefault('n0', len(G['shafts'])); G['shafts'] = G['shafts'][:n0]; LIFT = dict(L=[-62.6, -.55], U=[-83.0, 8.65], R=.46, d=121)
# ---- 一点物の塊
C = {}; order = []
for k in range(NT):
    seen = collections.Counter(); K = {}
    for l in open(f'{D}/{k}.tsv'):
        g, sem, mat, nv, c, nt, p = l.rstrip('\n').split('\t'); a = (sem, mat, nv, c); o = seen[a]; seen[a] += 1; K[a + (o,)] = (int(g), int(nt), p)
    if k == 0: order = list(K)
    C[k] = K
items = []; lost = collections.Counter()
for a in order:
    r = [C[k].get(a) for k in range(NT)]
    if any(v is None or v[1] != r[0][1] for v in r): lost[a[0]] += 1; continue
    if all(v[2] == r[0][2] for v in r): continue
    P = np.array([[float(x) for x in v[2].split()] for v in r]).reshape(NT, 8, 3)
    if np.abs(P - P[0]).max() < 4e-4: continue
    items.append(dict(k='c', g=r[0][0], ci=int(a[3]), sem=a[0], P=P, n=r[0][1]))
del C
# ---- 置いた物
bnd = {int(l.split('\t')[0]): int(l.split('\t')[1]) for l in open(bindf)}
def ri(k): a = np.fromfile(f'{D}/{k}.tsv.inst', np.uint8).reshape(-1, 64); return a[:, :16].copy().view(np.int32), a[:, 16:].copy().view(np.float32).astype(float)
sems = [l.rstrip('\n') for l in open(f'{D}/0.tsv.sem')]; h0, X0 = ri(0); n = len(h0); XS = np.zeros((NT, n, 12)); ok = np.ones(n, bool); XS[0] = X0; kA = [tuple(v) for v in h0[:, 1:3]]
for k in range(1, NT):
    h, X = ri(k)
    if len(h) == n and (h[:, 1:3] == h0[:, 1:3]).all(): XS[k] = X; continue
    # 途中に入った物があるので、並びを合わせる
    sm = [l.rstrip('\n') for l in open(f'{D}/{k}.tsv.sem')]; kB = [tuple(v) for v in h[:, 1:3]]; i = j = 0; hit = np.zeros(n, bool); NA = [(a, sems[b]) for a, b in kA]; NB = [(a, sm[b]) for a, b in kB]
    while i < n and j < len(NB):
        if NA[i] == NB[j]: XS[k][i] = X[j]; hit[i] = True; i += 1; j += 1; continue
        for s in range(1, 400):
            if NA[i:i + 4] == NB[j + s:j + s + 4]: j += s; break
            if NA[i + s:i + s + 4] == NB[j:j + 4]: i += s; break
        else: i += 1; j += 1
    ok &= hit
mv = ok & (np.abs(XS - XS[0]).max((0, 2)) > 4e-4); print('instances', n, 'aligned', ok.sum(), 'moving', mv.sum())
Q0 = np.array([[0, 0, 0], [.4, 0, 0], [0, .4, 0], [0, 0, .4], [-.3, -.3, .2], [.3, .3, -.2], [.2, -.3, .3], [-.2, .3, -.3]])
nb = 0
for i in np.nonzero(mv)[0]:
    idx = int(h0[i, 0])
    if idx in bnd: nb += 1; continue
    R = XS[:, i, :9].reshape(NT, 3, 3); s = np.linalg.norm(R[0, 1]); P = np.einsum('qa,kab->kqb', Q0 / max(s, 1e-6), R) + XS[:, i, None, 9:]
    items.append(dict(k='i', g=idx, ci=0, sem=sems[h0[i, 2]], P=P, n=0))
print('already bound', nb, 'items', len(items), 'skipped (topology changes)', lost.most_common(6))
def rigid(p, q):
    cp, cq = p.mean(0), q.mean(0); H = (p - cp).T @ (q - cq); U, s, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(Vt.T @ U.T)) or 1; R = Vt.T @ np.diag([1, 1, d]) @ U.T; return R, cq, np.abs((p - cp) @ R.T + cq - q).max()
# ---- 1) 軸に付いて回る塊
bound = []; rest = []
for it in items:
    P = it['P']; cand = np.arange(nsh)
    for k in range(1, NT):
        th = sw[cand] * T[k]; r = P[0][None] - sp[cand][:, None]; ax = sA[cand]; q = sp[cand][:, None] + r * np.cos(th)[:, None, None] + np.cross(ax[:, None], r) * np.sin(th)[:, None, None] + (r * ax[:, None]).sum(2)[..., None] * ax[:, None] * (1 - np.cos(th))[:, None, None]
        cand = cand[np.abs(q - P[k]).max((1, 2)) < 4e-3]
        if not len(cand): break
    if len(cand): it['s'] = int(cand[0]); bound.append(it)
    else: rest.append(it)
# ---- 2) 同じ動きの塊をまとめる
grp = []
for it in rest:
    P = it['P']; RR = []; cc = []; e = 0
    for k in range(NT): R, c, er = rigid(P[0], P[k]); RR.append(R); cc.append(c); e = max(e, er)
    it['R'] = np.array(RR); it['c'] = np.array(cc); it['e'] = e
    if e > (.09 if 'flower' in it['sem'] else .012): lost['not rigid ' + it['sem']] += 1; continue
    for g in grp:
        if g['sem'] != it['sem']: continue
        if np.abs((it['c'][0] - g['c'][0]) @ g['R'].transpose(0, 2, 1) + g['c'] - it['c']).max() < 4e-3 and np.abs(g['R'] - it['R']).max() < 2e-2: g['L'].append(it); break
    else: grp.append(dict(sem=it['sem'], R=it['R'], c=it['c'], L=[it]))
print('bound', len(bound), 'groups', len(grp))
newsh = []; links = []; W0 = sorted({round(abs(w), 12) for w in sw if abs(w) > .004}); stat = collections.Counter()
def near(p, w, sem=''): pre = {'pumphouse': 'scoopwheel'}.get(sem.split('.')[0], sem.split('.')[0]); c = [i for i in range(nsh) if abs(abs(sw[i]) - w) < 1e-9]; d = [np.linalg.norm(p - sp[i] - sA[i] * np.clip((p - sp[i]) @ sA[i], -14, 14)) for i in c]; j = int(np.argmin([v + (0 if WS[i]['name'].split('.')[0] == pre else 9) for v, i in zip(d, c)])); return c[j], d[j]
def rot2q(R):
    K = np.array([[R[0, 0] - R[1, 1] - R[2, 2], 0, 0, 0], [R[0, 1] + R[1, 0], R[1, 1] - R[0, 0] - R[2, 2], 0, 0], [R[0, 2] + R[2, 0], R[1, 2] + R[2, 1], R[2, 2] - R[0, 0] - R[1, 1], 0], [R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1], np.trace(R)]]) / 3; w, V = np.linalg.eigh(K, 'L'); return V[:, -1]
def pspline(x, y, X, anti=False):
    """周期（または反周期）の三次スプライン"""
    o = np.argsort(x); x = x[o]; y = y[o]; keep = np.append(True, np.diff(x) > 1e-4); x = x[keep]; y = y[keep]; n = len(x); sg = -1. if anti else 1.
    xn = np.append(x, x[0] + 1); yn = np.vstack([y, sg * y[:1]]); h = np.diff(xn); d = np.diff(yn, axis=0) / h[:, None]; A = np.zeros((n, n)); B = np.zeros_like(y)
    for i in range(n):
        p = (i - 1) % n; sp_ = sg if i == 0 else 1.; A[i, p] += h[p] * sp_; A[i, i] += 2 * (h[p] + h[i]); A[i, (i + 1) % n] += h[i] * (sg if i == n - 1 else 1.); B[i] = 6 * (d[i] - sp_ * d[p])
    m = np.linalg.solve(A, B); mn = np.vstack([m, sg * m[:1]]); X = (X - x[0]) % 1 + x[0]; i = np.clip(np.searchsorted(xn, X, 'right') - 1, 0, n - 1); a = (xn[i + 1] - X)[:, None]; b = (X - xn[i])[:, None]; H = h[i][:, None]
    return (mn[i] * a ** 3 + mn[i + 1] * b ** 3) / (6 * H) + (yn[i] / H - mn[i] * H / 6) * a + (yn[i + 1] / H - mn[i + 1] * H / 6) * b
def chain_at(c, s):
    L, U, R = np.array(c['L']), np.array(c['U']), c['R']; D = np.linalg.norm(U - L); u = (U - L) / D; n = np.array([-u[1], u[0]]); n = -n if n[1] < 0 else n; P = 2 * D + 2 * np.pi * R; s = np.atleast_1d(s) % P; o = np.zeros((len(s), 2)); a = (s - D) / R; b = (s - 2 * D - np.pi * R) / R
    m = s < D; o[m] = L + n * R + np.outer(s[m], u); m = (s >= D) & (s < D + np.pi * R); o[m] = U + R * (np.outer(np.cos(a[m]), n) + np.outer(np.sin(a[m]), u)); m = (s >= D + np.pi * R) & (s < 2 * D + np.pi * R); o[m] = U - n * R - np.outer(s[m] - D - np.pi * R, u); m = s >= 2 * D + np.pi * R; o[m] = L - R * (np.outer(np.cos(b[m]), n) + np.outer(np.sin(b[m]), u)); return o, P
chains = {}
def try_chain(g):  # 果物リフト：二つの輪に掛かる鎖に下がった桶
    c = g['c'][:, :2]; best = None
    if 'v' not in LIFT:  # 上の輪の芯は、回る輪として先に見つけた軸から取る
        up = [r for r in newsh if abs(r[1] - LIFT['U'][1]) < .6 and abs(r[0] - LIFT['U'][0]) < .6]
        if up: LIFT['U'] = up[0][:2]
        LIFT['L'] = [float(v) for v in sp[121][:2]]
    P = chain_at(LIFT, 0)[1]
    for sg in ([1, -1] if 'v' not in LIFT else [np.sign(LIFT['v'])]):
        v = sg * abs(sw[121]) * LIFT['R']; S0 = np.arange(0, P, .02); X = np.stack([chain_at(LIFT, S0 + v * t)[0] for t in T], 1); D = c[None] - X; e = np.abs(D - D.mean(1, keepdims=True)).max((1, 2)); i = int(e.argmin())
        if best is None or e[i] < best[0]: best = (e[i], S0[i], v)
    return best
ginfo = []
for g in grp:
    R, c = g['R'], g['c']; q = np.array([rot2q(r) for r in R]); ang = 2 * np.arctan2(np.linalg.norm(q[:, :3], axis=1), np.abs(q[:, 3])); done = False
    # 一定に回る軸か
    k = int(np.argmax(np.minimum(ang, np.pi - ang) + .1 * ang)); ax = q[k, :3] / max(1e-9, np.linalg.norm(q[k, :3]))
    if ang.max() > 1:
        for w in W0:
            for sg in (1, -1):
                th = sg * w * T; K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); RP = np.eye(3) + np.sin(th)[:, None, None] * K + (1 - np.cos(th))[:, None, None] * (K @ K)
                if np.abs(RP - R).max() < .02:
                    A = (np.eye(3) - R).reshape(-1, 3); b = (c - np.einsum('kab,b->ka', R, c[0])).reshape(-1); pv = np.linalg.lstsq(A, b, rcond=None)[0]; pv = pv + ax * ((c[0] - pv) @ ax)
                    if np.abs(A @ pv - b).max() < 8e-3: s, dd = near(c[0], w, g['sem']); g['s'] = n0 + len(newsh); newsh.append([*pv.round(5), *ax.round(6), sg * w, G['shafts'][s][7]]); stat['new shaft ' + g['sem']] += 1; done = True
                if done: break
            if done: break
    if done: continue
    if 'fruit-lift' in g['sem'] and ang.max() < .02:
        e, s0, v = try_chain(g)
        if e < .06: LIFT['v'] = float(v); g['s'] = n0 + len(newsh); newsh.append([*g['c'][0].round(5), 0, 1, 0, 0, G['shafts'][121][7]]); chains.setdefault('b', []).append([g['s'], round(float(s0), 3)]); continue
        print('chain misfit', e)
    # 受け持ちの軸を探す：位相の順に並べたとき一番なめらかなもの
    for i in range(1, NT):
        if q[i] @ q[0] < 0: q[i] = -q[i]
    best = None; amp = np.hstack([q * .6, c - c[0]]); keys = 'organ' in g['sem'] or 'musicbox' in g['sem']
    for w in W0:
        s, dd = near(c[0], w, g['sem'])
        if dd > 9: continue
        ph = (w * T / (2 * np.pi)) % 1; o = np.argsort(ph); a = amp[o]; tv = np.abs(np.diff(np.vstack([a, a[:1]]), axis=0)).sum(); sc = tv * (1 + .012 * min(dd, 40)) + 1e-4 * dd
        if best is None or sc < best[0]: best = (sc, w, s, dd, tv)
    if best is None: g['fit'] = 99; g['w'] = 0; g['d'] = 0; g['dist'] = 99; ginfo.append(g); continue
    rng = (amp.max(0) - amp.min(0)).sum(); g['fit'] = best[4] / max(rng, 1e-9); g['w'] = best[1]; g['d'] = best[2]; g['dist'] = best[3]
    ginfo.append(g)
lim = lambda g: 12 if 'organ' in g['sem'] or 'musicbox' in g['sem'] else 3.6
bad = [g for g in ginfo if g['fit'] > lim(g)]; good = [g for g in ginfo if g['fit'] <= lim(g)]
print('steady rotors:', dict(stat)); print('periodic links', len(good), 'not periodic', len(bad))
for g in sorted({(g['sem'], round(g['w'], 6), WS[g['d']]['name'], round(g['dist'], 1), round(g['fit'], 1)) for g in bad})[:30]: print('   ?', g)
agg = collections.defaultdict(list)
for g in good: agg[(g['sem'].rsplit('.flower.', 1)[0].rsplit('.cam-flower.', 1)[0], WS[g['d']]['name'], round(g['w'], 5))].append(g)
X = np.arange(NK) / NK
for key, L in agg.items(): print('  ', key, len(L), 'fit max %.2f' % max(g['fit'] for g in L), 'dist %.1f' % max(g['dist'] for g in L), 'lift', round(max(np.ptp(g['c'], axis=0).max() for g in L), 3))
for g in good:
    s = g['d']; w = sw[s]; ph = (w * T / (2 * np.pi)) % 1; q = np.array([rot2q(r) for r in g['R']]); o = np.argsort(ph); q = q[o]; c = g['c'][o]
    for i in range(1, NT):
        if q[i] @ q[i - 1] < 0: q[i] = -q[i]
    anti = q[-1] @ q[0] < 0; qq = pspline(ph[o], q, X, anti); cc = pspline(ph[o], c - g['c'][0], X)
    qq /= np.linalg.norm(qq, axis=1)[:, None]; cc -= cc[0] * 0
    g['s'] = n0 + len(newsh); newsh.append([*g['c'][0].round(5), 0, 1, 0, 0, G['shafts'][s][7]]); sc = max(1e-4, np.abs(cc).max()); links.append((g['s'], s, float(sc), np.hstack([np.round(qq * 32767), np.round(cc / sc * 32767)]).astype(np.int16)))
G['shafts'] += [[float(v) if j < 7 else int(v) for j, v in enumerate(r)] for r in newsh]; G['links'] = dict(nk=NK, s=[l[0] for l in links], d=[l[1] for l in links], sc=[round(l[2], 6) for l in links]); G['chain'] = [dict(L=[float(v) for v in LIFT['L']], U=[float(v) for v in LIFT['U']], R=LIFT['R'], v=LIFT.get('v', 0), b=chains.get('b', []))]; np.concatenate([l[3].ravel() for l in links]).tofile(od + '/links.bin'); print('chain buckets', len(chains.get('b', [])), LIFT); json.dump(G, open(gm, 'w'), separators=(',', ':'))
with open(od + '/parts.tsv', 'w') as f:
    for it in bound:
        if it['k'] == 'c': f.write(f"{it['g']}\t{it['ci']}\t{it['s']}\n")
    for g in grp:
        if 's' in g:
            for it in g['L']:
                if it['k'] == 'c': f.write(f"{it['g']}\t{it['ci']}\t{g['s']}\n")
with open(od + '/bind.tsv', 'w') as f:
    for i, s in sorted(bnd.items()): f.write(f'{i}\t{s}\n')
    for it in bound:
        if it['k'] == 'i': f.write(f"{it['g']}\t{it['s']}\n")
    for g in grp:
        if 's' in g:
            for it in g['L']:
                if it['k'] == 'i': f.write(f"{it['g']}\t{g['s']}\n")
np.save(od + '/bad.npy', np.array([dict(sem=g['sem'], c=g['c'], items=[(i['k'], i['g'], i['ci']) for i in g['L']]) for g in bad], dtype=object), allow_pickle=True)
print('new shafts', len(newsh), 'links', len(links), 'mech bytes', os.path.getsize(gm)); print('lost', lost.most_common(10))
