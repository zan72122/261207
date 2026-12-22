"""配役表：実体・物質・光をまとめる。どの覗き窓もここから同じ場面を見る。"""
from kit import *
import eye, facehair
SKIN = dict(kind='skin', col=[1, 1, 1], rough=.47, rough2=.30, mix2=.35, f0=.028, mfp=[.0019, .00078, .00042])
def eyes(gaze=None):
    D = np.load(os.path.join(CACHE, 'head.npz')); H = D['H']; o = []; sc = float(D['er']) / eye.R; tip = np.load(os.path.join(CACHE, 'posed.npz'))['tip'] if gaze is None else gaze
    for s in 'lr':
        c = facehair.tr(H, D['ec' + s]); fwd = H[:3, 2]; g = norm(np.asarray(tip) - c); a = np.degrees(np.arccos(np.clip(g @ fwd, -1, 1))); lim = 17; g = norm(fwd + (g - fwd * (g @ fwd)) * min(1, np.tan(np.radians(lim)) / max(np.tan(np.radians(min(a, 85))), 1e-3)) / max(g @ fwd, .1)); print('gaze', s, round(a, 1)); o += eye.place(c, g, 'eye_' + s, sc, up=H[:3, 1])
    return o
def person(): return [dict(file='body_d' if os.path.exists(path('body_d')) else 'body', mat='skin'), dict(file='lashes', mat='lashes'), dict(file='brows', mat='brows'), dict(file='vellus', mat='vellus'), dict(file='tears', mat='tears')] + eyes()
MATS = dict(skin=SKIN, **eye.MATS, **facehair.MATS)
