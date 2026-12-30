#!/usr/bin/env python3
"""検証用の正解づくり：歩ける所の1500点×でたらめな向きについて、間接光＋空の放射照度を総当たりのパストレース(1点768本)で求める。
昼・夜・灯籠と、「夕方に太陽が本当に低くなった場合」の三通り。 → $P04_WORK/q.json"""
import numpy as np, json, gzip, struct, subprocess, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from bake import W, SUN, SUN_E, OUT
b = gzip.open(os.path.join(os.path.dirname(__file__), '../dist/assets/world.bin')).read(); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = 8 + n
get = lambda k: np.frombuffer(b, h['idx'][k][2], h['idx'][k][1], o + h['idx'][k][0])
nav = get('nav').reshape(320, 320); H = get('walk_h').reshape(320, 320); rng = np.random.default_rng(5); j, i = np.nonzero(nav); x = -32 + .2 * (i + .5); z = -32 + .2 * (j + .5); Ox, Oz = h['layout']['O']; G = h['layout']['GROT']
inn = np.hypot(x - Ox, z - Oz) < 4.4; gro = (np.hypot(x - G[0], z - G[1]) < 3.2); edge = (np.abs(np.hypot(x - Ox, z - Oz) - 4.85) < .55) & (z > Oz); out = ~(inn | gro | edge)
P = []; tag = []
for m, k, t in ((out, 800, 0), (inn, 350, 1), (gro, 200, 2), (edge, 150, 3)): c = rng.choice(np.nonzero(m)[0], k); P.append(np.stack([x[c] + rng.uniform(-.08, .08, k), H[j[c], i[c]] + rng.uniform(.15, 1.1, k), z[c] + rng.uniform(-.08, .08, k)], -1)); tag += [t] * k
P = np.concatenate(P).astype(np.float32); N = rng.normal(size=P.shape); N /= np.linalg.norm(N, axis=1, keepdims=True); Q = np.stack([P, N], 1).astype(np.float32)
f = open(W + '/q.bin', 'wb'); np.array([len(P)], np.int32).tofile(f); Q.tofile(f); f.close(); spp = 768
s = bytearray(open(W + '/scene.bin', 'rb').read()); sw, sh = 512, 256; tail = 12 * 4 + 8 + sw * sh * 12 * 2; base = len(s) - tail
def sky(nme): a = np.fromfile(W + f'/sky_{nme}.f32', np.float32); hh = int(round((len(a) / 3 / 2) ** .5)); a = a.reshape(hh, hh * 2, 3); f = hh // sh; return a.reshape(sh, f, sw, f, 3).mean((1, 3)).astype(np.float32)
s0 = np.frombuffer(bytes(s[base:base + 48]), np.float32); assert np.allclose(s0[:3], SUN, atol=1e-4), s0
down = 1.; t = .5; ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1)); out_ = ss(.34, .80, t); k = (1 - out_) * .72; se = np.array(SUN_E) * k * np.array([1.12, .56, .24])
lo = np.array([SUN[0], 0.10, SUN[2]]); lo /= np.linalg.norm(lo); r = {}
for nme, d, e, sk in (('day', SUN, SUN_E, None), ('dusk_low', lo, se, 'dusk'), ('dusk_same', SUN, se, 'dusk')):
    q = bytearray(s); q[base:base + 12] = np.array(d, np.float32).tobytes(); q[base + 24:base + 36] = np.array(e, np.float32).tobytes()
    if sk: q[base + 56:base + 56 + sw * sh * 12] = (sky(sk) * (1 if sk != 'dusk' else 1)).tobytes()
    open(W + '/scene_q.bin', 'wb').write(q); t0 = time.time(); subprocess.run([W + '/bake', W + '/scene_q.bin', OUT, 'irr', str(spp), W + '/q.bin'], check=True); r[nme] = np.fromfile(W + '/q.bin.out', np.float32).reshape(-1, 16); print(nme, round(time.time() - t0, 1), 's')
os.remove(W + '/scene_q.bin'); json.dump(dict(P=P.round(4).tolist(), N=N.round(5).tolist(), tag=tag, day=r['day'][:, :3].round(5).tolist(), ngt=r['day'][:, 4:7].round(6).tolist(), lamp=r['day'][:, 8:].round(5).tolist(), dusk_low=r['dusk_low'][:, :3].round(5).tolist(), dusk_same=r['dusk_same'][:, :3].round(5).tolist()), open(W + '/q.json', 'w')); print('点', len(P))
