"""工程A5b：刻んだあとの網で、もう一度「遊び場の目から見えるか」を撃つ → $W2TMP/m1v.npy（三角形ごとの表・裏の命中数）。埋もれた頂点の黒を穴埋めに回し、見えない三角形を捨てるため"""
from a3_cull import *
if __name__ == '__main__':
    t0 = time.time(); z = np.load(f'{TMP}/m1.npz'); P, N, C, I = (z[k] for k in ('P', 'N', 'C', 'I')); O, m, L, tr = world2(); f = f'{TMP}/m1.tsg'; write(f, P, N, C, I); s = scene([dict(file=f, mat='chalk')] + sceneobs([o for o in O if o['dyn']]), m); cm = np.load(f'{TMP}/cams.npy'); r = np.random.default_rng(9)
    np.concatenate([cm + r.normal(0, .5, cm.shape) * (k > 0) for k in range(2)]).astype(np.float32).tofile(f'{TMP}/v3.in'); s['vis'] = f'{TMP}/v3.in'; s['visn'] = int(sys.argv[1]) if len(sys.argv) > 1 else 200000; s['prim'] = True; import common; common.BAKE = os.environ.get('W2BAKE', '/tmp/claude-0/s/082130935698/scratchpad/bt2/release/tsumugi'); run(s, f'{TMP}/v3.out'); q = np.fromfile(f'{TMP}/v3.out', np.uint32); os.remove(f'{TMP}/v3.out'); os.remove(f)
    ni = len(s['objects']); np_ = (len(q) - ni * 2) // 2; h = q[ni * 2:ni * 2 + len(I)]; b = q[ni * 2 + np_:ni * 2 + np_ + len(I)]; np.save(f'{TMP}/m1v.npy', np.stack([h, b], 1)); tick(t0, 'seen', (h > 0).mean(), 'back', b.sum() / h.sum())
