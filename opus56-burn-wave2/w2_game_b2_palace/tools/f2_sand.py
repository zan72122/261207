"""砂浜の絵：参道・回廊・庭のまわりの砂を、真上から見た一枚の絵として元の世界の光で焼く（砂紋・貝や草の影・木もれ日まで残る）。立体の砂の面へ x,z で貼る → sand.npz"""
from a2_merge import *; from uvtex import *; from kit import develop, save
from f1_floor import strips
LO, HI, PXS = np.array([-22., -41.]), np.array([16., 16.]), .024
def sandy(o): return o['name'].startswith(('s6_seabed', 's1_sh', 's1_bed', 's2_banks', 's3_floor0'))
TOP = ('stone', 's3_pave', 'pebA', 'pebB')      # 砂に埋まった敷石と小石も絵に写す（写さないと、石を省いた所に影だけが黒い斑点で残る）
if __name__ == '__main__':
    t0 = time.time(); spp = int(sys.argv[1]); st = int(sys.argv[2]) if len(sys.argv) > 2 else 1; O, m, L, tr = world2(); nx, nz = np.ceil((HI - LO) / PXS / st).astype(int); print('絵', nx, nz, [o['name'] + '/' + str(o.get('mat')) for o in O if sandy(o)])
    small = scene(sceneobs([o for o in O if sandy(o) or o['name'].startswith(TOP)]), m); X, Z = np.meshgrid(LO[0] + (np.arange(nx) + .5) * PXS * st, LO[1] + (np.arange(nz) + .5) * PXS * st); P = np.stack([X.ravel(), np.full(X.size, 7.), Z.ravel()], 1); r = rays(small, P, np.tile([0, -1., 0], (len(P), 1)), 'sr'); ok = (r['t'] > 0) & (r['p'][:, 1] > -4) & (r['p'][:, 1] < 4); Q = r['p'].copy(); tick(t0, '砂の高さ', ok.mean())
    # 参道と回廊の床が乗っている所は焼かない
    pa, co = strips(O)
    for p, w in ((pa, 2.25), (co, 2.8)): from scipy.spatial import cKDTree; a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; q = np.stack([np.interp(np.linspace(0, a[-1], 1500), a, p[:, k]) for k in (0, 2)], 1); d, _ = cKDTree(q).query(Q[:, [0, 2]]); ok &= d > w
    i = np.flatnonzero(ok); b = bake(scene(sceneobs(O), m), Q[i], np.tile([0, 1., 0], (len(i), 1)), spp, PXS * st * .5, .006, .03, 'sand'); tick(t0, '焼いた', len(i)); c = np.zeros((nz * nx, 3), np.float32); s, al = c.copy(), c.copy(); g = (b['k'] > 0) & (b['c'].mean(1) > .012); c[i[g]], s[i[g]], al[i[g]] = b['c'][g], b['s'][g], b['a'][g]; k = np.zeros(nz * nx, bool); k[i[g]] = True; F = lambda x: x.reshape(nz, nx, -1); k = F(k)[..., 0]
    nn = r['n'].reshape(nz, nx, 3); c, s, al = [dilate(F(x), k) for x in (c, s, al)]; C = denoise(c, al, nn); SU = denoise(s, al, nn); np.savez(f'{TMP}/sand{"" if st == 1 else st}.npz', c=C.astype(np.float16), s=SU.astype(np.float16), k=k, lo=LO, hi=LO + np.array([nx, nz]) * PXS * st); save(develop(C), f'{TMP}/sand{st}.png'); tick(t0, 'done', k.mean())
