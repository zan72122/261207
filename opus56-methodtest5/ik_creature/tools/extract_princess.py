#!/usr/bin/env python3
"""CC0 の MakeHuman 素体（npm: ara3d-data@1.4.0, CC0-1.0）から、プリンセスの
顔・首・手（肌）と、衣服の型（胴と腕の外形を均して膨らませた面）、骨、表情モーフを取り出す。
  使い方: npm pack ara3d-data@1.4.0 → 展開 → python3 tools/extract_princess.py <package/assets> assets/princess_base.bin.gz
結果はリポジトリに同梱済みなので build.sh では実行しない。"""
import sys, gzip, json, struct, numpy as np
from PIL import Image
R, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]
T = dict(Uint8Array=np.uint8, Uint16Array=np.uint16, Uint32Array=np.uint32, Float32Array=np.float32)
def rd(f):
    b = gzip.decompress(open(R + f, 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = (8 + n + 3) & ~3
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], o + a['offset']) for a in h['arrays']}
meta, B = rd('base.pack'); P0 = B['positions'].reshape(-1, 3).astype(np.float64); NV = len(P0)
def targets(f):
    m, a = rd(f); out = {}
    for k, (o, n, sc) in m['targets'].items():
        d = np.zeros((NV, 3)); i = np.cumsum(a['idx'][o:o + n].astype(np.int64)) & 65535          # 索引も値も差分符号化されている
        for c, ax in enumerate('xyz'):
            v = (a[ax + 'lo'][o:o + n].astype(np.int32) | (a[ax + 'hi'][o:o + n].astype(np.int32) << 8)); v = np.cumsum(v.astype(np.int64)) & 65535; d[i, c] = np.where(v > 32767, v - 65536, v) * sc
        out[k] = d
    return out
def tg(name): return list(targets('web/targets/%s.pack' % name).values())[0]
# ---- 体形：若い成人女性。顔は欧/亜の中間に寄せ、目をやや大きく鼻と顎を小ぶりに
MIX = {
 'macrodetails_caucasian-female-young': .62, 'macrodetails_asian-female-young': .38,
 'macrodetails_universal-female-young-averagemuscle-averageweight': .45, 'macrodetails_universal-female-young-averagemuscle-minweight': .55,
 'macrodetails_proportions_female-young-averagemuscle-averageweight-idealproportions': .30, 'macrodetails_proportions_female-young-averagemuscle-minweight-idealproportions': .35,
 'breast_female-young-averagemuscle-averageweight-mincup-maxfirmness': .5,
 'head_head-oval': .45, 'head_head-fat-decr': .10, 'head_head-scale-horiz-decr': .10,
 'nose_nose-scale-horiz-decr': .35, 'nose_nose-scale-vert-decr': .25, 'nose_nose-point-up': .18, 'nose_nose-point-width-decr': .35, 'nose_nose-width2-decr': .25, 'nose_nose-hump-decr': .25, 'nose_nose-scale-depth-decr': .15, 'nose_nose-flaring-decr': .3,
 'mouth_mouth-angles-up': .12, 'mouth_mouth-lowerlip-volume-incr': .35, 'mouth_mouth-upperlip-volume-incr': .25, 'mouth_mouth-cupidsbow-incr': .25, 'mouth_mouth-scale-horiz-decr': .12,
 'chin_chin-width-decr': .35, 'chin_chin-height-decr': .15, 'chin_chin-bones-decr': .3,
 'neck_neck-scale-horiz-decr': .35, 'neck_neck-scale-vert-incr': .35, 'neck_neck-scale-depth-decr': .2,
 'forehead_forehead-nubian-incr': .15, 'eyebrows_eyebrows-trans-up': .10,
}
for s in 'lr':
    MIX.update({f'eyes_{s}-eye-scale-incr': .36, f'eyes_{s}-eye-height2-incr': .30, f'eyes_{s}-eye-corner2-up': .22, f'eyes_{s}-eye-bag-decr': .5, f'cheek_{s}-cheek-volume-incr': .15, f'cheek_{s}-cheek-bones-incr': .22, f'cheek_{s}-cheek-inner-decr': .1, f'ears_{s}-ear-scale-decr': .3, f'ears_{s}-ear-wing-decr': .5})
