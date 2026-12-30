"""村をまとめて、光を焼き、dist/assets へ書き出す。

  python world.py WORK OUT RAYS
"""
import sys, os, json, struct, gzip, subprocess
from PIL import Image
from layout import *
import village as V, plants as F

WORK, OUT, RAYS = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__)); BAKE = f'{HERE}/../bake/target/release/bake'


def _row(a): return getattr(sys.modules['layout'], a[0])(*a[1:])
def pmap(fn, X, Z, *rest):
    """重い場を 4 本に分けて計算し、layout.py と kit.py が同じ間は使い回す"""
    import hashlib, multiprocessing as mp
    src = b''.join(open(f'{HERE}/{f}', 'rb').read() for f in ('layout.py', 'kit.py')); key = hashlib.sha1(src + fn.encode() + X.tobytes() + Z.tobytes() + repr(rest).encode()).hexdigest()[:16]; p = f'{WORK}/f_{key}.npy'
    if os.path.exists(p): return np.load(p)
    n = mp.cpu_count() * 3
    with mp.get_context('fork').Pool() as pool: r = np.concatenate(pool.map(_row, [(fn, a, b, *rest) for a, b in zip(np.array_split(X, n), np.array_split(Z, n))]))
    np.save(p, r); return r
KIND = ['linden', 'apple', 'poplar', 'olive']


class Blob:
    def __init__(s): s.b = bytearray(); s.d = {}
    def put(s, a, t):
        while len(s.b) % 4: s.b.append(0)
        o = len(s.b); a = np.ascontiguousarray(a).astype(t); s.b.extend(a.tobytes()); return [o, int(a.size), t]
    def save(s, name):
        raw = gzip.compress(bytes(s.b), 9, mtime=0); open(f'{OUT}/{name}.bin', 'wb').write(raw); json.dump(s.d, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':')); print(name, len(s.b) >> 10, 'KB →', len(raw) >> 10, 'KB')


def uvfit(v, i):
    """UV を整数だけずらして ±8 に収める（素材はくり返すので絵は変わらない）。つながった面ごとに"""
    n = len(v); lab = np.arange(n); e = np.concatenate([i[:, [0, 1]], i[:, [1, 2]]])
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False); uv = v[:, 6:8]
    for k in range(2): lo = np.full(lab.max() + 1, 1e9); hi = -lo; np.minimum.at(lo, lab, uv[:, k]); np.maximum.at(hi, lab, uv[:, k]); uv[:, k] -= np.round((lo + hi) / 2)[lab]
    if np.abs(uv).max() > 8: print('  uv range', np.abs(uv).max())
    return v


def bake(tris, alb, pts, lamps, rays, tag):
    with open(f'{WORK}/{tag}.in', 'wb') as f: f.write(struct.pack('<4I', len(tris), len(pts), len(lamps), 0)); [f.write(np.ascontiguousarray(a).astype('<f4').tobytes()) for a in (tris.reshape(-1), alb, pts.reshape(-1), np.array(lamps, float).reshape(-1))]
    subprocess.run([BAKE, f'{WORK}/{tag}.in', f'{WORK}/{tag}.out', str(rays)], check=True); return np.fromfile(f'{WORK}/{tag}.out', '<f4').reshape(-1, 3)
def enc(b): return np.stack([np.clip(b[:, 0], 0, 1), np.clip(b[:, 1] / .5, 0, 1) ** .5, np.clip(b[:, 2] / 6., 0, 1) ** .5, 0 * b[:, 0]], 1) * 255 + .5


def vil(B, v, i, b, scale=None):
    """村の素材で描く面を詰める"""
    p = v[:, :3]; c = (p.min(0) + p.max(0)) / 2; s = max(np.abs(p - c).max() * 1.0001, 1e-6); q = np.round((p - c) / s * 32767)
    return dict(n=len(v), c=c.tolist(), s=float(s), r=float(np.linalg.norm(p - c, axis=1).max()), pos=B.put(np.concatenate([q, v[:, 8:9]], 1), '<i2'), nrm=B.put(np.concatenate([np.round(v[:, 3:6] * 127), np.zeros((len(v), 1))], 1), 'i1'), uv=B.put(np.round(np.clip(v[:, 6:8] / 8, -1, 1) * 32767), '<i2'), tint=B.put(np.concatenate([np.clip(v[:, 9:12] / 2, 0, 1) ** .5 * 255 + .5, v[:, 12:13]], 1), 'u1'), bake=B.put(enc(b), 'u1'), idx=B.put(i, '<u2' if len(v) < 65536 else '<u4'))
