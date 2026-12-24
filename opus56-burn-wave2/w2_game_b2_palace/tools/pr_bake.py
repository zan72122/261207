"""姫：光輸送器で外から見下ろした色を絵に焼く。python3 pr_bake.py 部品 幅 高さ 1画素あたりの本数 [深さ]"""
from pr_scene import *; from uvtex import *; from kit import develop, save
t0 = time.time(); k, W, H, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); dp = int(sys.argv[5]) if len(sys.argv) > 5 else 14
d = np.load(f'{TMP}/pm_{k}.npz'); P, N, I, uv = (d[a] for a in ('P', 'N', 'I', 'uv')); LR = dict(face=(.0035, .02), body=(.0035, .03), hair=(.007, .03), skirt=(.007, .05), bodice=(.005, .02), sleeveL=(.004, .012), sleeveR=(.004, .012), eyes=(.0015, .02))[k]
s, names = pscene(skip=('tears',) if k != 'eyes' else ()); s['depth'] = dp
A3 = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1).sum(); q = uv[I] * [W, H]; u, v = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]; A2 = np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]).sum(); tx = float(np.sqrt(A3 / A2)); print(k, 'texel mm', tx * 1000, 'fill', A2 / 2 / W / H, flush=True)
r = texbake(s, uv, P, N, I, W, H, spp, tx, lift=LR[0], reach=LR[1], tag='pb_' + k); np.savez(f'{TMP}/pt_{k}.npz', **{a: r[a].astype(np.float16) if r[a].dtype == np.float32 else r[a] for a in ('c', 's', 'a', 'm', 'ok', 'k')}); tick(t0, k, 'ok', r['ok'].sum() / r['m'].sum()); save(develop(r['c']), f'{TMP}/pt_{k}.png')
