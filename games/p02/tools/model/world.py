"""世界を組み立て、焼き込み器へ渡し、焼けた光と一緒にゲーム用へ詰める。

  python world.py build WORK          → WORK/bake.in と WORK/scene.pkl
  bake WORK/bake.in WORK/bake.out 96
  python world.py pack WORK GEN OUT   → OUT/world.bin(.gz) world.json light.webp nav.bin
"""
import sys, pickle, gzip, os, time
from lib import *
import hall

ALB = dict(ashlar=.42, flags=.38, setts=.33, mossstone=.24, cliff=.24, meadow=.16, woodland=.16, sand=.55, bark=.14, oak=.30, walnut=.10, rug_a=.12, rug_b=.09, rug_c=.16, dome_night=.12, dome_gild=.2, star_floor=.12, trim=.46, panel=.46, net=.46, brass=.45, copper=.22, glass=.3, lampglass=.7, iron=.05, paper=.7, leather=.12, velvet=.08, seed=.4, globe=.3, bindings=.2)
WHOLE = 2048


def scenes():
    sc = Scene('world'); nav = Nav(); hall.build(sc, nav)
    try:
        import islands; islands.build(sc, nav)
    except ImportError: pass
    # 島の止まり場所：岩・棚・柱の上向きの頂点から、間をあけて拾う
    r = np.random.default_rng(4); P = list(sc.data.get('perch', []))
    for z, (nm, mats) in enumerate(dict(forest=('cliff', 'bark', 'oak'), sea=('cliff', 'coral', 'oak'), star=('trim', 'cliff', 'ashlar')).items()):
        cx, cz = islands.SPOT[nm][0], islands.SPOT[nm][1]; c = polar(cx, cz) if np.ndim(cx) == 0 else np.array(cx); q = [p.pos[p.nrm[:, 1] > .94] for p in sc.patches if p.group.split('.')[0] == nm and p.mat in mats]; q = np.concatenate(q); g = np.interp(np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]), [0, 12], [0, 0]) + islands.SPOT[nm][2]; q = q[(q[:, 1] > g + .75) & (q[:, 1] < g + 6)]; got = []
        for k in r.permutation(len(q)):
            if all(np.linalg.norm(q[k] - o) > .42 for o in got): got.append(q[k])
            if len(got) >= 46: break
        print('perch', nm, len(got)); P += [(*o, r.uniform(0, TAU), 3 + z) for o in got]
    sc.data['perch'] = P
    for p in sc.patches:   # 面の表裏を法線に合わせる
        a, b, c = p.pos[p.tri[:, 0]], p.pos[p.tri[:, 1]], p.pos[p.tri[:, 2]]; w = np.einsum('ij,ij->i', np.cross(b - a, c - a), p.nrm[p.tri].mean(1)) < 0
        if w.any(): p.tri = p.tri.copy(); p.tri[w] = p.tri[w][:, ::-1]
    nav.finish(); return sc, nav


def probe_grid(sc, nav, y=.9, k=4):
    """動くもの用の光：歩ける格子の 1 m ごとに、腰の高さで上・横向きの平均"""
    n = nav.n // k; c = (np.arange(n) + .5) * nav.step * k - nav.half; X, Z = np.meshgrid(c, c, indexing='ij'); H = nav.h.reshape(n, k, n, k).max((1, 3)); return X, Z, H + y