P = P0.copy()
for k, w in MIX.items(): P += tg(k) * w
EX = targets('web/targets/expression-units.pack'); ex = lambda n: EX['expression/units/caucasian/' + n] * .62 + EX['expression/units/asian/' + n] * .38
MORPH = {'blinkL': ex('eye-left-closure'), 'blinkR': ex('eye-right-closure'), 'smile': ex('mouth-corner-puller') + .25 * ex('eye-left-slit') + .25 * ex('eye-right-slit'), 'open': ex('mouth-open'), 'part': ex('mouth-parling'), 'browUp': ex('eyebrows-left-up') + ex('eyebrows-right-up') + ex('eyebrows-left-inner-up') * .5 + ex('eyebrows-right-inner-up') * .5}
F, FU, reg = B['faceVerts'].reshape(-1, 4), B['faceUVs'].reshape(-1, 4), B['regions']; UV = B['uvs'].reshape(-1, 2)
real = (reg[F] != 255).all(1); F, FU = F[real], FU[real]
# ---- 骨：使う骨だけ残し、残りは残っている祖先へ合流
KEEP = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head'] + [f'{b}.{s}' for s in 'LR' for b in ['clavicle', 'shoulder01', 'upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist', 'pelvis', 'upperleg01', 'upperleg02', 'lowerleg01', 'lowerleg02', 'foot'] + ['metacarpal%d' % i for i in range(1, 5)] + ['finger%d-%d' % (i, j) for i in range(1, 6) for j in range(1, 4)]]
par = {b['name']: b['parent'] for b in meta['bones']}; anc = lambda b: b if b in KEEP else anc(par[b])
names = [b['name'] for b in meta['bones']]; mp = np.array([KEEP.index(anc(n)) for n in names])
off = B['wOff']; W = np.zeros((NV, len(KEEP)))
for v in range(NV): 
    for k in range(off[v], off[v + 1]): W[v, mp[B['wBone'][k]]] += B['wVal'][k]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
JT = {k: P[v].mean(0) for k, v in meta['joints'].items()}; by = {b['name']: b for b in meta['bones']}
# ---- 肌の色を頂点へ
tex = {q: np.asarray(Image.open(R + 'web/textures/skin_young_%s_female%s.jpg' % q).convert('RGB').resize((1024, 1024))).astype(np.float64) / 255 for q in (('caucasian', '_bare'), ('asian', '_bare'))}
img = tex[('caucasian', '_bare')] * .6 + tex[('asian', '_bare')] * .4
# ---- Catmull-Clark（位置・骨・モーフ・色を同じ線形演算で割る）
def cc(F, FU, D, uv):
    n = D.shape[0]; e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]); es = np.sort(e, 1); u, inv, cnt = np.unique(es, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1); nf = len(F); m = len(u)
    fp = D[F].mean(1); fs = np.zeros((m, D.shape[1])); fi = np.tile(np.arange(nf), 4); np.add.at(fs, inv, fp[fi]); mid = D[u].mean(1); bd = cnt == 1; ep = np.where(bd[:, None], mid, (mid * 2 + fs / np.maximum(cnt, 1)[:, None] * 2) / 4)
    val = np.zeros(n); Q = np.zeros_like(D); np.add.at(Q, F.reshape(-1), np.repeat(fp, 4, 0)); nfv = np.bincount(F.reshape(-1), minlength=n); M = np.zeros_like(D); np.add.at(M, u[:, 0], mid); np.add.at(M, u[:, 1], mid); val = np.bincount(u.reshape(-1), minlength=n)
    nn = np.maximum(val, 1)[:, None]; vp = (Q / np.maximum(nfv, 1)[:, None] + 2 * M / nn + (nn - 3) * D) / nn
    bn = np.zeros(n, bool); bn[u[bd].reshape(-1)] = True; BM = np.zeros_like(D); BC = np.zeros(n); np.add.at(BM, u[bd][:, 0], mid[bd]); np.add.at(BM, u[bd][:, 1], mid[bd]); np.add.at(BC, u[bd].reshape(-1), 1); vp[bn] = (.75 * D + .25 * (2 * BM / np.maximum(BC, 1)[:, None] - D))[bn]; vp[val == 0] = D[val == 0]
    ND = np.concatenate([vp, ep, fp]); E = inv.reshape(4, nf).T + n; C = np.arange(nf) + n + m; NF = np.concatenate([np.stack([F[:, k], E[:, k], C, E[:, (k + 3) % 4]], 1) for k in range(4)])
    un = len(uv); ue = [(uv[FU[:, k]] + uv[FU[:, (k + 1) % 4]]) / 2 for k in range(4)]; uc = uv[FU].mean(1); NU = np.concatenate([uv, *ue, uc]); Eu = [un + k * nf + np.arange(nf) for k in range(4)]; Cu = un + 4 * nf + np.arange(nf); NFU = np.concatenate([np.stack([FU[:, k], Eu[k], Cu, Eu[(k + 3) % 4]], 1) for k in range(4)])
    return NF, NFU, ND, NU
