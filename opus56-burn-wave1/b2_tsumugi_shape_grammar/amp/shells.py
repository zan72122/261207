"""貝の数式：宮殿の屋根から足元の貝殻まで、世界の形の親になる曲面。どれも (P,I) と、寸法の決まった単位形を返す。"""
import numpy as np
from kit import ss, norm, lch, fbm
from .faces import surf, tri_grid
def scallop(R=1.0, ribs=13, dome=.36, rib=.045, nu=150, nv=70, span=150, wavy=.02):
    """帆立貝の殻。要が原点、+y へ扇に開き、+z へ膨らむ。R=要から縁まで。戻り値 (P,I,肋の山0..1,縁への割合)"""
    a = np.radians(span) / 2
    def f(U, V):
        t = (2 * U - 1) * a; r = V ** .85 * R * (1 - .16 * np.abs(2 * U - 1) ** 3); w = np.abs(np.sin((U * ribs) * np.pi)); g = rib * R * (w ** .8 - .5) * V ** .9; z = dome * R * np.sin(np.pi * np.clip(V * .86 + .04, 0, 1)) ** .8 * (1 - .75 * np.abs(2 * U - 1) ** 2.4) + g; e = r + wavy * R * w * V ** 4; return np.stack([np.sin(t) * e, np.cos(t) * e, z], -1)
    P, I = surf(f, nu, nv); U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); return P, I, np.abs(np.sin(U * ribs * np.pi)).ravel(), V.ravel()
def clam(R=1.0, folds=6, depth=.42, nu=220, nv=80, th=.035):
    """大きなシャコ貝の片殻（波打つ縁、厚みあり）。蝶番が原点、+y へ開く、+z が外。戻り値 (P,I,縁への割合)"""
    def f(U, V):
        t = (2 * U - 1) * np.radians(74); w = np.cos(U * folds * 2 * np.pi); k = V ** .8; r = R * k * (1 - .10 * np.abs(2 * U - 1) ** 2.5) * (1 + .09 * w * V ** 3); z = depth * R * np.sin(np.pi * np.clip(V * .72 + .05, 0, 1)) + .085 * R * w * V ** 1.6; return np.stack([np.sin(t) * r * 1.08, np.cos(t) * r, z], -1)
    P, I = surf(f, nu, nv); G = P.reshape(nu, nv, 3); N = norm(np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1))); N *= np.sign((N[..., 2]).sum()); v = np.linspace(0, 1, nv); T = th * R * (np.sin(np.pi * np.clip(v * .93 + .07, 0, 1)) ** .5 * .8 + .2)[None, :, None]; Q = np.concatenate([(G + N * T / 2).reshape(-1, 3), (G - N * T / 2).reshape(-1, 3)]); n = nu * nv; q = np.arange(n).reshape(nu, nv); b = np.concatenate([q[0, :], q[1:, -1], q[-1, ::-1][1:]]); E = np.concatenate([np.stack([b[:-1], b[1:], b[1:] + n], 1), np.stack([b[:-1], b[1:] + n, b[:-1] + n], 1)]); return Q, np.concatenate([I, I[:, ::-1] + n, E]), np.tile(np.meshgrid(np.arange(nu), v, indexing='ij')[1].ravel(), 2)
def spire(H=1.0, R=.28, turns=9, whorl=.5, rib=0, nu=0, nv=40, tip=.0, lean=.0, a0=0.0):
    """巻き貝の塔（キリガイ・天狗螺）。底 y=0、頂 y=H、底の半径 R。whorl=一巻きの膨らみ、rib=縦肋の数/巻き。戻り値 (P,I,高さの割合,巻きの位相0..1)"""
    nu = nu or int(turns * 40)
    def f(U, V):
        u = U * turns; ph = 2 * np.pi * u; y = 1 - (1 - U) ** 1.0; k = (1 - U * (1 - tip)); r0 = R * k; h = H / turns * 1.18 * (.35 + .65 * k) * 1.25; b = 2 * np.pi * V; rr = r0 * (.62 + .38 * whorl * 2 * .5 * (1 + np.cos(b)) + (.05 * np.abs(np.sin(ph * rib / 2)) if rib else 0)); yy = H * y ** .92 * (1 - .5 / turns) + h * .5 * np.sin(b); yy = np.maximum(yy, 0); return np.stack([np.sin(ph + a0) * rr + lean * yy ** 2, yy, np.cos(ph + a0) * rr], -1)
    P, I = surf(f, nu, nv, cv=True); U, V = np.meshgrid(np.linspace(0, 1, nu), np.arange(nv) / nv, indexing='ij'); return P, I, U.ravel(), V.ravel()
def nautilus(R=1.0, turns=2.6, grow=3.1, w=.62, nu=240, nv=44, rib=.012):
    """オウムガイの対数螺旋（xy 平面、中心が原点、口が +x 下向き）。戻り値 (P,I,成長0..1,断面の位相)"""
    def f(U, V): a = 2 * np.pi * turns * (U - 1); r = R * .62 * grow ** (turns * (U - 1)); b = 2 * np.pi * V; q = r * .48 * (1 + rib * 6 * np.sin(U * turns * 60) * U); c = np.cos(b); rr = r + q * c; return np.stack([np.cos(a) * rr, np.sin(a) * rr, w * 1.5 * q * np.sin(b)], -1)
    P, I = surf(f, nu, nv, cv=True); U, V = np.meshgrid(np.linspace(0, 1, nu), np.arange(nv) / nv, indexing='ij'); return P, I, U.ravel(), V.ravel()
def onion(R=1.0, H=1.9, ribs=16, rib=.05, n=128, m=72, swell=1.16, twist=0.0):
    """貝殻のドーム（玉葱形、縦の肋、twist=ねじれ(回転)）。底 y=0 半径 R、頂 y=H。戻り値 (P,I,高さの割合,肋の山)"""
    v = np.linspace(0, 1, m); r = R * (np.interp(v, [0, .10, .30, .50, .70, .85, .95, 1], [1, 1.10, swell, 1.02, .62, .28, .09, .004])); from scipy.ndimage import gaussian_filter1d as gf; r = gf(r, m / 40, mode='nearest'); r[-1] = .002 * R; y = H * (v ** 1.02)
    def f(U, V): k = np.interp(V, v, r); th = 2 * np.pi * (U + twist * V); w = np.abs(np.sin(U * ribs * np.pi)); q = k * (1 + rib * (w ** .7 - .6) * np.sin(np.pi * np.clip(V, 0, 1)) ** .3); return np.stack([np.sin(th) * q, np.interp(V, v, y), np.cos(th) * q], -1)
    P, I = surf(f, n, m, cu=True); U, V = np.meshgrid(np.arange(n) / n, v, indexing='ij'); return P, I[:, ::-1], V.ravel(), np.abs(np.sin(U * ribs * np.pi)).ravel()
def star(R=1.0, arms=5, th=.16, nu=160, nv=26):
    """海星。中心が原点、上が +y。戻り値 (P,I,腕先への割合)"""
    def f(U, V): a = 2 * np.pi * U; k = np.abs(np.cos(a * arms / 2)) ; r = R * V * (.30 + .70 * k ** 2.6); y = th * R * np.cos(np.pi / 2 * np.clip(V, 0, 1)) ** .7 * (.45 + .55 * (1 - V) + .25 * k); return np.stack([np.sin(a) * r, y, np.cos(a) * r], -1)
    P, I = surf(f, nu, nv, cu=True); return P, I, np.tile(np.linspace(0, 1, nv), nu)