def build(work):
    t = time.time(); sc, nav = scenes(); d = pack_charts(sc.patches, WHOLE); print(sc.stats(), f'lightmap {d:.1f} texel/m', f'{time.time() - t:.1f}s')
    P, N, L, A, K, V = [], [], [], [], [], []; vb = 0; pts = []; off = []
    for p in sc.patches:
        T = p.tri; P.append(p.pos[T].reshape(-1, 9)); N.append(p.nrm[T].reshape(-1, 9)); lm = p.light == 'lm'
        L.append(p.luv[T].reshape(-1, 6) if lm else np.full((len(T), 6), -1.0)); lum = p.col[T].mean((1, 2)); A.append(np.clip(ALB.get(p.mat, .3) * lum, 0, .8)); K.append(np.full(len(T), dict(glass=1, lampglass=2, water=2, fall=2, moon=2).get(p.mat, 0)))
        if lm: V.append(np.zeros((len(T), 3))); off.append(-1)
        else: V.append(T + vb); off.append(vb); vb += len(p.pos); pts.append(np.concatenate([p.pos, p.nrm], 1))
    extra = {}
    def probes(name, pos, nrm):
        nonlocal vb; pos = np.asarray(pos, float); nrm = np.broadcast_to(np.asarray(nrm, float), pos.shape); extra[name] = (vb, len(pos)); vb += len(pos); pts.append(np.concatenate([pos, nrm], 1))
    for name in [k for k in sc.inst if 'books' in k]:
        b = sc.inst[name]; f = np.stack([np.sin(b[:, 3]), 0 * b[:, 0] + .35, np.cos(b[:, 3])], 1); probes(name, b[:, :3] + f * (b[:, 7:8] / 2 + .03), norm(f))
    X, Z, Y = probe_grid(sc, nav); q = np.stack([X, Y, Z], -1).reshape(-1, 3)
    for i, n in enumerate(((0, 1, 0), (.94, .33, 0), (-.47, .33, .81), (-.47, .33, -.81))): probes(f'grid{i}', q, n)
    hi = q.copy(); hi[:, 1] += 3.0; probes('gridhi', hi, (0, 1, 0))
    P, N, L, A, K, V, pts = [np.concatenate(x) for x in (P, N, L, A, K, V, pts)]
    with open(f'{work}/bake.in', 'wb') as f:
        f.write(np.array([WHOLE, len(P), len(pts), len(sc.lamps)], '<u4').tobytes()); f.write(np.array(SUN, '<f4').tobytes())
        for a, t2 in ((P, '<f4'), (N, '<f4'), (L, '<f4'), (A, '<f4'), (K, '<u4'), (V, '<u4'), (pts, '<f4'), (np.array(sc.lamps), '<f4')): f.write(np.ascontiguousarray(a).astype(t2).tobytes())
    pickle.dump((sc, nav, off, extra, vb), open(f'{work}/scene.pkl', 'wb')); print('points', vb, 'tris', len(P), f'{time.time() - t:.1f}s')


SUN = (-.52, .62, .58)            # 照り返しを焼くときの日の向き（南西の高い空）
LSCALE = np.array([1.0, .5, 1.6])  # 8 bit に収める目盛り：sqrt(x/scale)


def enc(l): return np.clip(np.sqrt(np.clip(l / LSCALE, 0, 1)) * 255 + .5, 0, 255).astype(np.uint8)


def settle(sc, off, pt):
    """頂点ごとに焼いた光をならす：同じ場所の頂点（図版の継ぎ目）をそろえ、となりと少しだけ混ぜて粒を消す"""
    for p, o in zip(sc.patches, off):
        if o < 0 or len(p.pos) < 40: continue
        n = len(p.pos); L = pt[o:o + n].astype(float); N = norm(p.nrm); _, k = np.unique(np.round(p.pos * 2000).astype(np.int64), axis=0, return_inverse=True); k = k.ravel(); c = np.bincount(k); M = np.stack([np.bincount(k, N[:, i]) for i in range(3)], 1)[k]; same = (np.einsum('ij,ij->i', N, norm(M)) > .80); w = same.astype(float); W = np.bincount(k, w); G = np.stack([np.bincount(k, L[:, i] * w) for i in range(3)], 1) / np.maximum(W, 1)[:, None]; L = np.where((same & (c[k] > 1))[:, None], G[k], L)
        T = p.tri; E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); a, b = np.concatenate([E[:, 0], E[:, 1]]), np.concatenate([E[:, 1], E[:, 0]]); w = np.clip(np.einsum('ij,ij->i', N[a], N[b]), 0, 1) ** 6
        if p.mat == 'cliff':   # 岩の中へ少し入った点が真っ黒になり、ひし形の穴に見える。まわりの明るさまで持ち上げる
            for _ in range(3): c1 = np.maximum(np.bincount(a, minlength=n), 1); A = np.stack([np.bincount(a, L[b, i], n) for i in range(3)], 1) / c1[:, None]; dark = L.sum(1) < .35 * A.sum(1); L[dark] = A[dark]
        for _ in range(2):
            s = np.bincount(a, w, n); A = np.stack([np.bincount(a, w * L[b, i], n) for i in range(3)], 1); L = np.where(s[:, None] > 1e-6, L * .45 + .55 * A / np.maximum(s, 1e-6)[:, None], L); G = np.stack([np.bincount(k, L[:, i] * same) for i in range(3)], 1) / np.maximum(W, 1)[:, None]; L = np.where((same & (c[k] > 1))[:, None], G[k], L)
        pt[o:o + n] = L