mk = list(MORPH); D = np.concatenate([P, W] + [MORPH[k] for k in mk], 1); nb = len(KEEP)
rv = reg.copy().astype(float); D = np.concatenate([D, np.stack([(reg == r).astype(float) for r in range(10)], 1)], 1)
F2, FU2, D2, UV2 = cc(F, FU, D, UV); vuv = np.zeros((len(D2), 2)); vuv[F2.reshape(-1)] = UV2[FU2.reshape(-1)]
rgn = D2[:, -10:].argmax(1); W2 = D2[:, 3:3 + nb]
cv = lambda q: np.stack([q[:, 2], q[:, 1], -q[:, 0]], 1) * .1                 # MakeHuman(x左,y上,z前,dm) → 本作(x前,y上,z右,m)
Q = cv(D2[:, :3]); y0 = Q[:, 1].min(); Q[:, 1] -= y0; print('身長', Q[:, 1].max())
def normals(q, F):
    n = np.zeros_like(q); a, b, c, d = (q[F[:, i]] for i in range(4)); fn = np.cross(c - a, d - b); [np.add.at(n, F[:, i], fn) for i in range(4)]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
N = normals(Q, F2)
if (N[rgn == 0] * (Q[rgn == 0] - Q[rgn == 0].mean(0))).sum() < 0: N = -N; F2 = F2[:, ::-1]
px = np.clip((vuv * [1, -1] + [0, 1]) * 1023, 0, 1023); ix = np.floor(px).astype(int).clip(0, 1022); fr = px - ix
smp = lambda im: ((im[ix[:, 1], ix[:, 0]] * (1 - fr[:, :1]) + im[ix[:, 1], ix[:, 0] + 1] * fr[:, :1]) * (1 - fr[:, 1:]) + (im[ix[:, 1] + 1, ix[:, 0]] * (1 - fr[:, :1]) + im[ix[:, 1] + 1, ix[:, 0] + 1] * fr[:, :1]) * fr[:, 1:])
col = smp(img)
# ---- 出力
out, om = {}, dict(bones=KEEP, parts={}, morphs=mk, joints={}, height=float(Q[:, 1].max()))
for b in KEEP: om['joints'][b] = [(cv(JT[by[b][e]][None])[0] - [0, y0, 0]).round(5).tolist() for e in ('head', 'tail')] + [anc(par[b]) if par.get(b) else None]
def tri(F): return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def put(name, F, Q, N, W, col=None, morphs=None, extra=None):
    u, inv = np.unique(F.reshape(-1), return_inverse=True); F = inv.reshape(F.shape); q = Q[u]; lo, hi = q.min(0), q.max(0); w = W[u]; o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww /= ww.sum(1, keepdims=True); iw = np.floor(ww * 255).astype(int); iw[:, 0] += 255 - iw.sum(1)
    out[name + '.pos'] = np.round((q - lo) / (hi - lo) * 65535).astype(np.uint16); out[name + '.nrm'] = np.round(N[u] * 127).astype(np.int8); out[name + '.si'] = o.astype(np.uint8); out[name + '.sw'] = iw.astype(np.uint8); t = tri(F) if F.shape[1] == 4 else F; out[name + '.idx'] = t.astype(np.uint16 if len(u) < 65536 else np.uint32)
    if col is not None: out[name + '.col'] = np.round(np.clip(col[u], 0, 1) * 255).astype(np.uint8)
    for k, m in (morphs or {}).items(): d = m[u]; i = np.where(np.abs(d).max(1) > 2e-5)[0]; out[f'{name}.m_{k}_i'] = i.astype(np.uint16); out[f'{name}.m_{k}_d'] = np.round(d[i] * 1e5).clip(-32767, 32767).astype(np.int16)
    for k, e in (extra or {}).items(): out[f'{name}.{k}'] = e[u]
    om['parts'][name] = dict(bb=[*lo.tolist(), *hi.tolist()], n=len(u), tri=len(t)); print(name, len(u), len(t))
