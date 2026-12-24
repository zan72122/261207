"""4c・4d の敷地割り：外郭の城壁と隅塔、円堂、極座標の区割り（花壇庭・池・木立・小館・亭・広場）、参道の右の段瀑。"""
import os
from cliff import *
CORNER = [(66, 4.0, 29, 'spire', TEAL_R, WC, dict(tur=4, flag=1)), (84, 3.6, 22, 'onion', ROSE_R, WP, dict(ribs=8)), (-62, 3.8, 27, 'hat', MAUVE_R, WC, dict(flag=1)), (-86, 3.6, 21, 'bulb', TEAL_R, WA, dict(ribs=8))]
def curtain():
    """外郭の低い城壁：4.3m ごとに 腰・飾りアーチ・持送り・貝の胸壁。横と背だけに建てる"""
    H, W = 4.2, 4.3; f = [c[0] for c in CORNER]
    for a0, a1 in ((50, QA - 5.5), (QA + 5.5, 176), (184, 308)):
        n = int(np.radians(a1 - a0) * 82 / W); da = (a1 - a0) / n
        for i in range(n):
            d = a0 + (i + .5) * da; w = d - 360 if d > 180 else d; r = rw(w) - 1.7; L = 2 * r * np.tan(np.radians(da / 2)) + .06; c = [W0, WP, WC][(i // 7) % 3]; gate = i % 9 == 4
            for yw in (0, 180):
                q_ = at(d, r + (.55 if yw == 0 else -.55), 0, yw).sub(col=c); k = np.array([L / W, 1, 1])
                if gate: B.put(bay(W, H, 2.5, 3.3, 0, kind='ogee', trac=False, sill=False, fw=.24, dep=.56, key='cg'), q_.M(k=k), wt(q_))
                else: B.put(bay(W, H, 1.5, 2.1, .8, kind='round', spring=.6, trac=False, sill=False, hood=False, fw=.2, dep=.3, key='cw'), q_.M(k=k), wt(q_)); B.put(pane(1.5, 2.1, 'round', .6, 'nacre'), q_.sub(y=.8, z=-.27).M(k=k))
                B.put(rail('string'), q_.sub(y=H - .4).M(k=(L, 1, 1)), wt(q_)); P(lesene(H, .5, .28), q_.sub(x=-L / 2, z=.03)); [P(corbel(.5, .22), q_.sub(x=x * L, y=H - .75)) for x in (-.25, 0, .25)]
                m = 4; [P(merlon(), q_.sub(x=(j + .5) / m * L - L / 2, y=H + .08, z=-.10), k=L / m * .97) for j in range(m)] if yw == 0 else None
            B.put(memo('slab', None), at(d, r, H - .22).M(k=(L, 1, 1.35)))
        for d in (a0, a1): w = d - 360 if d > 180 else d; P(memo('cpier', lambda: Geo().add(box(1.1, H + .5, 1.9, .06), 'pearl', WARM).add(box(1.4, .22, 2.2, .05), 'pearl', V, M=TRS([0, H + .5, 0])).add(ball(.55), 'pearl_s', V, M=TRS([0, H + 1.2, 0]))), at(d, rw(w) - 1.7, -.3))      # 城壁の切り口を門柱で留める
    for a, R, H_, kd, rc, wc, kw in CORNER: w = a; G('塔', at(a, rw(a) - 1.6, 0), R=R, H=H_, roof=kd, rcol=rc, col=wc, **{'mode': '窓の段', **kw}); G('塔の足', at(a, rw(a) - 1.6, 0), R=R); P(banner(int(abs(a)) % 3, 1.2, 2.0, .34), at(a, rw(a) - 1.6, 0).sub(y=headtop(R, H_, kd) - .14).polar(1, r=round(R * .86, 2), a0=0 if kw.get('tur') else (np.round(-a * .6 / (360 / (n_ := max(8, int(2 * np.pi * R / 2.3) // 2 * 2))) - .5) + .5) * 360 / n_)[0])      # 軒の下から露台の上まで：頭の段の付け柱の前
@G.rule('塔の足')
def _(g, s): R = s.a['R']; P(drum(round(R * 1.42, 2), round(R * 1.17, 2), 13.0, 1.0), s.sub(y=-13.0)); P(disc(round(R * 1.17, 2)), s.sub(y=-.02)); P(ring('string', round(R * 1.17, 2)), s.sub(y=-.5))
@G.rule('円堂')
def _(g, s):
    """貝の円堂：大窓の輪 → 貝の胸壁 → 高窓の胴 → 肋のある大きな丸屋根"""
    R = s.a['R']; N = int(2 * np.pi * R / 2.9); P(ring('base', R), s, t=wt(s)); g('窓の段', s.sub(h=8.2), R=R, N=N); g('帯', s.sub(y=7.5), R=R, p=.7); g('露台', s.sub(y=8.18), R=R, crest='shell'); P(disc(R), s.sub(y=9.84)); g('窓の段', s.sub(y=9.8, h=3.8), R=round(R * .84, 2), N=N, kind='round'); g('見切り', s.sub(y=13.6), mk='cornice', R=round(R * .84, 2)); g('頂', s.sub(y=15.1), R=round(R * .88, 2), roof=s.a.get('roof', 'onion'), rcol=s.a['rcol'], ribs=16, rk=.86, tw=.50, te=.42, fin=1)
    for q_ in s.sub(y=11.4).polar(8, r=R + .35, a0=22.5): g('小塔', q_, r=.62, h=2.2, rcol=s.a['rc2'], roof='hat', fin=0)
# ---------------------------------------------------------------- 区割り
RECT = [(0, 21.4, 72, 23), (0, 6, 62, 30), (39, 8.5, 14, 12), (53.6, 5, 18, 10), (47, -16.5, 30, 12), (46.5, -5.6, 14, 13), (-42, 6, 22, 13), (-61.6, 3, 16, 10), (-46, -17, 28, 12), (-47, -6.4, 14, 13), (0, -28, 48, 13), (0, -44, 8, 22), (46, 41, 46, 30), (-46, 41, 46, 30)]
CIRC = [(0, 43, 25), (0, -60, 10.5), (0, 0, 17), (54, 20, 9.5), (-53, 20, 8)]
def free(x, z, m=0.):
    """建物・道に触れない所"""
    ok = np.hypot(x, z) < 75 - m
    for cx, cz, w, d in RECT: ok &= ~((np.abs(x - cx) < w / 2 + m) & (np.abs(z - cz) < d / 2 + m))
    for cx, cz, r in CIRC + [(t[0], t[1], t[2] * 1.3) for t in WG._TW]: ok &= np.hypot(x - cx, z - cz) > r + m
    u = np.radians(QA); s_, t_ = x * np.sin(u) + z * np.cos(u), x * np.cos(u) - z * np.sin(u); return ok & ~((np.abs(t_) < 2.6 + m) & (s_ > 40))
import wings as WG
def lawn(s, w, d, n=.62, keep=None, k=1.0):
    X = poisson([-w / 2, -d / 2], [w / 2, d / 2], n, 2500, int(rg.integers(1 << 30))); X = X if keep is None else X[keep(X[:, 0], X[:, 1])]; h = int(rg.integers(0, 4)); scat([grass(h), grass(h), grass((h + 1) % 4)], X[:, 0], -.03, X[:, 1], .62 * k, .35, sc=s)
@G.rule('区', w=3)
def _(g, s):
    """花壇庭：四つの花壇が像を囲む"""
    w = s.s[0]; b = w * .5 - 1.1; G('敷石', s.sub(w=w, d=w), hue=[20, 205, 330][int(rg.integers(0, 3))])
    for x in (-1, 1):
        for z in (-1, 1): g('花壇', s.sub(x=x * (b / 2 + .7), z=z * (b / 2 + .7), y=.03, w=round(b, 1), d=round(b, 1)))
    P(statue(int(rg.integers(0, 2))), s.sub(y=.05), k=1.25)
@G.rule('区', w=1.6)
def _(g, s):
    """真珠の池：花弁の縁、蓮のように浮かべた貝"""
    R = s.s[0] * .36; G('円庭', s, R=s.s[0] * .5, r0=R + .1); P(memo('pond', lambda: Geo().add(lathe(pj((1.09, 0), (1.09, .10), q((1.07, .12), (1.07, .20), 'tor', 5), (.99, .21), (.95, .05), (0, .05)), 160, mod=lambda T, K: 1 + .06 * np.abs(np.cos(4 * T))), 'nacre', (.90, .035, 205))), s, k=R); X = poisson([-R, -R], [R, R], .24, 1500, int(rg.integers(1 << 30)), keep=lambda x, z: (np.hypot(x, z) < R * .93) * (.25 + .75 * (fbm(np.c_[x, 0 * x, z], .5, 2, 7) > 0))); n = len(X); r = rg.uniform(.08, .16, n); B.put(PEARL, mul(s.M()[None], TRSn(np.c_[X[:, 0], .05 * R + r * .8, X[:, 1]], 0, r)), lch(.93, .032, rg.choice([20., 70, 200, 320], n)) / lch(*V))
    for q_ in s.polar(5, r=R * .55, a0=rg.uniform(0, 70)): P(shellet(0), q_.sub(y=.05 * R + .08), k=3.0); P(anem(int(rg.integers(0, 3))), q_.sub(y=.05 * R, x=.9), k=1.1)
    for q_ in s.polar(4, r=s.s[0] * .47, a0=45): u_ = int(rg.integers(0, 3)); P(urn(u_), q_.sub(y=.05)); P(grass(int(rg.integers(0, 4))), q_.sub(y=(1.08, 1.12, .18)[u_]), k=.6 + .3 * (u_ == 2))
@G.rule('区', w=2.6)
def _(g, s):
    """木立：海草の芝に珊瑚の木を三、四本、長椅子"""
    w = s.s[0]; lawn(s, w, w, .60)
    for q_ in s.polar(int(rg.integers(3, 5)), r=w * .29, a0=rg.uniform(0, 90)): P(ctree(int(rg.integers(0, 4))), q_.sub(y=-.05, x=rg.normal(0, .5), yaw=rg.uniform(0, 360)), k=rg.uniform(.95, 1.55))
    P(bench(), s.sub(z=w * .42)); P(coral(int(rg.integers(0, 7))), s.sub(x=w * .3, z=-w * .3, y=-.05), k=1.2)
@G.rule('区', w=1.8, when=lambda s: s.a['r'] > 52)
def _(g, s):
    """小館：寄棟の離れ。煙突代わりの巻き貝"""
    w = round(s.s[0] * .80, 1); d = round(w * .72, 1); h = float(rg.choice([5.6, 6.4, 9.0])); c = [W0, WP, WC, WA, WL][int(rg.integers(0, 5))]; rc = [ROSE_R, MAUVE_R, TEAL_R, PEACH_R][int(rg.integers(0, 4))]; q_ = s.sub(yaw=180 if rg.random() < .7 else 90); g('棟', q_.sub(w=w, h=h, d=d), col=c, bw=2.3, floors=2 if h > 8 else 1, crest='shell'); g('寄棟', q_.sub(y=h + .1, w=round(w - 1.4, 1), h=round(d * .62, 1), d=round(d - 1.4, 1)), rcol=rc, dorm=0); n, b = conch(.62, 3.4, 6, 12, 'ch'); e = q_.sub(x=w * .30, y=h + .3, z=-d * .22); P(n, e); B.put(PEARL, mul(e.M()[None], b)); lawn(s, s.s[0], s.s[0], .9, lambda x, z: (np.abs(x) > w / 2 + .9) | (np.abs(z) > w / 2 + .9))
@G.rule('区', w=1.0)
def _(g, s):
    c = [ROSE_R, MAUVE_R, TEAL_R, PEACH_R][int(rg.integers(0, 4))]; G('円庭', s, R=s.s[0] * .5, r0=2.9); g('東屋', s, R=2.2, h=3.5, rcol=c, roof=['onion', 'bulb', 'hat'][int(rg.integers(0, 3))])
@G.rule('区', w=1.0)
def _(g, s):
    """広場：渦の敷石に潮見の輪儀"""
    G('円庭', s, R=s.s[0] * .5); P(armill(), s.sub(y=.05), k=1.6); [P(bench(), q_.sub(yaw=180)) for q_ in s.sub(y=.05).polar(4, r=s.s[0] * .38)]; [P(lamp_post(), q_) for q_ in s.sub(y=.05).polar(4, r=s.s[0] * .43, a0=45)]
def plots():
    """敷地を輪と扇に割り、空いている升だけに『区』を導出する。残りは環の道と海草の芝"""
    W = 9.2; n_ = 0
    for r in (34, 44, 54, 64):
        m = int(2 * np.pi * r / (W + 1.3))
        for i in range(m):
            a = 360 * (i + .5 * (r % 20 == 4)) / m; s = at(a, r + W / 2, .0); u = np.linspace(-.5, .5, 5) * W * .94; X, Z = np.meshgrid(u, u); p = s.o[None, None] + X[..., None] * s.R[:, 0] + Z[..., None] * s.R[:, 2] - O
            if free(p[..., 0], p[..., 2]).all(): G('区', Scope(s.o, s=(W, 1, W), R=s.R, a=dict(r=r))); n_ += 1
    print('区', n_); lo, hi = -76, 76; R0, R1 = 75.6, 78.6
    for r in np.arange(R0 + .5, R1, 1.0):                                            # 城壁の内側の環の道
        m = int(2 * np.pi * r / 1.2); a = (np.arange(m) + .5 * (int(r) % 2)) * 2 * np.pi / m; d = np.degrees(a); w = (d + 180) % 360 - 180; k = (w > G1 + 4) | (w < G0 - 4); a = a[k]; c = np.stack([np.full(len(a), .89), np.full(len(a), .032), np.where(np.arange(len(a)) % 5 == 0, 12, 60)], 1) + rg.normal(0, 1, (len(a), 3)) * [.012, .003, 4]; B.put(pave(1), mul(ORG.M()[None], TRSn(np.stack([np.sin(a) * r, 0 * a, np.cos(a) * r], 1), np.degrees(a), np.stack([0 * a + 2 * np.pi * r / m, 0 * a + 1, 0 * a + 1.0], 1))), lch(*c.T) / lch(.93, .014, 70))
    X = poisson([lo, lo], [hi, hi], .85, 60000, 77, keep=lambda x, z: free(x, z, .4) * np.clip(.10 + 1.5 * (fbm(np.c_[x, 0 * x, z], .10, 3, 12) + .12), 0, 1)); used = [b_[:, :, 3] for n, L in B.buf.items() if ('pave' in n or 'bed' in n or 'rail_base' in n) for b_, _ in L]; T = __import__('scipy.spatial', fromlist=['cKDTree']).cKDTree(np.concatenate(used)[:, [0, 2]] - O[[0, 2]]); X = X[T.query(X)[0] > 1.1]; j = rg.random(len(X)); y = gy(X[:, 0], X[:, 1])
    for lo_, hi_, L, k in ((0, .80, [grass(i) for i in range(4)], .95), (.80, .90, [shellet(i) for i in range(5)], 1.3), (.90, .97, [coral(i) for i in range(7)], .9), (.97, 1, [ctree(i) for i in range(4)], 1.2)): i = (j >= lo_) & (j < hi_); scat(L, X[i, 0], y[i] - .06 * k, X[i, 1], k, .35)
# ---------------------------------------------------------------- 参道の右の段瀑
def pool(i):
    """斜面から張り出す貝の水盤（半径1、縁 y=0）：花弁の縁、下すぼまりの襞の裾が岩へ刺さる"""
    def mk():
        f = [7, 9, 6][i]; p = pj((.10, -2.9), q((.22, -2.7), (.62, -1.1), 'cyma', 14), q((.64, -1.05), (1.0, -.16), 'ovolo', 12), q((1.0, -.14), (1.0, .02), 'tor', 7), (.93, .02), q((.90, -.02), (.62, -.24), 'cove', 6)[::1], (.0, -.26)); lob = lambda T, K: 1 + (.10 * np.abs(np.cos(f * T / 2)) + .030 * np.abs(np.cos(f * 2.5 * T))) * ss(.0, .5, K) * ss(1.0, .80, K); P_, I = lathe(p, 360, mod=lob); y = np.clip(-P_[:, 1] / 2.6, 0, 1); inn = (P_[:, 1] > -.27) & (np.hypot(P_[:, 0], P_[:, 2]) < .90); st = fbm(P_ * [6, .5, 6], 1, 3, i); L = np.where(inn, .90, .915 - .17 * y + .05 * st); C = np.where(inn, .045, .032 + .035 * y); h = np.where(inn, 205, 62 - 46 * y + 40 * st); return soft(Geo().add((P_, I), 'nacre', lch(np.clip(L, .3, .94), C, h)), 60)
    return memo(f'pool{i}', mk)
def fallform(i, U, W):
    """真珠母の薄い滝（幅1・落差1・出1の単位形）：縦の襞が流れ、裾が房に分かれる。戻り値 (点, 襞の場)"""
    g_ = lambda U, W: fbm(np.stack([U * 9 + i * 3.3 + .5 * np.sin(W * 2 + U * 4), .55 * W, 0 * U + i], -1).reshape(-1, 3), 1., 3, 11 + i).reshape(U.shape).astype(float); return np.stack([(U - .5) * (1 + .16 * W + .05 * np.sin(W * 5 + i)), .02 - W ** 1.75 * (1 - .10 * np.abs(g_(U, 0 * W)) * 2), W ** .8 + .30 * g_(U, W) * (.25 + W)], -1), g_(U, W)
def falls(F, T):
    """帯 F と真珠の筋 T をまとめて崖の手前へ通し、受け皿へ沈めて置く。着水は泡の真珠と波の輪で受ける（乱数は別の種なので、ほかの配置に触れない）"""
    import water as WA_; r = np.random.default_rng(94); nu, nv = 73, 40; U, W = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); form = {i: fallform(i, U, W) for i in range(3)}; fr = np.array([[q_.o, q_.R[:, 0], q_.R[:, 2]] for _, q_, _, _ in F]); Y, big = WA_.settle(np.stack([form[i][0] * k for i, _, k, _ in F]), fr, np.array([t for *_, t in F])); m = 0
    for n, (i, q_, k, t) in enumerate(F):
        w = np.tile(form[i][1].ravel(), 2); h = np.tile(fbm(np.stack([U * 3, W * .8, 0 * U + i], -1).reshape(-1, 3), 1., 2, 5), 2)
        def mk(): P_, I = surf(lambda *_: Y[n], nu, nv); Q, J = thicken(P_, I, nu, nv, .022); return soft(Geo().add((Q, J), 'nacre', lch(np.clip(.880 + .15 * w, .3, .930), .054 + .022 * np.abs(h) - .02 * np.clip(w, 0, .3), 212 + 40 * np.clip(h, -.5, .5))), 60)
        P(memo(f'fall{n}', mk), q_); WA_.STRIPS.append((q_.o, q_.R[:, 0], q_.R[:, 2], Y[n]))
        e = Y[n, :, -1]; xc, zc, yw, R = t; c = int(16 + 11 * np.ptp(e[:, 0])); j = r.integers(0, nu, c); x, z = e[j, 0] + r.normal(0, .09 * R, c), e[j, 2] + r.normal(.05 * R, .10 * R, c); a = np.clip(np.exp(r.normal(-2.65, .42, c)), .035, .16); g = np.hypot(x - xc, z - zc) < .66 * R; m += g.sum(); y = yw + .02 * R + .25 * a; X = q_.o + x[:, None] * q_.R[:, 0] + y[:, None] * [0, 1, 0] + z[:, None] * q_.R[:, 2]; B.put(PEARL, TRSn(X[g], 0, a[g]), lch(np.full(g.sum(), .925), .040, r.choice([200., 215, 320, 20], c, p=[.4, .3, .15, .15])[g]) / lch(*V))
        for x_ in np.linspace(-.28, .28, 2) * np.ptp(e[:, 0]): z_ = np.interp(x_ + e[:, 0].mean(), e[:, 0], e[:, 2]); s_ = min(.30 * R, .62 * R - np.hypot(x_ + e[:, 0].mean() - xc, z_ - zc)); s_ > .12 and P(WA_.ripple(), q_.sub(x=x_ + e[:, 0].mean(), y=yw + .025 * R, z=z_, yaw=r.uniform(0, 360)), k=s_)
    np.savez(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'cache', 's4_fall_ends.npz'), E=np.stack([q_.o + Y[n, :, -1] @ np.stack([q_.R[:, 0], [0, 1., 0], q_.R[:, 2]]) for n, (_, q_, _, _) in enumerate(F)]))      # 検査用：帯の下端
    fr = np.array([t[0] for t in T]); tt = np.linspace(0, 1, 90); C = WA_.settle(np.stack([np.stack([0 * tt, -t[2] * tt ** 1.75, t[1] * tt ** .8], -1)[None] for t in T]), fr, np.array([t[6] for t in T]), clear=.16)
    C, bs = C[0][:, 0], C[1]
    for (f, l, dy, t, nz, sz, tg, col), c in zip(T, C):      # 真珠の筋：曲がって開いた間には粒を足す
        p = np.stack([np.interp(t, tt, c[:, a]) for a in range(3)], 1); p = f[0] + p[:, :1] * f[1] + p[:, 1:2] * [0, 1, 0] + p[:, 2:] * f[2] + nz; p[-1] -= nz[-1]; p = WA_.overwater(p); X, Z_ = [p[0]], [sz[0]]
        for a in range(1, len(p)): c_ = max(1, int(np.ceil(np.linalg.norm(p[a] - p[a - 1]) / .215))); X += [p[a - 1] + (p[a] - p[a - 1]) * b / c_ for b in range(1, c_ + 1)]; Z_ += [sz[a - 1] + (sz[a] - sz[a - 1]) * b / c_ for b in range(1, c_ + 1)]
        B.put(PEARL, TRSn(np.array(X), 0, np.array(Z_)), col)
    print('水の帯', len(F), '真珠の筋', len(T), '着水の泡', m, '崖の手前へ出した量の最大 帯 %.2f 筋 %.2f m' % (big.max(), bs.max()))
def cascade():
    """水源の大貝 → 水盤 → 下の水盤 … と斜面を降りる。縁からは真珠の筋と海藻が次の盤へ落ちる"""
    X = poisson([9, 78], [36, 112], lambda x, z: 2.9 + .055 * np.maximum(z - 82, 0) * 0 + 1.2 * (fbm(np.c_[x, 0 * x, z], .15, 2, 3) > .05), 9000, 17); a, r = np.degrees(np.arctan2(X[:, 0], X[:, 1])), np.hypot(*X.T); k = (X[:, 0] > 12.4) & (a < 17.6) & (r > rw(a) + 1.6) & (r < 110); X = X[k]; X = X[np.argsort(np.hypot(*X.T))]; n = len(X); from scipy.spatial import cKDTree
    d = cKDTree(X).query(X, 2)[0][:, 1]; R = np.clip(d * .60, 1.5, 2.9) * rg.uniform(.92, 1.12, n); y = gy(X[:, 0], X[:, 1]) + R * .72
    FL, ST = [], []
    for i in range(n):
        s = ORG.sub(X[i, 0], y[i], X[i, 1], yaw=rg.uniform(0, 360)); P(pool(int(rg.integers(0, 3))), s, k=R[i], t=lch(.9 + rg.normal(0, .02), .04, rg.choice([20, 60, 320, 200])) / lch(.9, .012, 60)); m = int(20 * R[i]); u, v = rg.uniform(0, 6.28, m), np.sqrt(rg.random(m)) * R[i] * .80; q_ = rg.uniform(.08, .17, m); B.put(PEARL, mul(s.M()[None], TRSn(np.stack([np.sin(u) * v, -.22 * R[i] + q_, np.cos(u) * v], 1), 0, q_)), lch(.93, .032, rg.choice([20., 70, 200, 320], m)) / lch(*V))
        lo = [j for j in range(n) if y[j] < y[i] - .8 and np.hypot(*(X[j] - X[i])) < 6.5]; lo = sorted(lo, key=lambda j: np.hypot(*(X[j] - X[i])))[:2]
        for j in lo:                                           # 真珠の筋：縁を越え、放物線で次の盤へ
            D = X[j] - X[i]; L = np.linalg.norm(D); e = D / L; az = np.degrees(np.arctan2(e[0], e[1]))
            l = max(L - R[i] * .98 - R[j] * .55, .35); q_ = ORG.sub(X[i, 0], y[i] + .07, X[i, 1], yaw=az).sub(z=R[i] * .985); kd = int(rg.integers(0, 3)); FL.append((kd, q_, np.array([R[i] * rg.uniform(.80, 1.05), y[i] - y[j] + .12, l]), (0., L - R[i] * .985, y[j] - .27 * R[j] - y[i] - .07, R[j])))
            for w in np.linspace(-.42, .42, 7): f = rot([0, 1, 0], w * 62) @ np.array([e[0], 0, e[1]]); g0 = np.array([X[i, 0], y[i], X[i, 1]]) + f * R[i] * 1.03 + [0, .10, 0]; dy = y[i] - y[j] + .1; l = max(L - R[i] * 1.03 - R[j] * .55, .35); tt = np.linspace(0, 1, 90); sl = np.r_[0, np.cumsum(np.hypot(np.diff(l * tt ** .8), np.diff(dy * tt ** 1.75)))]; t = np.interp(np.linspace(0, 1, max(6, int(sl[-1] / .165))) * sl[-1], sl, tt); nz = rg.normal(0, .02, (len(t), 3)); v = np.array([X[j, 0], y[j], X[j, 1]]) - g0; fx = np.cross([0, 1, 0], f); ST.append((np.array([g0 + O, fx, f]), l, dy, t, nz, .092 - .03 * t + rg.normal(0, .008, len(t)), (v @ fx, v @ f, v[1] - .21 * R[j], R[j]), lch(.915, .055, 208 if abs(w) > .2 else 12) / lch(*V)))
            P(kelp(int(rg.integers(0, 6))), ORG.sub(X[i, 0], y[i] + .02, X[i, 1], yaw=az + rg.choice([-62, 62]) + rg.uniform(-10, 10)).sub(z=R[i] * 1.04), k=rg.uniform(.45, .8))
    falls(FL, ST); import water, court; court.CUT[:] = [water.cuts]      # この後に散らす岩と珊瑚は、水の帯を突き抜ける物を外す
    s = at(12.2, rw(12.2) + .1, -.2); B.put('s4_bigshell', np.c_[s.R * .40, s.at(0, -.4, .5)]); P(lathe_seat(), s.sub(y=-1.2, z=.3)); B.put(PEARL, s.sub(y=.55, z=1.0).M(k=.62)); print('水盤', n)
    # 岩になじむ基礎：盤の間と両脇に大岩・珊瑚・海草
    Y = poisson([9, 78], [40, 118], 1.25, 9000, 18); a, r = np.degrees(np.arctan2(*Y.T)), np.hypot(*Y.T); k = (Y[:, 0] > 11.6) & (a < 19) & (r > rw(a) + .6) & (r < 116); Y = Y[k]; dd, j = cKDTree(X).query(Y); g_ = gy(Y[:, 0], Y[:, 1]); far = dd > R[j] * .95
    i = far & (rg.random(len(Y)) < .72); scat([rock(q_) for q_ in range(5)], Y[i, 0], g_[i] - .35, Y[i, 1], 1.35, .45); i = far & (rg.random(len(Y)) < .42); scat([coral(q_) for q_ in range(7)], Y[i, 0] + .5, gy(Y[i, 0] + .5, Y[i, 1]) + .25, Y[i, 1], 1.15, .4); i = far & (rg.random(len(Y)) < .6); scat([grass(q_) for q_ in range(4)], Y[i, 0] - .4, gy(Y[i, 0] - .4, Y[i, 1]) + .1, Y[i, 1], 1.3, .4); i = far & (rg.random(len(Y)) < .25); scat([anem(q_) for q_ in range(3)], Y[i, 0], gy(Y[i, 0], Y[i, 1] + .4) - .06, Y[i, 1] + .4, 1.4, .3)
def lathe_seat(): return memo('seat2', lambda: Geo().add(lathe(pj((.3, -2.6), q((.4, -2.4), (1.5, -.4), 'cyma', 12), q((1.55, -.35), (1.55, 0), 'tor', 6), (1.3, .02), (1.1, -.3), (0, -.35)), 96, mod=lambda T, K: 1 + .05 * np.abs(np.cos(5 * T))), 'nacre', (.90, .04, 40)))
@G.rule('小区', w=2)
def _(g, s):
    """小花壇と燈・壺"""
    g('花壇', s.sub(w=4.6, d=2.6)); P(lamp_post(), s.sub(x=2.7, z=1.7)); [(P(urn(u_), s.sub(x=x, z=-1.9), k=.9), P(grass(int(rg.integers(0, 4))), s.sub(x=x, y=(.92, .95, .12)[u_], z=-1.9), k=.55 + .3 * (u_ == 2))) for x in (-1.6, 0, 1.6) for u_ in [int(rg.integers(0, 3))]]
@G.rule('小区', w=1.4)
def _(g, s):
    """渦の生け垣：海草がオウムガイの線に沿って植わる"""
    t = np.linspace(.15, 1, 46); a = t * 11.; r = 2.5 * np.exp(1.5 * (t - 1)); X = np.stack([np.sin(a) * r, np.cos(a) * r], 1); h = int(rg.integers(0, 4)); scat([grass(h)], X[:, 0], -.03, X[:, 1], .62, .15, sc=s); P(statue(int(rg.integers(0, 2))), s, k=1.0); [P(anem(int(rg.integers(0, 3))), q_, k=1.1) for q_ in s.polar(7, r=2.75)]
@G.rule('小区', w=1.6)
def _(g, s): lawn(s, 5.2, 5.2, .58); [P(ctree(int(rg.integers(0, 4))), q_.sub(y=-.05, yaw=rg.uniform(0, 360)), k=rg.uniform(.7, 1.15)) for q_ in s.polar(2, r=1.4, a0=rg.uniform(0, 180))]; P(coral(int(rg.integers(0, 7))), s.sub(x=1.8, z=1.6, y=-.04), k=1.0); P(rock(int(rg.integers(0, 5))), s.sub(x=-1.9, z=1.5, y=-.15), k=.7)
def small_plots():
    """二巡目：残った隙間へ 6m の小区を導出する"""
    from scipy.spatial import cKDTree
    used = [b_[:, :, 3] for n, L in B.buf.items() if any(k in n for k in ('pave', 'bed', 'pond', 'kbase', 'cbase', 'ctree', 'ring_base', 'rustic', 'bench', 'statue')) for b_, _ in L]; u = np.concatenate(used); T = cKDTree((u - O)[np.abs(u[:, 1] - O[1]) < 2][:, [0, 2]]); n = 0; R2 = RECT[:12]
    for r in np.arange(27, 74, 5.9):
        m = int(2 * np.pi * r / 6.1)
        for i in range(m):
            a = 360 * (i + .5) / m; s = at(a, r); x, z = s.o[0] - O[0], s.o[2] - O[2]; w = (a + 180) % 360 - 180
            if (abs(w) < 17 and z > 50) or T.query([x, z])[0] < 3.05 or r > 73: continue
            uu = np.linspace(-.5, .5, 4) * 5.4; X, Z = np.meshgrid(uu, uu); p = s.o[None, None] + X[..., None] * s.R[:, 0] + Z[..., None] * s.R[:, 2] - O; x_, z_ = p[..., 0], p[..., 2]; ok = np.ones(x_.shape, bool)
            for cx, cz, w_, d_ in R2: ok &= ~((np.abs(x_ - cx) < w_ / 2) & (np.abs(z_ - cz) < d_ / 2))
            for cx, cz, q_ in CIRC + [(t[0], t[1], t[2] * 1.25) for t in WG._TW]: ok &= np.hypot(x_ - cx, z_ - cz) > q_
            qa = np.radians(QA); ok &= ~((np.abs(x_ * np.cos(qa) - z_ * np.sin(qa)) < 2.4) & (x_ * np.sin(qa) + z_ * np.cos(qa) > 40))
            if ok.all(): G('小区', Scope(s.o, s=(5.6, 1, 5.6), R=s.R)); n += 1
    print('小区', n)
def flags_():
    """敷地全体の床：主塔を中心にした輪の敷石。海草の芝の島（場の高い所）と、建物・区・花壇は避ける"""
    used = [b_[:, :, 3] for n, L in B.buf.items() if ('bed' in n or 'pond' in n) for b_, _ in L]; from scipy.spatial import cKDTree
    T = cKDTree(np.concatenate(used)[:, [0, 2]] - O[[0, 2]]); A = []
    for i, r in enumerate(np.arange(18, 82.0, 1.45)):
        m = int(2 * np.pi * r / (1.9 if i % 3 else 2.7)); a = (np.arange(m) + .5 * (i % 2)) * 2 * np.pi / m; x, z = np.sin(a) * r, np.cos(a) * r; w_ = np.degrees(a); w_ = np.where(w_ > 180, w_ - 360, w_); k = (r + .73 < rw(w_) - np.where(np.abs(w_) < 50, 1.5, 2.2)) & (np.hypot(x, z - 43) > 22.5) & ~((np.abs(x) < 9.6) & (z > 53)); A.append(np.stack([x, z, a, np.full(m, 2 * np.pi * r / m), np.full(m, i)], 1)[k])
    A = np.concatenate(A); x, z = A[:, 0], A[:, 1]; k = T.query(A[:, :2])[0] > 1.45
    for cx, cz, w, d in RECT[:1] + RECT[2:11]: k &= ~((np.abs(x - cx) < w / 2 - .4) & (np.abs(z - cz) < d / 2 - .4))
    g_ = fbm(np.c_[x, 0 * x, z], .075, 3, 12) > .13; k &= ~(g_ & free(x, z, -1)); A = A[k]
    ca, sa = np.cos(A[:, 2]), np.sin(A[:, 2]); G4 = np.stack([gy(A[:, 0] + u * A[:, 3] * ca + v * 1.45 * sa, A[:, 1] - u * A[:, 3] * sa + v * 1.45 * ca) for u in (-.5, .5) for v in (-.5, .5)], 1); hi = G4.max(1); k = hi - G4.min(1) < .15; A, hi = A[k], hi[k]      # 四隅の地面が石の厚み（22cm）に収まる所だけに敷き、地面なりに沈める
    # 切り合わせ：ほかの床に重なる石は外し、またぐ石は約35cmの小割りにして縁石の際まで詰める
    def inside(x, z):
        m = np.zeros(np.shape(x), bool)
        for t in PAVED:
            p = np.stack([x - t[1][0], 0 * x, z - (t[1][2] - O[2])], -1)
            if t[0] == 'c': m |= np.hypot(p[..., 0], p[..., 2]) < t[2]
            else: q_ = p @ t[2]; m |= (np.abs(q_[..., 0]) < t[3] / 2) & (np.abs(q_[..., 2]) < t[4] / 2)
        return m
    def pts(A, w, d, m): u = np.linspace(-.5, .5, m); U, W = (v.ravel()[None] for v in np.meshgrid(u, u)); ca, sa = np.cos(A[:, 2:3]), np.sin(A[:, 2:3]); return A[:, :1] + U * w[:, None] * ca + W * d * sa, A[:, 1:2] - U * w[:, None] * sa + W * d * ca
    f = inside(*pts(A, A[:, 3] * .99, 1.44, 9)).mean(1); cut = A[(f > 0) & (f < 1)]; A = A[f == 0]; S_ = []
    for x, z, a, w, ri in cut:
        nx, nz = max(2, int(round(w / .36))), 4; u, v = np.meshgrid((np.arange(nx) + .5) / nx - .5, (np.arange(nz) + .5) / nz - .5, indexing='ij'); u, v = u.ravel() * w, v.ravel() * 1.45; S_.append(np.stack([x + u * np.cos(a) + v * np.sin(a), z - u * np.sin(a) + v * np.cos(a), 0 * u + a, 0 * u + w / nx, 0 * u + ri], 1))
    S_ = np.concatenate(S_) if S_ else np.zeros((0, 5)); S_ = S_[inside(*pts(S_, S_[:, 3], .3625, 3)).mean(1) < .23] if len(S_) else S_; print('敷石', len(A), '小割り', len(S_))
    for A, dz, k0 in ((A, 1.45, .0), (S_, .3625, 1.)):
        hi = np.minimum(gy(A[:, 0], A[:, 1]), .01); n = len(A); ring_ = (A[:, 4] % 6 == 0)[:, None]; c = np.where(ring_, [[.835, .058, 14]], [[.895 - .035 * k0, .030 + .018 * k0, 62]]) + rg.normal(0, 1, (n, 3)) * [.014, .004, 6]
        for j in range(3): i = np.arange(n) % 3 == j; B.put(pave(j), mul(ORG.M()[None], TRSn(np.stack([A[i, 0], hi[i] + .05 - .22 - .006 * k0, A[i, 1]], 1), np.degrees(A[i, 2]), np.stack([A[i, 3], 0 * A[i, 3] + 2.2, 0 * A[i, 3] + dz], 1))), lch(*c[i].T) / lch(.93, .014, 70))
def verge():
    """欄干の根の寄り植え：吹き溜まりの高い所ほど海草・貝・小珊瑚が集まる。稜堡と船着き場の口は空ける"""
    r_ = np.random.default_rng(71); n = 2600; a = r_.uniform(G1 + 3, 360 + G0 - 3, n); w = np.where(a > 180, a - 360, a); d = .55 + 1.5 * r_.random(n) ** 1.6; r = rw(w) - d; x, z = np.sin(np.radians(a)) * r, np.cos(np.radians(a)) * r; h = hill(x, z); k = (h > .09) & (r_.random(n) < .20 + 1.3 * np.clip(h - .09, 0, .5)); x, z, h, j = x[k], z[k], h[k], r_.random(k.sum())
    for lo, hi, L, s_, dn in ((0, .42, [grass(i) for i in range(4)], .62, .05), (.42, .70, [shellet(i) for i in range(5)], .95, .03), (.70, .84, [coral(i) for i in range(7)], .42, .04), (.84, .93, [anem(i) for i in range(3)], .7, .03), (.93, 1, [rock(i) for i in range(5)], .24, .06)): i = (j >= lo) & (j < hi); scat(L, x[i], h[i] - dn, z[i], s_, .35)
    print('欄干の根', len(x))
def windowside(s):
    """4b の物語：最初の露台に、椅子と竪琴と、弾きかけて置かれた真珠の首飾り"""
    e = s.polar(1, r=12.75, a0=-24)[0]; P(harp(), e.sub(x=-.9, y=.02, yaw=25), k=1.45); P(bench(), e.sub(x=.9, y=.02, yaw=-18), k=.95); P(urn(1), e.sub(x=2.5, y=.02), k=.9); P(grass(3), e.sub(x=2.5, y=1.05), k=.7); a = np.linspace(0, 2 * np.pi, 27)[:-1]; B.put(PEARL, mul(e.sub(x=1.1, y=.62, z=.02).M()[None], TRSn(np.stack([np.cos(a) * .30, 0 * a, np.sin(a) * .13], 1), 0, .038)))
    e = s.polar(1, r=12.75, a0=38)[0]; P(urn(0), e.sub(y=.02)); P(coral(0), e.sub(y=1.0), k=.7); X = rg.uniform(-3, 3, 9); [P(shard(int(rg.integers(0, 5))), s.polar(1, r=12.9, a0=x * 28)[0].sub(y=.02), k=1.1) for x in X]
G.hook = windowside
def site():
    curtain(); G('円堂', ORG.sub(54, 0, 20), R=6.8, rcol=TEAL_R, rc2=ROSE_R, col=WC); G('円堂', ORG.sub(-53, 0, 20), R=5.6, rcol=ROSE_R, rc2=TEAL_R, col=WP, roof='bulb'); plots(); small_plots(); cascade(); flags_(); verge(); ledges(); __import__('water').clear_rocks()
