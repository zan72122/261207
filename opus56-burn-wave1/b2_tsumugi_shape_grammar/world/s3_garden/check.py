"""浮き・埋もれの検査：S6 の海底と自分の床の高低差、置いた物の底と床の差を光線で測る。"""
import os, sys; os.environ['S3_KEEP'] = '1'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import *
r = np.random.default_rng(0); u = r.uniform(5, 63, 6000); z = r.uniform(-90, 19, 6000); x = u + px(z); sea = 's6_seabed' if os.path.exists(path('s6_seabed')) else 'ground_base'; o = [dict(file=sea, mats=['sand', 'rock'])] if sea[0] == 's' else [dict(file=sea, mat='sand')]
h = drop(o, x, z)['p'][:, 1]; g = ground(x, z); d = h - g
for nm, m in (('段の庭 z>-50', z > -50), ('奥 z<-53', z < -53)): print(nm, '海底-ground()  中央', np.round(np.percentile(d[m], [0, 1, 5, 50, 95, 99, 100]), 3))
f = fh(x, z); m = (z < 17) & (z > -93) & (u > 7.4) & (u < 61) & (np.min([np.abs(u - uw(k, z)) for k in range(4)], 0) > .6); e = h - f; print("海底-自分の床", np.round(np.percentile(e[m], [1, 5, 50, 95, 99, 100]), 3), "突き出し率", (e[m] > 0).mean()); i = np.argsort(-e * m)[:12]; print(np.c_[u[i], z[i], e[i]].round(2))
