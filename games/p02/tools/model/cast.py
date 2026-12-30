"""動くもの（姫・鳥・ふくろう・魚・くじら・魔法の本）を cast.bin / cast.json に詰める。

  python cast.py princess WORK      → 影（くぼみの暗さ）を焼く入力 WORK/pao.in
  bake WORK/pao.in WORK/pao.out 48
  python cast.py pack WORK OUT
"""
import sys, pickle, json, gzip
import numpy as np
from lib import *
from mh import BONES

AL = dict(skin=.5, silk=.3, gown=.3, petti=.6, gold=.4, hair=.12, gem=.2, eye=.6, lash=.05, plainskin=.4)


def ao_in(parts, path, scale=10.0, skip=()):
    P, N, A, K, V, pts, vb = [], [], [], [], [], [], 0
    for p in parts:
        q = p.p.pos.astype(float) * scale; T = p.p.tri; P.append(q[T].reshape(-1, 9)); N.append(p.p.nrm[T].reshape(-1, 9)); A.append(np.full(len(T), AL.get(p.mat, .3))); K.append(np.full(len(T), 2 if p.mat in skip else 0)); V.append(T + vb); vb += len(q); pts.append(np.concatenate([q, p.p.nrm], 1))
    P, N, A, K, V, pts = [np.concatenate(x) for x in (P, N, A, K, V, pts)]
    with open(path, 'wb') as f:
        f.write(np.array([8, len(P), len(pts), 0], '<u4').tobytes()); f.write(np.array([0, 1, 0], '<f4').tobytes())
        for a, t in ((P, '<f4'), (N, '<f4'), (np.full((len(P), 6), -1.0), '<f4'), (A, '<f4'), (K, '<u4'), (V, '<u4'), (pts, '<f4')): f.write(np.ascontiguousarray(a).astype(t).tobytes())


def ao_out(parts, path):
    raw = np.fromfile(path, '<f4').reshape(-1, 3)[64:, 0]; o = 0; out = []
    for p in parts:
        n = len(p.p.pos); ny = p.p.nrm[:, 1]; ref = .74 + np.where(ny > 0, .27, .20) * ny; out.append(np.clip(raw[o:o + n] / ref, 0, 1)); o += n
    return out


class Blob:
    def __init__(s): s.b = bytearray()
    def put(s, a, t):
        while len(s.b) % 4: s.b.append(0)
        o = len(s.b); s.b.extend(np.ascontiguousarray(a).astype(t).tobytes()); return [o, int(np.size(a))]


def princess(work, B):
    parts, J, parent, info = pickle.load(open(f'{work}/princess.pkl', 'rb')); ao = ao_out(parts, f'{work}/pao.out'); by = {}
    for p, a in zip(parts, ao): by.setdefault(p.mat, []).append((p, a))
    meshes = []
    for m, l in by.items():
        k = 0; tri = []
        for p, _ in l: tri.append(p.p.tri + k); k += len(p.p.pos)
        cat = lambda f: np.concatenate([f(p, a) for p, a in l]); d = dict(mat=m, nv=k)
        d['pos'] = B.put(cat(lambda p, a: p.p.pos), '<f4'); d['nrm'] = B.put(cat(lambda p, a: np.concatenate([np.round(norm(p.p.nrm) * 127), np.round(a[:, None] * 127)], 1)), 'i1'); d['uv'] = B.put(cat(lambda p, a: p.p.uv), '<f4')
        d['col'] = B.put(cat(lambda p, a: np.concatenate([np.clip(np.sqrt(np.clip(p.p.col, 0, 1)) * 255 + .5, 0, 255), np.full((len(p.p.pos), 1), 255)], 1)), 'u1')
        w = cat(lambda p, a: p.w); i = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, i, 1); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-6); q = np.floor(ww * 255 + .5); q[:, 0] += 255 - q.sum(1); d['bi'] = B.put(i, 'u1'); d['bw'] = B.put(q, 'u1')
        d['lat'] = B.put(cat(lambda p, a: np.concatenate([p.lat[:, :3] * [1, 1, .25] if p.lat is not None else np.zeros((len(p.p.pos), 3)), np.zeros((len(p.p.pos), 1))], 1)) * 65535, '<u2')
        if any(p.morph for p, _ in l):
            for mo in ('blink', 'smile', 'open'): d['m_' + mo] = B.put(cat(lambda p, a: p.morph[mo] if p.morph else np.zeros((len(p.p.pos), 3))), '<f4')
        t = np.concatenate(tri); d['i32'] = k > 65535; d['idx'] = B.put(t, '<u4' if d['i32'] else '<u2'); meshes.append(d)
    return dict(meshes=meshes, bones=BONES, parent=[BONES.index(parent[b]) if parent[b] else -1 for b in BONES], joints=[np.round(J[b], 5).tolist() for b in BONES], info=info)


def pack(work, out):
    B = Blob(); d = dict(princess=princess(work, B))
    try:
        import animals; d.update(animals.build(B))
    except ImportError: pass
    z = gzip.compress(bytes(B.b), 9, mtime=0); open(f'{out}/cast.bin', 'wb').write(z); open(f'{out}/cast.json', 'w').write(json.dumps(d, separators=(',', ':'), default=lambda x: x.tolist() if hasattr(x, 'tolist') else float(x))); print('cast', f'{len(B.b) / 1e6:.1f}MB gz {len(z) / 1e6:.2f}MB')


if __name__ == '__main__':
    if sys.argv[1] == 'princess': ao_in(pickle.load(open(f'{sys.argv[2]}/princess.pkl', 'rb'))[0], f'{sys.argv[2]}/pao.in', skip=('lash',))
    else: pack(sys.argv[2], sys.argv[3])
