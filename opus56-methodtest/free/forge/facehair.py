"""睫毛・眉・産毛・涙の縁。全て一本ずつの糸（涙だけは水の細い土手）として植える。"""
from kit import *
from scipy.spatial import cKDTree
def tr(H, P): return P @ H[:3, :3].T + H[:3, 3]
def taper(P, r, tip=.25, root=1.0): n = len(P); s = np.linspace(0, 1, n); return np.concatenate([P, (r * (1 - (1 - tip) * s ** 1.6) * (root + (1 - root) * np.clip(s / .22, 0, 1)))[:, None]], 1)
def build(seed=4):
    D = np.load(os.path.join(CACHE, 'head.npz')); H = D['H']; E = D['E']; P, N = D['P'], D['N']; rg = np.random.default_rng(seed); st = []; tp = []; TI = []; n0 = 0; TS = cKDTree(P)
    for s, c, up, lo in (('l', D['ecl'], D['upl'], D['lol']), ('r', D['ecr'], D['upr'], D['lor'])):
        sg = 1 if s == 'l' else -1; r = float(D['er'])
        for q, n, L0, up_ in ((up, 190, .0112, 1), (lo, 78, .0050, 0)):
            t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); t /= t[-1]; cl = np.sort((np.arange(n) + .5) / n + rg.normal(0, (.42 if up_ else .60) / n, n)); gi = np.repeat(np.arange(n), rg.integers(1, 6 if up_ else 5, n))[:n]; gc = np.array([cl[gi == a].mean() if (gi == a).any() else 0 for a in range(n)]); gp = rg.uniform(.25, .95, n); gl = rg.uniform(.80, 1.12, n); gx = rg.normal(0, .0011, n)   # 睫毛は 1〜5 本ずつ寄り合い、束ごとに長さと向きが違う
            for i, u in enumerate(cl):
                if u < .07 or u > .985: continue
                u0 = u; b = np.array([np.interp(u0, t, q[:, a]) for a in range(3)]); out = norm(b - c); b = b + out * (.0009 if up_ else .0006) + np.array([0, .00015 if up_ else -.0001, 0]) + rg.normal(0, .00016, 3) + out * (rg.uniform(-.0004, .0004) if up_ else rg.uniform(-.00015, .0002))
                lat = np.interp(u, [0, .35, 1], [-.35, .10, .95]) * sg; ln = L0 * np.interp(u, [0, .12, .45, .8, 1], [.45, .68, 1.0, 1.22, .92]) * gl[gi[i]] * (rg.uniform(.80, 1.08) if rg.random() > .16 else rg.uniform(.42, .72)); dv = (gc[gi[i]] - u0) * .030 * sg * gp[gi[i]] / ln * .0112 + gx[gi[i]] + rg.normal(0, .0010)
                w = np.linspace(0, 1, 14)[:, None]
                if up_: d0 = norm(np.array([lat * .80, .10 + rg.normal(0, .06), 1.0])); cu = np.array([lat * .46 + dv * 62, rg.normal(.86, .12), -.10])
                else: d0 = norm(np.array([lat * .62 + rg.normal(0, .07), -.40 + rg.normal(0, .06), .9])); cu = np.array([lat * .42 + dv * 80, rg.normal(.10, .12), .10])
                if not up_: _, j = TS.query(b + np.array([0, -.0002, .0002])); b = P[j] - N[j] * .00030   # 根は肌の中から
                X = b + ln * (d0 * w + cu * w ** 2 * .52 + rg.normal(0, .02, 3) * w); st.append(taper(tr(H, X), (.000084 if up_ else .000044) * rg.uniform(.72, 1.18), .10, 1.0 if up_ else .55))
        # 涙の縁：下瞼と眼球の間に溜まる水の細い管
        q = lo[8:-8:6]; out = norm(q - c); ce = c + out * (r * 1.004) + [0, .00005, 0]; m = 10; ph = np.arange(m) * 2 * np.pi / m; T = norm(np.gradient(ce, axis=0)); B = norm(np.cross(T, out)); rr = .00017 * np.sin(np.linspace(.05, np.pi - .05, len(ce))) ** .4
        ring = ce[:, None] + rr[:, None, None] * (out[:, None] * np.cos(ph)[None, :, None] + B[:, None] * np.sin(ph)[None, :, None]); i = np.arange(len(ce) - 1)[:, None]; j = np.arange(m)[None]; Q = lambda i, j: i * m + j % m
        I = np.stack([Q(i, j), Q(i, j + 1), Q(i + 1, j + 1), Q(i, j), Q(i + 1, j + 1), Q(i + 1, j)], -1).reshape(-1, 3); vv = ring.reshape(-1, 3); nn = normals(vv, I); I = I if ((vv - np.repeat(ce, m, 0)) * nn).sum() > 0 else I[:, ::-1]; tp.append(tr(H, vv)); TI.append(I + n0); n0 += len(vv)
    curves('lashes', st); mesh('tears', np.concatenate(tp), np.concatenate(TI)); nl = len(st)
    # ---- 眉：眉頭は立ち、中程で寝て、眉尻へ流れる
    fr = (N[:, 2] > .15) & (P[:, 1] > E[1] - .13); PF, NF = P[fr], N[fr]; T2 = cKDTree(PF[:, :2])
    def surf(xy): d, i = T2.query(xy, k=4); w = 1 / (d + 1e-6); w /= w.sum(-1, keepdims=True); return (PF[i] * w[..., None]).sum(-2), norm((NF[i] * w[..., None]).sum(-2))
    st = []; mm = 1e-3
    for sg in (1, -1):
        ax = spline(np.array([[11.5, 15.0], [19, 18.2], [29, 21.2], [38, 21.0], [46, 16.8], [50.5, 13.0]]), 100) * mm; hw = np.interp(np.linspace(0, 1, 100), [0, .10, .35, .65, 1], [3.0, 3.7, 3.5, 2.6, .7]) * mm
        for i in range(640):
            u = rg.beta(1.15, 1.25) if i > 90 else rg.uniform(0, .25); k = u * 99; a = ax[int(k)]; hh = hw[int(k)]; v = np.clip(rg.normal(0, .48), -1, 1); tg = norm(ax[min(int(k) + 3, 99)] - ax[max(int(k) - 3, 0)]); nr = np.array([-tg[1], tg[0]]); b = a + nr * v * hh
            ang = np.interp(u, [0, .12, .35, .7, 1], [78, 52, 24, 6, -4]) - v * np.interp(u, [0, .3, .7], [6, 26, 18]) + rg.normal(0, 7); ln = np.interp(u, [0, .15, .6, 1], [5.5, 7.6, 7.4, 4.6]) * mm * rg.uniform(.7, 1.12); ca, sa = np.cos(np.radians(ang)), np.sin(np.radians(ang)); d = tg * ca + nr * sa; bend = -nr * np.sign(v + .2) * .25
            w = np.linspace(0, 1, 11)[:, None]; xy = b + ln * (d * w + bend * w ** 2 * .5); p, n = surf((E[:2] + xy * [sg, 1])); lift = (.00006 + .00055 * np.sin(np.pi * np.clip(w * .85, 0, 1))) ; X = p + n * lift; X[0] = p[0] - n[0] * .00022; st.append(taper(tr(H, X), (.000037) * rg.uniform(.7, 1.15), .2, .35))
    curves('brows', st, S=np.zeros((len(st), 4)))
    # ---- 産毛：頬・額・顎・うなじ。逆光で縁が光る
    y = (P[:, 1] - E[1]) * 1e3; z = (P[:, 2] - E[2]) * 1e3; ok = (y > -112) & (y < 62) & (z > -80) & (D['lip'] < .05) & (D['lid'] < .3); near = np.minimum(np.linalg.norm(P - D['ecl'], axis=1), np.linalg.norm(P - D['ecr'], axis=1)) < .019; idx = np.nonzero(ok & ~near)[0]
    cs = D['I']; ar = np.linalg.norm(np.cross(P[cs[:, 1]] - P[cs[:, 0]], P[cs[:, 2]] - P[cs[:, 0]]), axis=1); vm = np.zeros(len(P)); np.add.at(vm, cs[:, 0], ar); pr = vm[idx] / vm[idx].sum(); sel = rg.choice(idx, 52000, p=pr); b, n = P[sel], N[sel]; x = b[:, 0] - E[0]
    side = np.clip(np.abs(x) / .06, 0, 1); d = np.stack([np.sign(x) * .35 * side, -np.ones(len(x)) + 0 * side, -.25 * side], 1) + rg.normal(0, .22, (len(x), 3)); d = norm(d - n * (d * n).sum(1, keepdims=True)); ln = rg.uniform(.0008, .0021, len(x)) * (1 + .5 * ss(.045, .065, np.abs(x))); w = np.linspace(0, 1, 5); X = b[:, None] + ln[:, None, None] * (d[:, None] * w[None, :, None] + n[:, None] * (.55 * w - .28 * w ** 2)[None, :, None])
    CP = np.concatenate([tr(H, X.reshape(-1, 3)), np.tile(9e-6 * (1 - .75 * w), len(x))[:, None]], 1); curves('vellus', CP=CP, off=np.arange(len(x) + 1) * 5); print('lashes', nl, 'brows', len(st), 'vellus', len(x))
MATS = dict(lashes=dict(kind='hair', col=lcl(.13, .02, 40), beta_m=.22, beta_n=.3), brows=dict(kind='hair', col=lcl(.42, .036, 74), beta_m=.3, beta_n=.35), vellus=dict(kind='hair', col=lcl(.88, .04, 75), beta_m=.35, beta_n=.4), tears=dict(kind='glass', rough=.02, ior=1.336, shadow_skip=True))
if __name__ == '__main__': build()
