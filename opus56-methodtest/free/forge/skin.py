"""肌：基準網を顔で0.25mm前後まで割り、毛穴・唇の縦皺・瞼の小皺を本物の凹凸として彫り、血色を頂点に置く。"""
from princess import *
import eye
def probe(name, objs, c, w, h):
    """描画器を測定器として使う：各画素の命中距離・法線"""
    s = dict(objects=[dict(file=o, mat='m') for o in objs], materials=dict(m=dict()), lights=[], cam=c); r = render(s, name, w, h, 1, mode='normal'); return r
def eyeball(V, s):
    e = V[grp(f'helper-{s}-eye')]; x = np.linalg.lstsq(np.c_[2 * e, np.ones(len(e))], (e ** 2).sum(1), rcond=None)[0]; return x[:3], np.sqrt(x[3] + (x[:3] ** 2).sum())
def lids(name, c, r):
    """眼球の中心に覗き窓を置き、瞼の縁の線を測る。戻り値: 上縁・下縁の点列（内→外）"""
    w = h = 700; fv = 110; im = probe('p_lid', [name], cam(c, c + [0, 0, 1], fv), w, h); z = im[..., 9]; miss = (z <= 0) | (z > r * 2.6)
    from scipy import ndimage as nd
    lab, n = nd.label(miss); k = lab[h // 2, w // 2] or lab[h // 2 + 20, w // 2]; m = nd.binary_fill_holes(lab == k); th = np.tan(np.radians(fv / 2)); xs = np.nonzero(m.any(0))[0]
    up, lo = [], []
    for x in xs:
        ys = np.nonzero(m[:, x])[0]
        for y, o, dy in ((ys[0], up, -2), (ys[-1], lo, 2)):
            zz = z[min(max(y + dy, 0), h - 1), x]; zz = zz if r * .8 < zz < r * 1.6 else r * 1.02; d = norm([-(x + .5 - w / 2) / (w / 2) * th, -(y + .5 - h / 2) / (h / 2) * th, 1.0]); o.append(c + d * zz)
    f = lambda q: nd.gaussian_filter1d(np.array(q), 9, axis=0, mode='nearest')
    up, lo = f(up), f(lo); 
    if up[0][0] * np.sign(c[0]) > up[-1][0] * np.sign(c[0]): up, lo = up[::-1], lo[::-1]
    return up, lo
def build():
    B = posed(); V, F, G = B['V'], *base()[1:]; F = F[G == 'body']; reg = np.load(os.path.join(CACHE, 'regions.npz')); A = B['acc'][:, :3, :].reshape(-1, 12).copy(); A[:, [3, 7, 11]] *= .1
    ec = {s: eyeball(V, s) for s in 'lr'}; E = (ec['l'][0] + ec['r'][0]) / 2; print('eye', ec)
    keys = ['lips', 'eyelids', 'ears', 'fingernails', 'inside-mouth']; R0 = np.stack([reg[k] for k in keys], 1); v, f, u = compact(V, F); a, rg = A[u], R0[u]
    for _ in range(3): v, f, a, rg = catmull(v, f, a, rg)
    I = tris(f); hy = E[1]; hands = np.array([[*(B['J'][f'finger3-1.{s}'][0] * .1)] for s in 'LR'])
    def want(X):
        p = X[:, :3]; y = p[:, 1] - hy; w = np.full(len(p), .0032); head = y > -.115; fr = ss(.035, .075, p[:, 2] - (E[2] - .075)) * head
        w = np.where(y > -.24, .0016, w); w = np.where(head, .0011 - .00079 * fr, w); w = np.where((X[:, 15] > .25) | (X[:, 16] > .2), .00021, w); w = np.where((X[:, 17] > .5) & head, .0006, w)
        for h in hands: d = np.linalg.norm(p - h, axis=1); w = np.minimum(w, .00036 + .0035 * ss(.10, .22, d))
        return w
    P, I, a, rg = refine(v, I, want, (a, rg), 7); print('verts', len(P), 'tris', len(I)); N = normals(P, I).astype(np.float64); P = P.astype(np.float64)
    mesh('p_face', P[:], I[(P[I[:, 0], 1] > hy - .12)], N=N); m_ = {}
    for s in 'lr': m_[s] = lids('p_face', *ec[s])
    lip, lid, ear, nail, inm = rg.T; x, y, z = (P - E).T * 1e3; ax = np.abs(x); head = ss(-118, -95, y); front = ss(-55, -25, z) * head  # mm, 目の中点が原点
    g = lambda cx, cy, sx, sy: np.exp(-((ax - cx) / sx) ** 2 - ((y - cy) / sy) ** 2)
    lipm = ss(.42, .60, lip) * front; near = np.minimum(np.linalg.norm((P - ec['l'][0]) * 1e3, axis=1), np.linalg.norm((P - ec['r'][0]) * 1e3, axis=1))
    # ---- 彫り：毛穴、肌理、唇の皺、手の甲の皺
    pz = front * (1 - lipm) * (1 - np.clip(lid * 1.4, 0, 1)); nose = g(0, -28, 15, 22) * front; cheek = g(30, -30, 24, 22) * front
    d1 = cell(P, 1 / .00115, 1); d2 = cell(P, 1 / .00062, 2); pore = -(1 - ss(.10, .42, d1[:, 0])) * (.35 + .65 * d1[:, 2]); fine = -(1 - ss(.0, .16, d2[:, 1] - d2[:, 0]))
    dsp = pz * (pore * (.018 + .044 * cheek + .058 * nose) + fine * .0085) + (1 - head) * fine * .006 + head * (1 - front) * fine * .004
    dsp += .035 * fbm(P, 1 / .012, 3, 5) * front * (1 - lipm)
    u_ = x + 1.6 * fbm(P, 1 / .006, 2, 11) * 1.0; lw = np.abs(((u_ / 1.25) % 1) - .5) * 2; lw2 = np.abs(((u_ / .55 + .3) % 1) - .5) * 2; amp = .5 + .5 * fbm(P, 1 / .004, 2, 12)
    dsp += lipm * (-(1 - ss(.0, .55, lw)) * .085 * (.4 + amp) - (1 - ss(0, .6, lw2)) * .030 * amp + .03 * fbm(P, 1 / .003, 2, 13))
    dsp += np.clip(lid, 0, 1) * front * (-.016 * (1 - ss(.0, .5, np.abs(((y / .85 + .5 * fbm(P, 1 / .005, 2, 15)) % 1) - .5) * 2)))
    # 鎖骨・胸鎖乳突筋・喉元：骨と筋の浅い稜線（mm）
    for s in 'LR':
        cl = B['J'].get(f'clavicle.{s}'); 
        if cl is None: continue
        a0, a1 = np.asarray(cl[0]) * .1, np.asarray(cl[1]) * .1; sx = np.sign(a1[0]); a0 = np.array([sx * .016, a0[1] - .004, 0]); a1 = np.array([a1[0] * .97, a1[1] + .012, 0]); q = P[:, :2]; u = ((q - a0[:2]) @ (a1 - a0)[:2]) / ((a1 - a0)[:2] @ (a1 - a0)[:2]); bow = -.006 * np.sin(np.clip(u, 0, 1) * np.pi * 1.6); yl = a0[1] + (a1[1] - a0[1]) * u + bow; dy = (P[:, 1] - yl) * 1e3; w = ss(-.06, .10, u) * (1 - ss(.72, 1.02, u)) * ss(.1, .55, N[:, 2]) * (1 - head); dsp += w * (2.9 * np.exp(-(dy / 4.6) ** 2) - 2.6 * np.exp(-((dy - 12) / 8) ** 2) - 1.2 * np.exp(-((dy + 11) / 7) ** 2))
        e0 = np.array([sx * .058, hy - .055]); e1 = np.array([sx * .013, a0[1] + .004]); u = ((q - e0) @ (e1 - e0)) / ((e1 - e0) @ (e1 - e0)); dl_ = np.abs((q[:, 0] - e0[0]) * (e1 - e0)[1] - (q[:, 1] - e0[1]) * (e1 - e0)[0]) / np.linalg.norm(e1 - e0) * 1e3; dsp += 1.9 * np.exp(-(dl_ / 5.0) ** 2) * ss(.15, .55, u) * (1 - ss(.96, 1.06, u)) * ss(0, .4, N[:, 2])
    P = P + N * (dsp * 1e-3)[:, None]
    # ---- 色：OKLCH で血色・日陰・唇・爪
    n1 = fbm(P, 1 / .018, 4, 21); n2 = fbm(P, 1 / .0035, 3, 22); L = .815 + .010 * n1 + .012 * n2; C = .063 + .008 * n1 + .006 * n2; h = 41 + 5 * n1
    def tint(w, dL, dC, th):
        nonlocal L, C, h; L = L + dL * w; C = C + dC * w; h = h + (th - h) * np.clip(w, 0, 1) * .8
    tint(g(35, -28, 20, 14) * front, -.016, .017, 26); tint(g(24, -25, 14, 10) * front, -.006, .006, 30); tint(nose * ss(-45, -28, -y * -1) * 0 + g(0, -42, 11, 9) * front, -.028, .022, 28); tint(ss(.4, .8, ear) * head, -.03, .028, 28); tint(g(0, -98, 14, 9) * front, -.012, .012, 32)
    tint((1 - ss(15, 27, near)) * front, -.030, .010, 28); tint(np.clip(lid, 0, 1) * front, -.050, .022, 22); tint(1 - head, .012, -.004, 50); tint(g(0, -52, 24, 7) * front * .5, .0, .008, 40)
    from scipy.spatial import cKDTree as KD   # 上瞼の縁：睫毛の生え際の淡い影色
    for s in 'lr': up = m_[s][0]; dl = KD(up).query(P)[0] * 1e3; pos = P[:, 1] - np.interp(P[:, 0], *np.sort(up[:, :2], 0).T * 1.0) if False else 0; wl_ = np.exp(-(dl / 1.05) ** 2) * front; tint(wl_, -.44, .000, 40); tint(np.exp(-(dl / 3.2) ** 2) * front * (P[:, 1] > up[:, 1].mean() - .001), -.045, .012, 34); lo_ = m_[s][1]; tint(np.exp(-(KD(lo_).query(P)[0] * 1e3 / .55) ** 2) * front, -.06, .014, 30)
    tint(np.clip(-pore, 0, 1) * pz * (.35 + cheek + nose), -.030, .010, 34)
    fk = cell(P, 1 / .0052, 31); fr = (1 - ss(.05, .16, fk[:, 0])) * (fk[:, 2] > .62) * (g(24, -24, 24, 14) + g(0, -18, 12, 12)) * front; tint(np.clip(fr, 0, 1), -.045, .022, 52)
    inner = ss(.55, 1.0, lip); Ll = .690 - .050 * inner + .03 * n2; lipc = np.stack([Ll, .088 + .024 * inner + .010 * n1, 15 + 4 * n1], 1)
    for s, k in (('L', 'finger'), ('R', 'finger')):  # 指先と関節の赤み
        for q in range(1, 6):
            for e, w, r in ((f'{k}{q}-3.{s}', 1, .010), (f'{k}{q}-2.{s}', 0, .008), (f'{k}{q}-1.{s}', 0, .010)): c = B['J'][e][w] * .1; dd = np.linalg.norm(P - c, axis=1); tint(np.exp(-(dd / r) ** 2) * .8, -.022, .026, 26)
    nm = ss(.45, .62, nail) * (1 - head); tint(nm, .02, .03, 18)
    col = lch(np.clip(L, .2, .93), np.clip(C, .01, .2), h) * (1 - lipm[:, None]) + lch(*lipc.T) * lipm[:, None]; mouth = ss(.3, .7, inm) * (1 - lipm) * head; col = col * (1 - mouth[:, None]) + lch(.42, .10, 20) * mouth[:, None]
    au = np.zeros((len(P), 4)); au[:, 0] = -.17 * lipm - .10 * nose - .22 * nm - .03 * g(0, 45, 40, 25) * front + .03 * cheek + .06 * (1 - head); au[:, 1] = .35 * lipm + .2 * nm; au[:, 3] = -.35 * lipm
    N = normals(P, I); T = a.reshape(-1, 3, 4); Pw = (T[:, :, :3] @ P[:, :, None])[:, :, 0] + T[:, :, 3]; mesh('body', Pw, I, C=col, A=au); D = dict(E=E, H=B['M']['head'], tip=B['tip'], tip3=B['tip3'], handL=B['handL']); H = B['M']['head'].copy(); H[:3, 3] *= .1
    fm = P[:, 1] > hy - .16; idx = np.full(len(P), -1); idx[fm] = np.arange(fm.sum()); fI = idx[I]; fI = fI[(fI >= 0).all(1)]
    np.savez(os.path.join(CACHE, 'head.npz'), P=P[fm], N=N[fm], I=fI, lip=lipm[fm], lid=lid[fm], ear=ear[fm], E=E, H=H, ecl=ec['l'][0], ecr=ec['r'][0], er=ec['l'][1], upl=m_['l'][0], lol=m_['l'][1], upr=m_['r'][0], lor=m_['r'][1])
    k = 40000; sel = np.random.default_rng(0).permutation(len(Pw))[:0]; mesh('p_face', P[fm], fI)
    # 布の計算用：姿勢後の粗い体（顔と手を除く）
    v, f = B['v'], B['f']
    for _ in range(1): v, f = catmull(v, f)
    np.savez(os.path.join(CACHE, 'posed.npz'), v=v, I=tris(f), tip=B['tip'], tip3=B['tip3'], handL=B['handL'], head=B['head'], **{'J_' + k.replace('.', '_'): B['P'](k) for k in ('neck01', 'spine01', 'spine02', 'spine03', 'spine04', 'spine05', 'upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R', 'wrist.L', 'wrist.R', 'finger2-3.L', 'finger1-3.L', 'finger3-1.L', 'root', 'foot.L', 'foot.R', 'clavicle.L', 'clavicle.R')})
    print('lid', {s: (len(m_[s][0]), np.round((m_[s][0][len(m_[s][0]) // 2] - ec[s][0]) * 1e3, 1)) for s in 'lr'})
if __name__ == '__main__': build()
