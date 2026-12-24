"""工程A1：遊び場の目の位置（姫のまわりを回る視点の全域）から全方位へ撃ち、583,000個の配置のうち実際に見える物と、その最短距離を求める"""
from common import *
from layout import PATH, CORR
def cams(n=700, seed=3):
    """遊び場の目：参道と回廊（z 8…-52）の姫から 2.4〜13.5m、仰角 1〜52度"""
    rg = np.random.default_rng(seed); P = PATH[(PATH[:, 2] < 7.5) & (PATH[:, 2] > -31.5)]; Q = CORR[(CORR[:, 2] < 7) & (CORR[:, 2] > -31)]; out = []
    while len(out) < n:
        if rg.random() < .72: p = P[rg.integers(len(P))] + [rg.uniform(-3.2, 3.2), 0, 0]
        else: p = Q[rg.integers(len(Q))] + [rg.uniform(-2, 3.5), 0, 0]
        r = 2.4 + 11.1 * rg.random() ** 1.1; el = np.radians(1 + 51 * rg.random() ** 1.5); az = rg.uniform(0, 2 * np.pi); o = p + [0, 1.15, 0] + r * np.array([np.cos(el) * np.sin(az), np.sin(el), np.cos(el) * np.cos(az)])
        if o[2] > 17 or o[2] < -42 or abs(o[0] - np.interp(o[2], PATH[::-1, 2], PATH[::-1, 0]) + 2) > 16: continue
        out.append(o)
    return np.array(out, np.float32)
def skip(o): return o['name'].startswith(SWIM) or (o.get('mat') == 'bubble')
if __name__ == '__main__':
    t0 = time.time(); obs, m, L = world(); st = [o for o in obs if not skip(o)]; so = [dict(file=o['path'], **({'mats': o['mats']} if o.get('mats') else {'mat': o['mat']}), **({'insts': o['ins']} if o['ins'] else {})) for o in st]; s = scene(so, m); C = cams(1000)
    # 物の中・壁の中に入った目を捨てる：26方向のうち 2 方向以上が 0.30m 以内で当たる目、床下の目
    D = np.array([[x, y, z] for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if (x, y, z) != (0, 0, 0)], float); D /= np.linalg.norm(D, axis=1, keepdims=True); r = rays(s, np.repeat(C, 26, 0), np.tile(D, (len(C), 1)))['t'].reshape(-1, 26); near = ((r > 0) & (r < .30)).sum(1); C = C[(near < 2)][:480]; tick(t0, 'cams', len(C)); np.save(f'{TMP}/cams.npy', C)
    C.tofile(f'{TMP}/vis.in'); s['vis'] = f'{TMP}/vis.in'; s['visn'] = int(sys.argv[1]) if len(sys.argv) > 1 else 400000; run(s, f'{TMP}/vis.out'); q = np.fromfile(f'{TMP}/vis.out', np.uint32).reshape(-1, 2); cnt = q[:, 0]; mt = q[:, 1].copy().view(np.float32); off = np.cumsum([0] + [len(o['M']) for o in st]); assert off[-1] == len(cnt); np.savez(f'{TMP}/vis.npz', cnt=cnt, mt=mt, off=off, names=np.array([f"{o['sec']}/{o['name']}|{os.path.basename(o['path'])}" for o in st])); tick(t0, 'visible', (cnt > 0).sum(), '/', len(cnt), 'hits>=3', (cnt >= 3).sum())
    for k in range(1, 7): i = [j for j, o in enumerate(st) if o['sec'] == k]; c = np.concatenate([cnt[off[j]:off[j + 1]] for j in i]); print(' s%d' % k, (c > 0).sum(), '/', len(c), 'share', round(c.sum() / cnt.sum(), 3))