MO = {k: cv(D2[:, 3 + nb + 3 * i:6 + nb + 3 * i]) for i, k in enumerate(mk)}
# 肌：頭・首・えり元・手首から先。胴と腕は服の型だけ持つ
SH = om['joints']['neck01'][0][1]; print('首の付け根 y', SH, 'joints', {k: om['joints'][k][0] for k in ('spine05', 'spine03', 'spine01', 'neck01', 'head', 'shoulder01.R', 'upperarm01.R', 'lowerarm01.R', 'wrist.R', 'upperleg01.R', 'foot.R')})
keepv = np.isin(rgn, [0, 1, 6]) | (np.isin(rgn, [2, 4]) & (Q[:, 1] > SH - .135) & (np.abs(Q[:, 2]) < .128)) | (rgn == 5) & (np.abs(Q[:, 2]) > np.abs(om['joints']['lowerarm02.R'][0][2]))
put('skin', F2[keepv[F2].all(1)], Q, N, W2, col, MO, dict(rgn=rgn.astype(np.uint8)))
# 服の型：胴＋腕を均し、凹みを埋めて外へ膨らませる
gv = np.isin(rgn, [2, 3, 4, 5]) | ((rgn == 7) & (Q[:, 1] > om['joints']['upperleg01.R'][0][1] - .06)); GF = F2[gv[F2].all(1)]; G = Q.copy(); e = np.concatenate([GF[:, [0, 1]], GF[:, [1, 2]], GF[:, [2, 3]], GF[:, [3, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=len(G))
arm = np.isin(rgn, [4, 5]); has = deg > 0; dg = np.maximum(deg, 1)[:, None]
def avg(X):
    s = np.zeros_like(X); np.add.at(s, e[:, 0], X[e[:, 1]]); return np.where(has[:, None], s / dg, X)
for k in range(60): G = G + (avg(G) - G) * np.where(arm, .10, .60)[:, None]
gn = normals(G, GF); gn *= np.sign((gn * N).sum(1).sum())
# 布は凸部どうしを橋渡しする：はみ出し量の「広がった最大値」を均して押し出す
push = np.maximum(0, ((Q - G) * gn).sum(1))[:, None] * np.where(arm, 1, .8)[:, None]
for k in range(5):
    m = push.copy(); np.maximum.at(m, e[:, 0], push[e[:, 1]] * .985); push = np.where(arm[:, None], push, m)
for k in range(26): push = push + (avg(push) - push) * .6
G = G + gn * (np.minimum(push, .035) + np.where(arm, .0050, .0045)[:, None])
for k in range(4): G = G + (avg(G) - G) * .4
gn = normals(G, GF); gn *= np.sign((gn * N).sum(1).sum())
put('dress', GF, G, gn, W2, None, None, dict(rgn=rgn.astype(np.uint8)))
# 眼球（高解像度の眼）：素体頂点への重心参照で置く
em, E = rd('proxies/eyes_high-poly.pack'); print(em, list(E)); refs = E['refs'].reshape(-1, 3); wt = E['weights'].reshape(-1, 3); of = E['offsets'].reshape(-1, 3); sc = [abs(P[a][i] - P[b][i]) / d for i, (a, b, d) in enumerate(em['scale'])]
ep = (P[refs] * wt[:, :, None]).sum(1) + of * np.array(sc); ep = cv(ep); ep[:, 1] -= y0
for s, m in (('L', ep[:, 2] < 0), ('R', ep[:, 2] > 0)): om['eye' + s] = [*(((ep[m].max(0) + ep[m].min(0)) / 2).round(5).tolist()), float((ep[m][:, 1].max() - ep[m][:, 1].min()) / 2)]
print('eyes', om['eyeL'], om['eyeR'])
# 書き出し
b, defs, body = 0, [], bytearray(); JS = {np.dtype(np.uint8): 'Uint8Array', np.dtype(np.int8): 'Int8Array', np.dtype(np.uint16): 'Uint16Array', np.dtype(np.int16): 'Int16Array', np.dtype(np.uint32): 'Uint32Array', np.dtype(np.float32): 'Float32Array'}
for k, a in out.items(): a = np.ascontiguousarray(a).reshape(-1); defs.append([k, JS[a.dtype], len(body), len(a)]); body += a.tobytes(); body += b'\0' * (-len(body) % 4)
om['arrays'] = defs; h = json.dumps(om).encode(); h += b' ' * (-len(h) % 4); z = gzip.compress(struct.pack('<I', len(h)) + h + bytes(body), 9, mtime=0); open(OUT, 'wb').write(z); print('bytes', len(z))
