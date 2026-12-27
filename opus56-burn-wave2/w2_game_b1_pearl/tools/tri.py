# tri.py DIR — the triangles that can be seen (baked.bin) as DIR/tri.npy, for semantics.py (where fish may swim, where the princess may stand)
import sys, numpy as np
D = sys.argv[1] + '/'; b = np.memmap(D + 'baked.bin', np.uint8, 'r'); n = int(np.frombuffer(b[:4], np.uint32)[0]); o = 4; T = []
for _ in range(n):
    h = np.frombuffer(b[o:o + 24], np.int32); o += 24; nv, ni = int(h[4]), int(h[5]); V = np.frombuffer(b[o:o + nv * 64], np.float32).reshape(nv, 16); o += nv * 80; I = np.frombuffer(b[o:o + ni * 4], np.uint32).reshape(-1, 3); o += ni * 4; T.append(V[:, :3][I])
T = np.concatenate(T); np.save(D + 'tri.npy', T.astype(np.float32)); print('tri.npy', T.shape)
import os
if os.path.exists(D + 'kit.bin'): # the great clam, part by part, for check_walls.py
    names = {int(l.split('\t')[0]): l.split('\t')[1] for l in open(D + 'kit.tsv')}; b = open(D + 'kit.bin', 'rb').read(); n = int(np.frombuffer(b[:4], np.uint32)[0]); o = 4; K = {}
    for _ in range(n):
        h = np.frombuffer(b[o:o + 24], np.int32); o += 24; nv, ni = int(h[4]), int(h[5]); V = np.frombuffer(b[o:o + nv * 64], np.float32).reshape(nv, 16); o += nv * 64; I = np.frombuffer(b[o:o + ni * 4], np.uint32).reshape(-1, 3); o += ni * 4; nm = names[int(h[0])]
        if nm.startswith('clam_'): K.setdefault(nm[5:], []).append(V[:, :3][I])
    K = {k: np.concatenate(v).astype(np.float32) for k, v in K.items()}; np.save(D + 'clam_tri.npy', K, allow_pickle=True); print({k: (v.shape[0], v.min((0, 1)).round(2).tolist(), v.max((0, 1)).round(2).tolist()) for k, v in K.items()})