def ground(sc, nav):
    """歩ける所の高さを、実際に描く地面の面に合わせる（姫の足と、おりた鳥の足が沈まないように）"""
    n, st, hf = nav.n, nav.step, nav.half; best = np.full((n, n), -99.0); T = np.concatenate([p.pos[p.tri] for p in sc.patches if p.mat in GROUND and not p.group.startswith('node:')]).astype(float)
    lo = np.floor((T[:, :, [0, 2]].min(1) + hf) / st + .5).astype(int); hi = np.floor((T[:, :, [0, 2]].max(1) + hf) / st - .5).astype(int)
    for (a, b, c), (i0, j0), (i1, j1) in zip(T, lo, hi):
        if i1 < i0 or j1 < j0: continue
        D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2])
        if abs(D) < 1e-9: continue
        x, z = np.meshgrid((np.arange(i0, i1 + 1) + .5) * st - hf, (np.arange(j0, j1 + 1) + .5) * st - hf, indexing='ij'); u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / D; w = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / D; y = u * a[1] + w * b[1] + (1 - u - w) * c[1]; h = nav.h[i0:i1 + 1, j0:j1 + 1]; m = (u >= -1e-6) & (w >= -1e-6) & (u + w <= 1 + 1e-6) & (y < h + .16) & (y > h - .12); q = best[i0:i1 + 1, j0:j1 + 1]; q[m] = np.maximum(q[m], y[m])
    m = (best > -90) & (nav.ok > 0); d = best[m] - nav.h[m]; nav.h[m] = best[m]; print('ground', m.sum(), 'of', (nav.ok > 0).sum(), 'cells, moved', np.abs(d).mean().round(4), 'max', np.abs(d).max().round(3)); return m


GROUND = {'meadow', 'mossstone', 'flags', 'setts', 'sand', 'star_floor', 'woodland', 'rug_a', 'rug_b'}