def flo(B, f):
    P, N, C, W, I = f; s = float(np.abs(P).max() * 1.0001); return dict(n=len(P), s=s, pos=B.put(np.concatenate([np.round(P / s * 32767), np.zeros((len(P), 1))], 1), '<i2'), nrm=B.put(np.concatenate([np.round(unit(N) * 127), np.zeros((len(P), 1))], 1), 'i1'), col=B.put(np.concatenate([np.clip(C, 0, 1) ** .5 * 255 + .5, np.zeros((len(P), 1))], 1), 'u1'), sway=B.put(np.clip(W, 0, 1) * 255, 'u1'), idx=B.put(I, '<u2' if len(P) < 65536 else '<u4'))


def main():
    V.build(); F.build(); S = V.S
    # --- 地面 ---
    N = 289; g = np.linspace(-HALF, HALF, N); X, Z = np.meshgrid(g, g); H = pmap('height', X, Z); print('height', H.min(), H.max())
    M = 1024; gm = (np.arange(M) + .5) / M * 2 * HALF - HALF; MX, MZ = np.meshgrid(gm, gm); r = np.hypot(MX, MZ); n1 = fbm(np.stack([MX / 1.3, MZ / 1.3, 0 * MX], -1), 4, 61); n2 = fbm(np.stack([MX / 7, MZ / 7, 0 * MX], -1), 4, 62)
    cob = 1 - ss(PLAZA_R - 1.0, PLAZA_R + .5, r + 1.1 * n1); lane = pmap('lane_w', MX, MZ); lane *= (1 - cob)
    for c, R in ((MILL, 6.6), (OVEN, 3.4), (BELL, 1.3)): lane = np.maximum(lane, (1 - ss(R - .9, R + .7, np.hypot(MX - c[0], MZ - c[1]) + 1.1 * n1)) * (1 - cob))
    fd = np.hypot(MX - FOLD[0], MZ - FOLD[1]); lane = np.maximum(lane, .8 * (1 - ss(2.5, 6.5, fd + 2.2 * n1))); [lane := np.maximum(lane, (1 - ss(1.0, 2.0, np.hypot(MX - q[0], MZ - q[1]) + .7 * n1)) * (1 - cob)) for q in [local(b['p'], b['r'], 0, b['d'] / 2 + .9) for b in HOUSES]]
    u, v = field_uv(MX, MZ); fld = (1 - ss(-.5, .4, np.abs(u) - FIELD['w'] / 2 + .4 * n1)) * (1 - ss(-.5, .4, np.abs(v) - FIELD['d'] / 2 + .4 * n1)); sd, st = poly_dist(np.stack([MX, MZ], -1), STREAM); peb = 1 - ss(1.7, 2.9, sd + .8 * n1); lane *= (1 - peb) * (1 - fld)
    dry = np.clip(.42 + .55 * n2 + .25 * n1 - .5 * (1 - ss(3, 9, sd)), 0, 1)
    # --- 光 ---
    v0, i0 = S.out(); v0 = uvfit(v0, i0); ALBT = np.array([ALB.get(m, .4) for m in MATS]); a0 = ALBT[v0[i0[:, 0], 8].astype(int)] * np.clip(v0[i0[:, 0], 9:12].mean(1), 0, 1.3)
    q = np.arange(N * N).reshape(N, N); tq = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3)]); TP = np.stack([X, H - .012, Z], -1).reshape(-1, 3); ta = np.full(len(tq), .17); ta[np.hypot(TP[tq[:, 0], 0], TP[tq[:, 0], 2]) < PLAZA_R] = .29
    can, gr = [], np.random.default_rng(1); KC = dict(linden=((0, 5.9, 0), (3.2, 2.8, 3.2)), apple=((0, 3.05, 0), (2.0, 1.35, 2.0)), poplar=((0, 6.8, 0), (1.15, 5.3, 1.15)), olive=((0, 2.35, 0), (1.6, 1.2, 1.6)))
    for x, z, k, s in TREES: c, R = KC[KIND[k]]; P, I = icosphere(2); I = I[gr.random(len(I)) < .62]; can.append((P * A(*R) * s + A(x, float(height(x, z)), z) + A(*c) * s)[I])
    can = np.concatenate(can); tris = np.concatenate([v0[i0, :3], TP[tq], can]); alb = np.concatenate([a0, ta, np.full(len(can), .10)]); print('occluders', len(tris))
    K = 512; gk = (np.arange(K) + .5) / K * 2 * HALF - HALF; KX, KZ = np.meshgrid(gk, gk); KH = pmap('height', KX, KZ); e = .2; NX, NZ = (pmap('height', KX - e, KZ) - pmap('height', KX + e, KZ)) / (2 * e), (pmap('height', KX, KZ - e) - pmap('height', KX, KZ + e)) / (2 * e); GN = unit(np.stack([NX, 0 * NX + 1, NZ], -1)); gp = np.concatenate([np.stack([KX, KH + .02, KZ], -1), GN], -1).reshape(-1, 6)
    parts = []; PL = []
    for name, p in V.PARTS.items():
        pv, pi = p['mesh'].out(); pv = uvfit(pv, pi); R = ry(p['rot'] or 0); w = np.concatenate([pv[:, :3] @ R.T + np.array(p['pivot']), pv[:, 3:6] @ R.T], 1); parts.append((name, p, pv, pi)); PL.append(w)
    pts = np.concatenate([np.concatenate([v0[:, :3], v0[:, 3:6]], 1), gp] + PL); lm = [(p[0], p[1], p[2], w * 2.1) for p, w in [((l[0], l[1], l[2]), l[3]) for l in V.LAMPS]]; o = bake(tris, alb, pts, lm, RAYS, 'static'); n0 = len(v0); b0 = o[:n0]; bg = o[n0:n0 + K * K]; o = o[n0 + K * K:]
    # --- 書き出し：動かない物を 24 m の升に分ける ---
    B = Blob(); cen = v0[i0, :3].mean(1); cell = np.floor((cen[:, [0, 2]] + HALF) / 24).astype(int); key = cell[:, 0] * 100 + cell[:, 1]; B.d['static'] = []
    for k in np.unique(key): I = i0[key == k]; uq, inv = np.unique(I, return_inverse=True); B.d['static'].append(vil(B, v0[uq], inv.reshape(-1, 3), b0[uq]))
    B.d['parts'] = {}
    for (name, p, pv, pi) in parts: b = o[:len(pv)]; o = o[len(pv):]; b = b.copy(); b[:, 0] = np.maximum(b[:, 0], .35) if name.startswith(('sails', 'cloth', 'gate')) else b[:, 0]; B.d['parts'][name] = dict(vil(B, pv, pi, b), pivot=p['pivot'], rot=float(p['rot'] or 0))
    B.d['props'] = {}
    for name, m in V.PROPS.items():
        pv, pi = m.out(); pv = uvfit(pv, pi); w = 6 if name != 'x' else 1; G = np.array([[-w, 0, -w], [-w, 0, w], [w, 0, w], [-w, 0, -w], [w, 0, w], [w, 0, -w]], float).reshape(2, 3, 3); pb = bake(np.concatenate([pv[pi, :3], G - A(0, .002, 0)]), np.full(len(pi) + 2, .4), pv[:, :6], [(0, 9, 0, 0.)], 64, 'prop'); pb[:, 2] = .25; B.d['props'][name] = vil(B, pv, pi, pb)
    B.d['trunk'] = {}; B.d['flora'] = {}
    for name, m in F.TRUNK.items(): pv, pi = m.out(); pv = uvfit(pv, pi); pb = np.stack([np.interp(pv[:, 1], [0, .3, 1.6, 3], [.45, .7, .62, .4]), .07 + 0 * pv[:, 0], .15 + 0 * pv[:, 0]], 1); B.d['trunk'][name] = vil(B, pv, pi, pb)
    for name, f in F.FLORA.items(): B.d['flora'][name] = flo(B, f)
    # --- 遠景 ---
    na, nr = 288, 74; a = np.linspace(0, TAU, na + 1); rr = np.concatenate([[60, 68, 73], np.geomspace(76, 1500, nr - 3)]); T, R = np.meshgrid(a, rr, indexing='ij'); FX, FZ = np.sin(T) * R, np.cos(T) * R; FH = pmap('height', FX, FZ, False) - .25 * (R < 74); FH[:, :2] -= 1.0; P = np.stack([FX, FH, FZ], -1); gu, gv = np.gradient(P, axis=0), np.gradient(P, axis=1); gu[0] = gu[-1] = (P[1] - P[-2]) / 2; FN = unit(np.cross(gv, gu)); FN[FN[..., 1] < 0] *= -1; q = np.arange((na + 1) * nr).reshape(na + 1, nr); I = np.concatenate([np.stack([q[:-1, :-1], q[:-1, 1:], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[1:, :-1]], -1).reshape(-1, 3)])
    B.d['far'] = dict(n=int(FX.size), pos=B.put(P.reshape(-1, 3), '<f4'), nrm=B.put(np.concatenate([np.round(FN.reshape(-1, 3) * 127), np.zeros((FX.size, 1))], 1), 'i1'), idx=B.put(I, '<u2'))
    ft = []; gr = np.random.default_rng(5)
    while len(ft) < 620:
        an, ra = gr.random() * TAU, 74 * (7.5 ** gr.random()); x, z = np.sin(an) * ra, np.cos(an) * ra; c = fbm(A(x / 60, z / 60, 3.), 3, 71)
        if c < -.02 + .1 * gr.random() and ra < 400: continue
        d, _ = poly_dist(A(x, z), STREAM)
        if d < 7: continue
        s = (2.4 + 2.6 * gr.random()) * (1 + ra / 900); ft.append((x, float(height(x, z, False)) - .4, z, s, gr.random() * TAU, float(gr.random() < .18)))
    B.d['farTrees'] = B.put(np.array(ft), '<f4'); B.d['farMills'] = [[*map(float, (np.sin(q) * r_, height(np.sin(q) * r_, np.cos(q) * r_, False), np.cos(q) * r_))] for q, r_ in ((-2.05, 205.), (2.35, 255.), (1.15, 300.))]
    # --- 水面 ---
    s_ = STREAM; t_ = unit(np.gradient(s_, axis=0)); nn = np.stack([-t_[:, 1], t_[:, 0]], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(s_, axis=0), axis=1))]); _, tt = poly_dist(s_, STREAM); W = np.linspace(-4.2, 4.2, 13); P = np.stack([np.stack([s_[:, 0] + nn[:, 0] * w, water_y(tt), s_[:, 1] + nn[:, 1] * w], -1) for w in W], 1); D = P[..., 1] - height(P[..., 0], P[..., 2]); q = np.arange(D.size).reshape(D.shape); I = np.concatenate([np.stack([q[:-1, :-1], q[1:, 1:], q[1:, :-1]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[:-1, 1:], q[1:, 1:]], -1).reshape(-1, 3)]); fl = np.stack([np.broadcast_to(L[:, None], D.shape), np.broadcast_to(W[None], D.shape), D], -1); f0 = np.cross(P[1, 0] - P[0, 0], P[0, 1] - P[0, 0]); 
    B.d['water'] = dict(n=int(D.size), pos=B.put(P.reshape(-1, 3), '<f4'), flow=B.put(fl.reshape(-1, 3), '<f4'), dir=B.put(np.repeat(t_, len(W), 0), '<f4'), idx=B.put(I, '<u2')); B.d['height'] = dict(n=N, half=HALF, h=B.put(H, '<f4')); B.save('world')
    # --- 地面の絵 ---
    def lv(a, n=24): return np.round(np.clip(a, 0, 1) * n) / n * 255
    def save(name, *c, size=M): Image.fromarray(np.stack([np.clip(k, 0, 255).astype('uint8') for k in c], -1), 'RGB').resize((size, size), Image.BILINEAR).save(f'{OUT}/{name}.webp', lossless=True, method=6)
    eb = enc(bg).reshape(K, K, 4); save('ground0', lv(cob), lv(lane), lv(fld)); save('ground1', eb[..., 0], eb[..., 1], eb[..., 2], size=K); save('ground2', lv(peb), lv(dry, 40), 0 * cob, size=K)
    # --- 歩ける場所 0.4 m ---
    C = 360; gc = (np.arange(C) + .5) / C * 2 * HALF - HALF; CX, CZ = np.meshgrid(gc, gc); ch = pmap('height', CX, CZ); ch0 = ch; BODY = .30; w_, t2 = poly_dist(np.stack([CX, CZ], -1), STREAM); ok = np.hypot(CX, CZ) < 60; ok &= w_ > 2.1; bx, bz = CX - BRIDGE[0], CZ - BRIDGE[1]; c, s = np.cos(BRIDGE_ROT), np.sin(BRIDGE_ROT); bu, bv = bx * c - bz * s, bx * s + bz * c; on = (np.abs(bu) < V.BR_L / 2 + .3) & (np.abs(bv) < V.BR_W); ch = np.where(on & (V.bridge_top(bu) > ch), V.bridge_top(bu), ch); ok |= on & (np.abs(bv) < V.BR_W - .28); gz, gx = np.gradient(ch0, gc[1] - gc[0]); ok &= (np.hypot(gx, gz) < 1.0) | on
    md = np.hypot(CX - MILL[0], CZ - MILL[1]); ch = np.where(md < 4.0, MILL_Y + .055, ch)
    def solids(BODY):
        k = np.ones_like(ok)
        for q in SOLIDS:
            if q.get('camonly'): continue
            dx, dz = CX - q['x'], CZ - q['z']
            if q['k'] == 'c': k &= np.hypot(dx, dz) > q['r'] + BODY
            else: c, s = np.cos(q['rot']), np.sin(q['rot']); k &= ~((np.abs(dx * c - dz * s) < q['hw'] + BODY) & (np.abs(dx * s + dz * c) < q['hd'] + BODY))
        for x, z, kk, sc in TREES: k &= np.hypot(CX - x, CZ - z) > (.42 if kk != 2 else .35) * sc + BODY
        return k
    ok &= solids(BODY)
    json.dump(dict(half=HALF, nav=dict(n=C, ok=np.packbits(ok).tolist()), plaza=PLAZA_R, mill=dict(p=[*MILL.tolist(), MILL_Y], face=float(FACE), tilt=V.TILT, hubY=V.HUB_Y, hubZ=V.HUB_Z, l0=V.SAIL_L0, l1=V.SAIL_L1), field=dict(FIELD, c=FIELD['c'].tolist()), feed=[f.tolist() for f in FEED], fold=dict(p=FOLD.tolist(), y=1.15, rot=FOLD_ROT), bridge=dict(p=BRIDGE.tolist(), rot=BRIDGE_ROT, l=V.BR_L, w=V.BR_W), bell=BELL.tolist(), oven=dict(p=OVEN.tolist(), rot=OVEN_ROT), table=dict(p=TABLE.tolist(), rot=TABLE_ROT), well=WELL.tolist(), belfry=BELFRY.tolist(), houses=[dict(p=b['p'].tolist(), r=float(b['r']), w=b['w'], d=b['d'], h=b['h'], y=house_y(i), k=b['kind']) for i, b in enumerate(HOUSES)], trees=[list(t) for t in TREES], rocks=[[x, z, q, float(height(x, z))] for x, z, q in V.ROCKS], stream=STREAM.round(2).tolist(), solids=SOLIDS, anch={k: np.asarray(v).round(4).tolist() for k, v in V.ANCH.items()}, smoke=[np.asarray(p).round(3).tolist() for p in V.SMOKE], perch=np.array(V.PERCH).round(3).tolist(), lamps=np.array(V.LAMPS).round(3).tolist()), open(f'{OUT}/layout.json', 'w'), separators=(',', ':')); print('walk', ok.mean().round(3))
    Image.fromarray((ok * 255).astype('uint8')).resize((720, 720), 0).save(f'{WORK}/nav.png')
main()
