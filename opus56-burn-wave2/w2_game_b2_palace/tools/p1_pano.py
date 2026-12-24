"""遠景の絵：遊び場の真ん中から見わたした遠くの宮殿・街・岩山を、元の部品のまま光輸送器で撃ち、角度の格子（方位×仰角）に焼く。遊びの側では、簡略化した遠景の立体に、その点から投影して貼る（板絵ではなく、立体の表面の色）。
python3 p1_pano.py 名前 cx cy cz 方位0 方位1 仰角0 仰角1 幅 高さ 本数 → $W2TMP/pano_<名前>.npz（c, s, z, ok）"""
from a2_merge import *; from uvtex import dilate, denoise; from kit import develop, save
Z0, Z1 = 15., 1500.
def faronly(O, dmin=20.):
    out = []; n = 0
    for o in O:
        o = dict(o)
        if o['ins'] is None:
            if o['name'] != 's6_seabed':
                h = head(o['path']); g = read(o['path']); P = g['P'] if h[1] == 0 else g['CP'][:, :3]; P = P[::max(1, len(P) // 400)]
                if tube(P).min() < dmin: continue
            out.append(o); n += 1; continue
        k = tube(o['M'][:, :, 3]) > dmin
        if not k.any(): continue
        f = f"{TMP}/far_{os.path.basename(o['path'])[:-4]}_{len(out)}.ins"; np.c_[o['M'][k].reshape(-1, 12), o['tn'][k]].astype(np.float32).tofile(f); o['ins'] = f; o['M'], o['tn'] = o['M'][k], o['tn'][k]; out.append(o); n += k.sum()
    return out, n
if __name__ == '__main__':
    t0 = time.time(); nm = sys.argv[1]; C = np.array([float(x) for x in sys.argv[2:5]]); a0, a1, e0, e1 = [np.radians(float(x)) for x in sys.argv[5:9]]; W, H, spp = [int(x) for x in sys.argv[9:12]]
    O, m, L, tr = world2(); F, n = faronly([o for o in O if not o.get('dyn')]); tick(t0, 'far objects', len(F), 'instances', n); s = scene(sceneobs(F), m)
    az = a0 + (np.arange(W) + .5) / W * (a1 - a0); el = e1 + (np.arange(H) + .5) / H * (e0 - e1); A, E = np.meshgrid(az, el); d = np.stack([np.sin(A) * np.cos(E), np.sin(E), -np.cos(A) * np.cos(E)], -1).reshape(-1, 3); r = bake(s, np.broadcast_to(C, d.shape), -d, spp, -(a1 - a0) / W, 0., 4000., 'pano_' + nm); G = lambda x: x.reshape(H, W, -1) if x.ndim > 1 else x.reshape(H, W); ok = G(r['k']) > spp * .4; c, su, al = [dilate(G(r[k]), ok) for k in 'csa']; z = np.where(ok, G(r['z']), 0); tick(t0, 'baked', ok.mean())
    nn = np.zeros_like(c); nn[..., 1] = 1; c = denoise(c, al, nn); su = denoise(su, al, nn); np.savez(f'{TMP}/pano_{nm}.npz', c=c.astype(np.float16), s=su.astype(np.float16), z=z.astype(np.float32), ok=ok, C=C, ang=np.array([a0, a1, e0, e1])); save(develop(c * ok[..., None])[::max(1, W // 2048), ::max(1, W // 2048)], f'{TMP}/pano_{nm}.png'); tick(t0, 'done')