def pack(work, out):
    from PIL import Image
    sc, nav, off, extra, vb = pickle.load(open(f'{work}/scene.pkl', 'rb')); raw = np.fromfile(f'{work}/bake.out', '<f4').reshape(-1, 3); W = WHOLE; img = raw[:W * W].reshape(W, W, 3); pt = raw[W * W:]
    print('light mean', img[img[..., 0] >= 0].mean(0), 'p99', np.percentile(img[img[..., 0] >= 0], 99, axis=0), 'pts p99', np.percentile(pt, 99, axis=0))
    ground(sc, nav); settle(sc, off, pt); os.makedirs(out, exist_ok=True); Image.fromarray(enc(np.maximum(img, 0))).save(f'{out}/light.webp', quality=92, method=6)
    blob = bytearray(); meshes = []
    # 動く部品：焼いたときの姿勢で影になる所にも、最低限の光を残す
    floor = {'node:clamUp': (.55, .40, .02), 'node:clamLow': (.55, .40, .02), 'node:arm0': (.42, .22, .10), 'node:arm1': (.42, .22, .10), 'node:arm2': (.42, .22, .10), 'node:armCore': (.42, .22, .10), 'node:ring': (.30, .16, .22)}
    for p, o in zip(sc.patches, off):
        if p.group in floor: pt[o:o + len(p.pos)] = np.maximum(pt[o:o + len(p.pos)], floor[p.group])
    def put(a, t):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(np.ascontiguousarray(a).astype(t).tobytes()); return [o, int(np.size(a))]
    keys = {}
    for p, o in zip(sc.patches, off): keys.setdefault((p.group, p.mat, p.light), []).append((p, o))
    for (g, m, li), ps in keys.items():
        pos = np.concatenate([p.pos for p, _ in ps]).astype(float); nr = np.concatenate([p.nrm for p, _ in ps]).astype(float); tri = []; k = 0; uv = []
        for p, _ in ps:
            tri.append(p.tri + k); k += len(p.pos); u = p.uv.astype(float)
            uv.append(u - np.floor(u.min(0)) if m not in UNTILED else u)
        tri = np.concatenate(tri); uv = np.concatenate(uv); col = np.concatenate([p.col for p, _ in ps]); d = dict(group=g, mat=m, light=li, nv=len(pos))
        if g.startswith('node:'):
            pv, yw = sc.nodes[g[5:]]; pos = rot_y(pos - pv, -yw); nr = rot_y(nr, -yw)
        c = (pos.max(0) + pos.min(0)) / 2; s = max(float(np.abs(pos - c).max()), 1e-3); d['center'] = [round(float(x), 5) for x in c]; d['scale'] = s; d['pos'] = put(np.round((pos - c) / s * 32767), '<i2') if False else put(np.concatenate([np.round((pos - c) / s * 32767), np.zeros((len(pos), 1))], 1), '<i2')
        d['nrm'] = put(np.concatenate([np.round(norm(nr) * 127), np.zeros((len(pos), 1))], 1), 'i1'); d['uv'] = put(uv, '<f4'); d['col'] = put(np.concatenate([np.clip(np.sqrt(col) * 255 + .5, 0, 255), np.full((len(pos), 1), 255)], 1), 'u1')
        if li == 'lm': d['luv'] = put(np.round(np.concatenate([p.luv for p, _ in ps]) * 65535), '<u2')
        else: d['l3'] = put(np.concatenate([enc(np.concatenate([pt[o:o + len(p.pos)] for p, o in ps])), np.full((len(pos), 1), 255, np.uint8)], 1), 'u1')
        if any(p.anchor is not None for p, _ in ps): d['anchor'] = put(np.concatenate([p.anchor if p.anchor is not None else p.pos * 0 for p, _ in ps]), '<f4')
        d['idx'] = put(tri, '<u4' if len(pos) > 65535 else '<u2'); d['i32'] = len(pos) > 65535; meshes.append(d)
    # 動くもの用の光：歩けないます目は、となりの歩けるます目で埋める
    k = 4; n = nav.n // k; g0 = nav.ok.reshape(n, k, n, k).max((1, 3)) > 0; far = {'grid0': (.95, .30, .02), 'gridhi': (.95, .28, .02)}
    for i, name in enumerate(('grid0', 'grid1', 'grid2', 'grid3', 'gridhi')):
        o, m = extra[name]; G = pt[o:o + m].reshape(n, n, 3).copy(); ok = g0.copy()
        for it in range(9):
            pad = np.pad(np.where(ok[..., None], G, 0), ((1, 1), (1, 1), (0, 0))); w = np.pad(ok.astype(float), 1); S = sum(np.roll(pad, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1))[1:-1, 1:-1]; Wt = sum(np.roll(w, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1))[1:-1, 1:-1]; nw = ~ok & (Wt > 0); G[nw] = S[nw] / Wt[nw][:, None]; ok |= nw
        G[~ok] = far.get(name, (.72, .34, .02)); pt[o:o + m] = G.reshape(-1, 3)
    inst = {}
    for name, a in sc.inst.items(): a = np.asarray(a, float); inst[name] = dict(d=put(a, '<f4'), w=a.shape[1])
    for name, (o, n) in extra.items(): inst['l3_' + name] = dict(d=put(enc(pt[o:o + n]), 'u1'), w=3)
    n = nav.n; navd = dict(half=nav.half, step=nav.step, n=n, ok=put(nav.ok, 'u1'), h=put(np.round(nav.h * 1000), '<i2'), probe=dict(n=n // 4, step=nav.step * 4))
    lam = dict(meshes=meshes, inst=inst, nav=navd, touches=sc.touches, nodes={k: dict(pos=[round(float(c), 4) for c in p], yaw=y) for k, (p, y) in sc.nodes.items()}, lamps=[[round(float(c), 3) for c in l] for l in sc.lamps], data={k: np.round(np.asarray(x, float), 4).tolist() for k, x in sc.data.items()}, lscale=LSCALE.tolist())
    open(f'{out}/world.json', 'w').write(json.dumps(lam, separators=(',', ':'))); z = gzip.compress(bytes(blob), 9, mtime=0); open(f'{out}/world.bin', 'wb').write(z)
    tot = {}
    for d in meshes: tot[d['group'].split(':')[0]] = tot.get(d['group'].split(':')[0], 0) + d['idx'][1] // 3
    print(len(meshes), 'meshes', tot, f'bin {len(blob) / 1e6:.1f}MB gz {len(z) / 1e6:.1f}MB', 'books', len(sc.inst['books']))
    big = sorted(meshes, key=lambda d: -d['idx'][1])[:14]; print([(d['group'], d['mat'], d['light'], d['idx'][1] // 3) for d in big])


UNTILED = {'fall', 'water', 'rug_a', 'rug_b', 'rug_c', 'dome_night', 'dome_gild', 'star_floor', 'glass', 'globe', 'paper', 'panel', 'net', 'trim'}
if __name__ == '__main__':
    if sys.argv[1] == 'build': build(sys.argv[2])
    else: pack(sys.argv[2], sys.argv[3])
